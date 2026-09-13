import { GameAudio } from './audio'
import {
  BOARD_COLS,
  BOARD_HEIGHT,
  BOARD_ROWS,
  BOARD_WIDTH,
  BOARD_X,
  BOARD_Y,
  CELL_HEIGHT,
  CELL_WIDTH,
  DEFENDER_CONFIGS,
  DEFENDER_ORDER,
  ENEMY_CONFIGS,
  HOME_LINE_X,
  INITIAL_RESOURCES,
  LEVEL_DURATION_MS,
  MAX_HOME_HEALTH,
  WAVE_EVENTS,
  cellCenter,
  getWaveInfo,
} from './config'
import type {
  BattleStatistics,
  DefenderEntity,
  DefenderKind,
  EnemyEntity,
  EnemyKind,
  FloatingText,
  GamePhase,
  GameSnapshot,
  ParticleEntity,
  PlacementResult,
  Point,
  ProjectileEntity,
  ResourceEntity,
} from './types'

type SnapshotListener = (snapshot: GameSnapshot) => void

const emptyCooldowns = (): Record<DefenderKind, number> => ({
  spongebob: 0,
  patrick: 0,
  squidward: 0,
  sandy: 0,
  krabs: 0,
  gary: 0,
})

const emptyStatistics = (): BattleStatistics => ({
  enemiesDefeated: 0,
  resourcesCollected: 0,
  defendersPlaced: 0,
  elapsedMs: 0,
})

export class GameEngine {
  phase: GamePhase = 'start'
  homeHealth = MAX_HOME_HEALTH
  resources = INITIAL_RESOURCES
  elapsedMs = 0
  selectedDefenderId: DefenderKind = 'krabs'
  cooldowns = emptyCooldowns()
  defenders: DefenderEntity[] = []
  enemies: EnemyEntity[] = []
  projectiles: ProjectileEntity[] = []
  resourceDrops: ResourceEntity[] = []
  particles: ParticleEntity[] = []
  floatingTexts: FloatingText[] = []
  statistics = emptyStatistics()
  muted = false
  toast = ''
  alert = ''
  hoverCell: { row: number; col: number } | null = null

  private nextEntityId = 1
  private spawnedEventCount = 0
  private naturalResourceTimerMs = 5_000
  private toastTimerMs = 0
  private alertTimerMs = 0
  private snapshotTimerMs = 0
  private finalClearTimerMs = 0
  private listener: SnapshotListener
  private audio = new GameAudio()

  constructor(listener: SnapshotListener = () => undefined) {
    this.listener = listener
    this.publishSnapshot()
  }

  setListener(listener: SnapshotListener) {
    this.listener = listener
    this.publishSnapshot()
  }

  start() {
    this.resetState()
    this.phase = 'playing'
    this.showAlert('守住菠萝屋！', 2_200)
    this.publishSnapshot()
  }

  restart() {
    this.start()
  }

  pause() {
    if (this.phase !== 'playing') return
    this.phase = 'paused'
    this.publishSnapshot()
  }

  resume() {
    if (this.phase !== 'paused') return
    this.phase = 'playing'
    this.publishSnapshot()
  }

  togglePause() {
    if (this.phase === 'playing') this.pause()
    else if (this.phase === 'paused') this.resume()
  }

  toggleMuted() {
    this.muted = !this.muted
    this.audio.setMuted(this.muted)
    this.publishSnapshot()
  }

  selectDefender(kind: DefenderKind) {
    this.selectedDefenderId = kind
    this.publishSnapshot()
  }

  setHoverFromPoint(point: Point | null) {
    if (!point || !this.isPointOnBoard(point)) {
      this.hoverCell = null
      return
    }
    this.hoverCell = {
      col: Math.floor((point.x - BOARD_X) / CELL_WIDTH),
      row: Math.floor((point.y - BOARD_Y) / CELL_HEIGHT),
    }
  }

