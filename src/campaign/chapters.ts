import type { LevelConfig } from './types'

export const CHAPTER_SIZE = 6
export const CHAPTERS = ['蟹堡王', '水母田', '海滨公路', '幽灵海湾', '海之霸']

// Each of the three strings is a tide. A space starts another group;
// neighbours within a group enter staggered across different lanes.
const actors: Record<string, string> = {
  鳀: 'anchovy', 跑: 'speedy_anchovy', 桶: 'bucket_anchovy', 鲈: 'bubble_bass',
  母: 'wild_jelly', 群: 'jelly_swarm', 滚: 'dirty_bubble', 靴: 'dennis',
  车: 'dennis_bike', 机: 'sponge_robot', 鬼: 'flying_dutchman', 魟: 'man_ray',
  浮: 'dirty_bubble_air', 族: 'plankton_family', 凯: 'karen_mobile', 痞: 'plankton', 碟: 'plankton_scout',
}

type Stage = Pick<LevelConfig, 'name' | 'subtitle' | 'intro' | 'tip' | 'duration' | 'initialResources' | 'rewardDefender' | 'special'> & {
  tides: [string, string, string]
}

const stages: Stage[] = [
  // 蟹堡王
  {
    name: '巴士到站', subtitle: '第一天上班', duration: 54, initialResources: 200,
    intro: '一车鳀鱼冲下巴士，直奔蟹堡王！把海绵宝宝放在中路，先招呼第一位客人。',
    tip: '海绵宝宝向右吹泡泡。让蟹老板站在他身后，点一下掉落的蟹堡就能收取。',
    tides: ['鳀 鳀', '鳀 鳀', '鳀 鳀'], rewardDefender: 'patrick',
  },
  {
    name: '插队的家伙', subtitle: '三条队伍', duration: 59, initialResources: 225,
    intro: '队伍排到了隔壁街。糟了，戴红头带的家伙想插队！',
    tip: '快跑鳀鱼来了就把派大星放在他面前，等后排的泡泡追上来。',
    tides: ['鳀 鳀 跑', '鳀 跑 鳀', '跑鳀 鳀跑'], rewardDefender: 'squidward',
  },
  {
    name: '谁的水桶', subtitle: '海之霸的标记', duration: 66, initialResources: 250,
    intro: '这几个客人把水桶扣在了脑袋上。等等，桶上怎么印着海之霸的招牌？',
    tip: '在同一路多放一位射手。章鱼哥的音符能穿过桶盔，减慢后面的鳀鱼。',
    tides: ['鳀 鳀 桶 鳀', '跑鳀 桶 鳀', '桶跑 鳀 桶鳀'], rewardDefender: 'gary',
  },
  {
    name: '外卖窗口', subtitle: '五路齐开', duration: 73, initialResources: 275,
    intro: '蟹老板又开了两个外卖窗口。五条队伍里，哪条先挤到柜台？',
    tip: '先照顾已经有客人的那一路。小蜗能黏住跑得快的，给你时间补位。',
    tides: ['鳀 鳀 跑 鳀 桶', '鳀跑 桶 鳀跑', '跑桶 鳀鳀 桶跑'], rewardDefender: 'sandy',
  },
  {
    name: '少了酸黄瓜', subtitle: '挑剔的食客', duration: 79, initialResources: 300,
    intro: '泡泡鲈鱼拍着桌子，说蟹堡里少了一片酸黄瓜。海绵宝宝明明记得放了两片！',
    tip: '让派大星拦下泡泡鲈鱼。等后面的客人挤上来，珊迪的火箭就能一发打中好几个。',
    tides: ['鳀 跑 鳀 桶 鲈', '桶鳀 跑 鳀鲈 鳀', '鳀鳀跑 桶鲈 跑桶鳀'], rewardDefender: 'spongebob_chef',
  },
  {
    name: '神秘订单', subtitle: '午餐高峰', duration: 82, initialResources: 275, special: 'bounty',
    intro: '厨房收到一张没署名的订单，足足要一千份蟹堡！送餐地点写着水母田。',
    tip: '这回天上掉的蟹堡格外多。前排伙伴受伤时，让大厨海绵宝宝给他们送餐。',
    tides: ['鳀 鳀跑 桶 鳀 跑鳀', '鲈鳀 跑桶 鳀跑 鲈桶', '桶鳀鲈 跑跑 鳀桶跑 鲈鳀'], rewardDefender: '',
  },

  // 水母田
  {
    name: '送餐迷路记', subtitle: '空中来客', duration: 81, initialResources: 275,
    intro: '送餐车到了水母田，四周连一张餐桌都没有。头顶倒是飘来了几只野生水母。',
    tip: '水母会从前排头顶飘过。各路都留一位远程伙伴，泡泡和音符都能打到空中。',
    tides: ['鳀 母 鳀 跑 母', '母鳀 桶 母跑 母鳀', '桶母 母鳀跑 鳀母 桶母'], rewardDefender: 'jellyfish',
  },
  {
    name: '会发光的路', subtitle: '邻路支援', duration: 84, initialResources: 300,
    intro: '一只小水母落在送餐车上，触手指着远处一串亮晶晶的车辙。',
    tip: '把水母放在第二、第四路的中段。路过旁边的来敌也会挨电。',
    tides: ['跑 鳀 母 母跑 桶', '母桶 跑母 鲈鳀 母桶', '母母跑 桶鳀母 跑母 鲈母'], rewardDefender: 'patrick_band',
  },
  {
    name: '果冻野餐', subtitle: '鼓声和水母', duration: 87, initialResources: 300,
    intro: '车辙通向一场野餐会。水母群正忙着分果冻，吃到的家伙又精神了！',
    tip: '水母群会帮同伴疗伤。把鼓手派大星放在中段，鼓声能暂时打断它们。',
    tides: ['鳀 鳀 母 桶 群鳀', '鳀母 桶群 跑母 鲈群', '鲈母群 桶跑鳀 母群 跑桶母'], rewardDefender: 'spongebob_jelly',
  },
  {
    name: '捕网大作战', subtitle: '水母迁徙', duration: 83, initialResources: 325, special: 'rush',
    intro: '一阵海流把野餐垫卷上了天。海绵宝宝抄起捕网，追着满天的果冻跑。',
    tip: '捕水母海绵宝宝会先网住空中的目标。把他放在中段，兼顾相邻两路。',
    tides: ['鳀跑 母母 鳀母 跑母', '群母鳀 母跑母 鳀母群', '母母群 跑鳀母 母群母 鳀跑母'], rewardDefender: 'puff',
  },
  {
    name: '滚走的餐车', subtitle: '下坡当心', duration: 93, initialResources: 325,
    intro: '肮脏泡泡从坡顶滚了下来，连送餐车也卷走了！泡芙老师吹响了停车哨。',
    tip: '等肮脏泡泡冲来，让泡芙老师用冲击波把它推回去。再放上派大星挡路。',
    tides: ['鳀 跑 鳀 母 桶 滚跑', '滚鳀 桶母 跑鳀 桶跑鳀', '滚跑鳀 母桶滚 跑母 鳀桶滚'], rewardDefender: 'sandy_karate',
  },
  {
    name: '沙地上的脚印', subtitle: '追上餐车', duration: 95, initialResources: 325, special: 'rush',
    intro: '送餐车停在水母田尽头，车上只剩下一排空盒。沙地上有一串好大的靴印。',
    tip: '把空手道珊迪放在最前面，反击滚来的泡泡。让捕网照看相邻两路。',
    tides: ['鳀跑 母鳀 桶滚 鳀母', '鲈母群 滚鳀跑 桶母 鲈滚', '滚桶母 鲈群母 滚跑桶 鳀滚母群'], rewardDefender: '',
  },

  // 海滨公路
  {
    name: '大靴子', subtitle: '公路追踪', duration: 93, initialResources: 300,
    intro: '脚印一直通向公路。戴墨镜的丹尼斯扛着一大箱蟹堡，一抬腿就跨过了路障。',
    tip: '让空手道珊迪站在最前面，丹尼斯就跳不过去了。也可以准备两道防线。',
    tides: ['鳀 跑 桶 靴 鳀 跑靴', '靴鳀 跑桶 鳀靴 鲈跑 桶滚', '桶靴跑 靴鲈 鳀桶靴 滚靴桶'], rewardDefender: 'larry',
  },
  {
    name: '油门到底', subtitle: '海滩飞车', duration: 99, initialResources: 350,
    intro: '丹尼斯跳上摩托扬长而去。拉里抄近路跑到前面，正好赶上红灯！',
    tip: '拉里每一拳都能把地面目标推远一点。把他放在摩托来的那一路，身后补一位射手。',
    tides: ['鳀 鳀 跑 桶 车 鳀靴', '滚桶 跑车 鳀靴 车鳀 滚跑', '车鳀靴 桶跑滚 车靴 跑桶车'], rewardDefender: 'spongebob_karate',
  },
  {
    name: '路口大塞车', subtitle: '近身较量', duration: 91, initialResources: 325, special: 'rush',
    intro: '红灯变绿，一大群车和行人挤上了斑马线。哪一个才带着那箱蟹堡？',
    tip: '让空手道海绵宝宝站在前排，他能用第三拳打停摩托。后面放派大星，拦住跳过去的丹尼斯。',
    tides: ['鳀跑 靴鳀 滚桶 车跑 靴', '桶跑靴 车鳀跑 滚车桶 靴跑鳀', '车靴滚 跑桶跑 靴滚桶 车鳀桶靴'], rewardDefender: '',
  },
  {
    name: '叮当收费站', subtitle: '失物招领', duration: 100, initialResources: 300, special: 'bounty',
    intro: '收费亭收到了几个铁皮箱，打开全是亮闪闪的硬币。蟹老板的眼睛也亮了。',
    tip: '先收齐路上掉落的蟹堡。成队的桶盔鳀鱼不好对付，章鱼哥和珊迪正好能帮忙。',
    tides: ['鳀 鳀 桶鳀 桶跑 桶靴 车', '桶桶鳀 跑桶 靴桶鲈 车桶滚 桶滚靴', '桶车桶 桶鲈靴 滚桶跑 桶车桶靴'], rewardDefender: 'krabs_coin',
  },
  {
    name: '两个厨师', subtitle: '铁皮冒牌货', duration: 106, initialResources: 325,
    intro: '一位方脑袋的厨师从铁皮箱里走了出来。海绵宝宝眨眨眼，箱子里的自己也眨眨眼。',
    tip: '金币蟹老板会瞄准本路带盾的目标。把他放在机器海绵宝宝那一路的后排。',
    tides: ['鳀 跑 桶 鳀靴 机 桶跑', '桶机 鳀车 机靴 桶桶跑 鳀机 群母', '机桶靴 车机鳀 桶跑机 靴车桶机'], rewardDefender: 'grill',
  },
  {
    name: '最后一班渡轮', subtitle: '封锁码头', duration: 110, initialResources: 350,
    intro: '冒牌厨师抱着一张图纸冲上渡轮。汽笛响过三声，船就要开往幽灵海湾了。',
    tip: '烤炉能一边做蟹堡一边烫伤近处的对手。放在路中央，身后安排一位远程伙伴。',
    tides: ['鳀 鳀跑 桶靴 车桶 鳀机 滚', '车靴桶 机滚跑 桶鳀滚 机靴桶', '机车靴 桶滚机 车跑桶 桶靴机滚 机车'], rewardDefender: '',
  },

  // 幽灵海湾
  {
    name: '雾里的船长', subtitle: '神出鬼没', duration: 105, initialResources: 325,
    intro: '渡轮钻进绿雾。飞天魔鬼带走了那张图纸，一会儿在船头，一会儿又到了船尾。',
    tip: '幽灵走到半路会换到邻路。把水母放在路中央，让电流追到隔壁那一路。',
    tides: ['鳀 母 鳀 鬼 跑桶 母鬼 桶滚', '鬼桶 鳀母群 鬼滚跑 桶鬼母 滚鬼群 母滚母', '桶鬼鬼 母滚群 鬼鬼跑 鲈鬼母群 滚鬼滚'], rewardDefender: 'sandy_lab',
  },
  {
    name: '甲板上的光斑', subtitle: '远程对决', duration: 111, initialResources: 325,
    intro: '图纸飘落在甲板上，几束蓝光擦着纸角飞过。魔魟躲在远处，偷偷瞄准了大家。',
    tip: '把发明家珊迪放在中段，她能隔着前排打到魔魟，还能照顾相邻两路。',
    tides: ['鳀 跑 桶 鬼鳀 魟 桶鬼 母', '桶魟鬼 鬼母跑 桶鬼魟 魟机母 桶鬼滚 鬼滚魟', '魟桶鬼 机魟母 桶魟鬼 母桶魟鬼 机魟机 滚鬼魟 鬼机母'], rewardDefender: 'pearl_cheer',
  },
  {
    name: '泡泡升空', subtitle: '越过船舷', duration: 114, initialResources: 350,
    intro: '魔魟打漏了船底。冒上来的泡泡里，有几只长着坏笑的脸！',
    tip: '用捕网拦住空中的泡泡，让啦啦队珍珍给同路遭到光束攻击的伙伴加油。',
    tides: ['鳀 母 桶鳀 浮 鬼母 桶魟 母', '浮桶鬼 鬼母魟 浮群浮 鬼魟母 浮桶群 机鬼浮', '浮桶魟 鬼母群 浮浮机 机魟母浮 浮群浮 鬼魟浮 浮群母'], rewardDefender: 'patrick_snow',
  },
  {
    name: '冰柜大开', subtitle: '甲板打雪仗', duration: 107, initialResources: 325, special: 'rush',
    intro: '派大星一把拉开冷冻舱，满舱的碎冰滑上甲板。现在是打雪仗的好时候！',
    tip: '雪球会从本路弹到附近的对手身上。把射手分散开，让成群飘来的目标都挨上一下。',
    tides: ['跑鳀 母鬼 滚母 鬼跑 母浮桶', '浮母群 鬼鬼跑 滚桶浮 魟母群 滚鬼滚', '浮鬼母群 鬼跑鬼 滚浮桶 母母魟群 鬼浮滚跑'], rewardDefender: '',
  },
  {
    name: '全家船票', subtitle: '一张票坐几位', duration: 117, initialResources: 325,
    intro: '一张小小的船票正往岸上挪。派大星翻过来一看，下面挤着痞老板一大家子。',
    tip: '痞老板的亲戚散开后会分头跑。在后排留几位雪球派大星，照看相邻的路。',
    tides: ['鳀 跑 桶 鳀族 鬼母 桶族 族鳀', '族桶鬼 跑母族 浮族桶 母群族 族滚族 浮跑浮', '族族鬼 滚桶族 浮群族跑 鬼桶族族 滚族滚 族鬼浮'], rewardDefender: 'pearl',
  },
  {
    name: '消失的图纸', subtitle: '靠岸之前', duration: 120, initialResources: 350, special: 'bounty',
    intro: '图纸终于摊开了。那是蟹堡王保险柜的开锁图！一艘小艇正飞快地驶向海之霸。',
    tip: '让珍珍的声浪穿过挤成一排的亲戚。空中的泡泡和水母群交给捕网。',
    tides: ['跑 鳀母 桶鬼 魟鳀 族群 浮母 族', '鬼桶族 母群浮 魟机鬼 族族母 机鬼魟群 浮母浮 滚浮魟', '族浮母鬼 魟机族 母浮群桶 鬼族鬼魟 族浮机 滚族滚群 浮鬼族 浮群浮'], rewardDefender: '',
  },

  // 海之霸
  {
    name: '凯伦的口令', subtitle: '一二，快跑', duration: 118, initialResources: 325,
    intro: '海之霸的门开了。凯伦一声令下，抱着开锁工具的队伍加速冲向蟹堡王。',
    tip: '凯伦会催着身边的同伴加速。用章鱼哥的音符穿过前排，或让鼓手派大星打断她。',
    tides: ['鳀 跑 桶 鳀凯 族跑 鬼桶 凯靴 鳀', '桶凯跑 族机鬼 靴凯桶 跑魟族 凯机鳀', '车凯靴 机桶族鬼 滚凯车 桶族魟凯 机车靴 靴滚族'], rewardDefender: 'spongebob_frost',
  },
  {
    name: '冷冻仓库', subtitle: '冰上的追逐', duration: 117, initialResources: 350, special: 'rush',
    intro: '抄近路得穿过冷冻仓库。海绵宝宝吹了个泡泡，咦，它冻住了！',
    tip: '用冰晶冻住被凯伦加速的队伍，再让珊迪的火箭打向人群。',
    tides: ['鳀跑 母桶 靴凯 跑母 滚鳀 鬼浮凯', '车桶凯 鬼鳀母 桶浮群 滚凯靴 母群魟', '凯车滚靴 浮母群鬼 桶机凯跑 浮鬼魟母 靴车滚'], rewardDefender: 'gary_race',
  },
  {
    name: '沙子会动', subtitle: '地道偷袭', duration: 124, initialResources: 350,
    intro: '小蜗一路追着一座会移动的小沙丘。沙丘顶上探出了痞老板的两根触角。',
    tip: '让竞速小蜗站在左起第四列附近，把沙子里的痞老板黏出来。后排别留空。',
    tides: ['鳀 跑 桶 鳀族 痞 机靴 凯跑 桶痞', '族痞凯 桶车族 魟靴痞 跑族机 凯桶痞族', '靴机痞 桶凯族车 族魟痞 靴滚桶族 机痞凯车'], rewardDefender: 'sandy_lasso',
  },
  {
    name: '套住钥匙', subtitle: '追到后门', duration: 129, initialResources: 375,
    intro: '痞老板钻出地道，举起一把金钥匙。珊迪甩起套索，瞄准了那个闪闪发光的小点。',
    tip: '牛仔珊迪的套索能让冲锋的队伍停一下。给地道出口留一位近战伙伴，防着痞老板。',
    tides: ['鳀 跑 靴桶 跑母 痞族 桶凯 车靴 鬼', '滚跑痞 鬼凯母 族桶靴 痞魟浮 车凯族桶', '车靴滚鬼 痞族母凯 桶机魟滚 鬼靴痞族 车滚凯机 鬼母靴'], rewardDefender: 'squidward_conductor',
  },
  {
    name: '全城大合奏', subtitle: '守住保险柜', duration: 134, initialResources: 375,
    intro: '金钥匙安全了。可蟹堡王门口挤满了痞老板的帮手。章鱼哥站到桌上，举起指挥棒。',
    tip: '指挥家的声浪能让本路伙伴更快出手。金属外壳交给金币蟹老板，别忘了留人对空。',
    tides: ['鳀跑 母靴 桶族 鬼浮 机凯 痞车 桶群鳀', '族机鬼 母浮群 魟凯桶车 痞族鬼靴 机凯群浮', '桶车靴凯 族群浮母 鬼机魟痞 滚族凯桶 浮群机鬼 车机痞'], rewardDefender: '',
  },
  {
    name: '保卫秘方', subtitle: '飞碟降临', duration: 143, initialResources: 375, special: 'boss',
    intro: '屋顶忽然暗了下来。痞老板的飞碟正对准保险柜，他这回想把整个柜子搬走！',
    tip: '最后的飞碟从中路来。提前把金币蟹老板和射手调到中路，让前排伙伴拖住飞碟。',
    tides: ['鳀 跑桶 母靴 鬼族 滚凯 桶机 母群跑 车族', '机车凯 痞族桶 鬼浮魟群 车靴滚 机桶族痞 母群浮桶 滚凯靴', '机车族凯 痞靴魟鬼 浮桶群母 族机滚 桶鬼魟靴 凯机跑 碟'], rewardDefender: '',
  },
]

