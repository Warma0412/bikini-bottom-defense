import { CHALLENGE_LEVEL, DEFENDER_MAP } from '../campaign/data'
import type { LevelConfig } from '../campaign/types'
export const MARKET:LevelConfig = {
  ...CHALLENGE_LEVEL, chapter:'海滩保卫战', id:-2, name:'珊瑚浅滩', initialResources:125, duration:172, enemyCount:36,
  special:undefined, tip:'先放烤炉，点击落下的蟹堡。把射手放在来敌那一路。',
  enemyPool:['anchovy','bucket_anchovy','speedy_anchovy','bubble_bass','flying_dutchman']
}
export const LAGOON:LevelConfig={
  ...MARKET,id:-3,name:'水母田',initialResources:150,enemyCount:42,duration:165,
  enemyPool:['anchovy','dennis','bucket_anchovy','plankton_family','jelly_swarm','karen_mobile'],
  tip:'用空手道珊迪挡住丹尼斯，再让派大星扔雪球对付痞老板一家。'
}
export const TRENCH:LevelConfig={
  ...MARKET,id:-4,name:'深海峡谷',initialResources:175,enemyCount:48,duration:174,
  enemyPool:['anchovy','plankton','karen_mobile','sponge_robot','dennis','jelly_swarm','plankton_family','dennis_bike'],
  tip:'竞速小蜗能黏出痞老板，金币蟹老板专拆机器海绵宝宝的护盾。'
}
export const REEFS=[MARKET,LAGOON,TRENCH,CHALLENGE_LEVEL]
export function adviceFor(level:LevelConfig, unlocked:string[]) {
  const has=(id:string)=>unlocked.includes(id)
  if(level.id===MARKET.id && !has('grill'))return '先让蟹老板在后排做蟹堡。第一位客人走中路，记得在那里放一位射手。'
  if(level.id===LAGOON.id && (!has('sandy_karate') || !has('patrick_snow')))return '看见一家人挤在一起，先在同一路补第二位射手，别让小家伙溜过去。'
  if(level.id===TRENCH.id && (!has('gary_race') || !has('krabs_coin')))return '盯住地上的沙包。痞老板钻出来以后，后排的射手才能打到他。'
  return level.tip
}

const price:Record<string,number>={grill:50,spongebob:100,patrick:75,squidward:175,gary:75,sandy:225}
export function cardCost(level:number,id:string){
  return level<0 ? price[id]??DEFENDER_MAP[id].cost : DEFENDER_MAP[id].cost
}

// Each free-play reef has three tides with a short breather before each flag.
export function patrol(level:LevelConfig) {
  const count=level.enemyCount
  const types=level.id===MARKET.id
    ? ['anchovy','anchovy','bucket_anchovy','anchovy','bubble_bass','speedy_anchovy','flying_dutchman']
    : level.enemyPool
  return Array.from({length:count},(_,i)=>{
    const part=i<.29*count?0:i<.63*count?1:2
    const group=part+1
    const left=[0,Math.ceil(.29*count),Math.ceil(.63*count)][part]
    const right=[Math.ceil(.29*count),Math.ceil(.63*count),count][part]
    const from=[14,.36*level.duration,.73*level.duration][part]
    const to=[.36*level.duration-6,.73*level.duration-6,level.duration-4][part]
    const at=from+Math.floor((i-left)/group)*(to-from)/Math.max(1,Math.floor((right-left-1)/group))+(i-left)%group*.74
    const index=level.id===MARKET.id ? i*3+Math.floor(i/5) : i-6+Math.floor(i/(types.length*2))
    return {at,kind:i<6?'anchovy':types[index%types.length],row:[2,4,0,3,1][i%5]}
  })
}