  handleWorldClick(point: Point): PlacementResult {
    if (this.phase !== 'playing') return { ok: false, message: '游戏尚未进行' }

    const collected = this.collectResourceAt(point)
    if (collected) return { ok: true, message: `收集 ${collected} 枚蟹堡币` }

    if (!this.isPointOnBoard(point)) {
      this.showToast('请在沙地网格中放置角色')
      return { ok: false, message: '超出放置区域' }
    }

    const col = Math.floor((point.x - BOARD_X) / CELL_WIDTH)
    const row = Math.floor((point.y - BOARD_Y) / CELL_HEIGHT)
    return this.tryPlace(this.selectedDefenderId, row, col)
  }

  tryPlace(kind: DefenderKind, row: number, col: number): PlacementResult {
    const config = DEFENDER_CONFIGS[kind]
    if (this.phase !== 'playing') return { ok: false, message: '游戏尚未进行' }
    if (row < 0 || row >= BOARD_ROWS || col < 0 || col >= BOARD_COLS) {
      return { ok: false, message: '无效网格' }
    }
    if (this.defenders.some((defender) => defender.row === row && defender.col === col)) {
      this.showToast('这里已经有一位守卫了')
      return { ok: false, message: '网格已占用' }
    }
    if (this.cooldowns[kind] > 0) {
      this.showToast(`${config.name}还在准备中`)
      return { ok: false, message: '角色冷却中' }
    }
    if (this.resources < config.cost) {
      this.showToast(`还差 ${config.cost - this.resources} 枚蟹堡币`)
      return { ok: false, message: '资源不足' }
    }

    const center = cellCenter(row, col)
    this.resources -= config.cost
    this.cooldowns[kind] = config.cooldownMs
    this.statistics.defendersPlaced += 1
    this.defenders.push({
      id: this.id(),
      kind,
      row,
      col,
      x: center.x,
      y: center.y,
      health: config.maxHealth,
      maxHealth: config.maxHealth,
      attackTimerMs: kind === 'krabs' ? 4_000 : config.attackIntervalMs * 0.45,
      productionTimerMs: kind === 'krabs' ? 5_500 : 0,
      hitFlashMs: 0,
    })
    this.spawnBurst(center.x, center.y, config.color, 9, 'bubble')
    this.audio.play('place')
    this.showToast(`${config.name}上场！`)
    this.publishSnapshot()
    return { ok: true, message: '放置成功' }
  }

  update(rawDeltaMs: number) {
    if (this.phase !== 'playing') return
    const deltaMs = Math.min(Math.max(rawDeltaMs, 0), 50)
    this.elapsedMs += deltaMs
    this.statistics.elapsedMs = this.elapsedMs
    this.updateTimers(deltaMs)
    this.updateWaves()
    this.updateDefenders(deltaMs)
    this.updateEnemies(deltaMs)
    this.updateProjectiles(deltaMs)
    this.updateResources(deltaMs)
    this.updateParticles(deltaMs)
    this.checkEndConditions(deltaMs)

    this.snapshotTimerMs -= deltaMs
    if (this.snapshotTimerMs <= 0) {
      this.snapshotTimerMs = 100
      this.publishSnapshot()
    }
  }

  getSnapshot(): GameSnapshot {
    const wave = getWaveInfo(this.elapsedMs)
    const waveProgress = Math.min(
      1,
      Math.max(0, (this.elapsedMs - wave.start) / Math.max(1, wave.end - wave.start)),
    )
    return {
      phase: this.phase,
      homeHealth: this.homeHealth,
      maxHomeHealth: MAX_HOME_HEALTH,
      resources: this.resources,
      elapsedMs: this.elapsedMs,
      waveIndex: wave.index,
      waveLabel: wave.label,
      waveProgress,
      nextWaveSeconds: wave.next ? Math.max(0, Math.ceil((wave.next - this.elapsedMs) / 1000)) : 0,
      selectedDefenderId: this.selectedDefenderId,
      cooldowns: { ...this.cooldowns },
      toast: this.toast,
      alert: this.alert,
      muted: this.muted,
      statistics: { ...this.statistics },
    }
  }

