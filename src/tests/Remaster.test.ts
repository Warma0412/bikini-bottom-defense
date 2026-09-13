import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import * as THREE from 'three'
import { ThreeGame } from '../three/ThreeGame'
import { DEFENDERS, DEFENDER_MAP, ENEMIES, CHALLENGE_LEVEL, LEVELS, RESIDENT_FACING, RESIDENT_SLOTS, CELL_Z, BOARD_WIDTH, ENEMY_SPAWN_X, cellWorld, buildWave, chooseLoadout, isValidLoadout, loadSave, writeSave } from '../three/data'
import { createDefenderModel, createEnemyModel, disposeObject } from '../three/models'
import { bake, box } from '../three/sculpt'
import { CombatEffects } from '../three/effects'
import { animateResident, ATTACK_DURATION, jointDiagnostics, muzzlePosition } from '../three/motion'

vi.mock('three', async (original) => {
  const actual = await original<typeof import('three')>()
  return { ...actual, WebGLRenderer: class {
    shadowMap = {}
    info = { autoReset: false, render: {}, memory: {}, reset() {} }
    setPixelRatio() {} setSize() {} render() {} dispose() {}
    getPixelRatio() { return 1 }
  } }
})
vi.mock('three/addons/postprocessing/EffectComposer.js', () => ({
  EffectComposer: class {
    passes: unknown[] = []
    addPass(p: unknown) { this.passes.push(p) }
    setSize() {} dispose() {} render() {}
  },
}))
vi.mock('../game/audio', () => ({ GameAudio: class { play() {} setMuted() {} } }))

let game: ThreeGame | undefined
let saved: Map<string, string>
beforeEach(() => {
  saved = new Map()
  vi.stubGlobal('window', { devicePixelRatio: 1 })
  vi.stubGlobal('document', { addEventListener() {}, removeEventListener() {}, hidden: false })
  vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} })
  vi.stubGlobal('requestAnimationFrame', () => 1)
  vi.stubGlobal('cancelAnimationFrame', () => {})
  vi.stubGlobal('localStorage', { getItem: (key: string) => saved.get(key) ?? null, setItem: (key: string, value: string) => saved.set(key, value) })
})
afterEach(() => { game?.dispose(); game = undefined; vi.unstubAllGlobals() })

function createGame() {
  const canvas = { clientWidth: 1440, clientHeight: 698, addEventListener() {}, removeEventListener() {}, getBoundingClientRect: () => ({ x: 0, y: 0, left: 0, top: 0, width: 1440, height: 698 }) } as unknown as HTMLCanvasElement
  game = new ThreeGame(canvas, () => {})
  return game
}

function selectSquad(engine: ThreeGame, ids = chooseLoadout(DEFENDERS.map(d => d.id))) {
  engine.startChallenge()
  engine.getSnapshot().loadout.forEach(id => engine.toggleLoadout(id))
  ids.forEach(id => engine.toggleLoadout(id))
  engine.confirmLoadout()
}

