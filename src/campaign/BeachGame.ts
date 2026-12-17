import { controlTime,pushScale,raiderAction,tideAttack } from './tideSkills'
import { Board } from '../flat/board'
import { adviceFor, MARKET, cardCost, patrol } from '../flat/shore'
import { BOARD_LEFT, ENEMY_SPAWN_X, ENEMY_EXIT_X, CELL_X, COLS, RESIDENT_SLOTS, DEFENDERS, DEFENDER_MAP, ENEMY_MAP, LEVELS, buildWave, cellWorld, chooseLoadout, isValidLoadout, defaultSave, loadSave, rosterFor, writeSave } from './data'
import { Point } from './point'
import { ATTACK_DURATION, shotOrigin } from './attack'
import { CombatEffects } from './effects'
import { GameAudio } from '../game/audio'
import type { DefenderUnit, EnemyUnit, GameMode, GameSnapshot, LevelConfig, ProjectileUnit, ResourceUnit } from './types'

const atHead = (p:Point) => p.clone().add(new Point(0,.73,.32))
const damp = (a:number,b:number,rate:number,dt:number) => a + (b-a)*(1-Math.exp(-rate*dt))
const makeRescue = (row:number) => ({ row, x: BOARD_LEFT-.48, visible:true, moving:false })

export class BeachGame {
  private board: Board
  private effects = new CombatEffects()
  private audio = new GameAudio()
  private waiting = false
  private intro=0
  private mouseX = 0
  private mouseY = 0
  private get slots(){return Math.min(this.save.unlockedDefenders.length,this.level.id<0 ? this.capacity : RESIDENT_SLOTS)}
  private capacity=10
  private pointerInside = false
  private hoverCell: { row: number; col: number } | null = null
  private resizeObserver: ResizeObserver
  private frameId = 0
  private repaint = true
  private lastTime = performance.now()
  private notifyClock = 0
  private visualTime = 0
  private disposed = false
  private phase: GameSnapshot['phase'] = 'campaign'
  private mode: GameMode = 'adventure'
  private level = LEVELS[0]
  private saveKey = this.readSlot()
  private save = loadSave(this.saveKey)
  private storageAvailable = true
  private resources = 200
  private homeHealth = 1
  private elapsed = 0
  private speed = 1
  private rescues: ReturnType<typeof makeRescue>[] = []
  private retiring = false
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
  private knockedOut: {kind:string,position:Point,seconds:number}[] = []
  private projectiles: ProjectileUnit[] = []
  private resourcesOnBoard: ResourceUnit[] = []
  private hudOccluded = false