  private resetState() {
    this.phase = 'start'
    this.homeHealth = MAX_HOME_HEALTH
    this.resources = INITIAL_RESOURCES
    this.elapsedMs = 0
    this.selectedDefenderId = 'krabs'
    this.cooldowns = emptyCooldowns()
    this.defenders = []
    this.enemies = []
    this.projectiles = []
    this.resourceDrops = []
    this.particles = []
    this.floatingTexts = []
    this.statistics = emptyStatistics()
    this.hoverCell = null
    this.spawnedEventCount = 0
    this.naturalResourceTimerMs = 4_500
    this.toastTimerMs = 0
    this.alertTimerMs = 0
    this.snapshotTimerMs = 0
    this.finalClearTimerMs = 0
    this.nextEntityId = 1
  }

  private updateTimers(deltaMs: number) {
    DEFENDER_ORDER.forEach((kind) => {
      this.cooldowns[kind] = Math.max(0, this.cooldowns[kind] - deltaMs)
    })
    this.toastTimerMs -= deltaMs
    if (this.toastTimerMs <= 0) this.toast = ''
    this.alertTimerMs -= deltaMs
    if (this.alertTimerMs <= 0) this.alert = ''
  }

  private updateWaves() {
    while (
      this.spawnedEventCount < WAVE_EVENTS.length &&
      WAVE_EVENTS[this.spawnedEventCount].atMs <= this.elapsedMs
    ) {
      const event = WAVE_EVENTS[this.spawnedEventCount]
      this.spawnEnemy(event.kind, event.row)
      this.spawnedEventCount += 1
    }

    const previousTime = this.elapsedMs - 50
    if (previousTime < 78_000 && this.elapsedMs >= 78_000) {
      this.showAlert('第二潮：重装客来了！', 3_000)
      this.audio.play('alert')
    }
    if (previousTime < 166_000 && this.elapsedMs >= 166_000) {
      this.showAlert('最终潮：幽灵风暴！', 3_500)
      this.audio.play('alert')
    }
  }

  private spawnEnemy(kind: EnemyKind, row: number) {
    const config = ENEMY_CONFIGS[kind]
    const center = cellCenter(row, BOARD_COLS - 1)
    this.enemies.push({
      id: this.id(),
      kind,
      row,
      x: BOARD_X + BOARD_WIDTH + 72 + Math.random() * 38,
      y: center.y,
      renderY: center.y,
      health: config.maxHealth,
      maxHealth: config.maxHealth,
      shield: config.shield,
      maxShield: config.shield,
      attackTimerMs: config.attackIntervalMs * 0.5,
      slowUntilMs: 0,
      stunUntilMs: 0,
      shiftedLane: false,
      shiftingUntilMs: 0,
      fromY: center.y,
      targetY: center.y,
      hitFlashMs: 0,
    })
    this.spawnBurst(BOARD_X + BOARD_WIDTH + 30, center.y, config.color, 5, 'bubble')
  }

  private updateDefenders(deltaMs: number) {
    for (const defender of this.defenders) {
      const config = DEFENDER_CONFIGS[defender.kind]
      defender.hitFlashMs = Math.max(0, defender.hitFlashMs - deltaMs)

      if (config.ability === 'produce') {
        defender.productionTimerMs -= deltaMs
        if (defender.productionTimerMs <= 0) {
          defender.productionTimerMs = 10_500
          this.spawnResource(defender.x + 18, defender.y - 18, 'krabs')
        }
        continue
      }

      if (config.ability === 'block') continue

      defender.attackTimerMs -= deltaMs
      const targets = this.enemies.filter(
        (enemy) => enemy.row === defender.row && enemy.x > defender.x - 20,
      )
      if (targets.length === 0 || defender.attackTimerMs > 0) continue

      defender.attackTimerMs = config.attackIntervalMs
      if (config.ability === 'slowZone') {
        for (const enemy of targets) {
          if (enemy.x < defender.x + 185) {
            this.damageEnemy(enemy, config.damage, 'slow')
            enemy.slowUntilMs = Math.max(enemy.slowUntilMs, this.elapsedMs + 1_100)
          }
        }
        this.spawnBurst(defender.x + 75, defender.y + 25, '#6DE1B7', 4, 'bubble')
        continue
      }

      this.projectiles.push({
        id: this.id(),
        source: defender.kind,
        row: defender.row,
        x: defender.x + 30,
        y: defender.y - 7,
        speed: config.projectileSpeed,
        damage: config.damage,
        radius: config.ability === 'splash' ? 110 : 20,
        hitsLeft: config.ability === 'pierce' ? 2 : 1,
        hitEnemyIds: [],
      })
      this.audio.play('shoot')
    }

    this.defenders = this.defenders.filter((defender) => {
      if (defender.health > 0) return true
      this.spawnBurst(defender.x, defender.y, '#FFDF8A', 12, 'spark')
      return false
    })
  }

