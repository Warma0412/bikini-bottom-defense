import { Desk, Painted } from './flat/Desk'
import { cardCost } from './flat/shore'
import { useRef } from 'react'
import type { PointerEvent as ReactPointerEvent, ReactNode } from 'react'
import { DEFENDER_MAP } from './campaign/data'
import type { DefenderConfig, GameSnapshot } from './campaign/types'
import type { BeachGame } from './campaign/BeachGame'

export function IconButton({ title, onClick, children, active, disabled = false }: { title: string; onClick: () => void; children: ReactNode; active?: boolean; disabled?: boolean }) {
  return <button className={`icon-button ${active ? 'active' : ''}`} disabled={disabled} type="button" data-tooltip={title} title={title} aria-label={title} aria-pressed={active} onClick={onClick}>{children}</button>
}

type Props = { game: BeachGame, s: GameSnapshot, gallery: () => void, settings: () => void }

function PlayCard({d,game,s}:Pick<Props,'s'|'game'> & {d:DefenderConfig}) {
  const drag=useRef<{x:number,y:number,pointer:number,active:boolean} | null>(null)
  const cooldown=s.cooldowns[d.id] ?? 0
  const price=cardCost(s.levelId,d.id)
  const enabled=s.resources >= price && s.phase==='playing' && !cooldown
  const selected=s.selectedDefenderId === d.id
  function hold(e:ReactPointerEvent<HTMLButtonElement>){
    if(!enabled || !e.isPrimary || e.button!==0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current={x:e.clientX,y:e.clientY,pointer:e.pointerId,active:false}
  }
  function move(e:ReactPointerEvent,drop=false) {
    const start=drag.current
    if (!start || start.pointer!==e.pointerId) return
    if (Math.hypot(start.x-e.clientX,start.y-e.clientY)>9) start.active=true
    if (start.active) game.dragCard(d.id,e.nativeEvent,drop)
    else if(drop) game.selectDefender(d.id)
    if (drop) drag.current=null
  }
  return <button className={'paper-card '+(selected?'selected':'')} disabled={!enabled} aria-label={d.name} title={d.name+' · '+d.description} aria-pressed={selected}
    onPointerDown={hold} onPointerMove={e=>move(e)} onPointerUp={e=>move(e,true)}
    onLostPointerCapture={()=>{if(drag.current?.active)game.clearSelection();drag.current=null}}
    onClick={e=>{if(e.detail===0)game.selectDefender(d.id)}}>
    <Painted id={d.id}/><b>{price}</b>
    {cooldown>0 && <i className="recharge" style={{height:cooldown/d.cooldown*100+'%'}}/>}
  </button>
}

export function Battle({game,s,gallery,settings}:Props){
  return <Desk game={game} s={s} gallery={gallery} settings={settings}>
    {s.loadout.map(id=><PlayCard key={id} d={DEFENDER_MAP[id]} game={game} s={s}/>)}
  </Desk>
}
