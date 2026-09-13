import type {
  DefenderConfig,
  DefenderKind,
  EnemyConfig,
  EnemyKind,
  SpawnEvent,
} from './types'

export const WORLD_WIDTH = 1280
export const WORLD_HEIGHT = 720
export const BOARD_X = 230
export const BOARD_Y = 190
export const CELL_WIDTH = 103
export const CELL_HEIGHT = 92
export const BOARD_ROWS = 5
export const BOARD_COLS = 9
export const BOARD_WIDTH = CELL_WIDTH * BOARD_COLS
export const BOARD_HEIGHT = CELL_HEIGHT * BOARD_ROWS
export const HOME_LINE_X = 194
export const MAX_HOME_HEALTH = 5
export const INITIAL_RESOURCES = 250

export const DEFENDER_ORDER: DefenderKind[] = [
  'spongebob',
  'patrick',
  'squidward',
  'sandy',
  'krabs',
  'gary',
]

export const DEFENDER_CONFIGS: Record<DefenderKind, DefenderConfig> = {
  spongebob: {
    id: 'spongebob',
    name: '海绵宝宝',
    shortName: '海绵',
    title: '泡泡射手',
    icon: '🧽',
    color: '#FFD84A',
    cost: 100,
    maxHealth: 240,
    cooldownMs: 4500,
    attackIntervalMs: 1350,
    damage: 30,
    projectileSpeed: 320,
    ability: 'projectile',
    description: '持续向本行发射泡泡，可靠的前线输出。',
  },
  patrick: {
    id: 'patrick',
    name: '派大星',
    shortName: '派大星',
    title: '巨石卫士',
    icon: '⭐',
    color: '#FF8FA3',
    cost: 75,
    maxHealth: 980,
    cooldownMs: 8500,
    attackIntervalMs: 0,
    damage: 0,
    projectileSpeed: 0,
    ability: 'block',
    description: '超高生命阻挡敌人，受击时可能拍晕对手。',
  },
  squidward: {
    id: 'squidward',
    name: '章鱼哥',
    shortName: '章鱼哥',
    title: '竖笛手',
    icon: '🎼',
    color: '#76D4CA',
    cost: 150,
    maxHealth: 250,
    cooldownMs: 6500,
    attackIntervalMs: 2100,
    damage: 34,
    projectileSpeed: 390,
    ability: 'pierce',
    description: '音符穿透两个目标，并令敌人短暂减速。',
  },
  sandy: {
    id: 'sandy',
    name: '珊迪',
    shortName: '珊迪',
    title: '松果火箭',
    icon: '🚀',
    color: '#B98655',
    cost: 200,
    maxHealth: 280,
    cooldownMs: 9000,
    attackIntervalMs: 3300,
    damage: 85,
    projectileSpeed: 280,
    ability: 'splash',
    description: '发射松果火箭，对一片区域造成高额伤害。',
  },
  krabs: {
    id: 'krabs',
    name: '蟹老板',
    shortName: '蟹老板',
    title: '金币经理',
    icon: '🦀',
    color: '#ED5448',
    cost: 50,
    maxHealth: 220,
    cooldownMs: 5000,
    attackIntervalMs: 0,
    damage: 0,
    projectileSpeed: 0,
    ability: 'produce',
    description: '每隔一段时间产出一枚价值 25 的蟹堡币。',
  },
  gary: {
    id: 'gary',
    name: '小蜗',
    shortName: '小蜗',
    title: '黏液路障',
    icon: '🐌',
    color: '#7CCBFF',
    cost: 125,
    maxHealth: 460,
    cooldownMs: 7000,
    attackIntervalMs: 700,
    damage: 7,
    projectileSpeed: 0,
    ability: 'slowZone',
    description: '制造黏液区域，持续伤害并大幅减速来敌。',
  },
}