describe('Remastered models and pooled effects', () => {
  it('preserves the placement frame while merging transformed assemblies', () => {
    const root = new THREE.Group()
    root.position.set(-6, 0, 3)
    root.rotation.y = 0.32
    box(root, 0xffffff, [0.2, 1, 0], [0.7, 1.4, 0.5])
    const before = new THREE.Box3().setFromObject(root)
    bake(root)
    const after = new THREE.Box3().setFromObject(root)
    expect(after.min.distanceTo(before.min)).toBeLessThan(0.002)
    expect(after.max.distanceTo(before.max)).toBeLessThan(0.002)
    disposeObject(root)
  })

  it('builds all 28 finite models with bounded geometry and grounded feet', () => {
    for (const config of [...DEFENDERS, ...ENEMIES]) {
      const model = 'ability' in config ? createDefenderModel(config) : createEnemyModel(config)
      const bounds = new THREE.Box3().setFromObject(model)
      expect(bounds.isEmpty()).toBe(false)
      expect(bounds.min.y).toBeGreaterThan(-0.1)
      expect(bounds.max.y).toBeLessThan(2.5)
      expect(model.children.length).toBeLessThan(23)
      model.traverse(object => {
        if (!(object instanceof THREE.Mesh)) return
        expect(Array.from(object.geometry.attributes.position.array).every(Number.isFinite)).toBe(true)
        expect(Array.from(object.geometry.attributes.normal.array).every(Number.isFinite)).toBe(true)
      })
      disposeObject(model)
    }
  })

  it('recycles particle and signal buffers without accumulating meshes', () => {
    const effects = new CombatEffects(), count = effects.root.children.length
    for (let i = 0; i < 100; i++) {
      effects.burst(new THREE.Vector3(), 0xffaa44, 16)
      effects.ring(new THREE.Vector3(), 0xffaa44)
      effects.beam(new THREE.Vector3(), new THREE.Vector3(3, 1, 0), 0xaaffee, true)
      effects.update(0.01)
    }
    expect(effects.root.children.length).toBe(count)
    expect(effects.activeCount).toBeLessThanOrEqual(484)
    effects.reset()
    expect(effects.activeCount).toBe(0)
    effects.root.traverse(object => {
      expect(object.scale.toArray().every(Number.isFinite)).toBe(true)
    })
    effects.dispose()
  })
})

describe('Remastered battle invariants', () => {
  it('offers all challenge residents, carries six per battle and isolates adventure progress', () => {
    const engine = createGame(), before = engine.getSave()
    engine.startChallenge()
    expect(engine.getSnapshot().phase).toBe('loadout')
    expect(engine.getSnapshot().eligibleResidents).toHaveLength(16)
    expect(engine.getSnapshot().resources).toBe(CHALLENGE_LEVEL.initialResources)
    for (let start = 0; start < DEFENDERS.length; start += RESIDENT_SLOTS) {
      const ids = DEFENDERS.slice(start, start + RESIDENT_SLOTS).map(d => d.id)
      selectSquad(engine, ids)
      ids.forEach((id, i) => {
        engine.selectDefender(id)
        engine['placeSelected'](0, i)
      })
      expect(engine.getDiagnostics().residents).toHaveLength(ids.length)
      engine['finish'](true)
    }
    expect(engine.getSnapshot().selectedDefenderId).toBe('')
    expect(engine.getSave()).toEqual(before)
    expect(saved.size).toBe(0)
    engine.restart()
    expect(engine.getSnapshot().mode).toBe('challenge')
    expect(engine.getDiagnostics().residents).toHaveLength(0)
  })

  it('rejects locked levels, invalid identifiers and closed lanes', () => {
    const engine = createGame()
    engine.startLevel(0)
    engine.startLevel(15)
    engine.startLevel(1.5)
    expect(engine.getSnapshot().phase).toBe('campaign')
    engine.startLevel(1)
    engine.selectDefender('karen')
    expect(engine.getSnapshot().selectedDefenderId).toBe('')
    engine.selectDefender('not-a-resident')
    engine.selectDefender('spongebob')
    engine['placeSelected'](0, 1)
    expect(engine.getDiagnostics().residents).toHaveLength(0)
    engine['placeSelected'](2, 1)
    expect(engine.getSnapshot().resources).toBe(100)
    expect(engine.getSnapshot().selectedDefenderId).toBe('')
    expect(engine.getSnapshot().cooldowns.spongebob).toBe(4.5)
  })

  it('resource producers never shoot and local attackers cannot hit distant targets', () => {
    const engine = createGame()
    selectSquad(engine, ['krabs', 'gary', 'grill'])
    for (const [id, row] of [['krabs', 0], ['gary', 1], ['grill', 2]] as const) {
      engine.selectDefender(id)
      engine['placeSelected'](row, 0)
      engine['spawnEnemy']('anchovy', row)
    }
    engine['updateDefenders'](5)
    expect(engine.getDiagnostics().projectiles).toBe(0)
    expect(engine.getDiagnostics().resources).toHaveLength(1)
    expect(engine.getDiagnostics().enemies.map(e => e.health)).toEqual([115, 115, 115])
  })

  it('chain attacks reach an adjacent row even when the source row is empty', () => {
    const engine = createGame()
    selectSquad(engine, ['jellyfish'])
    engine.selectDefender('jellyfish')
    engine['placeSelected'](2, 6)
    engine['spawnEnemy']('anchovy', 1)
    engine['updateDefenders'](1)
    expect(engine.getDiagnostics().enemies[0].health).toBe(115 - DEFENDER_MAP.jellyfish.damage)
    expect(engine.getDiagnostics().effects).toBeGreaterThan(0)
  })

  it('fires projectiles, defeats a target, and cleans effects on restart', () => {
    const engine = createGame()
    selectSquad(engine, ['spongebob'])
    engine.selectDefender('spongebob')
    engine['placeSelected'](2, 5)
    engine['spawnEnemy']('anchovy', 2)
    for (let i = 0; i < 240; i++) {
      engine['updateDefenders'](1 / 45)
      engine['updateProjectiles'](1 / 45)
    }
    expect(engine.getSnapshot().stats.defeated).toBe(1)
    expect(engine.getSnapshot().resources % 25).toBe(0)
    engine.restart()
    expect(engine.getDiagnostics().projectiles).toBe(0)
    expect(engine.getDiagnostics().effects).toBe(0)
  })

  it('adventure completion persists one reward without duplicate unlocks', () => {
    const engine = createGame()
    engine.startLevel(1)
    engine['finish'](true)
    expect(engine.getSave().highestUnlockedLevel).toBe(2)
    expect(engine.getSave().unlockedDefenders).toEqual(['spongebob', 'krabs'])
    engine.startLevel(1)
    engine['finish'](true)
    expect(engine.getSave().completedLevels).toEqual([1])
    expect(loadSave()).toEqual(engine.getSave())
  })
})

