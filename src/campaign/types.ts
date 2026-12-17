import type { Point } from './point'

export type GamePhase = 'campaign' | 'loadout' | 'playing' | 'paused' | 'victory' | 'defeat'
export type GameMode = 'adventure' | 'challenge'

export type Ability =
  | 'chorus' | 'bounce' | 'shock' | 'root' | 'thorns' | 'prism'
  | 'projectile'
  | 'heal'
  | 'freeze'
  | 'produce'
  | 'block'
  | 'pierce'
  | 'slow'
  | 'splash'
  | 'melee'
  | 'knockback'
  | 'sonic'
  | 'laser'
  | 'lightning'
  | 'trap'

export type Movement = 'straight' | 'zigzag' | 'flying' | 'laneShift' | 'ranged' | 'charge'

export interface DefenderConfig {
  id: string
  name: string
  title: string
  icon: string
  family: string
  cost: number
  health: number
  damage: number
  healing?: number
  interval: number
  cooldown: number
  ability: Ability
  color: number
  accent: number
  description: string
}

export interface EnemyConfig {
  id: string
  name: string
  title: string
  icon: string
  family: string
  health: number
  shield: number
  speed: number
  damage: number
  interval: number
  reward: number
  movement: Movement
  color: number
  description: string
}

export interface LevelConfig {
  id: number
  name: string
  chapter: string
  subtitle: string
  intro: string
  tip: string
  activeRows: number[]
  enemyPool: string[]
  enemyCount: number
  duration: number
  initialResources: number
  rewardDefender: string
  bonusDefender?: string
  newEnemy?: string
  special?: 'rush' | 'bounty' | 'boss'
}

export interface CampaignSave {
  highestUnlockedLevel: number
  completedLevels: number[]
  unlockedDefenders: string[]
  seenEnemies: string[]
}

export interface GameSnapshot {
  phase: GamePhase
  mode: GameMode
  levelId: number
  resources: number
  homeHealth: number
  elapsed: number
  waveLabel: string
  progress: number
  selectedDefenderId: string
  unlockedDefenders: string[]
  seenEnemies: string[]
  completedLevels: number[]
  highestUnlockedLevel: number
  cooldowns: Record<string, number>
  speed: number
  waiting?: boolean
  tutorial?: { kind: string; column: number; x: number; y: number }
  intro?: number
  slots?: number
  retiring: boolean
  migrating: boolean
  movingResidentId: number | null
  loadout: string[]
  eligibleResidents: string[]
  enemiesRemaining: number
  incoming?: { at: number; row: number; kind: string }
  storageAvailable: boolean
  toast: string
  unlockId: string
  stats: {
    defeated: number
    collected: number
    placed: number
  }
}

export interface DefenderUnit {
  id: number
  kind: string
  row: number
  col: number
  health: number
  maxHealth: number
  attackClock: number
  combo?:number
  produceClock: number
  position: Point
  offset: Point
  spawn: number
  hurt: number
  attackPulse: number
  age: number
  relocation: { offset: Point; elapsed: number } | null
}

export interface EnemyUnit {
  id: number
  kind: string
  row: number
  health: number
  maxHealth: number
  shield: number
  maxShield: number
  attackClock: number
  slowUntil: number
  shifted: boolean
  charged: boolean
  position: Point
  hurt: number
  stunUntil: number
  frozenUntil: number
  hasteUntil?: number
  tangledUntil?: number
  vault?: { time:number, from:number }
  buried?: boolean
  pulseAt?: number
  attackPulse: number
}

export interface ProjectileUnit {
  id: number
  source: string
  row: number
  damage: number
  speed: number
  hitsLeft: number
  radius: number
  hitIds: Set<number>
  position: Point
  angle: number
  origin: Point
  delivery?: { age: number; row: number; col: number; destination: Point }
}

export interface ResourceUnit {
  id: number
  value: number
  position: Point
  target: Point
  age: number
}