export const ENEMY_CONFIGS: Record<EnemyKind, EnemyConfig> = {
  planktonScout: {
    id: 'planktonScout',
    name: '痞老板侦察艇',
    icon: '🛸',
    color: '#78D65A',
    maxHealth: 90,
    shield: 0,
    speed: 42,
    damage: 18,
    attackIntervalMs: 900,
    reward: 25,
    movement: 'straight',
    projectileResistance: 0,
  },
  spongeRobot: {
    id: 'spongeRobot',
    name: '机器人海绵宝宝',
    icon: '🤖',
    color: '#D1B946',
    maxHealth: 260,
    shield: 0,
    speed: 22,
    damage: 28,
    attackIntervalMs: 1100,
    reward: 25,
    movement: 'straight',
    projectileResistance: 0,
  },
  bubbleBass: {
    id: 'bubbleBass',
    name: '泡泡鲈鱼重装客',
    icon: '🐟',
    color: '#799B4F',
    maxHealth: 520,
    shield: 220,
    speed: 13,
    damage: 42,
    attackIntervalMs: 1250,
    reward: 50,
    movement: 'straight',
    projectileResistance: 0.12,
  },
  flyingDutchman: {
    id: 'flyingDutchman',
    name: '飞天荷兰人幽灵',
    icon: '👻',
    color: '#66F4BA',
    maxHealth: 240,
    shield: 0,
    speed: 29,
    damage: 25,
    attackIntervalMs: 950,
    reward: 50,
    movement: 'laneShift',
    projectileResistance: 0.25,
  },
}

const lane = (index: number) => index % BOARD_ROWS

export const WAVE_EVENTS: SpawnEvent[] = [
  { atMs: 9_000, kind: 'planktonScout', row: 2 },
  { atMs: 18_000, kind: 'planktonScout', row: 0 },
  { atMs: 27_000, kind: 'spongeRobot', row: 4 },
  { atMs: 36_000, kind: 'planktonScout', row: 1 },
  { atMs: 45_000, kind: 'spongeRobot', row: 3 },
  { atMs: 53_000, kind: 'planktonScout', row: 4 },
  { atMs: 61_000, kind: 'planktonScout', row: 0 },
  { atMs: 69_000, kind: 'spongeRobot', row: 2 },
  ...Array.from({ length: 12 }, (_, index): SpawnEvent => ({
    atMs: 78_000 + index * 6_800,
    kind: index % 4 === 2 ? 'bubbleBass' : index % 3 === 0 ? 'spongeRobot' : 'planktonScout',
    row: lane(index * 2 + 1),
  })),
  ...Array.from({ length: 19 }, (_, index): SpawnEvent => ({
    atMs: 166_000 + index * 5_000,
    kind:
      index % 6 === 0
        ? 'flyingDutchman'
        : index % 4 === 0
          ? 'bubbleBass'
          : index % 3 === 0
            ? 'spongeRobot'
            : 'planktonScout',
    row: lane(index * 3 + 2),
  })),
]

export const LEVEL_DURATION_MS = WAVE_EVENTS[WAVE_EVENTS.length - 1].atMs

export function getWaveInfo(elapsedMs: number) {
  if (elapsedMs < 78_000) {
    return {
      index: 0,
      label: '第一潮 · 侦察来袭',
      start: 0,
      end: 78_000,
      next: 78_000,
    }
  }
  if (elapsedMs < 166_000) {
    return {
      index: 1,
      label: '第二潮 · 重装推进',
      start: 78_000,
      end: 166_000,
      next: 166_000,
    }
  }
  return {
    index: 2,
    label: '最终潮 · 幽灵风暴',
    start: 166_000,
    end: LEVEL_DURATION_MS + 20_000,
    next: 0,
  }
}

export function cellCenter(row: number, col: number) {
  return {
    x: BOARD_X + col * CELL_WIDTH + CELL_WIDTH / 2,
    y: BOARD_Y + row * CELL_HEIGHT + CELL_HEIGHT / 2,
  }
}