  constructor(private canvas: HTMLCanvasElement, private listener: (snapshot: GameSnapshot) => void) {
    this.board = new Board(canvas)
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

  useSquad(ids: string[]) {
    if (this.phase !== 'loadout' || this.hudOccluded || !isValidLoadout(ids, this.getEligibleResidents(),this.slots)) return
    this.loadout = [...ids]
    this.audio.play('place')
    this.notify()
  }

  private resize = () => {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight
    if (!w || !h || this.disposed) return
    this.board.resize(w,h)
    this.repaint = true
    this.pointerInside = false
    this.hoverCell = null
  }

  private frame = (time: number) => {
    if (this.disposed) return
    const dt = Math.min(0.12, Math.max(0, (time - this.lastTime) / 1000))
    this.lastTime = time
    if (this.repaint || (!this.hudOccluded && this.phase === 'playing')) {
      this.repaint = false
      this.step(dt)
    }
    this.frameId = requestAnimationFrame(this.frame)
  }

  advanceTime(ms: number) {
    if (!Number.isFinite(ms) || ms < 0) return
    this.step(Math.min(240, ms / 1000))
    this.lastTime = performance.now()
    this.notify()
  }

  private step(dt: number) {
    if (this.phase==='playing'&&!this.hudOccluded&&this.intro>0){
      const used=Math.min(dt,this.intro)
      this.intro-=used
      dt-=used
      if(!this.intro)this.takeOver()
      else this.notify()
    }
    if (this.phase === 'playing' && !this.hudOccluded && !this.waiting) {
      let remaining = dt * this.speed
      while (remaining > 0 && this.phase === 'playing') {
        const step = Math.min(1 / 45, remaining)
        this.update(step)
        remaining -= step
      }
    }
    if (this.phase === 'campaign') return
    if (!this.hudOccluded && this.phase === 'playing') this.visualTime += dt
    if (this.level.id >= 0 && this.pointerInside && this.phase === 'playing' && !this.hudOccluded) this.collectHoveredResource()
    this.board.draw({
      levelId:this.level.id,incoming:this.wave[this.spawnIndex],rows:this.level.activeRows, defenders:this.defenders,enemies:this.enemies,elapsed:this.elapsed,
      projectiles:this.projectiles,resources:this.resourcesOnBoard,rides:this.rescues,fallen:this.knockedOut,
      hover:this.hudOccluded?null:this.hoverCell, moving:this.movingResidentId, choice:this.selection,
      tutorialColumn:this.tutorial()?.column, remove:this.retiring,movingMode:this.migrating,effects:this.effects,idle:this.waiting?this.visualTime:0
    })
    this.notifyClock += dt
    if (this.phase === 'playing' && !this.hudOccluded && !this.waiting && this.notifyClock > 0.12) { this.notifyClock = 0; this.notify() }
  }

  private onVisibility = () => {
    if (document.hidden && (!this.waiting||this.intro>0) && this.phase === 'playing') this.togglePause()
    this.lastTime = performance.now()
  }

  private setPointer(event: MouseEvent) {
    const rect = this.canvas.getBoundingClientRect()
    this.mouseX=event.clientX-rect.left
    this.mouseY=event.clientY-rect.top
  }

  private cellUnderPointer() {
    return this.board.cell(this.mouseX,this.mouseY)
  }

  private onMove = (event: PointerEvent) => {
    if (this.phase !== 'playing') return
    this.pointerInside = true
    this.setPointer(event)
    this.hoverCell = this.cellUnderPointer()
    if (this.level.id>=0 && this.phase === 'playing' && !this.hudOccluded) this.collectHoveredResource()
  }

  private onLeave = () => {
    this.pointerInside = false
    this.hoverCell = null
  }

  dragCard(id: string, event: PointerEvent, drop: boolean) {
    if (this.phase !== 'playing' || this.hudOccluded) return
    if (this.selection !== id) this.selectDefender(id)
    if (!this.selection) return
    this.onMove(event)
    if (drop) {
      if (this.hoverCell && this.level.activeRows.includes(this.hoverCell.row)) this.onClick(event)
      else this.clearSelection()
      this.onLeave()
    }
  }

  private onClick = (event: MouseEvent) => {
    if (this.phase !== 'playing' || this.hudOccluded) return
    this.setPointer(event)
    this.takeOver()
    if (!this.retiring && !this.migrating && !this.selection && this.collectHoveredResource()) return
    const cell = this.cellUnderPointer()
    if ((this.migrating || this.retiring) && this.movingResidentId === null) {
      if (cell && this.defenders.some(d => d.row === cell.row && d.col === cell.col)) {
        if (this.retiring) this.retire(this.defenders.find(d => d.row === cell.row && d.col === cell.col)!)
        else this.relocateAt(cell.row, cell.col)
        return
      }
      return
    }
    if (!cell) return
    if (this.migrating) this.relocateAt(cell.row, cell.col)
    else this.placeSelected(cell.row, cell.col)
  }

  private onContextMenu = (event: MouseEvent) => { event.preventDefault(); this.clearSelection() }

  private pickResident(resident: DefenderUnit) {
    if (resident.relocation) return
    this.movingResidentId = resident.id
    this.setToast(`${DEFENDER_MAP[resident.kind].name} · 迁移中`)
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
    const offset = resident.position.clone().sub(new Point(destination.x, 0, destination.z))
    resident.row = row
    resident.col = col
    resident.position.set(destination.x, 0, destination.z)
    resident.offset.copy(offset)
    resident.relocation = { offset, elapsed: 0 }
    this.effects.ring(resident.position.clone().setY(0.05), 0x86d7bd, 0.6)
    this.audio.play('place')
    this.clearSelection()
  }

  private update(dt: number) {
    const secondWaveAt = this.level.duration * .36
    if (this.elapsed < secondWaveAt && this.elapsed + dt >= secondWaveAt) this.setToast('第二波到啦！')
    const finalWaveAt = this.level.duration * .73
    if (this.elapsed < finalWaveAt && this.elapsed + dt >= finalWaveAt && this.spawnIndex < this.wave.length) {
      this.audio.play('alert')
      this.setToast('最后一波来啦！')
    }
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
    for (const rescue of this.rescues) {
      const { row } = rescue
      if (!rescue.visible) continue
      if (!rescue.moving) {
        if (!this.enemies.some(e => e.row === row && e.position.x <= BOARD_LEFT + .02)) continue
        rescue.moving = true
        this.audio.play('alert')
        this.setToast('第 ' + (row + 1) + ' 路单车出动！')
      }
      rescue.x += 8 * dt
      for (const e of [...this.enemies]) {
        if (e.row === row && Math.abs(e.position.x - rescue.x) <= .62) {
          this.effects.ring(atHead(e.position), 0x9ffff2, .72)
          this.removeEnemy(e, true)
        }
      }
      if (rescue.x > ENEMY_SPAWN_X + .68) rescue.visible = false
    }
    this.updateProjectiles(dt)
    this.updateResources(dt)
    // Fallen opponents briefly tumble across the sand after leaving combat.
    for (let i=this.knockedOut.length-1; i>=0; i--) {
      const fall = this.knockedOut[i]
      fall.seconds += dt
      const t = Math.min(1, fall.seconds / .5)
      fall.position.x += dt * 1.25
      fall.position.y = 1.9 * t * (1-t)
      if (t>=1) this.knockedOut.splice(i,1)
    }
    this.effects.update(dt)
    if (this.homeHealth <= 0) this.finish(false)
    else if (this.spawnIndex === this.wave.length && this.enemies.length === 0 && !this.knockedOut.length && this.elapsed > 8) this.finish(true)
  }

  private updateDefenders(dt: number) {
    for (const d of this.defenders) {
      const c = DEFENDER_MAP[d.kind]
      d.age += dt
      d.hurt = Math.max(0, d.hurt - dt)
      d.attackPulse = Math.max(0, d.attackPulse - dt)
      const spawn = Math.min(1, d.age / 0.3)
      d.spawn = Math.max(.01, spawn + Math.sin(spawn * Math.PI) * .1)
      const action = Math.sin(Math.PI*d.attackPulse/ATTACK_DURATION)
      const lift = c.family==='jelly' ? .03 + Math.sin(this.elapsed*3+d.id)*.025 : 0
      d.offset.set(action * (c.ability === 'melee' ? .15 : -.035), lift, 0)
      if (d.relocation) {
        d.relocation.elapsed = Math.min(0.4, d.relocation.elapsed + dt)
        const t = d.relocation.elapsed / 0.4
        const ease = t * t * (3 - 2 * t)
        d.offset.copy(d.relocation.offset).multiplyScalar(1 - ease)
        d.offset.y = Math.sin(t * Math.PI) * 0.35
        if (t === 1) {
          d.offset.set(0,0,0)
          d.relocation = null
        }
        continue
      }
      d.attackClock -= dt
      if (c.ability === 'produce' || c.id === 'grill') {
        d.produceClock -= dt
        if (d.produceClock <= 0) {
          if (this.level.id===1 && d.age<6 && !this.save.completedLevels.includes(1)) this.setToast('蟹堡出炉啦，点一下收取！')
          d.produceClock = c.id === 'grill' ? 13 : c.interval
          d.attackPulse = ATTACK_DURATION
          this.spawnResource(d.position.clone().add(new Point(c.id === 'krabs' ? .66 : .48, 1.4, .23)))
          this.effects.ring(d.position.clone().setY(0.05), 0xf2d262, 0.5)
        }
        if (c.id !== 'grill') continue
      }
      if (c.ability === 'block' || c.ability==='thorns' || d.attackClock > 0) continue
      if(['chorus','bounce','root','shock','prism'].includes(c.ability)){
        tideAttack(d,this.elapsed,this.defenders,this.enemies,this.effects,this.audio,(e,n)=>this.damageEnemy(e,n))
        continue
      }
      if (c.ability === 'heal') {
        const target = this.defenders
          .filter(ally => ally.health < ally.maxHealth && !ally.relocation && Math.abs(ally.row - d.row) <= 1 && Math.abs(ally.col - d.col) <= 2)
          .sort((a, b) => a.health / a.maxHealth - b.health / b.maxHealth)[0]
        if (target) {
          this.tossBurger(d, target)
          d.attackClock = c.interval
          d.attackPulse = ATTACK_DURATION
        }
        continue
      }
      const x = d.position.x
      const direct = ['melee', 'slow', 'trap', 'laser', 'lightning'].includes(c.ability)
      const targets = this.enemies.filter(e => {
        if (e.health <= 0 || e.buried || e.position.x < x - 0.25) return false
        const distance = e.position.distanceTo(d.position)
        if (c.ability === 'lightning') return Math.abs(e.row - d.row) <= 1 && distance < 6
        if (c.ability === 'laser') return Math.abs(e.row - d.row) <= 1 && distance < 8
        if (c.ability === 'trap') return e.row === d.row && distance < 1.65 && ENEMY_MAP[e.kind].movement !== 'flying'
        if (c.ability === 'melee' || c.ability === 'slow') return e.row === d.row && distance < (c.ability === 'slow' ? CELL_X * 1.6 : 1.2) && ENEMY_MAP[e.kind].movement !== 'flying'
        return e.row === d.row
      }).sort((a, b) => a.position.x - b.position.x)
      if (!targets.length) continue
      d.attackClock = c.interval
      d.attackPulse = ATTACK_DURATION
      if (!direct) { this.spawnProjectile(d); continue }
      if (c.ability === 'lightning') this.audio.play('zap')
      else if (c.ability === 'melee') this.audio.play('hit')
      const net = c.id === 'spongebob_jelly'
      if (net) {
        const flying = (e: EnemyUnit) => Number(ENEMY_MAP[e.kind].movement === 'flying')
        targets.sort((a,b) => flying(b) - flying(a))
      }
      const chosen = targets.slice(0, net ? 2 : c.ability === 'lightning' ? 4 : c.ability === 'laser' ? 3 : c.ability === 'trap' ? 8 : 1)
      let origin = shotOrigin(d)
      for (const enemy of chosen) {
        if (c.ability === 'laser' || c.ability === 'lightning') {
          this.effects.beam(origin, atHead(enemy.position), c.accent, c.ability === 'lightning')
          if (c.family === 'sponge-jelly') {
            this.effects.beam(origin, atHead(enemy.position), 0xfff5ae, true)
            this.effects.ring(atHead(enemy.position), c.accent, 0.48)
          }
          if (c.ability === 'lightning') origin = atHead(enemy.position)
        } else this.effects.ring(enemy.position.clone().setY(0.07), c.accent, c.ability === 'trap' ? 1.1 : 0.5)
        if (c.family === 'sponge-karate') {
          this.effects.stamp(atHead(enemy.position), 'impact')
        }
        if (net && ENEMY_MAP[enemy.kind].movement === 'flying') {
          enemy.stunUntil = Math.max(enemy.stunUntil, this.elapsed + controlTime(enemy,1.2))
        } else if (c.ability === 'slow' || (c.ability === 'lightning' && !net)) enemy.slowUntil = Math.max(enemy.slowUntil, this.elapsed + controlTime(enemy,1.5))
        if(c.id==='spongebob_karate'){
          d.combo=((d.combo??0)+1)%3
          if(d.combo===0)enemy.stunUntil=Math.max(enemy.stunUntil,this.elapsed+controlTime(enemy,.58))
        }
        if(c.id==='larry')enemy.position.x+=.13*pushScale(enemy)
        this.damageEnemy(enemy, c.damage)
      }
    }
  }

  private updateEnemies(dt: number) {
    for (const e of [...this.enemies]) {
      const c = ENEMY_MAP[e.kind]
      e.attackPulse = Math.max(0, e.attackPulse - dt)
      e.hurt = Math.max(0, e.hurt - dt)
      const flying = c.movement === 'flying'
      const frozen = e.frozenUntil > this.elapsed
      if (!frozen && e.frozenUntil > 0) {
        e.frozenUntil = 0
      }
      const stopped = frozen || e.stunUntil > this.elapsed
      if (stopped) continue
      e.attackClock -= dt
      if (raiderAction(e,this.elapsed,dt,this.enemies,this.defenders,this.effects,this.audio)) continue
      if (c.movement === 'laneShift' && !e.shifted && e.position.x < 1.9 && this.level.activeRows.length > 1) {
        const rows = this.level.activeRows, index = rows.indexOf(e.row)
        e.row = rows[index + (index === rows.length - 1 ? -1 : 1)]
        e.shifted = true
      }
      const targetZ = cellWorld(e.row, 0).z + (c.movement === 'zigzag' ? Math.sin(this.elapsed * 3 + e.id) * 0.14 : 0)
      e.position.z = damp(e.position.z, targetZ, 6, dt)
      const defender = !flying && !e.buried ? this.defenders.filter(d => !d.relocation && d.row === e.row && e.position.x - d.position.x > -0.35 && e.position.x - d.position.x < (c.movement === 'ranged' ? 2.8 : 0.68)).sort((a, b) => b.col - a.col)[0] : undefined
      if (defender) {
        e.charged = true
        if (e.attackClock <= 0) {
          e.attackClock = c.interval
          e.attackPulse = 0.35
          defender.health -= c.damage
          defender.hurt = 0.18
          if (c.movement === 'ranged') this.effects.beam(atHead(e.position), atHead(defender.position), 0xe0d879, true)
          if (defender.kind === 'patrick' && (e.id + Math.floor(this.elapsed)) % 3 === 0) e.stunUntil = this.elapsed + controlTime(e,0.7)
          if(defender.kind==='sandy_karate' && c.movement!=='ranged'){
            defender.attackPulse=ATTACK_DURATION
            this.effects.stamp(atHead(e.position),'impact')
            this.damageEnemy(e,DEFENDER_MAP.sandy_karate.damage)
          }
          if (defender.health <= 0) this.removeDefender(defender)
        }
      } else {
        e.position.x -= c.speed * ((e.hasteUntil??0)>this.elapsed?1.5:1) * (e.slowUntil > this.elapsed ? 0.5 : 1) * (c.movement === 'charge' && !e.charged ? 2.2 : 1) * dt
        if (e.position.x < ENEMY_EXIT_X) {
          this.removeEnemy(e, false)
          this.homeHealth--
          this.audio.play('alert')
          this.setToast('有对手闯过了防线')
        }
      }
    }
  }

  private tossBurger(chef: DefenderUnit, target: DefenderUnit) {
    const origin = shotOrigin(chef)
    this.projectiles.push({
      id: this.nextId++, source: chef.kind, row: chef.row, damage: 0, hitsLeft: 0, speed: 0, radius: 0, hitIds: new Set(), origin, position:origin.clone(), angle:0,
      delivery: { age: 0, row: target.row, col: target.col, destination: atHead(target.position) },
    })
  }

  private updateDelivery(p: ProjectileUnit, dt: number) {
    const { delivery, position, origin } = p
    if (!delivery) return
    const c = DEFENDER_MAP[p.source]
    delivery.age += dt
    const t = Math.min(1, delivery.age / 0.52)
    position.lerpVectors(origin, delivery.destination, t)
    const mid=(origin.y+delivery.destination.y)*.5
    position.y += 4*Math.max(1.1,1.92-mid)*t*(1-t)
    p.angle = Math.PI * 2 * t
    if (t < 1) return
    // Resolve the landing square, so a relocated or defeated ally never teleports the effect.
    for (const ally of this.defenders) {
      if (ally.health >= ally.maxHealth || ally.relocation || Math.abs(ally.row - delivery.row) > 1 || Math.abs(ally.col - delivery.col) > 1) continue
      ally.health = Math.min(ally.maxHealth, ally.health + c.healing!)
      this.effects.stamp(atHead(ally.position).add(new Point(-0.38, -0.26, 0)), 'heart')
    }
    this.audio.play('heal')
    this.effects.ring(delivery.destination.clone().setY(0.1), c.accent, CELL_X * 1.45)
    this.removeProjectile(p)
  }

  private freezeEnemy(enemy: EnemyUnit) {
    this.audio.play('ice')
    enemy.frozenUntil = Math.max(enemy.frozenUntil, this.elapsed + controlTime(enemy,1.2))
  }

  private spawnProjectile(d: DefenderUnit) {
    const c = DEFENDER_MAP[d.kind]
    this.audio.play('shoot')
    const icy = c.ability === 'freeze'
    const origin = shotOrigin(d)
    this.projectiles.push({
      id: this.nextId++, source: c.id, row: d.row, damage: c.damage, speed: c.ability === 'sonic' ? 5.2 : c.ability === 'projectile' ? 4.6 : 4.1,
      hitsLeft: d.kind === 'squidward_conductor' ? Infinity : c.ability === 'pierce' ? 2 : c.ability === 'sonic' ? 5 : c.ability === 'knockback' ? 3 : 1,
      radius: c.ability === 'splash' || icy ? 1.65 : 0.3, hitIds: new Set(), origin, position:origin.clone(), angle:0,
    })
  }

  private updateProjectiles(dt: number) {
    for (const p of [...this.projectiles]) {
      if (p.delivery) { this.updateDelivery(p, dt); continue }
      const c = DEFENDER_MAP[p.source], previousX = p.position.x
      p.position.x += p.speed * dt
      const hits = this.enemies.filter(e => !e.buried && e.row === p.row && !p.hitIds.has(e.id) && e.position.x >= previousX - 0.35 && e.position.x <= p.position.x + 0.35).sort((a, b) => a.position.x - b.position.x)
      for (const enemy of hits) {
        if (p.hitsLeft <= 0) break
        const impact = enemy.position.clone()
        if (p.source === 'squidward_conductor' && !p.hitIds.size) {
          for (const ally of this.defenders) {
            if (ally.row !== p.row || ally.kind === p.source || ally.attackClock <= 0) continue
            ally.attackClock = Math.max(0, ally.attackClock - .6)
            this.effects.ring(ally.position.clone().setY(.05), c.accent, .45)
          }
        }
        p.hitIds.add(enemy.id)
        if (c.ability === 'pierce') enemy.slowUntil = Math.max(enemy.slowUntil, this.elapsed + controlTime(enemy,1.2))
        if(p.source==='sandy_lasso')enemy.stunUntil=Math.max(enemy.stunUntil,this.elapsed+controlTime(enemy,.6))
        if (c.ability === 'knockback') {
          const push = (p.source === 'puff' ? .8 : .5) * CELL_X * pushScale(enemy)
          enemy.position.x = Math.min(ENEMY_SPAWN_X + .3, enemy.position.x + push)
          if (ENEMY_MAP[enemy.kind].movement === 'charge') enemy.charged = true
        }
        this.damageEnemy(enemy, p.damage)
        if (c.ability === 'freeze') {
          const nearby = this.enemies.filter(e => !e.buried && e.position.distanceTo(impact) < p.radius)
          for (const e of nearby) {
            if (e !== enemy) this.damageEnemy(e, p.damage * 0.5)
            if (e.health > 0) this.freezeEnemy(e)
          }
          this.effects.ring(impact.setY(0.05), c.accent, p.radius)
          this.effects.ring(impact, 0xf3fdff, p.radius * 0.68)
        } else if (c.ability === 'splash') {
          const nearby = this.enemies.filter(e => !e.buried && e !== enemy && e.position.distanceTo(impact) < p.radius)
          nearby.forEach(e => this.damageEnemy(e, p.damage * 0.55))
          this.effects.ring(impact.setY(0.05), 0xf6a455, p.radius)
        } else this.effects.ring(atHead(impact), c.accent, 0.3)
        p.hitsLeft--
      }
      if (!p.hitsLeft || p.position.x > ENEMY_SPAWN_X + 1.1) this.removeProjectile(p)
    }
  }

  private updateResources(dt: number) {
    this.resourceClock -= dt
    if (this.resourceClock <= 0) {
      this.resourceClock = this.level.special === 'bounty' ? 4.2 : 7.8
      const row = this.level.activeRows[this.nextId % this.level.activeRows.length]
      const choices = [1,2,3,4,5,6,7].filter(col=>!this.defenders.some(d=>d.row===row && d.col===col))
      const point = cellWorld(row, choices.length ? choices[this.nextId*5%choices.length] : 7)
      this.spawnResource(new Point(point.x, 3.4, point.z))
    }
    for (const r of [...this.resourcesOnBoard]) {
      r.age += dt
      r.position.lerp(r.target, 1 - Math.exp(-3.5 * dt))
      r.position.y = damp(r.position.y, r.target.y + Math.sin(this.elapsed * 3 + r.id) * 0.08, 3.5, dt)
      if (r.age > 16) this.removeResource(r)
    }
  }

  private spawnResource(origin: Point) {
    const r = { id: this.nextId++, value: 25, position:origin, target: new Point(origin.x, .75, origin.z), age:0 }
    this.resourcesOnBoard.push(r)
  }

  private collectHoveredResource() {
    const r = this.board.pick(this.mouseX,this.mouseY,this.resourcesOnBoard)
    if (!r) return false
    this.board.collect(r,this.elapsed)
    this.resources += r.value
    this.stats.collected += r.value
    this.removeResource(r)
    this.audio.play('coin')
    this.notify()
    return true
  }

  private spawnEnemy(kind: string, row: number) {
    const c = ENEMY_MAP[kind]
    const position = new Point(ENEMY_SPAWN_X, kind==='plankton' ? -.89 : 0, cellWorld(row,0).z)
    this.enemies.push({ buried:kind==='plankton', pulseAt:this.elapsed+1.5, id: this.nextId++, kind, row, health: c.health, maxHealth: c.health, shield: c.shield, maxShield: c.shield, attackClock: c.interval, slowUntil: 0, stunUntil: 0, frozenUntil: 0, shifted: false, charged: false, position, hurt: 0, attackPulse: 0 })
    if (this.mode === 'adventure' && !this.save.seenEnemies.includes(kind)) {
      this.save.seenEnemies.push(kind)
      this.persist()
    }
    this.effects.ring(position.clone().setY(0.04), 0xf5b283, 0.5)
  }

  private placeSelected(row: number, col: number) {
    if (this.phase !== 'playing' || this.hudOccluded || !this.loadout.includes(this.selection) || !this.level.activeRows.includes(row) || col < 0 || col >= COLS) return
    if (this.defenders.some(d => d.row === row && d.col === col)) return this.setToast('这个位置已有居民')
    const c = DEFENDER_MAP[this.selection]
    if (!c || this.cooldowns[c.id] > 0 || this.resources < cardCost(this.level.id,c.id)) return
    const point = cellWorld(row, col)
    const position = new Point(point.x,0,point.z)
    this.defenders.push({ id: this.nextId++, kind: c.id, row, col, health: c.health, maxHealth: c.health, attackClock: c.interval * 0.35, produceClock: 4.5, position, offset:new Point(), spawn:1, hurt: 0, attackPulse: 0, age: 0, relocation: null })
    this.resources -= cardCost(this.level.id,c.id)
    this.cooldowns[c.id] = c.cooldown
    this.stats.placed++
    this.effects.ring(position.clone().setY(0.05), 0xf2df86, 0.6)
    this.audio.play('place')
    this.clearSelection()
  }

  private damageEnemy(e: EnemyUnit, damage: number) {
    if (e.health <= 0) return
    const absorbed = Math.min(e.shield, damage)
    e.shield -= absorbed
    e.health -= damage - absorbed
    e.hurt = 0.14
    if (e.health <= 0) this.removeEnemy(e, true)
  }

  private removeEnemy(e: EnemyUnit, reward: boolean) {
    const i = this.enemies.indexOf(e)
    if (i < 0) return
    this.enemies.splice(i, 1)
    if (reward) {
      if(this.level.id>=0){
        this.resources += ENEMY_MAP[e.kind].reward
        this.stats.collected += ENEMY_MAP[e.kind].reward
      }
      if(e.kind==='plankton_family' && e.health<=0){
        const rows=this.level.activeRows
        const i=rows.indexOf(e.row)
        for(const j of [0,1]){
          this.spawnEnemy('plankton_cousin',j ? rows[i+1]??rows[i-1]??e.row : e.row)
          this.enemies.at(-1)!.position.x=e.position.x+.14+j*.31
        }
      }
      this.stats.defeated++
      this.knockedOut.push({kind:e.kind,position:e.position,seconds:0})
    }
  }
  private removeDefender(d: DefenderUnit) {
    if (d.id === this.movingResidentId) this.clearSelection()
    this.defenders = this.defenders.filter(item => item !== d)
  }
  private removeProjectile(p: ProjectileUnit) {
    this.projectiles = this.projectiles.filter(item => item !== p)
  }
  private removeResource(r: ResourceUnit) {
    this.resourcesOnBoard = this.resourcesOnBoard.filter(item => item !== r)
  }
  private readSlot() {
    try {
      if (localStorage.getItem('bikini-active-story') === '2') return 'bikini-defense-save-2'
    } catch { /* keep the primary slot in memory */ }
    return 'bikini-defense-save'
  }
  get storySlot() { return this.saveKey.endsWith('-2') ? 2 : 1 }
  switchStory() {
    if (this.phase !== 'campaign') return
    const next = this.storySlot === 1 ? 2 : 1
    try {
      localStorage.setItem('bikini-active-story', String(next))
    } catch {
      this.storageAvailable = false
      this.notify()
      return
    }
    this.saveKey = this.readSlot()
    this.save = loadSave(this.saveKey)
    this.previousLoadouts = { adventure: [], challenge: [] }
    this.returnToCampaign()
  }
  private persist() { this.storageAvailable = writeSave(this.save, this.saveKey) }
  private setToast(message: string) { this.toast = message; this.toastClock = 2; this.notify() }
  private notify() { this.repaint = true; this.soundtrack(); this.listener(this.getSnapshot()) }
  private finish(victory: boolean) {
    this.phase = victory ? 'victory' : 'defeat'
    this.clearSelection()
    this.audio.play(victory ? 'win' : 'lose')
    if (victory && this.mode === 'adventure') {
      if (!this.save.completedLevels.includes(this.level.id)) {
        this.save.completedLevels.push(this.level.id)
        this.save.completedLevels.sort((a,b)=>a-b)
        this.save.unlockedDefenders = rosterFor(this.save.completedLevels)
        this.unlockId = this.level.rewardDefender
      }
      this.save.highestUnlockedLevel = Math.max(this.save.highestUnlockedLevel, Math.min(LEVELS.length, this.level.id + 1))
      this.persist()
    }
    this.notify()
  }

  private tutorial(): GameSnapshot['tutorial'] {
    if (this.level.id !== 1 || this.save.completedLevels.includes(1) || this.phase !== 'playing' ||
      this.waiting || this.retiring || this.migrating || this.stats.placed >= 2) return
    const placed = this.defenders[0]
    const kind = this.selection || (placed?.kind === 'spongebob' ? 'krabs' : 'spongebob')
    if (!this.loadout.includes(kind) || this.resources < DEFENDER_MAP[kind].cost || this.cooldowns[kind] > 0 || placed?.kind===kind) return
    let column = kind === 'krabs' ? 0 : 1
    if (placed?.col === column) column++
    const {x,y} = this.board.project({...cellWorld(2,column), y:1.18})
    return { kind, column, x, y }
  }

  getSnapshot(): GameSnapshot {
    const progress = this.phase === 'victory' ? 1 : Math.min(.99, this.elapsed / this.level.duration)
    return { phase: this.phase, tutorial:this.tutorial(), slots:this.slots, intro:this.intro, waiting:this.waiting, mode: this.mode, levelId: this.level.id, resources: this.resources, homeHealth: Math.max(0, this.homeHealth), elapsed: this.elapsed, waveLabel: progress < 0.36 ? '第一潮' : progress < 0.73 ? '第二潮' : '最终潮', progress, selectedDefenderId: this.selection, ...this.getSave(), cooldowns: { ...this.cooldowns }, speed: this.speed, retiring:this.retiring, migrating: this.migrating, movingResidentId: this.movingResidentId, loadout: [...this.loadout], eligibleResidents: this.getEligibleResidents(), incoming: this.wave[this.spawnIndex] && { ...this.wave[this.spawnIndex] }, enemiesRemaining: this.wave.length - this.spawnIndex + this.enemies.length, storageAvailable: this.storageAvailable, toast: this.toast, unlockId: this.unlockId, stats: { ...this.stats } }
  }

  startLevel(id: number) {
    if (!Number.isInteger(id) || id < 1 || id > this.save.highestUnlockedLevel || !LEVELS[id - 1]) return
    this.prepare(LEVELS[id - 1], 'adventure')
  }

  takeOver(){
    if (!this.waiting||this.hudOccluded||this.phase!=='playing')return
    this.waiting=false
    this.intro=0
    this.lastTime=performance.now()
    this.notify()
  }

  startFree(level:LevelConfig=MARKET,slots=6){
    const current=this.phase==='loadout'?this.loadout:[]
    this.capacity=Math.max(6,Math.min(10,slots))
    this.prepare(level,'challenge',true)
    this.loadout=current.filter(id=>this.save.unlockedDefenders.includes(id)).slice(0,this.slots)
    this.notify()
  }
  setSlots(n:number){
    if(this.phase!=='loadout'||this.level.id>=0||![6,8,10].includes(n))return
    this.capacity=n
    this.loadout=this.loadout.slice(0,n)
    this.notify()
  }
  clearSquad(){
    if(this.phase==='loadout'){this.loadout=[];this.notify()}
  }
  private getEligibleResidents() {
    return [...this.save.unlockedDefenders]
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
    if(!force && mode==='adventure' && !this.previousLoadouts[mode]?.length)this.loadout=[]
    this.phase = 'loadout'
    this.stats = { defeated: 0, collected: 0, placed: 0 }
    this.resources = level.initialResources
    this.homeHealth = 1
    this.elapsed = 0
    this.spawnIndex = 0
    this.wave = level.id<0 ? patrol(level) : buildWave(level)
    this.cooldowns = {}
    this.unlockId = ''
    this.toast = ''
    this.pointerInside = false
    this.notify()
  }
  toggleLoadout(id: string) {
    if (this.phase !== 'loadout' || this.hudOccluded || !this.getEligibleResidents().includes(id) || !DEFENDER_MAP[id]) return
    if (this.loadout.includes(id)) this.loadout = this.loadout.filter(item => item !== id)
    else if (this.loadout.length < (this.slots)) this.loadout = [...this.loadout, id]
    this.notify()
  }
  confirmLoadout() {
    if (this.phase !== 'loadout' || this.hudOccluded || !isValidLoadout(this.loadout, this.getEligibleResidents(),this.slots)) return
    this.begin(this.level, this.mode, this.loadout)
  }
  changeLoadout() {
    if(this.level.id<0) {
      const squad=this.loadout
      this.prepare(this.level, 'challenge', true)
      this.useSquad(squad)
    } else this.prepare(this.level, this.mode, true)
  }
  private begin(level: LevelConfig, mode: GameMode, loadout: string[]) {
    const eligible = this.getEligibleResidents()
    if (!isValidLoadout(loadout, eligible,level.id<0?this.capacity:RESIDENT_SLOTS)) return
    this.clearEntities()
    this.mode = mode
    this.level = level
    this.loadout = [...loadout]
    if(level.id>=0) this.previousLoadouts[mode] = [...loadout]
    this.phase = 'playing'
    this.resources = level.initialResources
    this.homeHealth = 1
    this.elapsed = 0
    this.spawnIndex = 0
    this.nextId = 1
    this.resourceClock = 3.8
    this.wave = level.id<0 ? patrol(level) : buildWave(level)
    this.unlockId = ''
    this.stats = { defeated: 0, collected: 0, placed: 0 }
    this.cooldowns = Object.fromEntries(DEFENDERS.map(c => [c.id, 0]))
    this.pointerInside = false
    this.hudOccluded = false
    this.rescues = level.activeRows.map(makeRescue)
    this.waiting=true
    this.intro=2.2
    this.audio.play('place')
    this.toast=''
    this.toastClock=0
    this.notify()
  }
  returnToCampaign() {
    this.clearEntities()
    this.phase = 'campaign'
    this.hudOccluded = false
    this.unlockId = ''
    this.mode = 'adventure'
    this.level = LEVELS[this.save.highestUnlockedLevel - 1]
    this.loadout = []
    this.resize()
    this.wave = buildWave(this.level)
    this.spawnIndex = 0
    this.elapsed = 0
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
    this.notify()
  }
  setOverlayOpen(open: boolean) { this.hudOccluded = open; this.soundtrack(); this.repaint = true; this.pointerInside = false }
  setSpeed() { this.speed = this.speed === 1 ? 2 : 1; this.notify() }
  setMuted(muted: boolean) { this.audio.setMuted(muted) }
  setMusic(enabled:boolean, volume:number) {
    this.audio.setMusicMuted?.(!enabled)
    this.audio.setMusicVolume?.(volume)
  }
  private soundtrack() {
    const scene = this.phase === 'campaign' || this.phase === 'loadout' ? 'menu' :
      this.phase === 'victory' || this.phase === 'defeat' ? 'silent' :
      this.phase === 'paused' || this.hudOccluded ? 'paused' :
      this.elapsed >= this.level.duration * .73 ? 'final' : 'battle'
    this.audio.setMusicScene?.(scene)
  }
  selectDefender(id: string) {
    if (this.phase !== 'playing' || this.hudOccluded || !DEFENDER_MAP[id] || !this.loadout.includes(id)) return
    this.takeOver()
    const next = this.selection === id ? '' : id
    this.clearSelection()
    if (next && this.resources >= cardCost(this.level.id,id) && !(this.cooldowns[id] > 0)) {
      this.selection = next
      this.toast = ''
      this.toastClock = 0
    }
    this.notify()
  }
  toggleRetire() {
    if (this.phase !== 'playing' || this.hudOccluded) return
    this.takeOver()
    const next = !this.retiring
    this.clearSelection()
    this.retiring = next
    this.notify()
  }
  private retire(d: DefenderUnit) {
    const refund = this.level.id<0 ? 0 : Math.floor(DEFENDER_MAP[d.kind].cost / 50) * 25
    this.removeDefender(d)
    this.resources += refund
    this.audio.play('coin')
    this.clearSelection()
    this.setToast('撤回' + DEFENDER_MAP[d.kind].name + (refund?'，返还 ' + refund + ' 蟹堡':''))
  }
  toggleMigration() {
    if(this.level.id<0)return
    if (this.phase !== 'playing' || this.hudOccluded) return
    const next = !this.migrating
    this.clearSelection()
    this.migrating = next
    this.notify()
  }
  clearSelection() {
    this.selection = ''
    this.retiring = false
    this.migrating = false
    this.movingResidentId = null
    this.notify()
  }
  getSave() { return { ...this.save, completedLevels: [...this.save.completedLevels], unlockedDefenders: [...this.save.unlockedDefenders], seenEnemies: [...this.save.seenEnemies] } }
  getLevel() { return this.level }
  resetProgress() { this.save = defaultSave(); this.previousLoadouts = {adventure:[],challenge:[]}; this.persist(); this.returnToCampaign() }
  private clearEntities() {
    this.board.clear()
    this.waiting=false
    this.intro=0
    this.clearSelection()
    this.defenders = []; this.enemies = []; this.projectiles = []; this.resourcesOnBoard = []
    this.rescues = []
    this.knockedOut=[]
    this.effects.reset()
  }
  describe() {
    const s = this.getSnapshot()
    const active = this.phase !== 'campaign'
    const project = (p: Point) => {
      const {x,y}=this.board.project(p)
      return [Math.round(x),Math.round(y)]
    }
    const round = (x: number) => +x.toFixed(2)
    return {
      mode: s.phase, storySlot: this.storySlot, campaignLevel: s.highestUnlockedLevel, done: s.completedLevels, unlocked: s.unlockedDefenders,
      ...(active ? {
        game: s.mode, art:'hand-drawn',waiting:this.waiting, level: this.level.name,intro:round(this.intro), elapsed: round(s.elapsed), speed: s.speed, wave: s.waveLabel,
        resources: s.resources, hp: s.homeHealth, kills: s.stats.defeated, remaining: s.enemiesRemaining,
        tip: adviceFor(this.level,s.unlockedDefenders), tutorial:s.tutorial, slots:this.slots, lifebuoys: this.rescues.map(r => [r.row, r.visible ? r.moving ? 'rolling' : 'ready' : 'spent']),
        selected: s.selectedDefenderId, retiring: this.retiring, migrating: s.migrating, moving: s.movingResidentId,
        cards: this.loadout.map(id => ({ id, cost: cardCost(this.level.id,id), wait: round(this.cooldowns[id] || 0) })),
        axes: '0-based [row,col] down, right from top left. Screen pixels [x,y]. Enemy and shot x in columns.',
        rows: this.level.activeRows, first: project(new Point(cellWorld(0,0).x,0,cellWorld(0,0).z)),
        last: project(new Point(cellWorld(4,8).x,0,cellWorld(4,8).z)),
        residents: this.defenders.map(d => [d.kind,d.row,d.col,round(d.health)]),
        enemies: this.enemies.map(e => ({id:e.kind, row:e.row, x:round((e.position.x - BOARD_LEFT)/CELL_X - .5), hp:round(e.health), shield:e.shield, stopped:Math.max(e.stunUntil,e.frozenUntil)>this.elapsed})),
        shots: this.projectiles.map(p => [p.source,p.row,round((p.position.x-BOARD_LEFT)/CELL_X-.5)]),
        burgers: this.resourcesOnBoard.map(r => project(r.position)),
        next: s.incoming, message:s.toast,
      } : {})
    }
  }
  getDiagnostics() {
    const project = (p:Point) => this.board.project(p)
    return {
      snapshot: this.getSnapshot(),
      residents: this.defenders.map(d => ({ uid:d.id, id:d.kind, row:d.row, col:d.col, health:d.health, position:d.position.toArray(), attackClock:d.attackClock, produceClock:d.produceClock, attackPulse:d.attackPulse, relocating:!!d.relocation })),
      enemies: this.enemies.map(e => ({ id: e.kind, row: e.row, health: e.health, shield: e.shield, x: e.position.x })),
      resources: this.resourcesOnBoard.map(r => ({ id: r.id, ...project(r.position) })),
      cells: Array.from({ length: 45 }, (_, i) => { const row = Math.floor(i / 9), col = i % 9, p = cellWorld(row, col); return { row, col, ...project(new Point(p.x, 0, p.z)) } }),
      effects: this.effects.activeCount, projectiles: this.projectiles.length,
      shots: this.projectiles.map(p => ({ id: p.source, row: p.row, position: p.position.toArray(), origin: p.origin.toArray() })),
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
    this.audio.dispose?.()
  }
}