function createLevel({ tides, ...stage }: Stage, index: number): LevelConfig {
  const id = index + 1
  const kinds = Array.from(tides.join('').replace(/ /g, ''), symbol => actors[symbol])
  return {
    ...stage,
    id,
    chapter: CHAPTERS[Math.floor(index / CHAPTER_SIZE)],
    activeRows: id === 1 ? [2] : id <= 3 ? [1, 2, 3] : [0, 1, 2, 3, 4],
    enemyPool: [...new Set(kinds)],
    enemyCount: kinds.length,
  }
}

export const LEVELS = stages.map(createLevel)
const introduced = new Set<string>()
for (const level of LEVELS) {
  level.newEnemy = level.enemyPool.find(id => !introduced.has(id))
  for (const id of level.enemyPool) introduced.add(id)
}

export function storyWave(level: LevelConfig) {
  const { tides } = stages[level.id - 1]
  const events: Array<{ at: number; kind: string; row: number }> = []
  const { activeRows: lanes, duration } = level
  // Start each tide at the matching progress flag. Leave a short breathing
  // space before the next flag, including after the last staggered group.
  const flags = [6, duration * .36, duration * .73, duration]
  tides.forEach((tide, index) => {
    const groups = tide.split(' ')
    const last = groups.length - 1
    const start = flags[index]
    const window = flags[index + 1] - start - 4
    // Leave at least a quarter second before the next group, even when
    // a dense tide includes several four-enemy formations.
    const longest = Math.max(...groups.map(group => group.length)) - 1
    const stagger = Math.min(level.id > 4 ? 1.3 : .78, (window / (last + 1) - .25) / Math.max(1, longest))
    const step = (window - (groups[last].length - 1) * stagger) / last
    const stride = level.id % 2 ? 2 : lanes.length - 2
    // Spread the second tide across three lanes once speed boosts and
    // burrowing overlap. Keep the concentrated final push on two lanes.
    const width = level.id < 8 || index === 0 ? lanes.length : index === 1 && level.id >= 26 ? 3 : 2
    let offset = 0
    for (const [group, symbols] of groups.entries()) {
      // After the tutorial, send reinforcements behind the vanguard in
      // consecutive groups. Move the pressure to new lanes every other group.
      const lead = level.id + index + (level.id > 4 ? Math.floor(group / 2) : offset * stride)
      for (const [order, symbol] of Array.from(symbols).entries()) {
        const kind = actors[symbol]
        const lane = (lead + (order % width) * stride) % lanes.length
        const row = kind === 'plankton_scout' ? 2 : lanes[lane]
        events.push({ kind, row, at: start + group * step + order * stagger })
      }
      offset += symbols.length
    }
  })
  return events
}
