import { memo, useLayoutEffect, useRef, useState } from 'react'
import { DEFENDER_MAP, ENEMY_MAP, LEVELS } from '../campaign/data'
import type { GameSnapshot } from '../campaign/types'
import type { BeachGame } from '../campaign/BeachGame'
import { Patty } from './Patty'
import { Paddle } from './Ocean'
import { paintSeabed } from './seabed'

const Sand = memo(function Sand(){
  const ref = useRef<HTMLCanvasElement>(null)
  useLayoutEffect(()=>{
    const canvas=ref.current!
    const paint=canvas.getContext('2d',{alpha:false})!
    function redraw(){
      const w=canvas.clientWidth,h=canvas.clientHeight
      if(!w || !h) return
      const scale=Math.min(window.devicePixelRatio||1,2000/Math.max(w,h))
      const x=Math.round(w*scale),y=Math.round(h*scale)
      if(x===canvas.width && y===canvas.height)return
      canvas.width=x
      canvas.height=y
      paintSeabed(paint,x,y)
    }
    const observer=new ResizeObserver(redraw)
    observer.observe(canvas)
    redraw()
    return ()=>observer.disconnect()
  },[])
  return <canvas ref={ref} className="atlas-sand" aria-hidden="true"/>
})

const capacity=10

export function Atlas({s,game,start}:{s:GameSnapshot;game:BeachGame;start:(id:number)=>void}) {
  const paused = s.phase==='paused'
  const current = paused ? s.levelId : s.highestUnlockedLevel
  const [chosen,choose] = useState(current)
  const [peek,preview] = useState(0)
  const selected = LEVELS[chosen-1]
  const page = Math.floor((chosen-1)/capacity)
  const group = LEVELS.slice(page*capacity,(page+1)*capacity)
  const pages = Math.ceil(LEVELS.length/capacity)
  const locked = chosen>s.highestUnlockedLevel
  const prize = DEFENDER_MAP[selected.rewardDefender]
  const opponent = selected.newEnemy && ENEMY_MAP[selected.newEnemy]
  const rows = selected.activeRows.length
  const touch=useRef<{x:number,y:number}|null>(null)
  const strip=useRef<HTMLDivElement>(null)
  useLayoutEffect(()=>{
    const el=strip.current!
    // Keep a horizontal flick from starting browser inertia and swallowing the next tap.
    const holdSwipe=(e:TouchEvent)=>{
      const from=touch.current
      if(!from || e.touches.length!==1 || !e.cancelable)return
      const finger=e.touches[0]
      if(Math.abs(finger.clientX-from.x)>Math.max(5,1.6*Math.abs(finger.clientY-from.y)))e.preventDefault()
    }
    el.addEventListener('touchmove',holdSwipe,{passive:false})
    return ()=>el.removeEventListener('touchmove',holdSwipe)
  },[page])
  function flip(to:number){
    if (to<0 || to>=pages)return
    preview(0)
    choose(Math.min((to+1)*capacity,Math.max(current,to*capacity+1)))
  }
  return <>
    <Sand/>
    <div className="level-strip" key={page} ref={strip} role="group" aria-label="冒险关卡"
      onMouseLeave={()=>preview(0)}
      onTouchStart={e=>{const t=e.touches[0]; touch.current=e.touches.length===1?{x:t.clientX,y:t.clientY}:null}}
      onTouchCancel={()=>{touch.current=null}}
      onTouchEnd={e=>{
        if(!touch.current)return
        const t=e.changedTouches[0]
        const dx=t.clientX-touch.current.x
        if(Math.abs(dx)>55 && Math.abs(dx)>1.6*Math.abs(t.clientY-touch.current.y))flip(page-Math.sign(dx))
        touch.current=null
      }}>
      {group.map(level=>{
        const unavailable=level.id>s.highestUnlockedLevel
        const active=level.id===chosen
        return <button key={level.id} aria-label={'第 '+level.id+' 关 '+level.name}
          aria-pressed={active} className={'level-node'+(unavailable?' uncharted':'')}
          onPointerEnter={e=>{if(e.pointerType==='mouse')preview(level.id)}}
          onFocus={e=>{if(e.currentTarget.matches(':focus-visible'))preview(level.id)}} onBlur={()=>preview(0)}
          onClick={()=>{
            preview(0)
            if(active && !unavailable)start(level.id)
            else choose(level.id)
          }}>
          <Patty level={level.id} open={(peek||chosen)===level.id} locked={unavailable} done={s.completedLevels.includes(level.id)}/>
        </button>
      })}
    </div>
    <nav className="atlas-turn" aria-label="翻页">
      <button aria-label="上一页" disabled={page===0} onClick={()=>flip(page-1)}><Paddle back/></button>
      <span>{page+1} / {pages}</span>
      <button aria-label="下一页" disabled={page===pages-1} onClick={()=>flip(page+1)}><Paddle/></button>
    </nav>
    <section className="atlas-notes" aria-live="polite" key={selected.id}>
      <h3>第 {chosen} 关 · {selected.name}</h3>
      <div>{selected.chapter} · {rows} 条路
        {prize ? locked?' · 神秘伙伴':s.unlockedDefenders.includes(prize.id)?' · 已招募'+prize.name:' · 通关送'+prize.name
          : opponent ? locked?' · 新对手':' · '+opponent.name : ' · '+selected.subtitle}
      </div>
    </section>
    <button className="atlas-start" disabled={locked} onClick={()=>start(selected.id)}>
      {locked?'先过第 '+(chosen-1)+' 关':<>{paused?(chosen===current?'继续本关':'改玩第 '+chosen+' 关'):'开始本关'}<Paddle/></>}
    </button>
    <div className="map-saves">
      <span>存档 {game.storySlot} · { s.completedLevels.length } / {LEVELS.length} 关</span>
      {paused ? <span>正在玩第 {current} 关</span> : <button onClick={()=>game.switchStory()}>切换到存档 {game.storySlot===1?2:1}</button>}
    </div>
  </>
}
