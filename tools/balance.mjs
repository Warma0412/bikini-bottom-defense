// Run the actual fixed-step combat engine without painting or playing audio.
// Inputs use only visible enemies, the current hand, resources and occupied cells.
import { createServer } from 'vite'
const vite=await createServer({configFile:false,appType:'custom',server:{middlewareMode:true,watch:null,hmr:false,ws:false}})
const { BeachGame }=await vite.ssrLoadModule('/src/campaign/BeachGame.ts')
const { Board }=await vite.ssrLoadModule('/src/flat/board.ts')
const { REEFS, cardCost }=await vite.ssrLoadModule('/src/flat/shore.ts')
const { LEVELS, DEFENDERS, ENEMIES, DEFENDER_MAP, BOARD_LEFT, CELL_X }=await vite.ssrLoadModule('/src/campaign/data.ts')
await vite.close()

let stage=0
Object.assign(globalThis,{
  window:{devicePixelRatio:1},document:{createElement:()=>({}),addEventListener(){},removeEventListener(){},hidden:false},
  devicePixelRatio:1,ResizeObserver:class {observe(){} disconnect(){}},requestAnimationFrame:()=>1,cancelAnimationFrame(){},
  localStorage:{getItem:key=>key==='bikini-defense-save'?JSON.stringify({highestUnlockedLevel:stage,completedLevels:LEVELS.slice(0,stage-1).map(l=>l.id)}):null,setItem(){}}
})
Board.prototype.draw=()=>{}
const canvas={clientWidth:1440,clientHeight:810,getContext:()=>({}),addEventListener(){},removeEventListener(){},getBoundingClientRect:()=>({x:0,y:0,left:0,top:0,width:1440,height:810})}

if(process.argv.includes('--stats')){
  console.log("伙伴 费用 生命 冷却 伤害 间隔 单体基础秒伤 技能")
  for(const d of DEFENDERS)console.log(d.id,d.cost,d.health,d.cooldown,d.damage,d.interval,(d.damage/d.interval).toFixed(1),d.ability)
  console.log("来敌 生命含盾 移速 奖励 伤害 间隔 单体基础秒伤 行动")
  for(const e of ENEMIES)console.log(e.id,e.health+e.shield,e.speed,e.reward,e.damage,e.interval,(e.damage/e.interval).toFixed(1),e.movement)
  process.exit()
}

