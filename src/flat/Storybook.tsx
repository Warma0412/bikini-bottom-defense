import { useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { DEFENDER_MAP, ENEMY_MAP, LEVELS, RECRUIT_STAGE } from '../campaign/data'
import type { LevelConfig } from '../campaign/types'
import { CloseupArt } from './Closeup'
import { Painted } from './Desk'
import { Invitation } from './Collection'

const starter:Record<string,string> = {
  spongebob:'把他放在中路偏左。吹出的泡泡能打到同一路的对手。',
  krabs:'站在后排，每 10 秒送出 25 份蟹堡。点一下收取。'
}

function Illustration({id,unseal=false}:{id:string;unseal?:boolean}) {
  const play=useRef(performance.now())
  return <div className="illustration" aria-hidden="true">
    <CloseupArt id={id} play={play}/>
    {unseal&&<Invitation stage={RECRUIT_STAGE.get(id)??0}/>}
  </div>
}

export function Postcard({level,ids,ready,choosing}:{level:LevelConfig;ids:string[];ready:()=>void;choosing:boolean}) {
  // Migrated saves may lack the old field guide. Keep the new encounter in front.
  const [page,turn]=useState(0)
  const pageSize=level.id===1?3:2
  const pages=Math.ceil(ids.length/pageSize)
  const entries=ids.slice(page*pageSize,(page+1)*pageSize)
  return <>
    <div className="dispatch">
      <b>{level.chapter} · 第 {level.id} 关 · {level.id===4?'五路全部开放':level.activeRows.length+' 条路'}</b>
      <p>{level.intro}</p>
    </div>
    {entries.length ? <div className={'debut-list'+(entries.length===1?' solo':'')}>
      {entries.map(id=>{
        const ally=DEFENDER_MAP[id]
        const actor=ally || ENEMY_MAP[id]
        return <article key={id} data-new={id} className={ally?'friend':'opponent'}>
          <Illustration id={id}/>
          <div>
            <small>{ally?'伙伴 · '+ally.cost+' 蟹堡':id===level.newEnemy||id==='plankton_cousin'?'新对手':'来袭对手'}</small>
            <h3>{actor.name}</h3>
            <strong>{actor.title}</strong>
            <p>{starter[id] ?? actor.description}</p>
          </div>
        </article>
      })}
    </div> :
      <div className="dispatch-tip"><Painted id={LEVELS[level.id-2]?.rewardDefender||'spongebob'}/><div><b>出发前的小提示</b><p>{level.tip}</p></div></div>}
    <div className="brief-controls">
      {pages>1&&<nav aria-label="翻看对手">
        <button aria-label="上一页对手" disabled={!page} onClick={()=>turn(page-1)}><ChevronLeft/></button>
        <span>{page+1} / {pages}</span>
        <button aria-label="下一页对手" disabled={page===pages-1} onClick={()=>turn(page+1)}><ChevronRight/></button>
      </nav>}
      <button className="primary-button" onClick={ready} data-default>
        {choosing?'去选伙伴':'准备好了'}<ChevronRight/>
      </button>
    </div>
  </>
}

export function NewPartner({id}:{id:string}) {
  const actor = DEFENDER_MAP[id]
  return <div className="new-partner" data-new={id}>
    <Illustration id={id} unseal/>
    <div>
      <small>第 {RECRUIT_STAGE.get(id)} 关奖励 · {actor.cost} 蟹堡</small>
      <h3>{actor.name}</h3>
      <strong>{actor.title}</strong>
      <p>{actor.description}</p>
    </div>
  </div>
}
