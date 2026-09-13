import type { CampaignSave, DefenderConfig, EnemyConfig, LevelConfig } from './types'

export const ROWS = 5
export const COLS = 9
export const CELL_X = 1.34
export const CELL_Z = 1.34
export const BOARD_LEFT = -4.7
export const BOARD_TOP = -2.95
export const BOARD_WIDTH = COLS * CELL_X
export const BOARD_DEPTH = ROWS * CELL_Z
export const BOARD_RIGHT = BOARD_LEFT + BOARD_WIDTH
export const ENEMY_SPAWN_X = BOARD_RIGHT + 0.3
export const ENEMY_EXIT_X = BOARD_LEFT - 0.8
export const BOARD_CENTER_Z = BOARD_TOP + BOARD_DEPTH * 0.5
export const RESIDENT_SLOTS = 6
// Turn 30 degrees toward the viewer; projectile velocity remains world +X.
export const RESIDENT_FACING = Math.PI / 3

export const DEFENDERS: DefenderConfig[] = [
  { id: 'spongebob', name: '海绵宝宝', title: '泡泡射手', icon: '🧽', family: 'sponge', cost: 100, health: 260, damage: 32, interval: 1.25, cooldown: 4.5, ability: 'projectile', color: 0xf6d64a, accent: 0x8fe8ff, description: '稳定向本行发射泡泡。' },
  { id: 'krabs', name: '蟹老板', title: '蟹堡经理', icon: '🦀', family: 'crab', cost: 50, health: 240, damage: 0, interval: 10, cooldown: 5, ability: 'produce', color: 0xd94c42, accent: 0xffd34f, description: '周期生产 25 份美味蟹堡。' },
  { id: 'patrick', name: '派大星', title: '巨石卫士', icon: '⭐', family: 'star', cost: 75, health: 1050, damage: 0, interval: 1, cooldown: 8, ability: 'block', color: 0xef8192, accent: 0x84c45b, description: '高生命肉盾，受击时可能眩晕敌人。' },
  { id: 'squidward', name: '章鱼哥', title: '竖笛手', icon: '🎵', family: 'squid', cost: 150, health: 280, damage: 38, interval: 2, cooldown: 6, ability: 'pierce', color: 0x75c9bd, accent: 0xe9c95c, description: '音符穿透两个目标并减速。' },
  { id: 'gary', name: '小蜗', title: '黏液路障', icon: '🐌', family: 'snail', cost: 125, health: 500, damage: 8, interval: 0.65, cooldown: 7, ability: 'slow', color: 0x6fc6ef, accent: 0xf0839c, description: '持续伤害并大幅减速近处敌人。' },
  { id: 'sandy', name: '珊迪', title: '松果火箭', icon: '🚀', family: 'sandy', cost: 200, health: 310, damage: 92, interval: 3.15, cooldown: 8.5, ability: 'splash', color: 0xb77b49, accent: 0xf4f7f8, description: '火箭爆炸可波及相邻线路。' },
  { id: 'spongebob_karate', name: '空手道海绵宝宝', title: '泡泡连击', icon: '🥋', family: 'sponge-karate', cost: 125, health: 620, damage: 62, interval: 0.72, cooldown: 7, ability: 'melee', color: 0xf6d64a, accent: 0xd94444, description: '连续打击靠近的敌人。' },
  { id: 'puff', name: '泡芙老师', title: '鼓气教官', icon: '🐡', family: 'puffer', cost: 150, health: 430, damage: 28, interval: 3.6, cooldown: 7.5, ability: 'knockback', color: 0xe8cf94, accent: 0xe36267, description: '冲击波将一行敌人击退。' },
  { id: 'pearl', name: '珍珍', title: '声浪偶像', icon: '🎤', family: 'whale', cost: 175, health: 360, damage: 46, interval: 2.7, cooldown: 7, ability: 'sonic', color: 0xb8acba, accent: 0xff7b9a, description: '宽幅声浪贯穿多个目标。' },
  { id: 'karen', name: '凯伦', title: '链式主机', icon: '🖥️', family: 'computer', cost: 225, health: 320, damage: 42, interval: 2.4, cooldown: 9, ability: 'laser', color: 0x5b6db8, accent: 0x6cf2a8, description: '激光同时链接三个目标。' },
  { id: 'jellyfish', name: '水母', title: '电光塔', icon: '🪼', family: 'jelly', cost: 175, health: 300, damage: 34, interval: 2.8, cooldown: 7, ability: 'lightning', color: 0xea75ad, accent: 0xb8f8ff, description: '电流跨越相邻线路跳跃。' },
  { id: 'larry', name: '拉里', title: '龙虾拳手', icon: '🦞', family: 'lobster', cost: 125, health: 700, damage: 58, interval: 0.85, cooldown: 7.5, ability: 'melee', color: 0xd4473e, accent: 0xffb56d, description: '高频重拳攻击近身敌人。' },
  { id: 'grill', name: '蟹堡烤炉', title: '热浪陷阱', icon: '♨️', family: 'grill', cost: 100, health: 380, damage: 64, interval: 2.25, cooldown: 6, ability: 'trap', color: 0x87969f, accent: 0xff8738, description: '热浪周期灼烧附近敌人。' },
  { id: 'spongebob_jelly', name: '捕水母海绵宝宝', title: '水母电网', icon: '⚡', family: 'sponge-jelly', cost: 200, health: 340, damage: 42, interval: 2.45, cooldown: 8, ability: 'lightning', color: 0xf6d64a, accent: 0xf580c4, description: '水母网释放跨行电流。' },
  { id: 'sandy_lasso', name: '牛仔珊迪', title: '套索回旋', icon: '🤠', family: 'sandy-lasso', cost: 200, health: 430, damage: 44, interval: 3, cooldown: 8.5, ability: 'knockback', color: 0xb77b49, accent: 0xe0aa4f, description: '套索连续击退多个目标。' },
  { id: 'squidward_conductor', name: '指挥家章鱼哥', title: '终章交响', icon: '🎼', family: 'squid-conductor', cost: 250, health: 360, damage: 66, interval: 2.35, cooldown: 10, ability: 'sonic', color: 0x75c9bd, accent: 0xf0d76b, description: '巨型声浪贯穿整条线路。' },
]