describe('Squad selection and relocation', () => {
  it('rejects empty, duplicate, unknown and over-capacity loadouts', () => {
    const ids = DEFENDERS.map(d => d.id)
    expect(isValidLoadout([], ids)).toBe(false)
    expect(isValidLoadout([ids[0], ids[0]], ids)).toBe(false)
    expect(isValidLoadout(['unknown'], ids)).toBe(false)
    expect(isValidLoadout(ids.slice(0, 7), ids)).toBe(false)
    expect(isValidLoadout(ids.slice(0, 6), ids)).toBe(true)
    expect(chooseLoadout(ids, ['karen', 'unknown', 'karen'])[0]).toBe('karen')
  })

  it('holds battle until selection is confirmed and blocks bench residents', () => {
    const engine = createGame()
    engine.startChallenge()
    const original = engine.getSnapshot().loadout
    engine.toggleLoadout('karen')
    expect(engine.getSnapshot().loadout).toEqual(original)
    engine.selectDefender('spongebob')
    engine['placeSelected'](2, 1)
    expect(engine.getDiagnostics().residents).toHaveLength(0)
    original.forEach(id => engine.toggleLoadout(id))
    engine.confirmLoadout()
    expect(engine.getSnapshot().phase).toBe('loadout')
    engine.toggleLoadout('spongebob')
    engine.confirmLoadout()
    engine.selectDefender('karen')
    expect(engine.getSnapshot().selectedDefenderId).toBe('')
    engine.restart()
    expect(engine.getSnapshot().loadout).toEqual(['spongebob'])
    engine.changeLoadout()
    expect(engine.getSnapshot().phase).toBe('loadout')
    expect(engine.getSnapshot().loadout[0]).toBe('spongebob')
  })

  it('requires selection in adventure once more than six residents are unlocked', () => {
    saved.set('bikini-defense-3d-save', JSON.stringify({ highestUnlockedLevel: 8, unlockedDefenders: DEFENDERS.slice(0, 7).map(d => d.id) }))
    const engine = createGame()
    engine.startLevel(8)
    expect(engine.getSnapshot().phase).toBe('loadout')
    engine.toggleLoadout('karen')
    expect(engine.getSnapshot().loadout).not.toContain('karen')
    engine.returnToCampaign()
    expect(engine.getSnapshot().highestUnlockedLevel).toBe(8)
  })

  it('restores a valid adventure level after leaving challenge selection or results', () => {
    const engine = createGame()
    engine.startLevel(1)
    engine['finish'](true)
    const save = engine.getSave()
    engine.startChallenge()
    engine.returnToCampaign()
    expect(engine.getSnapshot()).toMatchObject({ phase: 'campaign', mode: 'adventure', levelId: 2, elapsed: 0 })
    expect(engine.getLevel()).toEqual(LEVELS[1])
    selectSquad(engine, ['spongebob'])
    engine['finish'](true)
    engine.returnToCampaign()
    expect(engine.getSnapshot()).toMatchObject({ phase: 'campaign', mode: 'adventure', levelId: 2 })
    expect(engine.getSave()).toEqual(save)
    engine.startLevel(2)
    expect(engine.getSnapshot()).toMatchObject({ phase: 'playing', mode: 'adventure', levelId: 2 })
  })

  it('moves the same resident without charging resources or resetting life and timers', () => {
    const engine = createGame()
    selectSquad(engine, ['krabs', 'spongebob'])
    engine.selectDefender('krabs')
    engine['placeSelected'](1, 1)
    engine['updateDefenders'](1)
    const resident = engine['defenders'][0]
    resident.health = 125
    const resource = engine.getSnapshot().resources, cooldowns = engine.getSnapshot().cooldowns
    const clock = resident.produceClock, attackClock = resident.attackClock
    engine.toggleMigration()
    engine['relocateAt'](1, 1)
    expect(engine.getSnapshot().movingResidentId).toBe(resident.id)
    engine['relocateAt'](3, 5)
    expect(engine['defenders'][0]).toBe(resident)
    expect(resident.health).toBe(125)
    expect(resident.produceClock).toBe(clock)
    expect(resident.attackClock).toBe(attackClock)
    expect(engine.getSnapshot().resources).toBe(resource)
    expect(engine.getSnapshot().cooldowns).toEqual(cooldowns)
    const point = cellWorld(3, 5)
    expect(resident.group.position.toArray()).toEqual([point.x, 0, point.z])
    engine['updateDefenders'](0.4)
    expect(resident.relocation).toBe(null)
    expect(resident.visual.position.toArray()).toEqual([0, 0, 0])
    expect(engine.getSnapshot().movingResidentId).toBe(null)
    expect(engine.getSnapshot().stats.placed).toBe(1)
  })

  it('rejects occupied, closed and out-of-board destinations; cancel leaves source intact', () => {
    const engine = createGame()
    engine.startLevel(1)
    engine.selectDefender('spongebob')
    engine['placeSelected'](2, 1)
    engine['update'](4.6)
    engine.selectDefender('spongebob')
    engine['placeSelected'](2, 2)
    const original = engine.getDiagnostics().residents[0]
    engine.toggleMigration()
    engine['relocateAt'](2, 1)
    engine['relocateAt'](0, 3)
    engine['relocateAt'](2, 12)
    engine['relocateAt'](2, 2)
    expect(engine.getDiagnostics().residents[0].position).toEqual(original.position)
    expect(engine.getSnapshot().movingResidentId).not.toBe(null)
    engine.clearSelection()
    expect(engine.getSnapshot().movingResidentId).toBe(null)
    expect(engine.getDiagnostics().residents).toHaveLength(2)
    engine.togglePause()
    engine.toggleMigration()
    expect(engine.getSnapshot().migrating).toBe(false)
  })

  it('cancels relocation when its selected resident dies or the battle restarts', () => {
    const engine = createGame()
    selectSquad(engine, ['spongebob'])
    engine.selectDefender('spongebob')
    engine['placeSelected'](2, 1)
    engine.toggleMigration()
    engine['relocateAt'](2, 1)
    engine['removeDefender'](engine['defenders'][0])
    expect(engine.getSnapshot().movingResidentId).toBe(null)
    expect(engine.getSnapshot().migrating).toBe(false)
    engine.restart()
    expect(engine.getSnapshot().movingResidentId).toBe(null)
  })
})

