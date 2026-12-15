import { CHALLENGE_LEVEL, DEFENDER_MAP } from '../campaign/data'
import type { LevelConfig } from '../campaign/types'
export const TIDELINE:LevelConfig = {
  ...CHALLENGE_LEVEL, id:-1, name:'蟹堡王大作战', chapter:'海滩保卫战', duration:104, enemyCount:70, initialResources:2175,
  tip:'第二路有漂浮的肮脏泡泡，记得补上章鱼哥。痞老板的飞碟走第四路。',
  enemyPool:['anchovy','bucket_anchovy','flying_dutchman','speedy_anchovy','bubble_bass','sponge_robot','dennis_bike','dirty_bubble_air','plankton_scout']
}
export const MARKET:LevelConfig = {
  ...TIDELINE, id:-2, name:'珊瑚浅滩', initialResources:125, duration:172, enemyCount:36,
  special:undefined, tip:'先放烤炉，点击落下的蟹堡。把射手放在来敌那一路。',
  enemyPool:['anchovy','bucket_anchovy','speedy_anchovy','bubble_bass','flying_dutchman']
}
export const LAGOON:LevelConfig={
  ...MARKET,id:-3,name:'水母田',initialResources:150,enemyCount:40,duration:165,
  enemyPool:['anchovy','dennis','bucket_anchovy','plankton_family','jelly_swarm','karen_mobile'],
  tip:'用空手道珊迪挡住丹尼斯，再让派大星扔雪球对付痞老板一家。'
}
export const TRENCH:LevelConfig={
  ...MARKET,id:-4,name:'深海峡谷',initialResources:175,enemyCount:48,duration:174,
  enemyPool:['anchovy','plankton','karen_mobile','sponge_robot','dennis','jelly_swarm','plankton_family','dennis_bike'],
  tip:'竞速小蜗能黏出痞老板，金币蟹老板专拆机器海绵宝宝的护盾。'
}
export const REEFS=[MARKET,LAGOON,TRENCH,CHALLENGE_LEVEL]
export const BREAKFAST=['grill','spongebob','patrick','squidward']
const price:Record<string,number>={grill:50,spongebob:100,patrick:75,squidward:175,gary:75,sandy:225}
export function cardCost(level:number,id:string){
  return level<0 ? price[id]??DEFENDER_MAP[id].cost : DEFENDER_MAP[id].cost
}
const secondLane = [
  ...[21,24,27,72,76,79].map(at=>({at,row:1,kind:'dennis_bike'})),
  ...[32,35,39,43,47,79,83,87,91,95].map(at=>({at,row:1,kind:'dirty_bubble_air'})),
]
export function patrol(level:LevelConfig) {
  const empty=level.id!==TIDELINE.id
  const count=level.enemyCount-(empty?0:secondLane.length)
  const wave=Array.from({length:count},(_,i)=>{
    const last=i===count-1
    const part=i<.29*count?0:i<.63*count?1:2
    const group=part+1
    const left=[0,Math.ceil(.29*count),Math.ceil(.63*count)][part]
    const right=[Math.ceil(.29*count),Math.ceil(.63*count),count][part]
    const from=[empty?14:3,.36*level.duration,.73*level.duration][part]
    const to=[.36*level.duration-6,.73*level.duration-6,level.duration-4][part]
    const at=from+Math.floor((i-left)/group)*(to-from)/Math.floor((right-left-1)/group)+(i-left)%group*.74
    const types=level.id<=-3?level.enemyPool:empty?['anchovy','anchovy','bucket_anchovy','anchovy','bubble_bass','speedy_anchovy','flying_dutchman']:
      ['anchovy','bucket_anchovy','anchovy','flying_dutchman','speedy_anchovy','bubble_bass','sponge_robot','dennis_bike']
    const kind=empty&&i<6?'anchovy':!empty&&last?'plankton_scout':level.id<=-3?
      types[(i-6+Math.floor(i/(types.length*2)))%types.length]:types[(i*3+Math.floor(i/5))%types.length]
    return {at,kind,row:[2,4,0,3,1][i%5]}
  })
  if(!empty){
    // Stagger flying formations behind the front line. Only ranged attacks
    // can keep them from sailing straight over the blockers.
    wave.push(...secondLane)
    wave.sort((a,b)=>a.at-b.at)
  }
  return wave
}
