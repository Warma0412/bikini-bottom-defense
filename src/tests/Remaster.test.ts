import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { BeachGame } from '../campaign/BeachGame'
import { DEFENDERS, DEFENDER_MAP, ENEMY_MAP, CHALLENGE_LEVEL, LEVELS, RESIDENT_SLOTS, BOARD_WIDTH, ENEMY_SPAWN_X, cellWorld, buildWave, chooseLoadout, isValidLoadout, loadSave, writeSave } from '../campaign/data'
import { CombatEffects } from '../campaign/effects'
import { Point } from '../campaign/point'
import { Board } from '../flat/board'
import { cardCost, MARKET } from '../flat/shore'

vi.mock('../game/audio', () => ({ GameAudio: class { play() {} setMuted() {} } }))

let game: BeachGame | undefined
let saved: Map<string, string>
beforeEach(() => {
  saved = new Map()
  vi.stubGlobal('window', { devicePixelRatio: 1 })
  vi.stubGlobal('document', { addEventListener() {}, removeEventListener() {}, createElement: () => ({}), hidden: false })
  vi.stubGlobal('devicePixelRatio', 1)
  // Keep hit testing, resource picking and projection on the real board.
  vi.spyOn(Board.prototype, 'draw').mockImplementation(() => {})
  vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} })
  vi.stubGlobal('requestAnimationFrame', () => 1)
  vi.stubGlobal('cancelAnimationFrame', () => {})
  vi.stubGlobal('localStorage', { getItem: (key: string) => saved.get(key) ?? null, setItem: (key: string, value: string) => saved.set(key, value) })
})
afterEach(() => { game?.dispose(); game = undefined; vi.restoreAllMocks(); vi.unstubAllGlobals() })

function createGame(getContext: (kind: string) => unknown = kind => kind === '2d' ? {} : null) {
  const canvas = {
    clientWidth: 1440, clientHeight: 698, getContext,
    addEventListener() {}, removeEventListener() {},
    getBoundingClientRect: () => ({ x: 0, y: 0, left: 0, top: 0, width: 1440, height: 698 }),
  } as unknown as HTMLCanvasElement
  game = new BeachGame(canvas, () => {})
  return game
}

function withProgress(wins=LEVELS.length) {
  saved.set('bikini-defense-save', JSON.stringify({
    highestUnlockedLevel: Math.min(wins+1,LEVELS.length),
    completedLevels: LEVELS.slice(0,wins).map(l=>l.id),
  }))
  return createGame()
}

function selectSquad(engine: BeachGame, ids = chooseLoadout(DEFENDERS.map(d => d.id))) {
  engine.startFree(CHALLENGE_LEVEL)
  engine.clearSquad()
  ids.forEach(id => engine.toggleLoadout(id))
  engine.confirmLoadout()
  engine.takeOver()
}

describe('Board signals', () => {
  it('reuses the same signal slots and clears active effects on reset', () => {
    const effects = new CombatEffects()
    const start = new Point(0, 0, 0), end = new Point(3, 1, 0)
    for (let i = 0; i < 100; i++) {
      effects.ring(start, 0xffaa44)
      effects.stamp(start, 'heart')
      effects.stamp(start, 'impact')
      effects.beam(start, end, 0xaaffee, true)
      effects.throwItem([start, end], 'coin')
      effects.update(0.01)
    }
    expect(effects.activeCount).toBeGreaterThan(0)
    expect(effects.activeCount).toBeLessThanOrEqual(64)
    expect(effects.signals.length).toBeLessThanOrEqual(64)
    for (const { position, scale, opacity } of effects.signals) {
      expect([position.x, position.y, position.z, scale, opacity].every(Number.isFinite)).toBe(true)
    }
    effects.reset()
    expect(effects.activeCount).toBe(0)
  })
})