export const ENEMIES: EnemyConfig[] = [
  { id: 'anchovy', name: '小咸鱼', title: '普通鱼群', icon: '🐟', family: 'fish', health: 115, shield: 0, speed: 0.32, damage: 18, interval: 1, reward: 25, movement: 'straight', color: 0x75c7d8, description: '最常见的小型咸鱼，成群直线游动。' },
  { id: 'bucket_anchovy', name: '铁桶咸鱼', title: '护盾鱼', icon: '🪣', family: 'bucket-fish', health: 230, shield: 190, speed: 0.22, damage: 28, interval: 1.15, reward: 50, movement: 'straight', color: 0x6f96a3, description: '头顶铁桶，拥有额外护盾。' },
  { id: 'speedy_anchovy', name: '飞鳍咸鱼', title: '快速鱼', icon: '🐠', family: 'speed-fish', health: 95, shield: 0, speed: 0.54, damage: 16, interval: 0.78, reward: 25, movement: 'zigzag', color: 0x62d2c3, description: '沿曲线高速穿过沙滩。' },
  { id: 'puffer_bandit', name: '气鼓鼓河豚', title: '圆形厚皮', icon: '🐡', family: 'puffer', health: 430, shield: 0, speed: 0.18, damage: 38, interval: 1.2, reward: 50, movement: 'straight', color: 0xd5ac68, description: '圆滚滚、行动缓慢但很耐打。' },
  { id: 'shell_crab', name: '圆壳寄居蟹', title: '贝壳重装', icon: '🐚', family: 'shell-crab', health: 520, shield: 260, speed: 0.15, damage: 44, interval: 1.3, reward: 75, movement: 'straight', color: 0xc57c59, description: '圆形贝壳提供厚重护盾。' },
  { id: 'urchin_roller', name: '滚刺海胆', title: '冲锋怪', icon: '🔴', family: 'urchin', health: 330, shield: 0, speed: 0.27, damage: 58, interval: 1.25, reward: 50, movement: 'charge', color: 0x74558d, description: '缩成圆球高速滚动冲锋。' },
  { id: 'bubble_jelly', name: '泡泡水母', title: '漂浮小怪', icon: '🪼', family: 'jelly', health: 150, shield: 55, speed: 0.34, damage: 0, interval: 1, reward: 50, movement: 'flying', color: 0xdf82b9, description: '藏在圆泡泡里越过地面阻挡。' },
  { id: 'ghost_anchovy', name: '幽光咸鱼', title: '换路鱼', icon: '👻', family: 'ghost-fish', health: 245, shield: 0, speed: 0.3, damage: 24, interval: 0.95, reward: 50, movement: 'laneShift', color: 0x7eeac4, description: '会在战场中途切换线路。' },
  { id: 'eel_raider', name: '电鳗射手', title: '远程鱼', icon: '⚡', family: 'eel', health: 300, shield: 0, speed: 0.2, damage: 25, interval: 1.4, reward: 75, movement: 'ranged', color: 0x4b78a5, description: '在远处停下并释放电流。' },
  { id: 'balloon_puffer', name: '气球河豚', title: '高空圆怪', icon: '🎈', family: 'balloon-puffer', health: 290, shield: 90, speed: 0.29, damage: 0, interval: 1, reward: 75, movement: 'flying', color: 0xe3a369, description: '鼓成巨型圆球从守卫头顶飘过。' },
  { id: 'shark_ball', name: '鲨鱼球', title: '高速猎手', icon: '🦈', family: 'shark-ball', health: 620, shield: 0, speed: 0.28, damage: 70, interval: 1.25, reward: 75, movement: 'charge', color: 0x506b83, description: '卷成圆球冲锋，撞线后展开攻击。' },
  { id: 'anchovy_king', name: '咸鱼王', title: '圆形首领', icon: '👑', family: 'fish-king', health: 2200, shield: 650, speed: 0.11, damage: 95, interval: 1.1, reward: 200, movement: 'straight', color: 0x7d8fa8, description: '披着王冠的巨大圆咸鱼，最终关首领。' },
]