const profiles=[
  // Gaps in collection include time spent reading cards or missing a burger.
  {name:'单列',cadence:2.5,miss:.20,cols:['spongebob']},
  {name:'双列',cadence:2.5,miss:.20,cols:['spongebob','spongebob']},
  {name:'慢速',cadence:4.4,miss:.35,cols:['spongebob','spongebob','patrick','squidward','sandy']},
  {name:'常规',cadence:2.6,miss:.18,cols:['spongebob','spongebob','patrick','squidward','sandy']},
  {name:'应对',cadence:1.7,miss:.08,cols:['spongebob','spongebob','patrick','spongebob_jelly','spongebob_karate','spongebob_frost']},
]
function play(level,plan,seed){
  const free=level.id<=0
  stage=free?1:level.id
  let x=seed*93167+level.id
  const rand=()=>((x=x*16807%2147483647)/2147483647)
  const e=new BeachGame(canvas,()=>{})
  if(free)e.startFree(level)
  else e.startLevel(stage)
  const pool=e.getSnapshot().unlockedDefenders
  const cols=plan.cols.map(id=>pool.includes(id)?id:'spongebob')
  if(e.getSnapshot().phase==='loadout'){
    e.useSquad([...new Set(['krabs',...cols])])
    e.confirmLoadout()
  }
  e.takeOver()
  if(e.getSnapshot().phase!=='playing')throw Error('Invalid squad')
  const ignored=new Set(),known=new Set()
  let danger=0,bossTime=0
  const positions=[1,2,5,3,4,6]
  for(let tick=0;tick<250;tick++){
    const {snapshot:s,residents,enemies,resources,cells}=e.getDiagnostics()
    if(s.phase!=='playing')break
    if(s.elapsed>340)throw Error('战斗超时 '+level.name)
    for(const r of resources){
      if(!known.has(r.id)){known.add(r.id);if(rand()<plan.miss)ignored.add(r.id)}
      if(!ignored.has(r.id)&&r.y>=135&&r.y<740){
        const cursor={clientX:r.x,clientY:r.y}
        if(level.id<0)e.onClick(cursor)
        else e.onMove(cursor)
      }
    }
    e.onLeave()
    const state=e.getSnapshot()
    const at=(row,col)=>residents.some(d=>d.row===row&&d.col===col)
    const lanes=[...new Set([...enemies.sort((a,b)=>a.x-b.x).map(t=>t.row),...level.activeRows])]
    const missing=lanes.filter(r=>!at(r,1))
    danger=Math.max(danger,enemies.filter(t=>t.x < BOARD_LEFT+3*CELL_X).length)
    if(enemies.some(t=>t.id==='plankton_scout'))bossTime=s.elapsed
    const candidates=[]
    function offer(id,row,col) {
      if(row!==undefined && state.loadout.includes(id) && state.cooldowns[id]<=0 && state.resources>=cardCost(level.id,id))candidates.push({row,col,id})
    }
    if(tick>0)offer('spongebob',missing[0],1)
    if(!missing.length || tick===0 || state.resources>=150 || !enemies.some(t=>missing.includes(t.row)))offer('krabs',lanes.find(r=>!at(r,0)),0)
    if(!missing.length){
      for(let i=1;i<cols.length;i++){
        const col=positions[i]
        offer(cols[i],lanes.find(r=>!at(r,col)),col)
      }
    }
    if(candidates.length){
      const {id,row,col}=candidates[0],p=cells.find(c=>c.row===row&&c.col===col)
      e.selectDefender(id)
      e.onClick({clientX:p.x,clientY:p.y})
    }
    e.advanceTime(plan.cadence*(.78+rand()*.44)*1000)
  }
  const end=e.describe(), survivors=end.residents.length
  if(!['victory','defeat'].includes(end.mode))throw Error('未完成战斗 '+level.name)
  const outcome={win:end.mode==='victory',bikes:end.lifebuoys.filter(([,p])=>p!=='ready').length,loss:e.getSnapshot().stats.placed-survivors,
    bank:end.resources,danger,boss:bossTime?Math.round(bossTime-level.duration+4):0}
  e.dispose()
  return outcome
}
const trials=Number(process.env.RUNS||10)
if (!Number.isInteger(trials) || trials<1) throw Error('RUNS 必须是正整数')
if(process.argv.includes('--detail')) console.log('关卡',profiles.map(p=>p.name).join(' '),'| 常规平均救场、损失、前三列最多敌人数、剩余蟹堡、首领在场秒数')
if(process.argv.includes('--free')){
  console.log('新存档自由对战，每种操作 '+trials+' 局。未解锁的伙伴都用普通射手替代。')
  console.log('海域',profiles.map(p=>p.name).join(' '))
  for(const level of REEFS){
    console.log(level.name,profiles.map(plan=>Array.from({length:trials},(_,i)=>play(level,plan,i+1)).filter(r=>r.win).length).join(' '))
  }
  process.exit()
}
const all=[]
for(const level of LEVELS){
  const observations=profiles.map(plan=>Array.from({length:trials},(_,i)=>play(level,plan,i+1)))
  all.push(observations)
  if(process.argv.includes('--detail')){
    const normal=observations[3]
    const avg=key=>Math.round(normal.reduce((v,r)=>v+r[key],0)/trials*10)/10
    console.log(String(level.id).padStart(2),observations.map(rs=>rs.filter(r=>r.win).length).join(' '),'|',avg('bikes'),avg('loss'),avg('danger'),avg('bank'),avg('boss'),level.name)
  }
}
console.log('每关每种操作 '+trials+' 局。各章胜场数，右侧是常规布阵的平均救场、损失、剩余蟹堡。')
console.log('章节',profiles.map(p=>p.name).join(' '))
for(let ch=0;ch<5;ch++){
  const batch=all.slice(ch*6,ch*6+6)
  const mean=key=>(batch.flatMap(rs=>rs[3]).reduce((v,r)=>v+r[key],0)/(6*trials)).toFixed(1)
  console.log(ch+1,profiles.map((_,idx)=>batch.flatMap(rs=>rs[idx]).filter(r=>r.win).length).join('    '),'|',mean('bikes'),mean('loss'),mean('bank'))
}