describe('Hand-drawn battle invariants', () => {
  it('offers all residents after completing the campaign and isolates free play from adventure progress', () => {
    const engine = withProgress(), before = engine.getSave(), original = new Map(saved)
    engine.startFree(CHALLENGE_LEVEL)
    expect(engine.getSnapshot().phase).toBe('loadout')
    expect(engine.getSnapshot().eligibleResidents).toHaveLength(24)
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
    expect(saved).toEqual(original)
    engine.restart()
    expect(engine.getSnapshot().mode).toBe('challenge')
    expect(engine.getDiagnostics().residents).toHaveLength(0)
  })

  it('rejects locked levels, invalid identifiers and closed lanes', () => {
    const engine = createGame()
    engine.startLevel(0)
    engine.startLevel(LEVELS.length)
    engine.startLevel(1.5)
    expect(engine.getSnapshot().phase).toBe('campaign')
    engine.startLevel(1)
    engine.selectDefender('sandy_lab')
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
    const engine = withProgress()
    selectSquad(engine, ['krabs', 'gary', 'grill'])
    for (const [id, row] of [['krabs', 0], ['gary', 1], ['grill', 2]] as const) {
      engine.selectDefender(id)
      engine['placeSelected'](row, 0)
      engine['spawnEnemy']('anchovy', row)
    }
    engine['updateDefenders'](5)
    expect(engine.getDiagnostics().projectiles).toBe(0)
    expect(engine.getDiagnostics().resources).toHaveLength(2) // Grill and Krabs each made one burger
    expect(engine.getDiagnostics().enemies.map(e => e.health)).toEqual([115, 115, 115])
  })

  it('chain attacks reach an adjacent row even when the source row is empty', () => {
    const engine = withProgress()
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
    const seconds = DEFENDER_MAP.spongebob.interval * 4 + 1
    for (let i = 0; i < seconds * 45; i++) {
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
    expect(engine.getSave().unlockedDefenders).toEqual(['spongebob', 'krabs', 'patrick'])
    engine.startLevel(1)
    engine['finish'](true)
    expect(engine.getSave().completedLevels).toEqual([1])
    expect(saved.has('bikini-defense-save')).toBe(true)
    expect(loadSave()).toEqual(engine.getSave())
  })
})

describe('Character skills and counterplay', () => {
  // Exercise the game dispatcher and damage resolution, including lane and shield checks.
  function battle(...ids:string[]) {
    const e=withProgress()
    selectSquad(e,ids)
    function place(kind:string,row:number,col:number) {
      const before=e['defenders'].length
      e.selectDefender(kind)
      e['placeSelected'](row,col)
      expect(e['defenders']).toHaveLength(before+1)
      return e['defenders'][before]
    }
    function spawn(kind:string,row:number,col:number,offset=0) {
      e['spawnEnemy'](kind,row)
      const fish=e['enemies'].at(-1)!
      fish.position.x=cellWorld(row,col).x+offset
      return fish
    }
    return {e,place,spawn}
  }

  it('distinguishes the net’s two priority catches from the jellyfish’s four slowing arcs', () => {
    const {e,place,spawn} = battle('spongebob_jelly', 'jellyfish')
    place('spongebob_jelly', 0, 1)
    place('jellyfish', 4, 1)
    const ground = spawn('anchovy', 0, 2)
    const sky = [spawn('wild_jelly', 0, 4), spawn('dirty_bubble_air', 1, 5)]
    const chain = [spawn('anchovy', 3, 2), spawn('wild_jelly', 4, 3), spawn('anchovy', 4, 4), spawn('dirty_bubble_air', 3, 5)]
    e['updateDefenders'](1)
    expect(ground.health).toBe(ground.maxHealth)
    for (const enemy of sky) {
      expect(enemy.stunUntil).toBeCloseTo(1.2)
      expect(enemy.slowUntil).toBe(0)
    }
    for (const enemy of chain) {
      expect(enemy.stunUntil).toBe(0)
      expect(enemy.slowUntil).toBeCloseTo(1.5)
    }
  })

  it('conducts the whole lane and advances nearby attacks once per note, while Pearl hits five', () => {
    const {e,place,spawn} = battle('pearl', 'squidward_conductor', 'spongebob', 'sandy')
    place('pearl', 1, 1)
    place('squidward_conductor', 2, 1)
    const ally = place('spongebob', 2, 0)
    const other = place('sandy', 0, 0)
    const line = (row: number) => Array.from({length: 6}, (_, i) => spawn('anchovy', row, 3 + i))
    const pop = line(1), classical = line(2)
    ally.attackClock = other.attackClock = 2
    e['updateDefenders'](1)
    for (let tick = 0; tick < 120; tick++) e['updateProjectiles'](1 / 45)
    expect(pop.filter(f => f.health < f.maxHealth)).toHaveLength(5)
    expect(classical.filter(f => f.health < f.maxHealth)).toHaveLength(6)
    expect(ally.attackClock).toBeCloseTo(.4)
    expect(other.attackClock).toBeCloseTo(1)
  })

  it('separates a long push from a shorter lasso stun and interrupts a charge', () => {
    const {e,place,spawn} = battle('puff', 'sandy_lasso')
    place('puff', 1, 1)
    place('sandy_lasso', 2, 1)
    const bike = spawn('dennis_bike', 1, 4)
    const bubble = spawn('dirty_bubble', 2, 4)
    e['updateDefenders'](2)
    for (let tick = 0; tick < 90; tick++) e['updateProjectiles'](1 / 45)
    expect(bike.position.x).toBeCloseTo(cellWorld(1, 4.8).x)
    expect(bubble.position.x).toBeCloseTo(cellWorld(2, 4.5).x)
    expect([bike.charged, bubble.charged]).toEqual([true, true])
    expect([bike.stunUntil, bubble.stunUntil]).toEqual([0, .6])
  })

  it('holds the attack timer during a stun and resumes the remaining windup', () => {
    const {e,place,spawn}=battle('patrick')
    const guard=place('patrick',2,3)
    const fish=spawn('anchovy',2,3,.3)
    fish.attackClock=.4
    fish.stunUntil=.7
    e['updateEnemies'](.6)
    expect(fish.attackClock).toBe(.4)
    e['elapsed']=.71
    e['updateEnemies'](.3)
    expect(guard.health).toBe(guard.maxHealth)
    e['updateEnemies'](.11)
    expect(guard.health).toBe(guard.maxHealth-ENEMY_MAP.anchovy.damage)
  })

  it('resists repeated pushes on heavy armour and shortens freezes on the saucer', () => {
    const {e,place,spawn}=battle('puff')
    place('puff',2,0)
    const robot=spawn('sponge_robot',2,3)
    const boss=spawn('plankton_scout',2,4)
    e['updateDefenders'](2)
    for(let tick=0;tick<90;tick++)e['updateProjectiles'](1/45)
    expect(robot.position.x).toBeCloseTo(cellWorld(2,3.4).x)
    expect(boss.position.x).toBeCloseTo(cellWorld(2,4.12).x)
    e['freezeEnemy'](boss)
    expect(boss.frozenUntil).toBeCloseTo(.48)
  })

  it.each(['spongebob_frost','sandy'])('keeps buried targets safe from %s area damage', kind => {
    const {e,place,spawn}=battle(kind)
    place(kind,2,1)
    const buried=spawn('plankton',2,4)
    const target=spawn('anchovy',2,4)
    e['updateDefenders'](2)
    e['updateProjectiles'](2)
    expect(target.health).toBeLessThan(target.maxHealth)
    expect(buried.health).toBe(buried.maxHealth)
    expect(buried.frozenUntil).toBe(0)
  })

  it('bounces snowballs off three different visible enemies, losing a quarter per hop', () => {
    const {e,place,spawn}=battle('patrick_snow')
    const clam=place('patrick_snow',2,1)
    const buried=spawn('plankton',2,2)
    const last=spawn('anchovy',1,4)
    const first=spawn('anchovy',2,3)
    const second=spawn('anchovy',1,3)
    const spare=spawn('anchovy',1,5)
    e['updateDefenders'](1)
    expect([first,second,last].map(f=>f.maxHealth-f.health)).toEqual([48,36,27])
    expect(spare.health).toBe(spare.maxHealth)
    expect(buried.health).toBe(buried.maxHealth)
    expect(clam.attackClock).toBeCloseTo(2.2)
    const snow=e['effects'].signals.find(f=>f.mark==='snow')!
    expect(snow.path).toHaveLength(4)
    e['effects'].update(.18)
    expect(snow.position.x).toBeCloseTo(first.position.x)
    e['effects'].update(.18)
    expect(snow.position.z).toBeCloseTo(second.position.z)
    e['effects'].update(.20)
    expect(snow.visible).toBe(false)
    e['updateDefenders'](2.19)
    expect(first.health).toBe(first.maxHealth-48)
  })

  it('pulls a buried Plankton out first, roots it for two seconds, then allows ordinary fire', () => {
    const {e,place,spawn}=battle('spongebob','gary_race')
    place('spongebob',2,0)
    const eel=spawn('plankton',2,6)
    e['updateEnemies'](.1)
    e['updateDefenders'](1)
    expect(eel.buried).toBe(true)
    expect(eel.position.y).toBeLessThan(0)
    expect(e['projectiles']).toHaveLength(0)
    place('gary_race',2,4)
    const closer=spawn('anchovy',2,5)
    const x=eel.position.x
    e['updateDefenders'](1.2)
    expect(eel).toMatchObject({buried:false,tangledUntil:2,stunUntil:2,health:eel.maxHealth-26})
    expect(eel.position.y).toBe(0)
    expect(closer.health).toBe(closer.maxHealth)
    // The bubble already in flight hits the nearer fish before the newly surfaced eel.
    closer.health=DEFENDER_MAP.spongebob.damage
    e['updateProjectiles'](2)
    expect(closer.health).toBe(0)
    e['elapsed']=1.99
    e['updateEnemies'](.1)
    expect(eel.position.x).toBe(x)
    e['elapsed']=2.01
    e['updateEnemies'](.1)
    expect(eel.position.x).toBeLessThan(x)
    e['updateDefenders'](DEFENDER_MAP.spongebob.interval)
    e['updateProjectiles'](2)
    expect(eel.health).toBe(eel.maxHealth-26-DEFENDER_MAP.spongebob.damage)
  })

  it('lets Plankton pass a blocker underground and surface at the fourth column', () => {
    const {e,place,spawn}=battle('patrick')
    const guard=place('patrick',2,5)
    const eel=spawn('plankton',2,5,.16)
    eel.attackClock=0
    e['updateEnemies'](1)
    expect(eel.position.x).toBeLessThan(guard.position.x)
    expect(guard.health).toBe(guard.maxHealth)
    eel.position.x=cellWorld(2,3).x-.04
    e['updateEnemies'](.05)
    expect(eel.buried).toBe(false)
    expect(eel.position.y).toBe(0)
  })

  it('heals the entire lane every five seconds, with no overheal or spill to neighbours', () => {
    const {e,place}=battle('pearl_cheer','spongebob','gary','patrick')
    const nurse=place('pearl_cheer',2,4)
    const left=place('spongebob',2,0)
    const right=place('gary',2,8)
    const neighbour=place('patrick',1,4)
    e['updateDefenders'](2)
    expect(nurse.attackPulse).toBe(0)
    left.health-=80
    right.health-=1
    neighbour.health-=100
    e['updateDefenders'](.01)
    expect(left.health).toBe(left.maxHealth-38)
    expect(right.health).toBe(right.maxHealth)
    expect(neighbour.health).toBe(neighbour.maxHealth-100)
    expect(nurse.attackClock).toBe(5)
    e['updateDefenders'](4.99)
    expect(left.health).toBe(left.maxHealth-38)
    e['updateDefenders'](.02)
    expect(left.health).toBe(left.maxHealth)
  })

  it('stuns nearby airborne and ground enemies, ignoring distant and buried targets', () => {
    const {e,place,spawn}=battle('patrick_band')
    const source=place('patrick_band',2,4)
    const air=spawn('jelly_swarm',0,4)
    const ground=spawn('anchovy',3,3)
    const distant=spawn('anchovy',0,6)
    const buried=spawn('plankton',2,5)
    e['elapsed']=4
    e['updateDefenders'](2)
    expect(source.attackClock).toBe(4)
    for(const f of [air,ground]) {
      expect(f.stunUntil).toBe(5)
      expect(f.health).toBe(f.maxHealth-46)
    }
    for(const f of [distant,buried]) {
      expect(f.stunUntil).toBe(0)
      expect(f.health).toBe(f.maxHealth)
    }
  })

  it('prefers shields in the same lane and removes 210 shield before applying damage', () => {
    const {e,place,spawn}=battle('krabs_coin')
    place('krabs_coin',2,1)
    const close=spawn('anchovy',2,2)
    const heavy=spawn('sponge_robot',2,6)
    const next=spawn('bucket_anchovy',2,7)
    const neighbour=spawn('sponge_robot',3,2)
    e['updateDefenders'](2)
    expect(heavy.shield).toBe(0)
    expect(heavy.health).toBe(heavy.maxHealth-(104-(260-210)))
    const coin=e['effects'].signals.find(f=>f.mark==='coin')!
    const start=coin.position.clone()
    e['effects'].update(.14)
    expect(coin.position.x).toBeCloseTo((start.x+heavy.position.x)*.5)
    expect(coin.position.y).toBeGreaterThan(.9)
    e['effects'].update(.14)
    expect(coin.visible).toBe(false)
    expect(close.health).toBe(close.maxHealth)
    expect(neighbour.shield).toBe(neighbour.maxShield)
    expect(next.shield).toBe(next.maxShield)
    e['updateDefenders'](3.81)
    expect(next.shield).toBe(0)
    expect(next.health).toBe(next.maxHealth-104)
  })

  it('jumps over a normal blocker exactly once and bites the next one', () => {
    const {e,place,spawn}=battle('patrick','gary')
    const first=place('patrick',2,5)
    const next=place('gary',2,4)
    const shrimp=spawn('dennis',2,5,.55)
    const origin=shrimp.position.x
    shrimp.attackClock=0
    e['updateEnemies'](.4)
    expect(shrimp.charged).toBe(true)
    expect(shrimp.position.y).toBeCloseTo(1.23)
    expect(shrimp.position.x).toBeCloseTo(origin-1.63/2)
    e['updateEnemies'](.4)
    expect(shrimp.vault).toBeUndefined()
    expect(shrimp.position.y).toBeCloseTo(0)
    expect(shrimp.position.x).toBeCloseTo(origin-1.63)
    e['updateEnemies'](.01)
    expect(first.health).toBe(first.maxHealth)
    expect(next.health).toBe(next.maxHealth-ENEMY_MAP.dennis.damage)
    expect(shrimp.vault).toBeUndefined()
  })

  it('blocks the vault and reflects each melee hit, but does not damage ranged attackers', () => {
    const {e,place,spawn}=battle('sandy_karate')
    const guard=place('sandy_karate',2,4)
    const shrimp=spawn('dennis',2,4,.45)
    const ranged=spawn('man_ray',2,6)
    shrimp.attackClock=ranged.attackClock=0
    e['updateEnemies'](.01)
    expect(shrimp.vault).toBeUndefined()
    expect(shrimp.position.x).toBeCloseTo(guard.position.x+.45)
    expect(guard.health).toBe(guard.maxHealth-ENEMY_MAP.dennis.damage-ENEMY_MAP.man_ray.damage)
    expect(shrimp.health).toBe(shrimp.maxHealth-54)
    expect(ranged.health).toBe(ranged.maxHealth)
    e['updateEnemies'](.93)
    expect(shrimp.health).toBe(shrimp.maxHealth-108)
    expect(ranged.health).toBe(ranged.maxHealth)
  })

  it('speeds nearby allies for three seconds per command from Karen and leaves distant fish alone', () => {
    const {e,spawn}=battle('sandy_karate')
    const drum=spawn('karen_mobile',2,6)
    const near=spawn('anchovy',1,6)
    const far=spawn('anchovy',2,2)
    const x=near.position.x
    e['elapsed']=1.5
    e['updateEnemies'](.5)
    expect(drum.pulseAt).toBe(6.5)
    expect(drum.hasteUntil).toBeUndefined()
    expect(near.hasteUntil).toBe(4.5)
    expect(near.position.x).toBeCloseTo(x-ENEMY_MAP.anchovy.speed*.5*1.5)
    expect(far.hasteUntil).toBeUndefined()
    const start=near.position.x
    e['elapsed']=4.51
    e['updateEnemies'](.5)
    expect(near.position.x).toBeCloseTo(start-ENEMY_MAP.anchovy.speed*.5)
    e['elapsed']=6.51
    e['updateEnemies'](.01)
    expect(near.hasteUntil).toBeCloseTo(9.51)
  })

  it('heals adjacent injured enemies only, capped at full health, with four seconds between pulses', () => {
    const {e,spawn}=battle('sandy_karate')
    const medic=spawn('jelly_swarm',2,6)
    const near=spawn('anchovy',1,5)
    const light=spawn('anchovy',2,7)
    const far=spawn('anchovy',2,2)
    medic.health-=50
    near.health-=80
    light.health-=15
    far.health-=80
    e['elapsed']=1.5
    e['updateEnemies'](.01)
    expect(medic.health).toBe(medic.maxHealth-50)
    expect(near.health).toBe(near.maxHealth-35)
    expect(light.health).toBe(light.maxHealth)
    expect(far.health).toBe(far.maxHealth-80)
    e['elapsed']=5.49
    e['updateEnemies'](.01)
    expect(near.health).toBe(near.maxHealth-35)
    e['elapsed']=5.51
    e['updateEnemies'](.01)
    expect(near.health).toBe(near.maxHealth)
  })

  it.each([[2,3],[4,3]])('disperses the Plankton family in row %i across two open lanes without recursive rewards', (row,other) => {
    const {e,spawn}=battle('patrick_snow')
    const star=spawn('plankton_family',row,6)
    const money=e.getSnapshot().resources
    e['damageEnemy'](star,star.health)
    const children=[...e['enemies']]
    expect(children.map(f=>f.kind)).toEqual(['plankton_cousin','plankton_cousin'])
    expect(children.map(f=>f.row)).toEqual([row,other])
    expect(children.every(f=>f.health===74)).toBe(true)
    expect(e.getSnapshot().stats.defeated).toBe(1)
    for(const f of children)e['damageEnemy'](f,f.health)
    expect(e['enemies']).toHaveLength(0)
    expect(e.getSnapshot().stats.defeated).toBe(3)
    expect(e.getSnapshot().resources).toBe(money+ENEMY_MAP.plankton_family.reward)
  })
})

describe('Sponge forms', () => {
  it('deploys five forms together with independent cooldowns, lane attacks and melee restrictions', () => {
    const engine = withProgress()
    const forms = ['spongebob', 'spongebob_frost', 'spongebob_chef', 'spongebob_jelly', 'spongebob_karate']
    engine.startFree(CHALLENGE_LEVEL)
    engine.useSquad([...forms, 'krabs'])
    engine.confirmLoadout()
    forms.forEach((id, i) => {
      engine.selectDefender(id)
      engine['placeSelected'](2, 4 + i)
      expect(engine.getSnapshot().cooldowns[id]).toBe(DEFENDER_MAP[id].cooldown)
    })
    engine['spawnEnemy']('anchovy', 2)
    engine['spawnEnemy']('wild_jelly', 2)
    engine['spawnEnemy']('anchovy', 1)
    engine['spawnEnemy']('anchovy', 0)
    engine['updateDefenders'](1.2)
    const [target, flying, adjacent, distant] = engine['enemies']
    expect(target.health).toBe(115 - 62 - 42)
    expect(flying.shield).toBe(55 - 42)
    expect(flying.stunUntil).toBe(1.2)
    expect(target.slowUntil).toBe(0)
    expect(adjacent.health).toBe(115)
    expect(distant.health).toBe(115)
    expect(engine['projectiles'].map(p => p.source)).toEqual(['spongebob', 'spongebob_frost'])
    expect(engine.getSnapshot().stats.placed).toBe(5)
    engine.restart()
    expect(engine.getSnapshot().loadout).toEqual([...forms, 'krabs'])
    expect(engine.getSnapshot().unlockedDefenders).toEqual(loadSave().unlockedDefenders)
  })

  it('delivers real healing after a short flight, centered on the weakest nearby ally', () => {
    const engine = withProgress()
    const squad = ['spongebob_chef', 'spongebob', 'patrick', 'spongebob_frost']
    selectSquad(engine, squad)
    for (const [index, row, col] of [[0, 2, 1], [1, 1, 3], [2, 2, 4], [3, 2, 6]]) {
      engine.selectDefender(squad[index])
      engine['placeSelected'](row, col)
    }
    const [chef, target, nearby, far] = engine['defenders']
    engine['updateDefenders'](3)
    expect(engine['projectiles']).toHaveLength(0)
    target.health = 35
    nearby.health -= 10
    far.health = 1
    chef.health -= 20
    const before = engine.getSnapshot().resources
    engine['updateDefenders'](0.01)
    expect(engine['projectiles'][0].delivery).toMatchObject({ row: 1, col: 3 })
    engine['updateProjectiles'](0.26)
    expect(target.health).toBe(35)
    expect(engine['projectiles'][0].position.y).toBeGreaterThan(1.8)
    engine['updateProjectiles'](0.27)
    expect(target.health).toBe(90)
    expect(nearby.health).toBe(nearby.maxHealth)
    expect(chef.health).toBe(chef.maxHealth - 20)
    expect(far.health).toBe(1)
    expect(engine.getSnapshot().resources).toBe(before)
    expect(engine['resourcesOnBoard']).toHaveLength(0)
    engine['updateDefenders'](3.99)
    expect(engine['projectiles']).toHaveLength(0)
    engine['updateDefenders'](0.02)
    expect(engine['projectiles']).toHaveLength(1)
    engine.restart()
    expect(engine['projectiles']).toHaveLength(0)
    expect(engine.getDiagnostics().effects).toBe(0)
  })

  it('freezes only the impact zone, applies splash to shields and thaws after 1.2 seconds', () => {
    const engine = withProgress()
    selectSquad(engine, ['spongebob_frost'])
    engine.selectDefender('spongebob_frost')
    engine['placeSelected'](2, 7)
    engine['spawnEnemy']('anchovy', 2)
    engine['spawnEnemy']('wild_jelly', 1)
    engine['spawnEnemy']('anchovy', 0)
    const [direct, adjacent, far] = engine['enemies']
    engine['updateDefenders'](1.1)
    engine['updateProjectiles'](0.6)
    expect(direct.health).toBe(115 - 36)
    expect(adjacent.shield).toBe(55 - 18)
    expect(far.health).toBe(115)
    expect(direct.frozenUntil).toBe(1.2)
    expect(adjacent.frozenUntil).toBe(1.2)
    expect(far.frozenUntil).toBe(0)
    engine['elapsed'] = 1.19
    engine['updateEnemies'](0.02)
    expect(direct.position.x).toBe(ENEMY_SPAWN_X)
    expect(adjacent.position.x).toBe(ENEMY_SPAWN_X)
    expect(far.position.x).toBeLessThan(ENEMY_SPAWN_X)
    engine['elapsed'] = 1.21
    engine['updateEnemies'](0.02)
    expect(direct.position.x).toBeLessThan(ENEMY_SPAWN_X)
    expect(adjacent.position.x).toBeLessThan(ENEMY_SPAWN_X)
    expect(engine.describe().enemies.every(e => !e.stopped)).toBe(true)
  })

  it('unlocks one card per early stage and backfills missing cards once', () => {
    const engine = createGame()
    engine.startLevel(1)
    engine['finish'](true)
    expect(engine.getSave().unlockedDefenders).not.toContain('spongebob_frost')
    for (let i = 0; i < 2; i++) {
      engine.startLevel(2)
      engine['finish'](true)
      expect(engine.getSave().unlockedDefenders).toEqual(['spongebob', 'krabs', 'patrick', 'squidward'])
      expect(engine.getSnapshot().unlockId).toBe(i === 0 ? 'squidward' : '')
      expect(loadSave()).toEqual(engine.getSave())
    }
    const oldSave = { ...engine.getSave(), unlockedDefenders: ['spongebob', 'krabs', 'patrick'] }
    saved.set('bikini-defense-save', JSON.stringify(oldSave))
    expect(loadSave()).toEqual(engine.getSave())
    expect(writeSave(loadSave())).toBe(true)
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
    expect(chooseLoadout(ids, ['sandy_lab', 'unknown', 'sandy_lab'])[0]).toBe('sandy_lab')
  })

  it('holds battle until selection is confirmed and blocks bench residents', () => {
    const engine = withProgress()
    engine.startFree(CHALLENGE_LEVEL)
    expect(engine.getSnapshot().loadout).toEqual([])
    const original = chooseLoadout(DEFENDERS.map(d => d.id))
    engine.useSquad(original)
    engine.toggleLoadout('sandy_lab')
    expect(engine.getSnapshot().loadout).toEqual(original)
    engine.selectDefender('spongebob')
    engine['placeSelected'](2, 1)
    expect(engine.getDiagnostics().residents).toHaveLength(0)
    original.forEach(id => engine.toggleLoadout(id))
    engine.confirmLoadout()
    expect(engine.getSnapshot().phase).toBe('loadout')
    engine.toggleLoadout('spongebob')
    engine.confirmLoadout()
    engine.selectDefender('sandy_lab')
    expect(engine.getSnapshot().selectedDefenderId).toBe('')
    engine.restart()
    expect(engine.getSnapshot().loadout).toEqual(['spongebob'])
    engine.changeLoadout()
    expect(engine.getSnapshot().phase).toBe('loadout')
    expect(engine.getSnapshot().loadout[0]).toBe('spongebob')
  })

  it('requires selection in adventure once more than six residents are unlocked', () => {
    saved.set('bikini-defense-save', JSON.stringify({ highestUnlockedLevel: 8, unlockedDefenders: DEFENDERS.slice(0, 7).map(d => d.id) }))
    const engine = createGame()
    engine.startLevel(8)
    expect(engine.getSnapshot().phase).toBe('loadout')
    engine.toggleLoadout('sandy_lab')
    expect(engine.getSnapshot().loadout).not.toContain('sandy_lab')
    engine.returnToCampaign()
    expect(engine.getSnapshot().highestUnlockedLevel).toBe(8)
  })

  it('restores a valid adventure level after leaving challenge selection or results', () => {
    const engine = createGame()
    engine.startLevel(1)
    engine['finish'](true)
    const save = engine.getSave()
    engine.startFree(CHALLENGE_LEVEL)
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
    const idleOffset = resident.offset.clone()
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
    expect(resident.position).toMatchObject({ x: point.x, y: 0, z: point.z })
    engine['updateDefenders'](0.4)
    expect(resident.relocation).toBe(null)
    expect(resident.offset.distanceTo(idleOffset)).toBe(0)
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

describe('Hand-drawn board interactions', () => {
  it('enters all playable modes using only a Canvas 2D context', () => {
    const contexts = new Set<string>()
    const engine = createGame(kind => {
      contexts.add(kind)
      return kind === '2d' ? {} : null
    })
    engine.startLevel(1)
    engine.advanceTime(2300)
    engine.returnToCampaign()
    selectSquad(engine, ['spongebob'])
    engine.advanceTime(1000)
    engine.startFree(MARKET)
    engine.useSquad(['krabs','spongebob'])
    engine.confirmLoadout()
    engine.advanceTime(2300)
    expect(contexts).toEqual(new Set(['2d']))
    expect(Board.prototype.draw).toHaveBeenCalledTimes(3)
  })

  it('collects a burger on tap and removes a player deployment without a refund in free play', () => {
    const engine = createGame()
    engine.startFree(MARKET)
    engine.useSquad(['spongebob'])
    engine.confirmLoadout()
    engine.takeOver()
    const cell = engine.getDiagnostics().cells.find(c => c.row === 1 && c.col === 1)!
    engine.selectDefender('spongebob')
    engine['onClick']({clientX: cell.x, clientY: cell.y} as MouseEvent)
    expect(engine.getDiagnostics().residents).toHaveLength(1)
    const balance=MARKET.initialResources-cardCost(MARKET.id,'spongebob')
    engine.advanceTime(5100)
    const [burger] = engine.getDiagnostics().resources
    const pointer = {clientX: burger.x, clientY: burger.y}
    engine['onMove'](pointer as PointerEvent)
    expect(engine.getDiagnostics().resources).toHaveLength(1)
    engine['onClick'](pointer as MouseEvent)
    expect(engine.getSnapshot().resources).toBe(balance + 25)
    expect(engine.getDiagnostics().resources).toHaveLength(0)
    engine.toggleRetire()
    engine['onClick']({clientX: cell.x, clientY: cell.y} as MouseEvent)
    expect(engine.getDiagnostics().residents).toHaveLength(0)
    expect(engine.getSnapshot().resources).toBe(balance + 25)
  })

  it('starts the selected reef empty, freezes a live wave and restores the same draft on restart', () => {
    const engine = withProgress()
    const squad=['grill','spongebob','patrick','squidward']
    engine.startFree(MARKET)
    engine.useSquad(squad)
    engine.confirmLoadout()
    const start = engine.describe()
    expect(start).toMatchObject({
      mode: 'playing', art: 'hand-drawn', level: MARKET.name, resources: MARKET.initialResources,
      elapsed: 0, waiting: true, intro: 2.2, kills: 0,
    })
    expect(start.cards.map(c => c.id)).toEqual(squad)
    expect(start.residents).toHaveLength(0)
    expect(start.enemies).toHaveLength(0)
    expect(start.shots).toHaveLength(0)
    expect(start.burgers).toHaveLength(0)
    engine.advanceTime(1100)
    expect(engine.describe()).toMatchObject({
      waiting: true, intro: 1.1, elapsed: 0, residents: start.residents, enemies: start.enemies, shots: start.shots,
    })
    engine.advanceTime(1100)
    expect(engine.describe()).toMatchObject({waiting: false, intro: 0, elapsed: 0})
    engine.selectDefender('spongebob')
    engine['placeSelected'](2, 1)
    engine.advanceTime(14500)
    engine.setOverlayOpen(true)
    const frozen = engine.describe()
    expect(frozen.residents).toHaveLength(1)
    expect(frozen.enemies.length).toBeGreaterThan(0)
    engine.advanceTime(5000)
    expect(engine.describe()).toEqual(frozen)
    engine.setOverlayOpen(false)
    engine.advanceTime(500)
    expect(engine.getSnapshot().elapsed).toBeCloseTo(15)
    engine.restart()
    expect(engine.describe()).toEqual(start)
  })

  it('projects all 45 cells to their lanes and places residents in adjacent rows', () => {
    const engine = withProgress()
    selectSquad(engine, ['spongebob_chef', 'spongebob_jelly', 'spongebob'])
    const {cells} = engine.getDiagnostics()
    expect(cells).toHaveLength(45)
    for (let row = 0; row < 5; row++) {
      const lane = cells.filter(c => c.row === row)
      expect(lane).toHaveLength(9)
      expect(lane[0].y).toBeCloseTo(lane[8].y)
      expect(lane[8].x).toBeGreaterThan(lane[0].x)
    }
    expect(BOARD_WIDTH).toBeCloseTo(12.06)
    for (const [name, row] of [['spongebob_chef', 2], ['spongebob_jelly', 3], ['spongebob', 1]] as const) {
      const cell = cells.find(c => c.row === row && c.col === 2)!
      const mouse = { clientX: cell.x, clientY: cell.y }
      engine.selectDefender(name)
      engine['onMove'](mouse as PointerEvent)
      engine['onClick'](mouse as MouseEvent)
      expect(engine.getDiagnostics().residents).toContainEqual(expect.objectContaining({id: name, row, col: 2}))
    }
    expect(engine.getSnapshot().stats.placed).toBe(3)
  })

  it('fires toward a visible enemy on the same lane', () => {
    const engine = createGame()
    engine.startLevel(1)
    engine.selectDefender('spongebob')
    engine['placeSelected'](2, 2)
    engine['spawnEnemy']('anchovy', 2)
    expect(engine.getDiagnostics().enemies[0].x).toBe(ENEMY_SPAWN_X)
    engine['updateDefenders'](engine['defenders'][0].attackClock)
    const d = engine['defenders'][0], shot = engine['projectiles'][0]
    expect(shot.row).toBe(d.row)
    expect(shot.position.x).toBeGreaterThan(d.position.x)
    const from = shot.position.clone()
    engine['updateProjectiles'](0.1)
    expect(shot.position.x).toBeGreaterThan(from.x)
    expect(shot.position.z).toBeCloseTo(from.z)
  })
})

describe('Campaign compatibility', () => {
  it('resolves a full starter wave, freezes on pause, and distinguishes a breach from victory', () => {
    const engine = createGame()
    engine.startLevel(1)
    engine.takeOver()
    engine.togglePause()
    engine.advanceTime(10000)
    expect(engine.getSnapshot()).toMatchObject({ phase: 'paused', elapsed: 0 })
    engine.togglePause()
    engine.advanceTime(120000)
    expect(engine.getSnapshot()).toMatchObject({ phase: 'defeat', homeHealth: 0, highestUnlockedLevel: 1 })
    engine.restart()
    engine.selectDefender('spongebob')
    engine['placeSelected'](2, 2)
    engine.advanceTime(120000)
    expect(engine.getSnapshot()).toMatchObject({
      phase: 'victory', homeHealth: 1, highestUnlockedLevel: 2, stats: { defeated: LEVELS[0].enemyCount },
    })
  })

  it('sweeps one lane exactly once, including its first intruder', () => {
    const engine = createGame()
    engine.startLevel(1)
    engine.takeOver()
    engine.advanceTime(37000)
    expect(engine.describe().lifebuoys).toEqual([[2, 'rolling']])
    expect(engine.getSnapshot().stats.defeated).toBeGreaterThan(0)
    engine.advanceTime(3500)
    expect(engine.describe().lifebuoys).toEqual([[2, 'spent']])
    expect(engine.getSnapshot().phase).toBe('playing')
    engine.advanceTime(50000)
    expect(engine.getSnapshot().phase).toBe('defeat')
    engine.restart()
    expect(engine.describe().lifebuoys).toEqual([[2, 'ready']])
  })

  it('keeps only one final boss per boss battle', () => {
    for (const level of [LEVELS.at(-1)!, CHALLENGE_LEVEL]) {
      const wave = buildWave(level)
      expect(wave.filter(e => e.kind === 'plankton_scout')).toHaveLength(1)
      expect(wave.at(-1)?.kind).toBe('plankton_scout')
    }
  })

  const legacyKey = 'bikini-defense-3d-save'
  it('prefers newer progress after importing a previous release save', () => {
    saved.set(legacyKey, JSON.stringify({ highestUnlockedLevel: 5, completedLevels: [1, 2, 3, 4] }))
    const engine = createGame()
    expect(engine.getSave().highestUnlockedLevel).toBe(5)
    engine.resetProgress()
    expect(loadSave()).toEqual(engine.getSave())
    expect(loadSave().highestUnlockedLevel).toBe(1)
    expect(loadSave().completedLevels).toEqual([])
  })

  it('keeps old victories but grants only new campaign rewards, independently of slot two', () => {
    const primary = {
      highestUnlockedLevel: 15,
      completedLevels: Array.from({length: 15}, (_, i) => i + 1),
      unlockedDefenders: ['spongebob', 'spongebob_chef', 'squidward_conductor'],
      seenEnemies: ['plankton_scout'],
    }
    saved.set(legacyKey, JSON.stringify(primary))
    const engine = createGame()
    const imported = engine.getSave()
    expect(imported.highestUnlockedLevel).toBe(16)
    expect(imported.completedLevels).toEqual(primary.completedLevels)
    expect(imported.unlockedDefenders).toEqual(expect.arrayContaining(['krabs','patrick','sandy','spongebob_chef']))
    expect(imported.unlockedDefenders).not.toContain('squidward_conductor')
    engine.switchStory()
    expect(engine.storySlot).toBe(2)
    expect(engine.getSave().unlockedDefenders).toEqual(['spongebob', 'krabs'])
    expect(engine.getSave().seenEnemies).toEqual([])
    engine.startLevel(1)
    engine.switchStory()
    expect(engine.storySlot).toBe(2)
    engine['finish'](true)
    engine.returnToCampaign()
    engine.switchStory()
    expect(engine.storySlot).toBe(1)
    expect(engine.getSave()).toEqual(imported)
    expect(loadSave('bikini-defense-save-2').completedLevels).toEqual([1])
    expect(JSON.parse(saved.get(legacyKey)!)).toEqual(primary)
  })

  it('starts untouched 2.0 profiles with the shooter and burger producer', () => {
    saved.set('bikini-defense-save', JSON.stringify({ highestUnlockedLevel: 1, unlockedDefenders: ['spongebob', 'spongebob_chef'] }))
    expect(loadSave().unlockedDefenders).toEqual(['spongebob', 'krabs'])
  })

  it('translates old opponent names but does not turn legacy card aliases into rewards', () => {
    saved.set(legacyKey,JSON.stringify({
      highestUnlockedLevel:11, completedLevels:[2,6,9],
      unlockedDefenders:['karen','gary','clam','patrick_snow','ray','urchin','drummer','lantern'],
      seenEnemies:['shell_crab','anchovy_king','drummer','karen_mobile','clam','diver','eel_raider']
    }))
    const save=loadSave()
    expect(save.highestUnlockedLevel).toBe(11)
    expect(save.completedLevels).toEqual([2,6,9])
    expect(save.unlockedDefenders).toEqual(['spongebob','krabs','squidward','spongebob_jelly'])
    expect(save.unlockedDefenders).not.toContain('karen_mobile')
    expect(save.seenEnemies).toEqual(['sponge_robot','plankton_scout','karen_mobile','plankton','man_ray'])
    expect(save.unlockedDefenders).not.toContain('patrick_snow')
    expect(writeSave(save)).toBe(true)
    expect(loadSave()).toEqual(save)
  })

  it('sanitizes old or malformed data and tolerates unavailable storage', () => {
    saved.set('bikini-defense-save', JSON.stringify({ highestUnlockedLevel: 3.4, completedLevels: [1, 1, 22, '2'], unlockedDefenders: ['krabs', 'unknown'], seenEnemies: [null, 'anchovy'] }))
    expect(loadSave()).toEqual({ highestUnlockedLevel: 3, completedLevels: [1], unlockedDefenders: ['spongebob', 'krabs', 'patrick'], seenEnemies: ['anchovy'] })
    vi.stubGlobal('localStorage', { getItem() { throw new Error('unavailable') }, setItem() { throw new Error('full') } })
    expect(writeSave(loadSave())).toBe(false)
    expect(loadSave().highestUnlockedLevel).toBe(1)
  })
})

describe('Recruitment across modes',()=>{
  it('rebuilds every reward boundary, even if a legacy profile claims to own all cards',()=>{
    const all = DEFENDERS.map(d=>d.id)
    const earned = ['spongebob','krabs']
    for(const level of LEVELS){
      saved.set('bikini-defense-save',JSON.stringify({
        highestUnlockedLevel:level.id, completedLevels:LEVELS.slice(0,level.id-1).map(l=>l.id),unlockedDefenders:all,
      }))
      expect(loadSave().unlockedDefenders).toEqual(earned)
      if(level.rewardDefender)earned.push(level.rewardDefender)
    }
    expect(new Set(earned)).toEqual(new Set(all))
  })

  it('requires an actual stage 25 victory and rejects frost across every selection path until then',()=>{
    const engine=withProgress(24)
    const frost='spongebob_frost'
    engine.startFree(CHALLENGE_LEVEL)
    engine.toggleLoadout(frost)
    engine.useSquad(['spongebob',frost])
    engine.confirmLoadout()
    expect(engine.getSnapshot()).toMatchObject({phase:'loadout',loadout:[]})
    engine.startLevel(25)
    engine.useSquad(['spongebob'])
    engine.confirmLoadout()
    engine['finish'](false)
    expect(engine.getSave().unlockedDefenders).not.toContain(frost)
    engine.restart()
    engine['finish'](true)
    expect(engine.getSnapshot().unlockId).toBe(frost)
    expect(loadSave().unlockedDefenders).toContain(frost)
    engine.startFree(CHALLENGE_LEVEL)
    engine.useSquad([frost])
    engine.confirmLoadout()
    expect(engine.getSnapshot().loadout).toEqual([frost])
    engine.returnToCampaign()
    engine.switchStory()
    engine.startFree(CHALLENGE_LEVEL)
    engine.toggleLoadout(frost)
    expect(engine.getSnapshot()).toMatchObject({loadout:[],eligibleResidents:['spongebob','krabs']})
  })

  it.each([0,1,2,16,17])('allows only earned cards in free play and its re-draft after %i wins',wins=>{
    const engine=withProgress(wins)
    const before=engine.getSave()
    engine.startFree(MARKET)
    for (const id of ['spongebob','krabs','grill','squidward','patrick']) engine.toggleLoadout(id)
    engine.confirmLoadout()
    const start=engine.describe()
    expect(start.mode).toBe('playing')
    expect(start.residents).toHaveLength(0)
    expect(start.cards.every(({id})=>before.unlockedDefenders.includes(id))).toBe(true)
    expect(start.cards.some(c=>c.id==='grill')).toBe(wins>=17)
    expect(start.cards.some(c=>c.id==='squidward')).toBe(wins>=2)
    expect(start.cards.some(c=>c.id==='patrick')).toBe(wins>=1)
    engine.restart()
    engine.changeLoadout()
    expect(engine.getSnapshot().loadout).toEqual(start.cards.map(c=>c.id))
    expect(engine.getSave()).toEqual(before)
  })
})

it('plays every adventure stage from a fresh in-memory save through game controls', () => {
  const e = createGame()
  expect(e.getSave().completedLevels).toEqual([])
  const arrivals = vi.spyOn(e as unknown as { spawnEnemy(kind:string, row:number):void }, 'spawnEnemy')
  // Decide once per second from visible enemies, deployed residents and available resources.
  for (const level of LEVELS) {
    arrivals.mockClear()
    e.startLevel(level.id)
    const before = e.getSnapshot()
    if (before.phase === 'loadout') {
      const roster = ['spongebob', 'krabs', 'spongebob_karate','spongebob_frost','spongebob_jelly','patrick']
        .filter(id => before.unlockedDefenders.includes(id))
      e.useSquad(roster)
      e.confirmLoadout()
    }
    e.takeOver()
    const start = e.getSnapshot()
    expect(start.levelId).toBe(level.id)
    expect(start.phase).toBe('playing')
    expect(start.resources).toBe(level.initialResources)
    expect(start.loadout.every(id => before.unlockedDefenders.includes(id))).toBe(true)
    const cells = e.getDiagnostics().cells
    for (let tick=0; tick<340; tick++) {
      const diag = e.getDiagnostics()
      if (diag.snapshot.phase !== 'playing') break
      for (const r of diag.resources) {
        if (r.x>=0 && r.x<1440 && r.y>130 && r.y<630) e['onMove']({clientX:r.x,clientY:r.y} as PointerEvent)
      }
      const snap = e.getSnapshot()
      const board = diag.residents
      const at = (row,col) => board.find(d=>d.row===row&&d.col===col)
      const wave = diag.enemies.slice().sort((a,b)=>a.x-b.x)
      const lanes = [...new Set([...wave.map(x=>x.row), ...level.activeRows])]
      const missing = lanes.filter(row=>!at(row,1))
      const can = id => snap.loadout.includes(id) && snap.cooldowns[id]===0 && snap.resources >= DEFENDER_MAP[id].cost
      const choices: Array<{ id: string; row: number; col: number }> = []
      const option=(id,row,col)=>{if(row!==undefined && can(id) && !at(row,col)) choices.push({id,row,col})}
      if (level.special === 'boss') {
        const armored = lanes.find(row=>wave.some(x=>x.row===row && x.health+x.shield>210 && x.x<7.3 && !['wild_jelly','dirty_bubble_air','man_ray'].includes(x.id)) && !at(row,5))
        option('spongebob_karate',armored,5)
        if (wave.length>=2 && !board.some(d=>d.id==='spongebob_jelly')) {
          option('spongebob_jelly',1,6)
        }
      }
      if (tick>0) option('spongebob',missing[0],1)
      if (!missing.length || snap.resources>=150 || tick===0 || missing.every(row=>!wave.some(x=>x.row===row && x.x<5))) {
        option('krabs', lanes.find(row=>!at(row,0)), 0)
      }
      if (missing.length===0) {
        const urgent = lanes.find(row=>wave.some(x=>x.row===row && x.health+x.shield>230 && x.x<5.6 && !['wild_jelly','dirty_bubble_air','man_ray'].includes(x.id)) && !at(row,5))
        option('spongebob_karate',urgent,5)
        option('spongebob',lanes.find(row=>!at(row,2)),2)
        option('spongebob',lanes.find(row=>!at(row,4)),4)
        option('spongebob_frost',lanes.find(row=>!at(row,3)),3)
        option('spongebob_jelly',[1,3].find(row=>!at(row,6)),6)
        option('spongebob_karate',lanes.find(row=>!at(row,5)),5)
      }
      if (choices.length) {
        const {id,row,col}=choices[0]
        e.selectDefender(id)
        const cell = cells.find(c=>c.row===row&&c.col===col)
        e['onClick']({clientX:cell.x,clientY:cell.y} as MouseEvent)
        expect(e.getSnapshot().stats.placed).toBe(snap.stats.placed+1)
        expect(e.getSnapshot().resources).toBeGreaterThanOrEqual(0)

      }
      e.advanceTime(1000)
    }
    const end=e.getSnapshot()
    expect(end.phase, level.name).toBe('victory')
    const splitters = buildWave(level).filter(event=>event.kind==='plankton_family').length
    // The rescue vehicle removes a family intact. Only families defeated
    // by attacks split, so count the actual children in addition to the wave.
    const children = arrivals.mock.calls.filter(([id])=>id==='plankton_cousin').length
    expect(children%2).toBe(0)
    expect(children).toBeLessThanOrEqual(2*splitters)
    expect(end.stats.defeated,level.name).toBe(level.enemyCount+children)
    expect(end.completedLevels).toEqual(LEVELS.slice(0,level.id).map(l=>l.id))
    expect(loadSave()).toEqual(e.getSave())
    expect(end.unlockId).toBe(level.rewardDefender)
    const gained = level.rewardDefender ? [level.rewardDefender] : []
    expect(end.unlockedDefenders).toEqual([...before.unlockedDefenders, ...gained])
  }
  expect(e.getSave().unlockedDefenders).toHaveLength(24)
  expect(e.getSave().seenEnemies).toHaveLength(18)
  expect(e.getSave().highestUnlockedLevel).toBe(LEVELS.length)
}, 20000)