const rawLevels: Array<Omit<LevelConfig, 'id'>> = [
  { name: '初到沙滩', chapter: '浅海教学', subtitle: '第一条防线', intro: '守住中央线路，移动鼠标经过美味蟹堡即可收集。', tip: '海绵宝宝会自动攻击本行敌人。', activeRows: [2], enemyPool: ['anchovy'], enemyCount: 6, duration: 46, initialResources: 200, rewardDefender: 'krabs', newEnemy: 'anchovy' },
  { name: '蟹堡补给', chapter: '浅海教学', subtitle: '三路展开', intro: '战场扩展为三路，蟹老板能够持续生产资源。', tip: '先建立经济，再补充每条线路的火力。', activeRows: [1, 2, 3], enemyPool: ['anchovy'], enemyCount: 10, duration: 58, initialResources: 225, rewardDefender: 'patrick' },
  { name: '铁桶咸鱼', chapter: '浅海教学', subtitle: '第一次重甲', intro: '铁桶咸鱼拥有额外护盾，需要集中火力。', tip: '派大星可以拖住重甲敌人。', activeRows: [1, 2, 3], enemyPool: ['anchovy', 'bucket_anchovy'], enemyCount: 13, duration: 68, initialResources: 250, rewardDefender: 'squidward', newEnemy: 'bucket_anchovy' },
  { name: '五路警报', chapter: '浅海教学', subtitle: '完整战场', intro: '五条防线全部开放，飞鳍咸鱼开始突袭。', tip: '观察敌人出现的线路，不要平均浪费资源。', activeRows: [0, 1, 2, 3, 4], enemyPool: ['anchovy', 'bucket_anchovy', 'speedy_anchovy'], enemyCount: 16, duration: 78, initialResources: 275, rewardDefender: 'gary', newEnemy: 'speedy_anchovy' },
  { name: '水母节拍', chapter: '水母田', subtitle: '快速潮汐', intro: '泡泡水母随潮水成群出现。', tip: '减速与穿透攻击比单点火力更有效。', activeRows: [0, 1, 2, 3, 4], enemyPool: ['anchovy', 'speedy_anchovy', 'bubble_jelly'], enemyCount: 20, duration: 76, initialResources: 325, rewardDefender: 'sandy', newEnemy: 'bubble_jelly', special: 'rush' },
  { name: '河豚巡逻', chapter: '水母田', subtitle: '圆滚滚的麻烦', intro: '气鼓鼓河豚生命更高，会缓慢压向防线。', tip: '珊迪的范围火箭适合打击聚集目标。', activeRows: [0, 1, 2, 3, 4], enemyPool: ['anchovy', 'bucket_anchovy', 'puffer_bandit'], enemyCount: 20, duration: 86, initialResources: 325, rewardDefender: 'spongebob_karate', newEnemy: 'puffer_bandit' },
  { name: '贝壳堡垒', chapter: '水母田', subtitle: '侧壳重装', intro: '寄居蟹会顶着圆形贝壳推进。', tip: '空手道海绵宝宝适合处理近身重甲。', activeRows: [0, 1, 2, 3, 4], enemyPool: ['anchovy', 'puffer_bandit', 'shell_crab'], enemyCount: 22, duration: 92, initialResources: 350, rewardDefender: 'puff', newEnemy: 'shell_crab' },
  { name: '海胆圆阵', chapter: '水母田', subtitle: '带刺滚动', intro: '滚刺海胆会在首次接敌前高速冲锋。', tip: '击退能打断海胆的冲锋节奏。', activeRows: [0, 1, 2, 3, 4], enemyPool: ['speedy_anchovy', 'shell_crab', 'urchin_roller'], enemyCount: 23, duration: 94, initialResources: 375, rewardDefender: 'pearl', newEnemy: 'urchin_roller' },
  { name: '幽光鱼群', chapter: '深海暗流', subtitle: '跨路游荡', intro: '幽光咸鱼会在中途换行。', tip: '珍珍的声浪能清理一整排小鱼。', activeRows: [0, 1, 2, 3, 4], enemyPool: ['anchovy', 'bubble_jelly', 'ghost_anchovy'], enemyCount: 25, duration: 100, initialResources: 375, rewardDefender: 'karen', newEnemy: 'ghost_anchovy' },
  { name: '特别配送', chapter: '深海暗流', subtitle: '资源丰收战', intro: '潮水带来大量美味蟹堡，也带来密集鱼群。', tip: '利用充足资源尝试不同阵容。', activeRows: [0, 1, 2, 3, 4], enemyPool: ['anchovy', 'bucket_anchovy', 'puffer_bandit', 'bubble_jelly'], enemyCount: 30, duration: 102, initialResources: 500, rewardDefender: 'jellyfish', special: 'bounty' },
  { name: '电鳗伏击', chapter: '深海暗流', subtitle: '远程威胁', intro: '电鳗会停在远处放电。', tip: '凯伦的链式激光可快速处理护卫。', activeRows: [0, 1, 2, 3, 4], enemyPool: ['anchovy', 'urchin_roller', 'eel_raider'], enemyCount: 26, duration: 108, initialResources: 400, rewardDefender: 'larry', newEnemy: 'eel_raider' },
  { name: '泡泡鲀群', chapter: '深海暗流', subtitle: '漂浮入侵', intro: '气球河豚会越过地面阻挡。', tip: '电光水母可以跨行追击飞行目标。', activeRows: [0, 1, 2, 3, 4], enemyPool: ['speedy_anchovy', 'bubble_jelly', 'balloon_puffer', 'eel_raider'], enemyCount: 29, duration: 112, initialResources: 425, rewardDefender: 'grill', newEnemy: 'balloon_puffer' },
  { name: '深海猎手', chapter: '咸鱼王宫', subtitle: '高速冲锋', intro: '鲨鱼球会在首次接敌前高速冲锋。', tip: '蟹堡烤炉能持续灼烧近距离敌人。', activeRows: [0, 1, 2, 3, 4], enemyPool: ['bucket_anchovy', 'shell_crab', 'shark_ball'], enemyCount: 30, duration: 116, initialResources: 450, rewardDefender: 'spongebob_jelly', newEnemy: 'shark_ball' },
  { name: '圆潮围攻', chapter: '咸鱼王宫', subtitle: '全种类混战', intro: '圆形海怪和小咸鱼组成三次大潮。', tip: '用控制拖延前排，再依靠范围攻击清场。', activeRows: [0, 1, 2, 3, 4], enemyPool: ['anchovy', 'speedy_anchovy', 'puffer_bandit', 'shell_crab', 'urchin_roller', 'ghost_anchovy', 'balloon_puffer'], enemyCount: 36, duration: 124, initialResources: 475, rewardDefender: 'sandy_lasso' },
  { name: '咸鱼王决战', chapter: '咸鱼王宫', subtitle: '最终关卡', intro: '巨大的咸鱼王将在最终潮亲自进攻。', tip: '经济、阻挡、控制和范围输出缺一不可。', activeRows: [0, 1, 2, 3, 4], enemyPool: ['anchovy', 'bucket_anchovy', 'speedy_anchovy', 'puffer_bandit', 'shell_crab', 'urchin_roller', 'ghost_anchovy', 'eel_raider', 'balloon_puffer', 'shark_ball', 'anchovy_king'], enemyCount: 42, duration: 138, initialResources: 500, rewardDefender: 'squidward_conductor', newEnemy: 'anchovy_king', special: 'boss' },
]

