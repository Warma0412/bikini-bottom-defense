import { LEVELS, storyWave } from './chapters'
import { RECRUITS, RAIDERS } from './tideRoster'
import type { CampaignSave, DefenderConfig, EnemyConfig, LevelConfig } from './types'

export { CHAPTERS, CHAPTER_SIZE, LEVELS } from './chapters'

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
export const RESIDENT_SLOTS = 6

export const DEFENDERS: DefenderConfig[] = [
  { id: 'spongebob', name: '海绵宝宝', title: '泡泡射手', icon: '🧽', family: 'sponge', cost: 100, health: 260, damage: 32, interval: 1.45, cooldown: 4.5, ability: 'projectile', color: 0xf6d64a, accent: 0x8fe8ff, description: '向右吹泡泡，打中同路最前方的目标。放在后排，地面和空中都能照顾到。' },
  { id: 'krabs', name: '蟹老板', title: '蟹堡补给', icon: '🦀', family: 'crab', cost: 50, health: 240, damage: 0, interval: 10, cooldown: 5, ability: 'produce', color: 0xd94c42, accent: 0xffd34f, description: '上场 4.5 秒后送出 25 份蟹堡，之后每 10 秒再送一批。放在后排更安全。' },
  { id: 'patrick', name: '派大星', title: '巨石卫士', icon: '⭐', family: 'star', cost: 75, health: 900, damage: 0, interval: 1, cooldown: 8, ability: 'block', color: 0xef8192, accent: 0x84c45b, description: '站在前排挡住地面来敌。挨打时偶尔会把对手震晕，给后排争取时间。' },
  { id: 'squidward', name: '章鱼哥', title: '单簧管手', icon: '🎵', family: 'squid', cost: 150, health: 280, damage: 38, interval: 2, cooldown: 6, ability: 'pierce', color: 0x75c9bd, accent: 0xe9c95c, description: '单簧管的音符能穿过同路两名对手，让他们慢下来。适合对付排成队的来敌。' },
  { id: 'gary', name: '小蜗', title: '黏液路障', icon: '🐌', family: 'snail', cost: 100, health: 500, damage: 8, interval: 0.65, cooldown: 7, ability: 'slow', color: 0x6fc6ef, accent: 0xf0839c, description: '用黏液缠住面前的地面目标，让他减速一半。把小蜗放在射手前面。' },
  { id: 'sandy', name: '珊迪', title: '松果火箭', icon: '🚀', family: 'sandy', cost: 200, health: 310, damage: 92, interval: 3.15, cooldown: 8.5, ability: 'splash', color: 0xb77b49, accent: 0xf4f7f8, description: '向本路发射松果火箭，爆炸能波及相邻两路。瞄准扎堆的敌人最划算。' },
  { id: 'spongebob_karate', name: '空手道海绵宝宝', title: '泡泡连击', icon: '🥋', family: 'sponge-karate', cost: 125, health: 620, damage: 62, interval: 0.88, cooldown: 7, ability: 'melee', color: 0xf6d64a, accent: 0xd94444, description: '连续打击近敌，第三拳将目标短暂击晕。' },
  { id: 'puff', name: '泡芙老师', title: '鼓气教官', icon: '🐡', family: 'puffer', cost: 150, health: 430, damage: 28, interval: 3.6, cooldown: 7.5, ability: 'knockback', color: 0xe8cf94, accent: 0xe36267, description: '鼓起肚皮，把本路最多三名对手吹退近一格，还能打断冲锋。' },
  { id: 'pearl', name: '珍珍', title: '声浪偶像', icon: '🎤', family: 'whale', cost: 175, health: 360, damage: 46, interval: 2.7, cooldown: 7, ability: 'sonic', color: 0xb8acba, accent: 0xff7b9a, description: '快速唱出一串高音，每道声浪能穿过同路最多五名对手。' },
  { id: 'sandy_lab', name: '发明家珊迪', title: '实验室激光', icon: '🔬', family: 'sandy-lab', cost: 225, health: 320, damage: 42, interval: 2.4, cooldown: 9, ability: 'laser', color: 0x5b6db8, accent: 0x6cf2a8, description: '用激光同时照射本路和邻路的目标，射程接近六格，一次最多命中三人。' },
  { id: 'jellyfish', name: '水母', title: '水母电流', icon: '🪼', family: 'jelly', cost: 175, health: 300, damage: 34, interval: 2.8, cooldown: 7, ability: 'lightning', color: 0xea75ad, accent: 0xb8f8ff, description: '电流在本路和相邻两路间跳跃，最多电到四名对手，让他们减速 1.5 秒。' },
  { id: 'larry', name: '拉里', title: '海滩救生员', icon: '🦞', family: 'lobster', cost: 125, health: 700, damage: 58, interval: 0.95, cooldown: 7.5, ability: 'melee', color: 0xd4473e, accent: 0xffb56d, description: '每一拳都将面前的地面目标向后推。' },
  { id: 'grill', name: '蟹堡烤炉', title: '铁板热浪', icon: '♨️', family: 'grill', cost: 100, health: 380, damage: 64, interval: 2.25, cooldown: 6, ability: 'trap', color: 0x87969f, accent: 0xff8738, description: '每 13 秒烤好 25 份蟹堡，还能用热浪灼伤靠近的地面来敌。' },
  { id: 'spongebob_jelly', name: '捕水母海绵宝宝', title: '水母电网', icon: '⚡', family: 'sponge-jelly', cost: 200, health: 340, damage: 42, interval: 2.45, cooldown: 8, ability: 'lightning', color: 0xf6d64a, accent: 0xf580c4, description: '优先网住本路和邻路的空中目标，定住 1.2 秒。每次最多电到两名对手。' },
  { id: 'sandy_lasso', name: '牛仔珊迪', title: '套索回旋', icon: '🤠', family: 'sandy-lasso', cost: 200, health: 430, damage: 44, interval: 3, cooldown: 8.5, ability: 'knockback', color: 0xb77b49, accent: 0xe0aa4f, description: '套索把同路最多三名对手拉回半格，再让他们停顿 0.6 秒。' },
  { id: 'squidward_conductor', name: '指挥家章鱼哥', title: '终章交响', icon: '🎼', family: 'squid-conductor', cost: 250, health: 360, damage: 66, interval: 2.35, cooldown: 10, ability: 'sonic', color: 0x75c9bd, accent: 0xf0d76b, description: '声浪贯穿整路。每道声浪首次命中时，同路其他伙伴的下次攻击提前 0.6 秒。' },
  { id: 'spongebob_chef', name: '大厨海绵宝宝', title: '爱心蟹堡', icon: '🍔', family: 'sponge-chef', cost: 100, health: 320, damage: 0, healing: 55, interval: 4, cooldown: 6, ability: 'heal', color: 0xf6d64a, accent: 0x24d692, description: '每 4 秒向附近伤员投送蟹堡，为落点九宫格内的居民各恢复 55 生命。' },
  { id: 'spongebob_frost', name: '冰霜海绵宝宝', title: '冰晶泡泡', icon: '❄️', family: 'sponge-frost', cost: 175, health: 280, damage: 36, interval: 3, cooldown: 8, ability: 'freeze', color: 0xf6d64a, accent: 0x42ccff, description: '每 3 秒发射冰晶，冻结命中点周围的来敌 1.2 秒，附近目标受到一半伤害。' },
  ...RECRUITS,
]

