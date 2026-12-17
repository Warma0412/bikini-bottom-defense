import { useMemo, useRef, useState } from 'react'
import { ArrowLeft, BookOpen, Check, ChevronLeft, ChevronRight, Dices, LockKeyhole, RotateCcw, Sparkles, Undo2 } from 'lucide-react'
import { DEFENDER_MAP, ENEMY_MAP, RECRUITMENT, SPONGE_FORMS, buildWave } from '../campaign/data'
import type { GameSnapshot,LevelConfig } from '../campaign/types'
import type { BeachGame } from '../campaign/BeachGame'
import { Coast, Guest } from './Landing'
import { Painted,Plank } from './Desk'
import { Invitation } from './Collection'
import { adviceFor,cardCost,patrol,REEFS } from './shore'
import { Sign } from '../Signs'

const order=['grill','spongebob','patrick','squidward','gary','sandy','krabs','spongebob_karate',
 'patrick_snow','gary_race','sandy_karate','krabs_coin','patrick_band','pearl_cheer','puff','pearl',
 'spongebob_chef','spongebob_frost','spongebob_jelly','sandy_lasso','squidward_conductor','larry','sandy_lab','jellyfish']
const shortName=(name:string)=>name==='海绵宝宝'?name:name.replace('海绵宝宝','').replace('指挥家章鱼哥','指挥家').replace('蟹堡烤炉','烤炉')
function enemiesFor(level:LevelConfig){
  return [...new Set((level.id<0?patrol(level):buildWave(level)).map(e=>e.kind))]
}

function recommended(enemies:string[],pool:string[],limit:number,free:boolean){
  const producer = free && pool.includes('grill') ? 'grill' : 'krabs'
  const picks=[producer,'spongebob']
  for(const [danger,answer] of [['plankton','gary_race'],['dennis','sandy_karate'],['sponge_robot','krabs_coin'],['plankton_family','patrick_snow'],['karen_mobile','squidward'],['jelly_swarm','patrick_band'],['dirty_bubble_air','squidward']]){
    if(enemies.includes(danger))picks.push(answer)
  }
  return [...new Set([...picks,'patrick','squidward','sandy','spongebob_frost','patrick_snow','pearl_cheer',...order])]
    .filter(id=>pool.includes(id)&&(!['grill','krabs'].includes(id)||id===producer)).slice(0,limit)
}