  private updateEnemies(deltaMs: number) {
    for (const enemy of this.enemies) {
      const config = ENEMY_CONFIGS[enemy.kind]
      enemy.hitFlashMs = Math.max(0, enemy.hitFlashMs - deltaMs)

      if (
        config.movement === 'laneShift' &&
        !enemy.shiftedLane &&
        enemy.x < BOARD_X + BOARD_WIDTH * 0.72
      ) {
        const direction = enemy.row === 0 ? 1 : enemy.row === BOARD_ROWS - 1 ? -1 : Math.random() > 0.5 ? 1 : -1
        enemy.fromY = enemy.renderY
        enemy.row += direction
        enemy.targetY = cellCenter(enemy.row, 0).y
        enemy.shiftingUntilMs = this.elapsedMs + 850
        enemy.shiftedLane = true
        this.spawnBurst(enemy.x, enemy.renderY, '#8BFFD1', 9, 'bubble')
      }

      if (enemy.shiftingUntilMs > this.elapsedMs) {
        const progress = 1 - (enemy.shiftingUntilMs - this.elapsedMs) / 850
        const eased = 0.5 - Math.cos(progress * Math.PI) / 2
        enemy.renderY = enemy.fromY + (enemy.targetY - enemy.fromY) * eased
      } else {
        enemy.renderY = enemy.targetY
        enemy.y = enemy.targetY
      }

      const blocker = this.findBlocker(enemy)
      if (blocker) {
        enemy.attackTimerMs -= deltaMs
        if (enemy.attackTimerMs <= 0 && enemy.stunUntilMs <= this.elapsedMs) {
          enemy.attackTimerMs = config.attackIntervalMs
          blocker.health -= config.damage
          blocker.hitFlashMs = 130
          this.addFloatingText(blocker.x, blocker.y - 36, `-${config.damage}`, '#FF8C7D')
          if (blocker.kind === 'patrick' && Math.random() < 0.22) {
            enemy.stunUntilMs = this.elapsedMs + 1_100
            this.addFloatingText(enemy.x, enemy.renderY - 48, '拍晕！', '#FFE36A')
          }
          this.audio.play('hit')
        }
      } else if (enemy.stunUntilMs <= this.elapsedMs) {
        const slowMultiplier = enemy.slowUntilMs > this.elapsedMs ? 0.43 : 1
        enemy.x -= (config.speed * slowMultiplier * deltaMs) / 1_000
      }

      if (enemy.x < HOME_LINE_X) {
        enemy.health = -999
        this.homeHealth -= 1
        this.addFloatingText(HOME_LINE_X, enemy.renderY, '家园 -1', '#FF616E')
        this.showToast('敌人突破了防线！')
        this.audio.play('alert')
      }
    }

    this.enemies = this.enemies.filter((enemy) => enemy.health > 0)
  }

  private findBlocker(enemy: EnemyEntity) {
    return this.defenders
      .filter(
        (defender) =>
          defender.row === enemy.row &&
          enemy.x >= defender.x - 30 &&
          enemy.x <= defender.x + 58,
      )
      .sort((a, b) => b.x - a.x)[0]
  }

