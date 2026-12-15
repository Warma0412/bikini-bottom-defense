import { RECRUITS, RAIDERS } from './tideRoster'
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
export const RESIDENT_SLOTS = 6

export const DEFENDERS: DefenderConfig[] = [
  { id: 'spongebob', name: '海绵宝宝', title: '泡泡射手', icon: '🧽', family: 'sponge', cost: 100, health: 260, damage: 32, interval: 1.25, cooldown: 4.5, ability: 'projectile', color: 0xf6d64a, accent: 0x8fe8ff, description: '稳定向本行发射泡泡。' },
  { id: 'krabs', name: '蟹老板', title: '蟹堡王老板', icon: '🦀', family: 'crab', cost: 50, health: 240, damage: 0, interval: 10, cooldown: 5, ability: 'produce', color: 0xd94c42, accent: 0xffd34f, description: '每 10 秒收一次账，送出 25 份蟹堡。越早上场，赚得越多。' },
  { id: 'patrick', name: '派大星', title: '巨石卫士', icon: '⭐', family: 'star', cost: 75, health: 1050, damage: 0, interval: 1, cooldown: 8, ability: 'block', color: 0xef8192, accent: 0x84c45b, description: '高生命肉盾，受击时可能眩晕敌人。' },
  { id: 'squidward', name: '章鱼哥', title: '单簧管手', icon: '🎵', family: 'squid', cost: 150, health: 280, damage: 38, interval: 2, cooldown: 6, ability: 'pierce', color: 0x75c9bd, accent: 0xe9c95c, description: '音符穿透两个目标并减速。' },
  { id: 'gary', name: '小蜗', title: '黏液路障', icon: '🐌', family: 'snail', cost: 125, health: 500, damage: 8, interval: 0.65, cooldown: 7, ability: 'slow', color: 0x6fc6ef, accent: 0xf0839c, description: '持续伤害并大幅减速近处敌人。' },
  { id: 'sandy', name: '珊迪', title: '松果火箭', icon: '🚀', family: 'sandy', cost: 200, health: 310, damage: 92, interval: 3.15, cooldown: 8.5, ability: 'splash', color: 0xb77b49, accent: 0xf4f7f8, description: '火箭爆炸可波及相邻线路。' },
  { id: 'spongebob_karate', name: '空手道海绵宝宝', title: '泡泡连击', icon: '🥋', family: 'sponge-karate', cost: 125, health: 620, damage: 62, interval: 0.72, cooldown: 7, ability: 'melee', color: 0xf6d64a, accent: 0xd94444, description: '连续打击近敌，第三拳将目标短暂击晕。' },
  { id: 'puff', name: '泡芙老师', title: '鼓气教官', icon: '🐡', family: 'puffer', cost: 150, health: 430, damage: 28, interval: 3.6, cooldown: 7.5, ability: 'knockback', color: 0xe8cf94, accent: 0xe36267, description: '冲击波将一行敌人击退。' },
  { id: 'pearl', name: '珍珍', title: '声浪偶像', icon: '🎤', family: 'whale', cost: 175, health: 360, damage: 46, interval: 2.7, cooldown: 7, ability: 'sonic', color: 0xb8acba, accent: 0xff7b9a, description: '宽幅声浪贯穿多个目标。' },
  { id: 'sandy_lab', name: '发明家珊迪', title: '实验室激光', icon: '🔬', family: 'sandy-lab', cost: 225, health: 320, damage: 42, interval: 2.4, cooldown: 9, ability: 'laser', color: 0x5b6db8, accent: 0x6cf2a8, description: '用自己发明的激光装置连接最多三个目标。' },
  { id: 'jellyfish', name: '水母', title: '水母电流', icon: '🪼', family: 'jelly', cost: 175, health: 300, damage: 34, interval: 2.8, cooldown: 7, ability: 'lightning', color: 0xea75ad, accent: 0xb8f8ff, description: '电流跨越相邻线路跳跃。' },
  { id: 'larry', name: '拉里', title: '海滩救生员', icon: '🦞', family: 'lobster', cost: 125, health: 700, damage: 58, interval: 0.85, cooldown: 7.5, ability: 'melee', color: 0xd4473e, accent: 0xffb56d, description: '每一拳都将面前的地面目标向后推。' },
  { id: 'grill', name: '蟹堡烤炉', title: '蟹堡补给', icon: '♨️', family: 'grill', cost: 100, health: 380, damage: 64, interval: 2.25, cooldown: 6, ability: 'trap', color: 0x87969f, accent: 0xff8738, description: '每 13 秒烤好一份蟹堡，并用热浪灼伤靠近的敌人。' },
  { id: 'spongebob_jelly', name: '捕水母海绵宝宝', title: '水母电网', icon: '⚡', family: 'sponge-jelly', cost: 200, health: 340, damage: 42, interval: 2.45, cooldown: 8, ability: 'lightning', color: 0xf6d64a, accent: 0xf580c4, description: '水母网释放跨行电流。' },
  { id: 'sandy_lasso', name: '牛仔珊迪', title: '套索回旋', icon: '🤠', family: 'sandy-lasso', cost: 200, health: 430, damage: 44, interval: 3, cooldown: 8.5, ability: 'knockback', color: 0xb77b49, accent: 0xe0aa4f, description: '套索击退最多三个目标并使它们停顿 0.6 秒。' },
  { id: 'squidward_conductor', name: '指挥家章鱼哥', title: '终章交响', icon: '🎼', family: 'squid-conductor', cost: 250, health: 360, damage: 66, interval: 2.35, cooldown: 10, ability: 'sonic', color: 0x75c9bd, accent: 0xf0d76b, description: '巨型声浪贯穿整条线路。' },
  { id: 'spongebob_chef', name: '大厨海绵宝宝', title: '爱心蟹堡', icon: '🍔', family: 'sponge-chef', cost: 100, health: 320, damage: 0, healing: 55, interval: 4, cooldown: 6, ability: 'heal', color: 0xf6d64a, accent: 0x24d692, description: '每 4 秒向附近伤员投送蟹堡，为落点九宫格内的居民各恢复 55 生命。' },
  { id: 'spongebob_frost', name: '冰霜海绵宝宝', title: '冰晶泡泡', icon: '❄️', family: 'sponge-frost', cost: 175, health: 280, damage: 36, interval: 3, cooldown: 8, ability: 'freeze', color: 0xf6d64a, accent: 0x42ccff, description: '每 3 秒发射冰晶，冻结命中点周围的来敌 1.2 秒，附近目标受到一半伤害。' },
  ...RECRUITS,
]