export const ENEMIES: EnemyConfig[] = [
  { id: 'anchovy', name: '鳀鱼', title: '午餐高峰', icon: '🐟', family: 'fish', health: 115, shield: 0, speed: 0.40, damage: 18, interval: 1, reward: 0, movement: 'straight', color: 0xa1954e, description: '闻着蟹堡香一路涌向餐厅。海绵宝宝的泡泡就能应付。' },
  { id: 'bucket_anchovy', name: '桶盔鳀鱼', title: '海之霸头盔', icon: '🪣', family: 'bucket-fish', health: 230, shield: 190, speed: 0.22, damage: 28, interval: 1.15, reward: 25, movement: 'straight', color: 0x819096, description: '戴着海之霸的控制头盔。先打破头盔，才能伤到里面的鳀鱼。' },
  { id: 'speedy_anchovy', name: '快跑鳀鱼', title: '抢先点餐', icon: '🐟', family: 'speed-fish', health: 95, shield: 0, speed: 0.54, damage: 16, interval: 0.78, reward: 0, movement: 'zigzag', color: 0x679582, description: '戴着红头带冲向柜台，比普通鳀鱼快。留点蟹堡，随时补上派大星。' },
  { id: 'bubble_bass', name: '泡泡鲈鱼', title: '挑剔的食客', icon: '🥒', family: 'bubble-bass', health: 430, shield: 0, speed: 0.21, damage: 38, interval: 1.2, reward: 25, movement: 'straight', color: 0x99ad58, description: '又来找酸黄瓜了！块头大、血量高，走得慢。用派大星挡住他，后排集中攻击。' },
  { id: 'sponge_robot', name: '机器海绵宝宝', title: '金属外壳', icon: '🤖', family: 'sponge-robot', health: 520, shield: 260, speed: 0.2, damage: 44, interval: 1.3, reward: 25, movement: 'straight', color: 0xd5ad4d, description: '痞老板派来的机器替身，金属外壳有 260 点护盾，受到的击退减半。金币蟹老板能迅速破甲。' },
  { id: 'dirty_bubble', name: '肮脏泡泡', title: '滚动突袭', icon: '🟤', family: 'dirty-bubble', health: 330, shield: 0, speed: 0.27, damage: 58, interval: 1.25, reward: 25, movement: 'charge', color: 0x966037, description: '贴着沙地高速滚动，遇到第一个伙伴才减速。用泡芙老师把他吹回去。' },
  { id: 'wild_jelly', name: '野生水母', title: '随流漂浮', icon: '🪼', family: 'wild-jelly', health: 150, shield: 55, speed: 0.4, damage: 0, interval: 1, reward: 0, movement: 'flying', color: 0xf289b3, description: '从地面路障上方漂过。海绵宝宝的泡泡和章鱼哥的音符都能打中它。' },
  { id: 'flying_dutchman', name: '飞天魔鬼', title: '幽灵换路', icon: '👻', family: 'flying-dutchman', health: 310, shield: 0, speed: 0.38, damage: 24, interval: 0.95, reward: 0, movement: 'laneShift', color: 0x79bc4d, description: '海盗幽灵会在半路飘到邻路。给两边的伙伴都留些支援。' },
  { id: 'man_ray', name: '魔魟', title: '远程光束', icon: '🔵', family: 'man-ray', health: 300, shield: 0, speed: 0.27, damage: 25, interval: 1.4, reward: 25, movement: 'ranged', color: 0x2850bf, description: '在前排够不着的地方停下，发射光束。远程伙伴可以隔着派大星还击。' },
  { id: 'dirty_bubble_air', name: '漂浮肮脏泡泡', title: '空中绕行', icon: '🫧', family: 'dirty-bubble-air', health: 290, shield: 90, speed: 0.38, damage: 0, interval: 1, reward: 25, movement: 'flying', color: 0xa27356, description: '鼓起一层护盾，从伙伴头顶飘过去。让章鱼哥穿透前排，打掉空中的泡泡。' },
  { id: 'dennis_bike', name: '摩托丹尼斯', title: '油门到底', icon: '🏍️', family: 'dennis-bike', health: 515, shield: 0, speed: 0.25, damage: 56, interval: 1.25, reward: 25, movement: 'charge', color: 0x474d54, description: '骑着摩托冲进防线，撞上第一位伙伴后才会减速。让派大星掩护后排。' },
  { id: 'plankton_scout', name: '痞老板的飞碟', title: '抢夺秘方', icon: '🛸', family: 'plankton-saucer', health: 2200, shield: 650, speed: 0.16, damage: 95, interval: 1.1, reward: 100, movement: 'straight', color: 0x3c9480, description: '飞碟有 650 点护盾，能抵抗击退和定身。用金币破盾，再集中火力。' },
  ...RAIDERS,
]

