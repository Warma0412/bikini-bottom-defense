import type * as THREE from 'three'

export type GamePhase = 'campaign' | 'loadout' | 'playing' | 'paused' | 'victory' | 'defeat'
export type GameMode = 'adventure' | 'challenge'

export type Ability =
  | 'projectile'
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
  migrating: boolean
  movingResidentId: number | null
  loadout: string[]
  eligibleResidents: string[]
  enemiesRemaining: number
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
  produceClock: number
  group: THREE.Group
  visual: THREE.Group
  hurt: number
  attackPulse: number
  age: number
  relocation: { offset: THREE.Vector3; elapsed: number } | null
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
  group: THREE.Group
  visual: THREE.Group
  hurt: number
  stunUntil: number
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
  mesh: THREE.Mesh
}

export interface ResourceUnit {
  id: number
  value: number
  group: THREE.Group
  target: THREE.Vector3
  age: number
}