export const ENEMIES: EnemyConfig[] = [
  { id: 'anchovy', name: '鳀鱼', title: '午餐高峰', icon: '🐟', family: 'fish', health: 115, shield: 0, speed: 0.40, damage: 18, interval: 1, reward: 25, movement: 'straight', color: 0xa1954e, description: '闻着蟹堡香一路涌向餐厅。海绵宝宝的泡泡就能应付。' },
  { id: 'bucket_anchovy', name: '桶盔鳀鱼', title: '海之霸头盔', icon: '🪣', family: 'bucket-fish', health: 230, shield: 190, speed: 0.22, damage: 28, interval: 1.15, reward: 50, movement: 'straight', color: 0x819096, description: '戴着海之霸的控制头盔。先打破头盔，才能伤到里面的鳀鱼。' },
  { id: 'speedy_anchovy', name: '快跑鳀鱼', title: '抢先点餐', icon: '🐟', family: 'speed-fish', health: 95, shield: 0, speed: 0.54, damage: 16, interval: 0.78, reward: 25, movement: 'zigzag', color: 0x679582, description: '戴着红头带冲向柜台，比普通鳀鱼快。留点蟹堡，随时补上派大星。' },
  { id: 'bubble_bass', name: '泡泡鲈鱼', title: '挑剔的食客', icon: '🥒', family: 'bubble-bass', health: 430, shield: 0, speed: 0.18, damage: 38, interval: 1.2, reward: 50, movement: 'straight', color: 0x99ad58, description: '又来找酸黄瓜了！块头大、血量高，走得慢。用派大星挡住他，后排集中攻击。' },
  { id: 'sponge_robot', name: '机器海绵宝宝', title: '金属外壳', icon: '🤖', family: 'sponge-robot', health: 520, shield: 260, speed: 0.15, damage: 44, interval: 1.3, reward: 75, movement: 'straight', color: 0xd5ad4d, description: '痞老板派来的机器替身，金属外壳有 260 点护盾。金币蟹老板能迅速破甲。' },
  { id: 'dirty_bubble', name: '肮脏泡泡', title: '滚动突袭', icon: '🟤', family: 'dirty-bubble', health: 330, shield: 0, speed: 0.27, damage: 58, interval: 1.25, reward: 50, movement: 'charge', color: 0x966037, description: '贴着沙地高速滚动，遇到第一个伙伴才减速。用泡芙老师把他吹回去。' },
  { id: 'wild_jelly', name: '野生水母', title: '随流漂浮', icon: '🪼', family: 'wild-jelly', health: 150, shield: 55, speed: 0.34, damage: 0, interval: 1, reward: 50, movement: 'flying', color: 0xf289b3, description: '从地面路障上方漂过。海绵宝宝的泡泡和章鱼哥的音符都能打中它。' },
  { id: 'flying_dutchman', name: '飞天魔鬼', title: '幽灵换路', icon: '👻', family: 'flying-dutchman', health: 245, shield: 0, speed: 0.3, damage: 24, interval: 0.95, reward: 50, movement: 'laneShift', color: 0x79bc4d, description: '海盗幽灵会在半路飘到邻路。给两边的伙伴都留些支援。' },
  { id: 'man_ray', name: '魔魟', title: '远程光束', icon: '🔵', family: 'man-ray', health: 300, shield: 0, speed: 0.2, damage: 25, interval: 1.4, reward: 75, movement: 'ranged', color: 0x2850bf, description: '在前排够不着的地方停下，发射光束。远程伙伴可以隔着派大星还击。' },
  { id: 'dirty_bubble_air', name: '漂浮肮脏泡泡', title: '空中绕行', icon: '🫧', family: 'dirty-bubble-air', health: 290, shield: 90, speed: 0.29, damage: 0, interval: 1, reward: 75, movement: 'flying', color: 0xa27356, description: '鼓起一层护盾，从伙伴头顶飘过去。让章鱼哥穿透前排，打掉空中的泡泡。' },
  { id: 'dennis_bike', name: '摩托丹尼斯', title: '油门到底', icon: '🏍️', family: 'dennis-bike', health: 620, shield: 0, speed: 0.28, damage: 70, interval: 1.25, reward: 75, movement: 'charge', color: 0x474d54, description: '骑着摩托冲进防线，撞上第一位伙伴后才会减速。让派大星掩护后排。' },
  { id: 'plankton_scout', name: '痞老板的飞碟', title: '抢夺秘方', icon: '🛸', family: 'plankton-saucer', health: 2200, shield: 650, speed: 0.11, damage: 95, interval: 1.1, reward: 200, movement: 'straight', color: 0x3c9480, description: '痞老板亲自来偷秘方！飞碟贴地推进，护盾厚达 650 点。先用金币破盾，再集中火力。' },
  ...RAIDERS,
]