describe('Camera, facing and motion', () => {
  it('projects each lane horizontally and extends the path without changing grid count', () => {
    const engine = createGame(), cells = engine.getDiagnostics().cells
    expect(cells).toHaveLength(45)
    for (let row = 0; row < 5; row++) {
      const lane = cells.filter(c => c.row === row)
      expect(Math.abs(lane[0].y - lane[8].y)).toBeLessThan(0.01)
      expect(lane[8].x).toBeGreaterThan(lane[0].x)
    }
    expect(BOARD_WIDTH).toBeCloseTo(12.06)
    engine.startLevel(1)
    engine['spawnEnemy']('anchovy', 2)
    expect(engine.getDiagnostics().enemies[0].x).toBe(ENEMY_SPAWN_X)
  })

  it('turns residents toward the viewer while projectiles still travel right within their lane', () => {
    const engine = createGame()
    engine.startLevel(1)
    engine.selectDefender('spongebob')
    expect(engine.getDiagnostics().preview.facing).toBeCloseTo(RESIDENT_FACING)
    engine['placeSelected'](2, 2)
    engine['spawnEnemy']('anchovy', 2)
    engine['updateDefenders'](0.5)
    const d = engine['defenders'][0], shot = engine['projectiles'][0]
    expect(d.visual.rotation.y).toBeCloseTo(Math.PI / 3)
    const forward = new THREE.Vector3(0, 0, 1).applyQuaternion(d.visual.quaternion)
    expect(forward.x).toBeGreaterThan(forward.z)
    expect(forward.z).toBeGreaterThan(0)
    expect(shot.mesh.position.distanceTo(muzzlePosition(d.visual))).toBeLessThan(0.0001)
    expect(shot.mesh.position.x).toBeGreaterThan(d.group.position.x)
    expect(Math.abs(shot.mesh.position.z - d.group.position.z)).toBeLessThan(CELL_Z / 2)
    const from = shot.mesh.position.clone()
    engine['updateProjectiles'](0.1)
    expect(shot.mesh.position.x).toBeGreaterThan(from.x)
    expect(shot.mesh.position.z).toBeCloseTo(from.z)
  })

  it('articulates hands and tentacles without moving cell anchors or accumulating transforms', () => {
    for (const id of ['spongebob', 'spongebob_karate', 'spongebob_jelly', 'sandy_lasso', 'squidward_conductor', 'jellyfish', 'krabs']) {
      const c = DEFENDER_MAP[id], model = createDefenderModel(c)
      model.rotation.y = RESIDENT_FACING
      animateResident(model, c, 0.4, 0, 0)
      const idle = jointDiagnostics(model)
      animateResident(model, c, 0.4, ATTACK_DURATION / 2, 0)
      const attack = jointDiagnostics(model)
      expect(attack.length).toBeGreaterThan(0)
      expect(attack).not.toEqual(idle)
      expect(model.rotation.y).toBeCloseTo(RESIDENT_FACING)
      animateResident(model, c, 0.4, 0, 0)
      expect(jointDiagnostics(model)).toEqual(idle)
      disposeObject(model)
    }
  })
})

describe('Campaign compatibility', () => {
  it('keeps only one final boss per boss battle', () => {
    for (const level of [LEVELS[14], CHALLENGE_LEVEL]) {
      const wave = buildWave(level)
      expect(wave.filter(e => e.kind === 'anchovy_king')).toHaveLength(1)
      expect(wave.at(-1)?.kind).toBe('anchovy_king')
    }
  })

  it('sanitizes old or malformed data and tolerates unavailable storage', () => {
    saved.set('bikini-defense-3d-save', JSON.stringify({ highestUnlockedLevel: 3.4, completedLevels: [1, 1, 22, '2'], unlockedDefenders: ['krabs', 'unknown'], seenEnemies: [null, 'anchovy'] }))
    expect(loadSave()).toEqual({ highestUnlockedLevel: 3, completedLevels: [1], unlockedDefenders: ['spongebob', 'krabs'], seenEnemies: ['anchovy'] })
    vi.stubGlobal('localStorage', { getItem() { throw new Error('unavailable') }, setItem() { throw new Error('full') } })
    expect(writeSave(loadSave())).toBe(false)
    expect(loadSave().highestUnlockedLevel).toBe(1)
  })
})