  private updateProjectiles(deltaMs: number) {
    for (const projectile of this.projectiles) {
      projectile.x += (projectile.speed * deltaMs) / 1_000
      const possibleTargets = this.enemies
        .filter(
          (enemy) =>
            enemy.row === projectile.row &&
            !projectile.hitEnemyIds.includes(enemy.id) &&
            Math.abs(enemy.x - projectile.x) < 31,
        )
        .sort((a, b) => a.x - b.x)

      const target = possibleTargets[0]
      if (!target) continue

      projectile.hitEnemyIds.push(target.id)
      projectile.hitsLeft -= 1
      if (projectile.source === 'sandy') {
        for (const enemy of this.enemies) {
          const distance = Math.hypot(enemy.x - target.x, enemy.renderY - target.renderY)
          if (distance <= projectile.radius) {
            this.damageEnemy(enemy, projectile.damage, 'splash')
          }
        }
        this.spawnBurst(target.x, target.renderY, '#FF9D3D', 20, 'spark')
      } else {
        this.damageEnemy(
          target,
          projectile.damage,
          projectile.source === 'squidward' ? 'pierce' : 'projectile',
        )
        if (projectile.source === 'squidward') {
          target.slowUntilMs = Math.max(target.slowUntilMs, this.elapsedMs + 2_200)
          this.spawnBurst(target.x, target.renderY, '#9EF6EC', 5, 'note')
        } else {
          this.spawnBurst(target.x, target.renderY, '#D7FAFF', 5, 'bubble')
        }
      }
    }

    this.projectiles = this.projectiles.filter(
      (projectile) =>
        projectile.hitsLeft > 0 && projectile.x < BOARD_X + BOARD_WIDTH + 120,
    )
  }

  private damageEnemy(
    enemy: EnemyEntity,
    rawDamage: number,
    source: 'projectile' | 'pierce' | 'splash' | 'slow',
  ) {
    if (enemy.health <= 0) return
    const config = ENEMY_CONFIGS[enemy.kind]
    const resistance = source === 'projectile' ? config.projectileResistance : 0
    let damage = Math.max(1, Math.round(rawDamage * (1 - resistance)))

    if (enemy.shield > 0) {
      const shieldDamage = Math.min(enemy.shield, damage)
      enemy.shield -= shieldDamage
      damage -= shieldDamage
      if (enemy.shield <= 0) {
        this.addFloatingText(enemy.x, enemy.renderY - 46, '护盾破裂！', '#9EEFFF')
        this.spawnBurst(enemy.x, enemy.renderY, '#93E6FF', 12, 'spark')
      }
    }
    enemy.health -= damage
    enemy.hitFlashMs = 110
    if (rawDamage >= 20) {
      this.addFloatingText(enemy.x, enemy.renderY - 35, `-${Math.round(rawDamage)}`, '#FFF1A6')
    }

    if (enemy.health <= 0) {
      this.statistics.enemiesDefeated += 1
      this.resources += config.reward
      this.statistics.resourcesCollected += config.reward
      this.addFloatingText(enemy.x, enemy.renderY - 15, `+${config.reward}`, '#FFE15C')
      this.spawnBurst(enemy.x, enemy.renderY, config.color, 13, 'bubble')
      this.audio.play('coin')
    }
  }

  private updateResources(deltaMs: number) {
    this.naturalResourceTimerMs -= deltaMs
    if (this.naturalResourceTimerMs <= 0) {
      this.naturalResourceTimerMs = 8_000 + Math.random() * 4_000
      const x = BOARD_X + 70 + Math.random() * (BOARD_WIDTH - 140)
      const targetY = BOARD_Y + 60 + Math.random() * (BOARD_HEIGHT - 120)
      this.resourceDrops.push({
        id: this.id(),
        x,
        y: BOARD_Y - 45,
        targetY,
        value: 25,
        ageMs: 0,
        lifetimeMs: 12_000,
        source: 'sky',
      })
    }

    for (const resource of this.resourceDrops) {
      resource.ageMs += deltaMs
      resource.y += (resource.targetY - resource.y) * Math.min(1, deltaMs / 420)
    }
    this.resourceDrops = this.resourceDrops.filter(
      (resource) => resource.ageMs < resource.lifetimeMs,
    )
  }

  private spawnResource(x: number, y: number, source: 'sky' | 'krabs') {
    this.resourceDrops.push({
      id: this.id(),
      x,
      y: y - 70,
      targetY: y,
      value: 25,
      ageMs: 0,
      lifetimeMs: 13_000,
      source,
    })
    this.spawnBurst(x, y, '#FFE35A', 8, 'coin')
  }