const rawLevels: Array<Omit<LevelConfig, 'id'>> = [
  { name: '初到沙滩', chapter: '浅海教学', subtitle: '第一条防线', intro: '守住中央线路，移动鼠标经过美味蟹堡即可收集。', tip: '海绵宝宝会自动攻击本行敌人。', activeRows: [2], enemyPool: ['anchovy'], enemyCount: 6, duration: 54, initialResources: 200, rewardDefender: 'krabs', newEnemy: 'anchovy' },
  { name: '蟹堡补给', chapter: '浅海教学', subtitle: '三路展开', intro: '战场扩展为三路，蟹老板能够持续生产资源。', tip: '先建立经济，再补充每条线路的火力。', activeRows: [1, 2, 3], enemyPool: ['anchovy'], enemyCount: 10, duration: 58, initialResources: 225, rewardDefender: 'patrick', bonusDefender: 'spongebob_frost' },
  { name: '桶盔鳀鱼', chapter: '浅海教学', subtitle: '第一次重甲', intro: '桶盔鳀鱼拥有额外护盾，需要集中火力。', tip: '派大星可以拖住重甲敌人。', activeRows: [1, 2, 3], enemyPool: ['anchovy', 'bucket_anchovy'], enemyCount: 13, duration: 68, initialResources: 250, rewardDefender: 'squidward', newEnemy: 'bucket_anchovy' },
  { name: '五路警报', chapter: '浅海教学', subtitle: '完整战场', intro: '五条防线全部开放，快跑鳀鱼开始突袭。', tip: '观察敌人出现的线路，不要平均浪费资源。', activeRows: [0, 1, 2, 3, 4], enemyPool: ['anchovy', 'bucket_anchovy', 'speedy_anchovy'], enemyCount: 16, duration: 78, initialResources: 275, rewardDefender: 'gary', newEnemy: 'speedy_anchovy' },
  { name: '水母节拍', chapter: '水母田', subtitle: '快速潮汐', intro: '野生水母随潮水成群出现。', tip: '减速与穿透攻击比单点火力更有效。', activeRows: [0, 1, 2, 3, 4], enemyPool: ['anchovy', 'speedy_anchovy', 'wild_jelly'], enemyCount: 20, duration: 76, initialResources: 325, rewardDefender: 'sandy', newEnemy: 'wild_jelly', special: 'rush' },
  { name: '少了酸黄瓜', chapter: '水母田', subtitle: '挑剔的食客', intro: '泡泡鲈鱼在找那片酸黄瓜，让派大星先招呼他。', tip: '珊迪的范围火箭适合打击聚集目标。', activeRows: [0, 1, 2, 3, 4], enemyPool: ['anchovy', 'bucket_anchovy', 'bubble_bass'], enemyCount: 20, duration: 86, initialResources: 325, rewardDefender: 'spongebob_karate', newEnemy: 'bubble_bass' },
  { name: '冒牌厨师', chapter: '水母田', subtitle: '金属重甲', intro: '机器海绵宝宝混进了点餐队伍。', tip: '空手道海绵宝宝适合处理近身重甲。', activeRows: [0, 1, 2, 3, 4], enemyPool: ['anchovy', 'bubble_bass', 'sponge_robot'], enemyCount: 22, duration: 92, initialResources: 350, rewardDefender: 'puff', newEnemy: 'sponge_robot' },
  { name: '肮脏泡泡', chapter: '水母田', subtitle: '滚动突袭', intro: '肮脏泡泡会在首次接敌前高速冲锋。', tip: '泡芙老师能把滚来的泡泡吹回去。', activeRows: [0, 1, 2, 3, 4], enemyPool: ['speedy_anchovy', 'sponge_robot', 'dirty_bubble'], enemyCount: 23, duration: 94, initialResources: 375, rewardDefender: 'pearl', newEnemy: 'dirty_bubble' },
  { name: '幽灵船长', chapter: '深海暗流', subtitle: '跨路游荡', intro: '飞天魔鬼会在中途换行。', tip: '珍珍的声浪能清理一整排小鱼。', activeRows: [0, 1, 2, 3, 4], enemyPool: ['anchovy', 'wild_jelly', 'flying_dutchman'], enemyCount: 25, duration: 100, initialResources: 375, rewardDefender: 'sandy_lab', newEnemy: 'flying_dutchman' },
  { name: '特别配送', chapter: '深海暗流', subtitle: '资源丰收战', intro: '潮水带来大量美味蟹堡，也带来密集鱼群。', tip: '利用充足资源尝试不同阵容。', activeRows: [0, 1, 2, 3, 4], enemyPool: ['anchovy', 'bucket_anchovy', 'bubble_bass', 'wild_jelly'], enemyCount: 30, duration: 102, initialResources: 500, rewardDefender: 'jellyfish', special: 'bounty' },
  { name: '魔魟来袭', chapter: '深海暗流', subtitle: '远程威胁', intro: '魔魟会停在远处发射光束。', tip: '发明家珊迪的激光能同时打到三名来敌。', activeRows: [0, 1, 2, 3, 4], enemyPool: ['anchovy', 'dirty_bubble', 'man_ray'], enemyCount: 26, duration: 108, initialResources: 400, rewardDefender: 'larry', newEnemy: 'man_ray' },
  { name: '空中的泡泡', chapter: '深海暗流', subtitle: '漂浮入侵', intro: '漂浮肮脏泡泡会越过地面阻挡。', tip: '水母的电流能跳到隔壁，打中空中的泡泡。', activeRows: [0, 1, 2, 3, 4], enemyPool: ['speedy_anchovy', 'wild_jelly', 'dirty_bubble_air', 'man_ray'], enemyCount: 29, duration: 112, initialResources: 425, rewardDefender: 'grill', newEnemy: 'dirty_bubble_air' },
  { name: '摩托追击', chapter: '海之霸', subtitle: '高速冲锋', intro: '丹尼斯骑着摩托直奔蟹堡王。', tip: '蟹堡烤炉能持续灼烧近距离敌人。', activeRows: [0, 1, 2, 3, 4], enemyPool: ['bucket_anchovy', 'sponge_robot', 'dennis_bike'], enemyCount: 30, duration: 116, initialResources: 450, rewardDefender: 'spongebob_jelly', newEnemy: 'dennis_bike' },
  { name: '潮汐围攻', chapter: '海之霸', subtitle: '海之霸总动员', intro: '痞老板带着一大群亲戚，从地上和沙地下同时入侵。', tip: '用控制拖延前排，再依靠范围攻击清场。', activeRows: [0, 1, 2, 3, 4], enemyPool: ['anchovy', 'speedy_anchovy', 'bubble_bass', 'sponge_robot', 'dirty_bubble', 'flying_dutchman', 'dirty_bubble_air'], enemyCount: 36, duration: 124, initialResources: 475, rewardDefender: 'sandy_lasso' },
  { name: '保卫秘方', chapter: '海之霸', subtitle: '最终关卡', intro: '最后一波，痞老板将驾驶飞碟亲自来抢秘方！', tip: '经济、阻挡、控制和范围输出缺一不可。', activeRows: [0, 1, 2, 3, 4], enemyPool: ['anchovy', 'bucket_anchovy', 'speedy_anchovy', 'bubble_bass', 'sponge_robot', 'dirty_bubble', 'flying_dutchman', 'man_ray', 'dirty_bubble_air', 'dennis_bike', 'plankton_scout'], enemyCount: 42, duration: 138, initialResources: 500, rewardDefender: 'squidward_conductor', newEnemy: 'plankton_scout', special: 'boss' },
]

