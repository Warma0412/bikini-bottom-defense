import * as THREE from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { BOARD_LEFT, BOARD_TOP, BOARD_WIDTH, BOARD_CENTER_Z, ENEMY_SPAWN_X, ENEMY_EXIT_X, CELL_X, CELL_Z, COLS, ROWS, RESIDENT_SLOTS, RESIDENT_FACING, DEFENDERS, DEFENDER_MAP, ENEMY_MAP, LEVELS, CHALLENGE_LEVEL, buildWave, cellWorld, chooseLoadout, isValidLoadout, defaultSave, loadSave, writeSave } from './data'
import { createBurgerModel, createDefenderModel, createEnemyModel, disposeObject, setOpacity } from './models'
import { buildEnvironment } from './environment'
import { CombatEffects } from './effects'
import { ATTACK_DURATION, animateResident, animateEnemyParts, muzzlePosition, jointDiagnostics } from './motion'
import { GameAudio } from '../game/audio'
import type { DefenderUnit, EnemyUnit, GameMode, GameSnapshot, LevelConfig, ProjectileUnit, ResourceUnit } from './types'

const UP = new THREE.Vector3(0, 1, 0)
const atHead = (position: THREE.Vector3) => position.clone().add(new THREE.Vector3(0, 0.88, 0))

