export type GamePhase = 'start' | 'playing' | 'paused' | 'victory' | 'defeat'

export type DefenderKind =
  | 'spongebob'
  | 'patrick'
  | 'squidward'
  | 'sandy'
  | 'krabs'
  | 'gary'

export type EnemyKind =
  | 'planktonScout'
  | 'spongeRobot'
  | 'bubbleBass'
  | 'flyingDutchman'

export type DefenderAbility =
  | 'projectile'
  | 'block'
  | 'pierce'
  | 'splash'
  | 'produce'
  | 'slowZone'

export interface DefenderConfig {
  id: DefenderKind
  name: string
  shortName: string
  title: string
  icon: string
  color: string
  cost: number
  maxHealth: number
  cooldownMs: number
  attackIntervalMs: number
  damage: number
  projectileSpeed: number
  ability: DefenderAbility
  description: string
}

export interface EnemyConfig {
  id: EnemyKind
  name: string
  icon: string
  color: string
  maxHealth: number
  shield: number
  speed: number
  damage: number
  attackIntervalMs: number
  reward: number
  movement: 'straight' | 'laneShift'
  projectileResistance: number
}

export interface BattleStatistics {
  enemiesDefeated: number
  resourcesCollected: number
  defendersPlaced: number
  elapsedMs: number
}

export interface GameSnapshot {
  phase: GamePhase
  homeHealth: number
  maxHomeHealth: number
  resources: number
  elapsedMs: number
  waveIndex: number
  waveLabel: string
  waveProgress: number
  nextWaveSeconds: number
  selectedDefenderId: DefenderKind
  cooldowns: Record<DefenderKind, number>
  toast: string
  alert: string
  muted: boolean
  statistics: BattleStatistics
}

export interface DefenderEntity {
  id: number
  kind: DefenderKind
  row: number
  col: number
  x: number
  y: number
  health: number
  maxHealth: number
  attackTimerMs: number
  productionTimerMs: number
  hitFlashMs: number
}

export interface EnemyEntity {
  id: number
  kind: EnemyKind
  row: number
  x: number
  y: number
  renderY: number
  health: number
  maxHealth: number
  shield: number
  maxShield: number
  attackTimerMs: number
  slowUntilMs: number
  stunUntilMs: number
  shiftedLane: boolean
  shiftingUntilMs: number
  fromY: number
  targetY: number
  hitFlashMs: number
}

export interface ProjectileEntity {
  id: number
  source: DefenderKind
  row: number
  x: number
  y: number
  speed: number
  damage: number
  radius: number
  hitsLeft: number
  hitEnemyIds: number[]
}

export interface ResourceEntity {
  id: number
  x: number
  y: number
  targetY: number
  value: number
  ageMs: number
  lifetimeMs: number
  source: 'sky' | 'krabs'
}

export interface ParticleEntity {
  id: number
  x: number
  y: number
  vx: number
  vy: number
  ageMs: number
  lifetimeMs: number
  color: string
  size: number
  type: 'bubble' | 'spark' | 'coin' | 'note' | 'confetti'
}

export interface FloatingText {
  id: number
  x: number
  y: number
  text: string
  color: string
  ageMs: number
}

export interface SpawnEvent {
  atMs: number
  kind: EnemyKind
  row: number
}

export interface PlacementResult {
  ok: boolean
  message: string
}

export interface Point {
  x: number
  y: number
}