const guests:Record<number,string[]>={4:['dennis'],6:['plankton_family'],8:['karen_mobile'],10:['jelly_swarm'],11:['plankton'],12:['jelly_swarm'],13:['dennis','karen_mobile'],14:['plankton_family','plankton'],15:['jelly_swarm','karen_mobile','plankton']}
const newRewards:Record<number,string>={3:'sandy_karate',5:'patrick_snow',7:'patrick_band',8:'pearl_cheer',9:'gary_race',11:'krabs_coin'}
export const LEVELS: LevelConfig[] = rawLevels.map((level,index)=>{
  const id=index+1
  return {...level,id,bonusDefender:level.bonusDefender??newRewards[id],enemyPool:[...level.enemyPool,...guests[id]??[]]}
})

export const CHALLENGE_LEVEL: LevelConfig = {
  id: 0,
  name: '蟹堡狂欢节',
  chapter: '比奇堡挑战',
  subtitle: '全居民开放',
  intro: '痞老板带着亲戚来偷秘方，挑六位伙伴守住蟹堡王。',
  tip: '使用充足资源组合经济、控制、阻挡与范围火力。',
  activeRows: [0, 1, 2, 3, 4],
  enemyPool: ENEMIES.filter((enemy) => enemy.id !== 'plankton_scout' && enemy.id !== 'plankton_cousin').map((enemy) => enemy.id),
  enemyCount: 38,
  duration: 112,
  initialResources: 3750,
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

export function isValidLoadout(ids: string[], available: string[], limit=RESIDENT_SLOTS) {
  return ids.length > 0 && ids.length <= limit
    && new Set(ids).size === ids.length
    && ids.every(id => available.includes(id) && !!DEFENDER_MAP[id])
}

export function defaultSave(): CampaignSave {
  return {
    highestUnlockedLevel: 1,
    completedLevels: [],
    unlockedDefenders: ['spongebob', 'spongebob_chef'],
    seenEnemies: [],
  }
}

// One-time translation at the save boundary. Keep old progress, even if the
// player already unlocked the new version of the same card.
const legacySlots = new Map(Object.entries({
  clam: 'patrick_snow',
  kelp: 'gary_race',
  coral: 'pearl_cheer',
  urchin: 'sandy_karate',
  ray: 'patrick_band',
  lantern: 'krabs_coin',
  karen: 'sandy_lab',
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

export function loadSave(): CampaignSave {
  try {
    // Previous releases stored adventure progress under the original title key.
    const raw = localStorage.getItem('bikini-defense-save') ?? localStorage.getItem('bikini-defense-3d-save')
    if (!raw) return defaultSave()
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return defaultSave()
    const highestUnlockedLevel = Math.min(LEVELS.length, Math.max(1, Math.floor(Number(parsed.highestUnlockedLevel) || 1)))
    const completedLevels = Array.isArray(parsed.completedLevels) ? [...new Set<number>(parsed.completedLevels.filter((id: unknown) => Number.isInteger(id) && Number(id) >= 1 && Number(id) <= LEVELS.length))] : []
    // Backfill forms introduced after an older save cleared the reward stage.
    const bonuses = LEVELS.flatMap(level => level.bonusDefender && (completedLevels.includes(level.id) || highestUnlockedLevel > level.id) ? [level.bonusDefender] : [])
    return {
      highestUnlockedLevel, completedLevels,
      unlockedDefenders: [...new Set([...defaultSave().unlockedDefenders, ...knownIds(parsed.unlockedDefenders, DEFENDERS.map(d => d.id)), ...bonuses])],
      seenEnemies: knownIds(parsed.seenEnemies, ENEMIES.map(e => e.id)),
    }
  } catch {
    return defaultSave()
  }
}

export function writeSave(save: CampaignSave) {
  try {
    localStorage.setItem('bikini-defense-save', JSON.stringify(save))
    return true
  } catch {
    return false
  }
}

export function buildWave(level: LevelConfig) {
  const events: Array<{ at: number; kind: string; row: number }> = []
  const interval = (level.duration - 14) / Math.max(1, level.enemyCount - 1)
  const pool = level.enemyPool.filter(id => id !== 'plankton_scout')
  for (let i = 0; i < level.enemyCount; i += 1) {
    let kind = pool[(i * 3 + Math.floor(i / 4)) % pool.length]
    if (i>=4 && i<4+pool.length && level.id!==0) kind=pool[i-4]
    if (level.special === 'boss' && i === level.enemyCount - 1) kind = 'plankton_scout'
    // Early tutorials have a steady rhythm. Later battles have a short
    // break before each flag, then the next group enters on separate lanes.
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