export class ThreeGame {
  private renderer: THREE.WebGLRenderer
  private scene = new THREE.Scene()
  private camera = new THREE.OrthographicCamera(-8, 8, 5, -5, 0.1, 80)
  private environment = buildEnvironment()
  private entities = new THREE.Group()
  private lobby = new THREE.Group()
  private effects = new CombatEffects()
  private composer: EffectComposer
  private bloom: UnrealBloomPass
  private audio = new GameAudio()
  private ray = new THREE.Raycaster()
  private pointer = new THREE.Vector2()
  private ground = new THREE.Plane(UP, 0)
  private ghost: THREE.Group | null = null
  private hover = new THREE.Mesh(new THREE.PlaneGeometry(CELL_X * 0.94, CELL_Z * 0.94), new THREE.MeshBasicMaterial({ color: 0xf8e394, transparent: true, opacity: 0.45, depthWrite: false }))
  private sourceMarker = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.47, 32), new THREE.MeshBasicMaterial({ color: 0x41c3ad, transparent: true, opacity: 0.9, depthWrite: false }))
  private pointerInside = false
  private hoverCell: { row: number; col: number } | null = null
  private resizeObserver: ResizeObserver
  private frameId = 0
  private lastTime = performance.now()
  private notifyClock = 0
  private visualTime = 0
  private disposed = false
  private postEnabled = true
  private cameraView: 'tactical' | 'close' | 'wide' = 'tactical'
  private phase: GameSnapshot['phase'] = 'campaign'
  private mode: GameMode = 'adventure'
  private level = LEVELS[0]
  private save = loadSave()
  private storageAvailable = true
  private resources = 200
  private homeHealth = 5
  private elapsed = 0
  private speed = 1
  private migrating = false
  private movingResidentId: number | null = null
  private loadout: string[] = ['spongebob']
  private previousLoadouts: Record<GameMode, string[]> = { adventure: [], challenge: [] }
  private selection = ''
  private cooldowns: Record<string, number> = {}
  private resourceClock = 3.8
  private wave = buildWave(this.level)
  private spawnIndex = 0
  private nextId = 1
  private toast = ''
  private toastClock = 0
  private unlockId = ''
  private stats = { defeated: 0, collected: 0, placed: 0 }
  private defenders: DefenderUnit[] = []
  private enemies: EnemyUnit[] = []
  private projectiles: ProjectileUnit[] = []
  private resourcesOnBoard: ResourceUnit[] = []
  private hudOccluded = false

  constructor(private canvas: HTMLCanvasElement, private listener: (snapshot: GameSnapshot) => void) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false })
    this.renderer.info.autoReset = false
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFShadowMap
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.05
    this.scene.background = new THREE.Color(0x68bec2)
    this.scene.fog = new THREE.Fog(0x68bec2, 33, 68)
    this.scene.add(this.environment.root, this.entities, this.lobby, this.effects.root, this.hover, this.sourceMarker)
    this.sourceMarker.rotation.x = -Math.PI / 2
    this.sourceMarker.visible = false
    this.hover.rotation.x = -Math.PI / 2
    this.hover.visible = false
    this.hover.position.y = 0.02
    this.composer = new EffectComposer(this.renderer)
    this.bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.14, 0.2, 1.1)
    this.composer.addPass(new RenderPass(this.scene, this.camera))
    this.composer.addPass(this.bloom)
    this.composer.addPass(new OutputPass())
    this.buildLobby()
    this.resizeObserver = new ResizeObserver(this.resize)
    this.resizeObserver.observe(canvas)
    this.resize()
    canvas.addEventListener('pointermove', this.onMove)
    canvas.addEventListener('pointerleave', this.onLeave)
    canvas.addEventListener('click', this.onClick)
    canvas.addEventListener('contextmenu', this.onContextMenu)
    document.addEventListener('visibilitychange', this.onVisibility)
    this.notify()
    this.frameId = requestAnimationFrame(this.frame)
  }

  private buildLobby() {
    const placements = [['spongebob', 0, 2], ['patrick', 1, 4], ['sandy', 2, 2], ['krabs', 3, 3], ['squidward', 4, 2], ['gary', 4, 5], ['jellyfish', 0, 5]] as const
    for (const [id, row, col] of placements) {
      const model = createDefenderModel(DEFENDER_MAP[id])
      const p = cellWorld(row, col)
      model.position.set(p.x, 0, p.z)
      model.rotation.y = 0.12
      this.lobby.add(model)
    }
    for (const [index, row] of [0, 2, 4].entries()) {
      const model = createEnemyModel(ENEMY_MAP[['anchovy', 'puffer_bandit', 'shell_crab'][index]])
      model.position.set(4.6 + index * 0.18, 0, cellWorld(row, 0).z)
      this.lobby.add(model)
    }
  }

  private resize = () => {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight
    if (!w || !h || this.disposed) return
    const aspect = w / h
    const zoom = this.cameraView === 'close' ? 0.91 : this.cameraView === 'wide' ? 1.1 : 1
    const halfHeight = Math.max(4.3, (BOARD_WIDTH + 4.6) / (2 * aspect)) * zoom
    const centerX = BOARD_LEFT + BOARD_WIDTH / 2 - 0.5
    Object.assign(this.camera, { left: -halfHeight * aspect, right: halfHeight * aspect, top: halfHeight, bottom: -halfHeight })
    this.camera.position.set(centerX, 14.8, 12.8)
    this.camera.lookAt(centerX, 0.2, BOARD_CENTER_Z)
    this.camera.updateProjectionMatrix()
    this.camera.updateMatrixWorld()
    this.renderer.setSize(w, h, false)
    this.composer.setSize(w, h)
    this.pointerInside = false
    this.hoverCell = null
    this.refreshPreview()
  }

  private frame = (time: number) => {
    if (this.disposed) return
    const dt = Math.min(0.12, Math.max(0, (time - this.lastTime) / 1000))
    this.lastTime = time
    if (this.phase === 'playing' && !this.hudOccluded) {
      let remaining = dt * this.speed
      while (remaining > 0 && this.phase === 'playing') {
        const step = Math.min(1 / 45, remaining)
        this.update(step)
        remaining -= step
      }
    }
    if (!this.hudOccluded && (this.phase === 'playing' || this.phase === 'campaign')) {
      this.visualTime += dt
      this.environment.animate(this.visualTime)
    }
    if (this.phase === 'campaign' && !this.hudOccluded) this.lobby.children.forEach((model, index) => {
      model.position.y = Math.sin(this.visualTime * 1.8 + index) * 0.025
      const id = model.name.replace('resident:', '')
      if (DEFENDER_MAP[id]) animateResident(model as THREE.Group, DEFENDER_MAP[id], this.visualTime + index, 0, 0)
      else animateEnemyParts(model as THREE.Group, this.visualTime + index, 0, false)
    })
    this.scene.updateMatrixWorld()
    if (this.pointerInside && this.phase === 'playing' && !this.hudOccluded) this.collectHoveredResource()
    this.renderer.info.reset()
    if (this.postEnabled) this.composer.render()
    else this.renderer.render(this.scene, this.camera)
    this.notifyClock += dt
    if (this.notifyClock > 0.12) { this.notifyClock = 0; this.notify() }
    this.frameId = requestAnimationFrame(this.frame)
  }

  private onVisibility = () => {
    if (document.hidden && this.phase === 'playing') this.togglePause()
    this.lastTime = performance.now()
  }

  private setPointer(event: MouseEvent) {
    const rect = this.canvas.getBoundingClientRect()
    this.pointer.set((event.clientX - rect.left) / rect.width * 2 - 1, -(event.clientY - rect.top) / rect.height * 2 + 1)
    this.ray.setFromCamera(this.pointer, this.camera)
  }

  private cellUnderPointer() {
    const point = this.ray.ray.intersectPlane(this.ground, new THREE.Vector3())
    if (!point) return null
    const col = Math.floor((point.x - BOARD_LEFT) / CELL_X), row = Math.floor((point.z - BOARD_TOP) / CELL_Z)
    return row >= 0 && row < ROWS && col >= 0 && col < COLS ? { row, col } : null
  }

  private onMove = (event: PointerEvent) => {
    this.pointerInside = true
    this.setPointer(event)
    this.hoverCell = this.cellUnderPointer()
    this.refreshPreview()
    if (this.phase === 'playing' && !this.hudOccluded) this.collectHoveredResource()
  }

  private onLeave = () => {
    this.pointerInside = false
    this.hoverCell = null
    this.refreshPreview()
  }

  private onClick = (event: MouseEvent) => {
    if (this.phase !== 'playing' || this.hudOccluded) return
    this.setPointer(event)
    if (!this.migrating && this.collectHoveredResource()) return
    const cell = this.cellUnderPointer()
    if (this.migrating && this.movingResidentId === null) {
      this.scene.updateMatrixWorld(true)
      const hits = this.ray.intersectObjects(this.defenders.map(d => d.visual), true)
      const hit = hits[0]?.object
      const resident = hit && this.defenders.find(d => {
        let object: THREE.Object3D | null = hit
        while (object) { if (object === d.visual) return true; object = object.parent }
        return false
      })
      if (resident) { this.pickResident(resident); return }
    }
    if (!cell) return
    if (this.migrating) this.relocateAt(cell.row, cell.col)
    else this.placeSelected(cell.row, cell.col)
  }

  private onContextMenu = (event: MouseEvent) => { event.preventDefault(); this.clearSelection() }

  private refreshPreview() {
    this.sourceMarker.visible = this.movingResidentId !== null && this.phase === 'playing' && !this.hudOccluded
    const cell = this.hoverCell
    const valid = cell && this.phase === 'playing' && !this.hudOccluded && this.level.activeRows.includes(cell.row) && (this.selection || this.migrating)
    this.hover.visible = !!valid
    if (this.ghost) this.ghost.visible = !!valid
    if (!valid || !cell) return
    const point = cellWorld(cell.row, cell.col)
    this.hover.position.set(point.x, 0.017, point.z)
    const occupied = this.defenders.some(d => d.row === cell.row && d.col === cell.col)
    this.hover.material.color.setHex(occupied ? 0xf2917d : this.migrating ? 0x7fdcca : 0xfbed9a)
    if (this.ghost) { this.ghost.position.set(point.x, 0, point.z); this.ghost.visible = !occupied }
  }

  private pickResident(resident: DefenderUnit) {
    if (resident.relocation) return
    this.movingResidentId = resident.id
    this.sourceMarker.position.copy(resident.group.position).setY(0.026)
    this.createGhost(resident.kind)
    this.setToast(`${DEFENDER_MAP[resident.kind].name} · 迁移中`)
    this.refreshPreview()
  }

  private relocateAt(row: number, col: number) {
    if (this.phase !== 'playing' || this.hudOccluded || !this.migrating) return
    if (col < 0 || col >= COLS || !this.level.activeRows.includes(row)) return
    const occupant = this.defenders.find(d => d.row === row && d.col === col)
    if (this.movingResidentId === null) {
      if (occupant) this.pickResident(occupant)
      return
    }
    const resident = this.defenders.find(d => d.id === this.movingResidentId)
    if (!resident) { this.clearSelection(); return }
    if (occupant === resident) { this.clearSelection(); return }
    if (occupant) { this.setToast('目标位置已有居民'); return }
    const destination = cellWorld(row, col)
    const offset = resident.group.position.clone().sub(new THREE.Vector3(destination.x, 0, destination.z))
    resident.row = row
    resident.col = col
    resident.group.position.set(destination.x, 0, destination.z)
    resident.visual.position.copy(offset)
    resident.relocation = { offset, elapsed: 0 }
    this.effects.ring(resident.group.position.clone().setY(0.05), 0x86d7bd, 0.6)
    this.audio.play('place')
    this.clearSelection()
  }

  private update(dt: number) {
    this.elapsed += dt
    this.toastClock = Math.max(0, this.toastClock - dt)
    if (!this.toastClock) this.toast = ''
    for (const id of Object.keys(this.cooldowns)) this.cooldowns[id] = Math.max(0, this.cooldowns[id] - dt)
    while (this.spawnIndex < this.wave.length && this.wave[this.spawnIndex].at <= this.elapsed) {
      const event = this.wave[this.spawnIndex++]
      this.spawnEnemy(event.kind, event.row)
    }
    this.updateDefenders(dt)
    this.updateEnemies(dt)
    this.updateProjectiles(dt)
    this.updateResources(dt)
    this.effects.update(dt)
    if (this.homeHealth <= 0) this.finish(false)
    else if (this.spawnIndex === this.wave.length && this.enemies.length === 0 && this.elapsed > 8) this.finish(true)
  }

  private updateDefenders(dt: number) {
    for (const d of this.defenders) {
      const c = DEFENDER_MAP[d.kind]
      d.age += dt
      d.hurt = Math.max(0, d.hurt - dt)
      d.attackPulse = Math.max(0, d.attackPulse - dt)
      const spawn = Math.min(1, d.age / 0.3)
      d.group.scale.setScalar(Math.max(0.01, spawn + Math.sin(spawn * Math.PI) * 0.1))
      d.visual.rotation.y = RESIDENT_FACING
      d.visual.position.set(0, c.family === 'jelly' ? 0.03 + Math.sin(this.elapsed * 3 + d.id) * 0.025 : 0, 0)
      const action = animateResident(d.visual, c, this.elapsed + d.id, d.attackPulse, d.hurt, !!d.relocation)
      d.visual.position.x += action * (c.ability === 'melee' ? 0.15 : -0.035)
      this.updateHealth(d.group, d.health / d.maxHealth)
      if (d.relocation) {
        d.relocation.elapsed = Math.min(0.4, d.relocation.elapsed + dt)
        const t = d.relocation.elapsed / 0.4
        const ease = t * t * (3 - 2 * t)
        d.visual.position.copy(d.relocation.offset).multiplyScalar(1 - ease)
        d.visual.position.y = Math.sin(t * Math.PI) * 0.35
        if (t === 1) { d.visual.position.set(0, 0, 0); d.relocation = null }
        continue
      }
      d.attackClock -= dt
      if (c.ability === 'produce') {
        d.produceClock -= dt
        if (d.produceClock <= 0) {
          d.produceClock = c.interval
          d.attackPulse = ATTACK_DURATION
          this.spawnResource(d.group.position.clone().add(new THREE.Vector3(0.35, 1.5, 0.25)))
          this.effects.ring(d.group.position.clone().setY(0.05), 0xf2d262, 0.5)
        }
        continue
      }
      if (c.ability === 'block' || d.attackClock > 0) continue
      const x = d.group.position.x
      const direct = ['melee', 'slow', 'trap', 'laser', 'lightning'].includes(c.ability)
      const targets = this.enemies.filter(e => {
        if (e.health <= 0 || e.group.position.x < x - 0.25) return false
        const distance = e.group.position.distanceTo(d.group.position)
        if (c.ability === 'lightning') return Math.abs(e.row - d.row) <= 1 && distance < 6
        if (c.ability === 'laser') return Math.abs(e.row - d.row) <= 1 && distance < 8
        if (c.ability === 'trap') return e.row === d.row && distance < 1.65 && ENEMY_MAP[e.kind].movement !== 'flying'
        if (c.ability === 'melee' || c.ability === 'slow') return e.row === d.row && distance < 1.2 && ENEMY_MAP[e.kind].movement !== 'flying'
        return e.row === d.row
      }).sort((a, b) => a.group.position.x - b.group.position.x)
      if (!targets.length) continue
      d.attackClock = c.interval
      d.attackPulse = ATTACK_DURATION
      if (!direct) { this.spawnProjectile(d); continue }
      const chosen = targets.slice(0, c.ability === 'lightning' ? 4 : c.ability === 'laser' ? 3 : c.ability === 'trap' ? 8 : 1)
      let origin = muzzlePosition(d.visual)
      for (const enemy of chosen) {
        if (c.ability === 'laser' || c.ability === 'lightning') {
          this.effects.beam(origin, atHead(enemy.group.position), c.accent, c.ability === 'lightning')
          if (c.ability === 'lightning') origin = atHead(enemy.group.position)
        } else this.effects.ring(enemy.group.position.clone().setY(0.07), c.accent, c.ability === 'trap' ? 1.1 : 0.5)
        if (c.ability === 'slow' || c.ability === 'lightning') enemy.slowUntil = this.elapsed + 1.5
        this.damageEnemy(enemy, c.damage)
      }
    }
  }

  private updateEnemies(dt: number) {
    for (const e of [...this.enemies]) {
      const c = ENEMY_MAP[e.kind]
      e.attackClock -= dt
      e.attackPulse = Math.max(0, e.attackPulse - dt)
      e.hurt = Math.max(0, e.hurt - dt)
      const flying = c.movement === 'flying'
      e.visual.position.y = (flying ? 0.55 : 0) + Math.sin(this.elapsed * 4 + e.id) * (flying ? 0.07 : 0.025)
      e.visual.rotation.z = e.hurt ? Math.sin(e.hurt * 60) * 0.11 : Math.sin(this.elapsed * 3 + e.id) * 0.025
      e.visual.position.x = -Math.sin(e.attackPulse / 0.35 * Math.PI) * 0.12
      animateEnemyParts(e.visual, this.elapsed + e.id, e.attackPulse, e.stunUntil > this.elapsed)
      this.updateHealth(e.group, (e.health + e.shield) / (e.maxHealth + e.maxShield))
      if (e.stunUntil > this.elapsed) continue
      if (c.movement === 'laneShift' && !e.shifted && e.group.position.x < 1.9 && this.level.activeRows.length > 1) {
        const rows = this.level.activeRows, index = rows.indexOf(e.row)
        e.row = rows[index + (index === rows.length - 1 ? -1 : 1)]
        e.shifted = true
      }
      const targetZ = cellWorld(e.row, 0).z + (c.movement === 'zigzag' ? Math.sin(this.elapsed * 3 + e.id) * 0.14 : 0)
      e.group.position.z = THREE.MathUtils.damp(e.group.position.z, targetZ, 6, dt)
      const defender = !flying ? this.defenders.filter(d => !d.relocation && d.row === e.row && e.group.position.x - d.group.position.x > -0.35 && e.group.position.x - d.group.position.x < (c.movement === 'ranged' ? 2.8 : 0.68)).sort((a, b) => b.col - a.col)[0] : undefined
      if (defender) {
        e.charged = true
        if (e.attackClock <= 0) {
          e.attackClock = c.interval
          e.attackPulse = 0.35
          defender.health -= c.damage
          defender.hurt = 0.18
          if (c.movement === 'ranged') this.effects.beam(atHead(e.group.position), atHead(defender.group.position), 0xe0d879, true)
          this.effects.burst(atHead(defender.group.position), 0xf6b57d, 5, -1)
          if (defender.kind === 'patrick' && (e.id + Math.floor(this.elapsed)) % 3 === 0) e.stunUntil = this.elapsed + 0.7
          if (defender.health <= 0) this.removeDefender(defender)
        }
      } else {
        e.group.position.x -= c.speed * (e.slowUntil > this.elapsed ? 0.5 : 1) * (c.movement === 'charge' && !e.charged ? 2.2 : 1) * dt
        if (e.group.position.x < ENEMY_EXIT_X) {
          this.removeEnemy(e, false)
          this.homeHealth--
          this.audio.play('alert')
          this.setToast('有海怪突破防线')
        }
      }
    }
  }

  private spawnProjectile(d: DefenderUnit) {
    const c = DEFENDER_MAP[d.kind]
    const isRing = ['pierce', 'sonic', 'knockback'].includes(c.ability)
    const geometry = isRing ? new THREE.TorusGeometry(c.ability === 'sonic' ? 0.29 : 0.2, 0.038, 6, 24) : c.ability === 'splash' ? new THREE.ConeGeometry(0.12, 0.45, 12) : new THREE.SphereGeometry(0.13, 14, 10)
    const material = new THREE.MeshStandardMaterial({ color: c.accent, emissive: c.accent, emissiveIntensity: 0.45, roughness: 0.18, transparent: true, opacity: isRing ? 0.85 : 0.8 })
    const mesh = new THREE.Mesh(geometry, material)
    mesh.position.copy(muzzlePosition(d.visual))
    mesh.userData.origin = mesh.position.clone()
    if (isRing) mesh.rotation.y = Math.PI / 2
    if (c.ability === 'splash') mesh.rotation.z = -Math.PI / 2
    this.entities.add(mesh)
    this.projectiles.push({ id: this.nextId++, source: c.id, row: d.row, damage: c.damage, speed: c.ability === 'sonic' ? 5.2 : 4.1, hitsLeft: c.ability === 'pierce' ? 2 : c.ability === 'sonic' ? 5 : c.ability === 'knockback' ? 3 : 1, radius: c.ability === 'splash' ? 1.65 : 0.3, hitIds: new Set(), mesh })
  }

  private updateProjectiles(dt: number) {
    for (const p of [...this.projectiles]) {
      const c = DEFENDER_MAP[p.source], previousX = p.mesh.position.x
      p.mesh.position.x += p.speed * dt
      p.mesh.userData.trail = (p.mesh.userData.trail ?? 0) + dt
      if (p.mesh.userData.trail > 0.11) {
        p.mesh.userData.trail = 0
        this.effects.burst(p.mesh.position, c.ability === 'splash' ? 0xf3975b : c.accent, 1, 0.4)
      }
      const hits = this.enemies.filter(e => e.row === p.row && !p.hitIds.has(e.id) && e.group.position.x >= previousX - 0.35 && e.group.position.x <= p.mesh.position.x + 0.35).sort((a, b) => a.group.position.x - b.group.position.x)
      for (const enemy of hits) {
        if (p.hitsLeft <= 0) break
        const impact = enemy.group.position.clone()
        p.hitIds.add(enemy.id)
        if (c.ability === 'pierce') enemy.slowUntil = this.elapsed + 1.2
        if (c.ability === 'knockback') { enemy.group.position.x = Math.min(ENEMY_SPAWN_X + 0.3, enemy.group.position.x + 0.65); enemy.charged = true }
        this.damageEnemy(enemy, p.damage)
        if (c.ability === 'splash') {
          const nearby = this.enemies.filter(e => e !== enemy && e.group.position.distanceTo(impact) < p.radius)
          nearby.forEach(e => this.damageEnemy(e, p.damage * 0.55))
          this.effects.ring(impact.setY(0.05), 0xf6a455, p.radius)
        } else this.effects.ring(atHead(impact), c.accent, 0.3, true)
        p.hitsLeft--
      }
      if (!p.hitsLeft || p.mesh.position.x > ENEMY_SPAWN_X + 1.1) this.removeProjectile(p)
    }
  }

  private updateResources(dt: number) {
    this.resourceClock -= dt
    if (this.resourceClock <= 0) {
      this.resourceClock = this.level.special === 'bounty' ? 4.2 : 7.8
      const row = this.level.activeRows[this.nextId % this.level.activeRows.length]
      const point = cellWorld(row, 1 + this.nextId * 3 % 7)
      this.spawnResource(new THREE.Vector3(point.x, 3.4, point.z))
    }
    for (const r of [...this.resourcesOnBoard]) {
      r.age += dt
      r.group.position.lerp(r.target, 1 - Math.exp(-3.5 * dt))
      r.group.position.y = THREE.MathUtils.damp(r.group.position.y, r.target.y + Math.sin(this.elapsed * 3 + r.id) * 0.08, 3.5, dt)
      r.group.rotation.y += dt * 0.8
      if (r.age > 16) this.removeResource(r)
    }
  }

  private spawnResource(origin: THREE.Vector3) {
    const group = createBurgerModel()
    group.scale.setScalar(1.2)
    group.position.copy(origin)
    const r = { id: this.nextId++, value: 25, group, target: new THREE.Vector3(origin.x, 0.75, origin.z), age: 0 }
    group.userData.resourceId = r.id
    this.entities.add(group)
    this.resourcesOnBoard.push(r)
  }

  private collectHoveredResource() {
    const r = this.resourcesOnBoard.find(resource => {
      const sphere = new THREE.Sphere(resource.group.position, 0.36)
      return this.ray.ray.intersectsSphere(sphere)
    })
    if (!r) return false
    this.resources += r.value
    this.stats.collected += r.value
    this.effects.burst(r.group.position, 0xffda6a, 12)
    this.removeResource(r)
    this.audio.play('coin')
    this.notify()
    return true
  }

  private addHealth(group: THREE.Group) {
    const bar = new THREE.Group()
    bar.name = 'health'
    const back = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.09), new THREE.MeshBasicMaterial({ color: 0x35525a, depthTest: false }))
    const fill = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.055), new THREE.MeshBasicMaterial({ color: 0x70d8a0, depthTest: false }))
    fill.name = 'fill'
    fill.position.z = 0.01
    bar.position.y = 1.83
    bar.quaternion.copy(this.camera.quaternion)
    bar.visible = false
    bar.add(back, fill)
    group.add(bar)
  }

  private updateHealth(group: THREE.Group, fraction: number) {
    const bar = group.getObjectByName('health')
    if (!bar) return
    bar.visible = fraction < 0.999
    const fill = bar.getObjectByName('fill')!
    fill.scale.x = Math.max(0, fraction)
    fill.position.x = -(1 - Math.max(0, fraction)) * 0.36
  }

  private spawnEnemy(kind: string, row: number) {
    const c = ENEMY_MAP[kind], group = new THREE.Group(), visual = createEnemyModel(c)
    group.add(visual)
    group.position.set(ENEMY_SPAWN_X, 0, cellWorld(row, 0).z)
    this.addHealth(group)
    this.entities.add(group)
    this.enemies.push({ id: this.nextId++, kind, row, health: c.health, maxHealth: c.health, shield: c.shield, maxShield: c.shield, attackClock: c.interval, slowUntil: 0, stunUntil: 0, shifted: false, charged: false, group, visual, hurt: 0, attackPulse: 0 })
    if (this.mode === 'adventure' && !this.save.seenEnemies.includes(kind)) {
      this.save.seenEnemies.push(kind)
      this.persist()
    }
    this.effects.ring(group.position.clone().setY(0.04), 0xf5b283, 0.5)
  }

  private placeSelected(row: number, col: number) {
    if (this.phase !== 'playing' || this.hudOccluded || !this.loadout.includes(this.selection) || !this.level.activeRows.includes(row) || col < 0 || col >= COLS) return
    if (this.defenders.some(d => d.row === row && d.col === col)) return this.setToast('这个位置已有居民')
    const c = DEFENDER_MAP[this.selection]
    if (!c || this.cooldowns[c.id] > 0 || this.resources < c.cost) return
    const group = new THREE.Group(), visual = createDefenderModel(c), point = cellWorld(row, col)
    group.add(visual)
    group.position.set(point.x, 0, point.z)
    visual.rotation.y = RESIDENT_FACING
    this.addHealth(group)
    this.entities.add(group)
    this.defenders.push({ id: this.nextId++, kind: c.id, row, col, health: c.health, maxHealth: c.health, attackClock: c.interval * 0.35, produceClock: 4.5, group, visual, hurt: 0, attackPulse: 0, age: 0, relocation: null })
    this.resources -= c.cost
    this.cooldowns[c.id] = c.cooldown
    this.stats.placed++
    this.effects.ring(group.position.clone().setY(0.05), 0xf2df86, 0.6)
    this.audio.play('place')
    this.clearSelection()
  }

  private damageEnemy(e: EnemyUnit, damage: number) {
    if (e.health <= 0) return
    const absorbed = Math.min(e.shield, damage)
    e.shield -= absorbed
    e.health -= damage - absorbed
    e.hurt = 0.14
    this.effects.burst(atHead(e.group.position), 0xe5f4d8, 4, -0.7)
    if (e.health <= 0) this.removeEnemy(e, true)
  }

  private removeEnemy(e: EnemyUnit, reward: boolean) {
    const i = this.enemies.indexOf(e)
    if (i < 0) return
    this.enemies.splice(i, 1)
    if (reward) {
      this.resources += ENEMY_MAP[e.kind].reward
      this.stats.collected += ENEMY_MAP[e.kind].reward
      this.stats.defeated++
      this.effects.burst(atHead(e.group.position), ENEMY_MAP[e.kind].color, 12)
    }
    this.entities.remove(e.group)
    disposeObject(e.group)
  }
  private removeDefender(d: DefenderUnit) {
    if (d.id === this.movingResidentId) this.clearSelection()
    this.defenders = this.defenders.filter(item => item !== d)
    this.entities.remove(d.group)
    disposeObject(d.group)
  }
  private removeProjectile(p: ProjectileUnit) {
    this.projectiles = this.projectiles.filter(item => item !== p)
    this.entities.remove(p.mesh)
    disposeObject(p.mesh)
  }
  private removeResource(r: ResourceUnit) {
    this.resourcesOnBoard = this.resourcesOnBoard.filter(item => item !== r)
    this.entities.remove(r.group)
    disposeObject(r.group)
  }
  private persist() { this.storageAvailable = writeSave(this.save) }
  private setToast(message: string) { this.toast = message; this.toastClock = 2; this.notify() }
  private notify() { this.listener(this.getSnapshot()) }
  private finish(victory: boolean) {
    this.phase = victory ? 'victory' : 'defeat'
    this.clearSelection()
    this.audio.play(victory ? 'win' : 'lose')
    if (victory && this.mode === 'adventure') {
      if (!this.save.completedLevels.includes(this.level.id)) this.save.completedLevels.push(this.level.id)
      if (!this.save.unlockedDefenders.includes(this.level.rewardDefender)) {
        this.save.unlockedDefenders.push(this.level.rewardDefender)
        this.unlockId = this.level.rewardDefender
      }
      this.save.highestUnlockedLevel = Math.max(this.save.highestUnlockedLevel, Math.min(15, this.level.id + 1))
      this.persist()
    }
    this.notify()
  }

  getSnapshot(): GameSnapshot {
    const progress = Math.min(1, this.elapsed / this.level.duration)
    return { phase: this.phase, mode: this.mode, levelId: this.level.id, resources: this.resources, homeHealth: Math.max(0, this.homeHealth), elapsed: this.elapsed, waveLabel: progress < 0.36 ? '第一潮' : progress < 0.73 ? '第二潮' : '最终潮', progress, selectedDefenderId: this.selection, ...this.getSave(), cooldowns: { ...this.cooldowns }, speed: this.speed, migrating: this.migrating, movingResidentId: this.movingResidentId, loadout: [...this.loadout], eligibleResidents: this.getEligibleResidents(), enemiesRemaining: this.wave.length - this.spawnIndex + this.enemies.length, storageAvailable: this.storageAvailable, toast: this.toast, unlockId: this.unlockId, stats: { ...this.stats } }
  }

  startLevel(id: number) {
    if (!Number.isInteger(id) || id < 1 || id > this.save.highestUnlockedLevel || !LEVELS[id - 1]) return
    this.prepare(LEVELS[id - 1], 'adventure')
  }
  startChallenge() { this.prepare(CHALLENGE_LEVEL, 'challenge') }
  private getEligibleResidents() {
    return this.mode === 'challenge' ? DEFENDERS.map(d => d.id) : [...this.save.unlockedDefenders]
  }
  private prepare(level: LevelConfig, mode: GameMode, force = false) {
    this.clearEntities()
    this.mode = mode
    this.level = level
    this.loadout = chooseLoadout(this.getEligibleResidents(), this.previousLoadouts[mode])
    if (this.getEligibleResidents().length <= RESIDENT_SLOTS && !force) {
      this.begin(level, mode, this.loadout)
      return
    }
    this.phase = 'loadout'
    this.resources = level.initialResources
    this.homeHealth = 5
    this.elapsed = 0
    this.spawnIndex = 0
    this.wave = buildWave(level)
    this.cooldowns = {}
    this.unlockId = ''
    this.toast = ''
    this.environment.setRows(level.activeRows)
    this.lobby.visible = false
    this.pointerInside = false
    this.notify()
  }
  toggleLoadout(id: string) {
    if (this.phase !== 'loadout' || this.hudOccluded || !this.getEligibleResidents().includes(id) || !DEFENDER_MAP[id]) return
    if (this.loadout.includes(id)) this.loadout = this.loadout.filter(item => item !== id)
    else if (this.loadout.length < RESIDENT_SLOTS) this.loadout = [...this.loadout, id]
    this.notify()
  }
  confirmLoadout() {
    if (this.phase !== 'loadout' || this.hudOccluded || !isValidLoadout(this.loadout, this.getEligibleResidents())) return
    this.begin(this.level, this.mode, this.loadout)
  }
  changeLoadout() { this.prepare(this.level, this.mode, true) }
  private begin(level: LevelConfig, mode: GameMode, loadout: string[]) {
    const eligible = mode === 'challenge' ? DEFENDERS.map(d => d.id) : this.save.unlockedDefenders
    if (!isValidLoadout(loadout, eligible)) return
    this.clearEntities()
    this.mode = mode
    this.level = level
    this.loadout = [...loadout]
    this.previousLoadouts[mode] = [...loadout]
    this.phase = 'playing'
    this.resources = level.initialResources
    this.homeHealth = 5
    this.elapsed = 0
    this.spawnIndex = 0
    this.nextId = 1
    this.resourceClock = 3.8
    this.wave = buildWave(level)
    this.unlockId = ''
    this.stats = { defeated: 0, collected: 0, placed: 0 }
    this.cooldowns = Object.fromEntries(DEFENDERS.map(c => [c.id, 0]))
    this.environment.setRows(level.activeRows)
    this.lobby.visible = false
    this.pointerInside = false
    this.hudOccluded = false
    this.audio.play('place')
    this.setToast(mode === 'challenge' ? '居民集结，守住比奇堡' : `第 ${level.id} 关 · ${level.name}`)
  }
  returnToCampaign() {
    this.clearEntities()
    this.phase = 'campaign'
    this.mode = 'adventure'
    this.level = LEVELS[this.save.highestUnlockedLevel - 1]
    this.wave = buildWave(this.level)
    this.spawnIndex = 0
    this.elapsed = 0
    this.lobby.visible = true
    this.environment.setRows([0, 1, 2, 3, 4])
    this.toast = ''
    this.notify()
  }
  restart() {
    if (this.phase !== 'campaign' && this.phase !== 'loadout') this.begin(this.level, this.mode, this.loadout)
  }
  togglePause() {
    if (this.hudOccluded) return
    if (this.phase === 'playing') this.phase = 'paused'
    else if (this.phase === 'paused') this.phase = 'playing'
    this.refreshPreview()
    this.notify()
  }
  setOverlayOpen(open: boolean) { this.hudOccluded = open; this.pointerInside = false; this.refreshPreview() }
  setSpeed() { this.speed = this.speed === 1 ? 2 : 1; this.notify() }
  setMuted(muted: boolean) { this.audio.setMuted(muted) }
  setPostProcessing(enabled: boolean) { this.postEnabled = enabled }
  setCameraView(view: 'tactical' | 'close' | 'wide') { this.cameraView = view; this.resize() }
  selectDefender(id: string) {
    if (this.phase !== 'playing' || this.hudOccluded || !DEFENDER_MAP[id] || !this.loadout.includes(id)) return
    const next = this.selection === id ? '' : id
    this.clearSelection()
    if (next && this.resources >= DEFENDER_MAP[id].cost && !(this.cooldowns[id] > 0)) {
      this.selection = next
      this.createGhost(id)
    }
    this.refreshPreview()
    this.notify()
  }
  private createGhost(id: string) {
    if (this.ghost) { this.scene.remove(this.ghost); disposeObject(this.ghost) }
    this.ghost = createDefenderModel(DEFENDER_MAP[id])
    setOpacity(this.ghost, 0.38)
    this.ghost.rotation.y = RESIDENT_FACING
    this.ghost.visible = false
    this.scene.add(this.ghost)
  }
  toggleMigration() {
    if (this.phase !== 'playing' || this.hudOccluded) return
    const next = !this.migrating
    this.clearSelection()
    this.migrating = next
    this.refreshPreview()
    this.notify()
  }
  clearSelection() {
    this.selection = ''
    this.migrating = false
    this.movingResidentId = null
    this.sourceMarker.visible = false
    if (this.ghost) { this.scene.remove(this.ghost); disposeObject(this.ghost); this.ghost = null }
    this.hover.visible = false
    this.notify()
  }
  getSave() { return { ...this.save, completedLevels: [...this.save.completedLevels], unlockedDefenders: [...this.save.unlockedDefenders], seenEnemies: [...this.save.seenEnemies] } }
  getLevel() { return this.level }
  resetProgress() { this.save = defaultSave(); this.persist(); this.returnToCampaign() }
  private clearEntities() {
    this.clearSelection()
    this.defenders.forEach(d => disposeObject(d.group))
    this.enemies.forEach(e => disposeObject(e.group))
    this.projectiles.forEach(p => disposeObject(p.mesh))
    this.resourcesOnBoard.forEach(r => disposeObject(r.group))
    this.defenders = []; this.enemies = []; this.projectiles = []; this.resourcesOnBoard = []
    this.entities.clear()
    this.effects.reset()
  }
  getDiagnostics() {
    const project = (v: THREE.Vector3) => {
      const p = v.clone().project(this.camera), rect = this.canvas.getBoundingClientRect()
      return { x: rect.x + (p.x + 1) * rect.width / 2, y: rect.y + (1 - p.y) * rect.height / 2 }
    }
    return {
      snapshot: this.getSnapshot(), camera: { position: this.camera.position.toArray(), projection: this.camera.projectionMatrix.toArray(), view: this.cameraView },
      residents: this.defenders.map(d => ({ uid: d.id, id: d.kind, row: d.row, col: d.col, health: d.health, position: d.group.position.toArray(), visualPosition: d.visual.position.toArray(), facing: d.visual.rotation.y, attackClock: d.attackClock, produceClock: d.produceClock, attackPulse: d.attackPulse, relocating: !!d.relocation, muzzle: muzzlePosition(d.visual).toArray(), joints: jointDiagnostics(d.visual) })),
      enemies: this.enemies.map(e => ({ id: e.kind, row: e.row, health: e.health, shield: e.shield, x: e.group.position.x })),
      resources: this.resourcesOnBoard.map(r => ({ id: r.id, ...project(r.group.position) })),
      cells: Array.from({ length: 45 }, (_, i) => { const row = Math.floor(i / 9), col = i % 9, p = cellWorld(row, col); return { row, col, ...project(new THREE.Vector3(p.x, 0, p.z)) } }),
      effects: this.effects.activeCount, projectiles: this.projectiles.length,
      shots: this.projectiles.map(p => ({ id: p.source, row: p.row, position: p.mesh.position.toArray(), origin: p.mesh.userData.origin.toArray() })),
      preview: { visible: this.ghost?.visible ?? false, facing: this.ghost?.rotation.y ?? null },
      graphics: { calls: this.renderer.info.render.calls, triangles: this.renderer.info.render.triangles, geometries: this.renderer.info.memory.geometries, textures: this.renderer.info.memory.textures, dpr: this.renderer.getPixelRatio(), post: this.postEnabled },
    }
  }
  dispose() {
    this.disposed = true
    cancelAnimationFrame(this.frameId)
    this.resizeObserver.disconnect()
    this.canvas.removeEventListener('pointermove', this.onMove)
    this.canvas.removeEventListener('pointerleave', this.onLeave)
    this.canvas.removeEventListener('click', this.onClick)
    this.canvas.removeEventListener('contextmenu', this.onContextMenu)
    document.removeEventListener('visibilitychange', this.onVisibility)
    this.clearEntities()
    disposeObject(this.lobby)
    disposeObject(this.environment.root)
    disposeObject(this.hover)
    disposeObject(this.sourceMarker)
    this.environment.light.shadow.map?.dispose()
    this.effects.dispose()
    this.bloom.dispose()
    this.composer.passes.forEach(pass => { if (pass !== this.bloom) pass.dispose() })
    this.composer.dispose()
    this.renderer.dispose()
  }
}