export const CHALLENGE_LEVEL: LevelConfig = {
  id: 0,
  name: '蟹堡狂欢节',
  chapter: '比奇堡挑战',
  subtitle: '蟹堡大放送',
  intro: '痞老板带着亲戚来偷秘方，挑选已加入的伙伴守住蟹堡王。',
  tip: '使用充足资源组合经济、控制、阻挡与范围火力。',
  activeRows: [0, 1, 2, 3, 4],
  enemyPool: ENEMIES.filter((enemy) => enemy.id !== 'plankton_scout' && enemy.id !== 'plankton_cousin').map((enemy) => enemy.id),
  enemyCount: 40,
  duration: 112,
  initialResources: 3750,
  rewardDefender: '',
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

export function isValidLoadout(ids: string[], available: string[], limit=RESIDENT_SLOTS) {
  return ids.length > 0 && ids.length <= limit
    && new Set(ids).size === ids.length
    && ids.every(id => available.includes(id) && !!DEFENDER_MAP[id])
}

// The story reward list is also the order of the collection. Old card IDs
// and alternate game modes are never proof of winning a reward stage.
export const RECRUITMENT = [
  {id:'spongebob',stage:0}, {id:'krabs',stage:0},
  ...LEVELS.flatMap(level => level.rewardDefender ? [{id:level.rewardDefender,stage:level.id}] : []),
]
export const RECRUIT_STAGE = new Map(RECRUITMENT.map(({id,stage})=>[id,stage]))
export const SPONGE_FORMS = ['spongebob','spongebob_karate','spongebob_jelly','spongebob_chef','spongebob_frost']

export function rosterFor(completedLevels: number[]) {
  const won = new Set(completedLevels)
  return RECRUITMENT.filter(entry=>entry.stage===0 || won.has(entry.stage)).map(entry=>entry.id)
}

export function defaultSave(): CampaignSave {
  return {
    highestUnlockedLevel: 1,
    completedLevels: [],
    unlockedDefenders: rosterFor([]),
    seenEnemies: [],
  }
}

// Earlier editions used different names for the same opponents.
const legacySlots = new Map(Object.entries({
  skipper: 'dennis',
  drummer: 'karen_mobile',
  medusa: 'jelly_swarm',
  splitter: 'plankton_family',
  diver: 'plankton',
  tiny_star: 'plankton_cousin',
  puffer_bandit: 'bubble_bass',
  shell_crab: 'sponge_robot',
  urchin_roller: 'dirty_bubble',
  bubble_jelly: 'wild_jelly',
  ghost_anchovy: 'flying_dutchman',
  eel_raider: 'man_ray',
  balloon_puffer: 'dirty_bubble_air',
  shark_ball: 'dennis_bike',
  anchovy_king: 'plankton_scout',
}))

function knownIds(value: unknown, allowed: string[]) {
  if (!Array.isArray(value)) return []
  const ids=value.filter((id):id is string=>typeof id==='string')
    .map(id=>legacySlots.get(id)??id).filter(id=>allowed.includes(id))
  return [...new Set(ids)]
}

const DEFAULT_SAVE_KEY = 'bikini-defense-save'

export function loadSave(key = DEFAULT_SAVE_KEY): CampaignSave {
  try {
    // A new slot must never inherit the progress of an old installation.
    const raw = localStorage.getItem(key) ?? (key === DEFAULT_SAVE_KEY ? localStorage.getItem('bikini-defense-3d-save') : null)
    if (!raw) return defaultSave()
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return defaultSave()

    const num = Number(parsed.highestUnlockedLevel)
    const highest = Number.isFinite(num) ? Math.max(1,Math.min(LEVELS.length,Math.floor(num))) : 1
    // Only early saves without a record of wins need to infer prior stages.
    // Keep access to the highest stage, even if an old record is incomplete.
    const wins:unknown[] = Array.isArray(parsed.completedLevels)
      ? parsed.completedLevels : LEVELS.slice(0,highest-1).map(level=>level.id)
    const completedLevels = LEVELS.filter(l=>l.id<=highest && wins.includes(l.id)).map(l=>l.id)
    // The old campaign capped its level counter at 15 even after victory.
    const highestUnlockedLevel = Math.min(LEVELS.length, highest + Number(completedLevels.includes(highest)))
    return {
      highestUnlockedLevel, completedLevels,
      unlockedDefenders: rosterFor(completedLevels),
      seenEnemies: knownIds(parsed.seenEnemies, ENEMIES.map(e => e.id)),
    }
  } catch {
    return defaultSave()
  }
}

export function writeSave(save: CampaignSave, key = DEFAULT_SAVE_KEY) {
  try {
    localStorage.setItem(key, JSON.stringify(save))
    return true
  } catch {
    return false
  }
}

export function buildWave(level: LevelConfig) {
  if (level.id > 0) return storyWave(level)
  const events: Array<{ at: number; kind: string; row: number }> = []
  const interval = (level.duration - 14) / Math.max(1, level.enemyCount - 1)
  const pool = level.enemyPool.filter(id => id !== 'plankton_scout')
  for (let i = 0; i < level.enemyCount; i += 1) {
    let kind = pool[i % pool.length]
    if (level.special === 'boss' && i === level.enemyCount - 1) kind = 'plankton_scout'
    // Cycle every listed opponent before repeating the line-up.
    let at = 6 + i * interval
    if (level.activeRows.length === 5) {
      const middle = Math.max(2, Math.round(level.enemyCount * .29))
      const last = Math.round(level.enemyCount * .64)
      const section = i < middle ? 0 : i < last ? 1 : 2
      const start = [0,middle,last][section]
      const n = [middle,last,level.enemyCount][section] - start
      const startTime = [6,.36*level.duration,.73*level.duration][section]
      const finishTime = [.36*level.duration-4,.73*level.duration-4,level.duration-6][section]
      const local = i-start
      const size = level.special === 'rush' ? 3 : section+1
      const groupSize = Math.min(n-1,size)
      const t = local % groupSize
      const total = Math.floor((n-1)/groupSize)
      const gap = (finishTime-startTime - (n-1)%groupSize * .78) / total
      at = startTime + Math.floor(local/groupSize) * gap + t*.78
    }
    events.push({
      at,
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