export const LEVELS: LevelConfig[] = rawLevels.map((level, index) => ({ ...level, id: index + 1 }))

export const CHALLENGE_LEVEL: LevelConfig = {
  id: 0,
  name: '居民集结',
  chapter: '比奇堡挑战',
  subtitle: '全居民开放',
  intro: '全部比奇堡居民共同迎战完整海怪阵容。',
  tip: '使用充足资源组合经济、控制、阻挡与范围火力。',
  activeRows: [0, 1, 2, 3, 4],
  enemyPool: ENEMIES.filter((enemy) => enemy.id !== 'anchovy_king').map((enemy) => enemy.id),
  enemyCount: 38,
  duration: 112,
  initialResources: 3500,
  rewardDefender: 'spongebob',
  special: 'boss',
}

export const DEFENDER_MAP = Object.fromEntries(DEFENDERS.map((item) => [item.id, item])) as Record<string, DefenderConfig>
export const ENEMY_MAP = Object.fromEntries(ENEMIES.map((item) => [item.id, item])) as Record<string, EnemyConfig>

export function chooseLoadout(available: string[], previous: string[] = []) {
  const preferred = ['spongebob', 'krabs', 'patrick', 'squidward', 'sandy', 'jellyfish']
  return [...new Set([...previous, ...preferred, ...available])]
    .filter(id => available.includes(id) && !!DEFENDER_MAP[id])
    .slice(0, RESIDENT_SLOTS)
}