  private collectResourceAt(point: Point) {
    const target = this.resourceDrops.find(
      (resource) => Math.hypot(resource.x - point.x, resource.y - point.y) <= 45,
    )
    if (!target) return 0
    this.resourceDrops = this.resourceDrops.filter((resource) => resource.id !== target.id)
    this.resources += target.value
    this.statistics.resourcesCollected += target.value
    this.addFloatingText(target.x, target.y - 18, `+${target.value}`, '#FFE15C')
    this.spawnBurst(target.x, target.y, '#FFE15C', 12, 'coin')
    this.audio.play('coin')
    this.publishSnapshot()
    return target.value
  }

  private updateParticles(deltaMs: number) {
    for (const particle of this.particles) {
      particle.ageMs += deltaMs
      particle.x += (particle.vx * deltaMs) / 1_000
      particle.y += (particle.vy * deltaMs) / 1_000
      particle.vy += (particle.type === 'confetti' ? 25 : -8) * (deltaMs / 1_000)
    }
    this.particles = this.particles.filter(
      (particle) => particle.ageMs < particle.lifetimeMs,
    )
    for (const text of this.floatingTexts) {
      text.ageMs += deltaMs
      text.y -= (32 * deltaMs) / 1_000
    }
    this.floatingTexts = this.floatingTexts.filter((text) => text.ageMs < 900)
  }

  private checkEndConditions(deltaMs: number) {
    if (this.homeHealth <= 0) {
      this.phase = 'defeat'
      this.alert = ''
      this.audio.play('lose')
      this.publishSnapshot()
      return
    }

    if (this.spawnedEventCount === WAVE_EVENTS.length && this.enemies.length === 0) {
      this.finalClearTimerMs += deltaMs
      if (this.finalClearTimerMs >= 1_400) {
        this.phase = 'victory'
        this.alert = ''
        this.createVictoryConfetti()
        this.audio.play('win')
        this.publishSnapshot()
      }
    } else {
      this.finalClearTimerMs = 0
    }
  }

  private isPointOnBoard(point: Point) {
    return (
      point.x >= BOARD_X &&
      point.x < BOARD_X + BOARD_WIDTH &&
      point.y >= BOARD_Y &&
      point.y < BOARD_Y + BOARD_HEIGHT
    )
  }

  private addFloatingText(x: number, y: number, text: string, color: string) {
    this.floatingTexts.push({ id: this.id(), x, y, text, color, ageMs: 0 })
  }

  private spawnBurst(
    x: number,
    y: number,
    color: string,
    amount: number,
    type: ParticleEntity['type'],
  ) {
    for (let index = 0; index < amount; index += 1) {
      const angle = Math.random() * Math.PI * 2
      const speed = 25 + Math.random() * 90
      this.particles.push({
        id: this.id(),
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        ageMs: 0,
        lifetimeMs: 450 + Math.random() * 600,
        color,
        size: 3 + Math.random() * 7,
        type,
      })
    }
    if (this.particles.length > 260) this.particles.splice(0, this.particles.length - 260)
  }

  private createVictoryConfetti() {
    for (let index = 0; index < 90; index += 1) {
      this.particles.push({
        id: this.id(),
        x: BOARD_X + Math.random() * BOARD_WIDTH,
        y: BOARD_Y - Math.random() * 220,
        vx: -40 + Math.random() * 80,
        vy: 20 + Math.random() * 80,
        ageMs: 0,
        lifetimeMs: 3_000,
        color: ['#FFE15C', '#FF6F88', '#65E9D0', '#FFFFFF'][index % 4],
        size: 4 + Math.random() * 7,
        type: 'confetti',
      })
    }
  }

  private showToast(message: string) {
    this.toast = message
    this.toastTimerMs = 2_000
  }

  private showAlert(message: string, durationMs: number) {
    this.alert = message
    this.alertTimerMs = durationMs
  }

  private publishSnapshot() {
    this.listener(this.getSnapshot())
  }

  private id() {
    const id = this.nextEntityId
    this.nextEntityId += 1
    return id
  }
}

export const levelDurationMs = LEVEL_DURATION_MS