export function Draft({game,s,gallery}:{game:BeachGame,s:GameSnapshot,gallery:()=>void}){
  const level=game.getLevel(),cap=s.slots??6
  const [inspect,look]=useState('')
  const [swap,setSwap]=useState('')
  const [warn,setWarn]=useState('')
  const tray=useRef<HTMLDivElement>(null)
  const free=s.mode==='challenge', pool=s.eligibleResidents
  const team=s.loadout
  const enemies=useMemo(()=>enemiesFor(level),[level])
  const next=(direction:number)=>{
    const i=REEFS.findIndex(l=>l.id===s.levelId)
    game.startFree(REEFS[(i+REEFS.length+direction)%REEFS.length],cap)
  }
  const choose=(ids:string[])=>{
    setSwap('');setWarn('')
    if(ids.length)game.useSquad(ids)
    else game.clearSquad()
  }
  function select(id:string,target?:HTMLButtonElement){
    look(id);setWarn('')
    if(team.includes(id)){
      choose(swap?team.map(i=>i===id?swap:i):team.filter(i=>i!==id))
    }else if(team.length===cap){
      setSwap(swap===id?'':id)
    }else{
      if(target&&tray.current&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
        const a=target.getBoundingClientRect(),b=tray.current.children[team.length].getBoundingClientRect()
        const clone=target.cloneNode(true) as HTMLDivElement
        const canvas=clone.querySelector('canvas')!
        canvas.getContext('2d')?.drawImage(target.querySelector('canvas')!,0,0)
        Object.assign(clone.style,{position:'fixed',zIndex:'30',pointerEvents:'none',width:a.width+'px',height:a.height+'px',top:a.top+'px',left:a.left+'px',fontSize:getComputedStyle(target).fontSize})
        clone.setAttribute('aria-hidden','true');clone.inert=true
        document.body.append(clone)
        const flight=clone.animate([{transform:'none'},{transform:'translate('+(b.x-a.x+(b.width-a.width)/2)+'px,'+(b.y-a.y+(b.height-a.height)/2)+'px) scale('+b.width/a.width+') rotate(-5deg)'}],{duration:205,easing:'ease-out'})
        flight.onfinish=flight.oncancel=()=>clone.remove()
      }
      choose([...team,id])
    }
  }
  function launch(){
    if(!team.length)return
    const enoughAttack=team.some(id=>!['block','produce','chorus','heal','trap','thorns','root','slow'].includes(DEFENDER_MAP[id].ability))
    const income=team.includes('grill')||team.includes('krabs')
    const outOfReach=team.every(id=>cardCost(s.levelId,id)>s.resources)
    const advice=outOfReach?'开局蟹堡不够，建议带上一位低费伙伴。':!enoughAttack?'还缺主攻伙伴，建议带上海绵宝宝。':!income?'没带补给伙伴。带上蟹老板就能持续获得蟹堡。':''
    if(!warn&&advice){setWarn(advice);return}
    game.confirmLoadout()
  }
  const detail=DEFENDER_MAP[inspect]||ENEMY_MAP[inspect]
  const tip=swap?'点上方一张已选卡来替换。再点一次取消。':warn||detail?.description||adviceFor(level,pool)
  const cards=pool
  const firstPicks=cards.length<=6
  const spaces=cards.length===2 ? 3 : firstPicks ? 6 : cards.length<=8 ? 8 : cards.length<=12 ? 12 : 24
  const letters=RECRUITMENT.filter(r=>!cards.includes(r.id)).slice(0,spaces-cards.length)
  return <section className="draft" aria-label="选择出战伙伴">
    <Coast pick level={s.levelId}/>
    <div className="prepbank woodbank">
      <Plank/>
      <div className="counter" aria-label={'初始蟹堡 '+s.resources}><Painted id="bun"/><strong>{s.resources}</strong></div>
      <div className="paper-rack" ref={tray} aria-label="出战阵容">
        {Array.from({length:10},(_,i)=>team[i]?
          <button className={'paper-card'+(swap?' exchange':'')} key={team[i]} aria-label={'移除 '+DEFENDER_MAP[team[i]].name} onPointerEnter={()=>{if(!swap)look(team[i])}} onClick={()=>select(team[i])}>
            <Painted id={team[i]}/><b>{cardCost(s.levelId,team[i])}</b></button>:
          <span key={i} className="empty-pocket">{i>=cap?<LockKeyhole/>:i+1}</span>)}
      </div>
      <button className="drawer" aria-label="撤销选卡" disabled={!team.length} onClick={()=>choose(team.slice(0,-1))}><Undo2/></button>
    </div>
    <section className={'case'+(cards.length<=12?' small-crew':'')}>
      <div className="case-head">
        <h2>选择伙伴 <small>{team.length} / {cap}</small></h2>
        <div className="presets">
          <button onClick={()=>choose(recommended(enemies,pool,cap,free))}><Sparkles/>推荐阵容</button>
          {SPONGE_FORMS.every(id=>pool.includes(id))&&<button onClick={()=>choose([...SPONGE_FORMS,'krabs'])}>五形态</button>}
          <button aria-label="随机阵容" title="随机阵容" onClick={()=>{
            const list=cards.filter(id=>!['spongebob','grill','krabs'].includes(id))
            for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}
            choose(['spongebob',free&&pool.includes('grill')?'grill':'krabs',...list].filter(id=>pool.includes(id)).slice(0,cap))
          }}><Dices/></button>
          <button aria-label="清空" title="清空阵容" disabled={!team.length} onClick={()=>choose([])}><RotateCcw/></button>
        </div>
      </div>
      <div className={'pages'+(firstPicks?' first-picks':spaces===8?' early-picks':'')+(cards.length===2?' first-pair':'')}>
        {cards.map(id=>{
          const d=DEFENDER_MAP[id],selected=team.includes(id)
          return <button className={'folio'+(swap===id?' exchange':'')} key={id} aria-label={'选择 '+d.name}
            aria-pressed={selected} onClick={e=>select(id,e.currentTarget)} onPointerEnter={()=>look(id)} onFocus={()=>look(id)}>
            <span>{cardCost(s.levelId,id)}</span><Painted id={id}/><b>{shortName(d.name)}</b>{selected&&<Check/>}
          </button>
        })}
        {letters.map(({stage})=><div key={'invite'+stage} className="pending-friend" aria-label={'通关第 '+stage+' 关后解锁'}>
          <Invitation stage={stage}/><b>第 {stage} 关</b>
          {cards.length===2&&<small>通关后加入</small>}
        </div>)}
      </div>
      <div className="field-guide" aria-live="polite">
        <strong>{swap?'换上'+DEFENDER_MAP[swap].name:warn?'出发前提醒':detail?detail.title:'布阵提示'}</strong>
        <span>{tip}</span>
      </div>
    </section>
    <div className="lookout">
      <nav><button className="pier-key" onClick={()=>game.returnToCampaign()}><ArrowLeft/>主菜单</button>
        <button className="pier-key" onClick={gallery}><BookOpen/>图鉴</button>
      </nav>
      <div className="reef-name">
        {free&&<button aria-label="上一片海域" onClick={()=>next(-1)}><ChevronLeft/></button>}
        <h2>{level.name}<small>{free?['轻松','进阶','困难','丰收'][REEFS.indexOf(level)]:'冒险 · 第 '+s.levelId+' 关'} · {level.activeRows.length} 路 · {level.enemyCount} 名来敌</small></h2>
        {free&&<button aria-label="下一片海域" onClick={()=>next(1)}><ChevronRight/></button>}
      </div>
      <div className={'approach'+(enemies.length>8?' crowd':'')}>
        {enemies.map(id=><button key={id} aria-label={'查看 '+ENEMY_MAP[id].name} onClick={()=>look(id)} onPointerEnter={()=>look(id)} onFocus={()=>look(id)}><Guest id={id}/></button>)}
      </div>
      <div className="scout-name">{ENEMY_MAP[inspect]?.name??'来袭阵容'}</div>
      {free && s.levelId<0 && pool.length>6 && <div className="capacity">
        卡槽 { [6,8,10].filter(n=>n===6||pool.length>n-2).map(n=>{
          const count=Math.min(pool.length,n)
          return <button key={n} aria-label={count+' 个卡槽'} aria-pressed={count===cap} onClick={()=>{game.setSlots(n);setSwap('');setWarn('')}}>{count}</button>
        }) }
      </div>}
      <button className="plaque embark" aria-label={warn?'确认出发':'开始战斗'} disabled={!team.length||!!swap} onClick={launch}>
        <Sign/><span>{warn?'确认出发':'开始战斗'}</span>
      </button>
    </div>
  </section>
}