export function isValidLoadout(ids: string[], available: string[]) {
  return ids.length > 0 && ids.length <= RESIDENT_SLOTS
    && new Set(ids).size === ids.length
    && ids.every(id => available.includes(id) && !!DEFENDER_MAP[id])
}

export function defaultSave(): CampaignSave {
  return {
    highestUnlockedLevel: 1,
    completedLevels: [],
    unlockedDefenders: ['spongebob'],
    seenEnemies: [],
  }
}

export function loadSave(): CampaignSave {
  try {
    const parsed = JSON.parse(localStorage.getItem('bikini-defense-3d-save') ?? '')
    if (!parsed || typeof parsed !== 'object') return defaultSave()
    const validIds = (value: unknown, allowed: string[]) => Array.isArray(value) ? [...new Set(value.filter((id): id is string => typeof id === 'string' && allowed.includes(id)))] : []
    return {
      highestUnlockedLevel: Math.min(15, Math.max(1, Math.floor(Number(parsed.highestUnlockedLevel) || 1))),
      completedLevels: Array.isArray(parsed.completedLevels) ? [...new Set<number>(parsed.completedLevels.filter((id: unknown) => Number.isInteger(id) && Number(id) >= 1 && Number(id) <= 15))] : [],
      unlockedDefenders: [...new Set(['spongebob', ...validIds(parsed.unlockedDefenders, DEFENDERS.map(d => d.id))])],
      seenEnemies: validIds(parsed.seenEnemies, ENEMIES.map(e => e.id)),
    }
  } catch {
    return defaultSave()
  }
}

export function writeSave(save: CampaignSave) {
  try {
    localStorage.setItem('bikini-defense-3d-save', JSON.stringify(save))
    return true
  } catch {
    return false
  }
}

export function buildWave(level: LevelConfig) {
  const events: Array<{ at: number; kind: string; row: number }> = []
  const interval = (level.duration - 14) / Math.max(1, level.enemyCount - 1)
  const pool = level.enemyPool.filter(id => id !== 'anchovy_king')
  for (let i = 0; i < level.enemyCount; i += 1) {
    let kind = pool[(i * 3 + Math.floor(i / 4)) % pool.length]
    if (level.special === 'boss' && i === level.enemyCount - 1) kind = 'anchovy_king'
    events.push({
      at: 6 + i * interval * (level.special === 'rush' ? 0.84 : 1),
      kind,
      row: level.activeRows[(i * 2 + level.id) % level.activeRows.length],
    })
  }
  return events
}

export function cellWorld(row: number, col: number) {
  return {
    x: BOARD_LEFT + col * CELL_X + CELL_X * 0.5,
    z: BOARD_TOP + row * CELL_Z + CELL_Z * 0.5,
  }
}
