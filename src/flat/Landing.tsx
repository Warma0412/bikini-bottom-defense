import { memo, useEffect, useRef, useState } from 'react'
import { Episode } from './Episode'
import { paperTooth, waterWash } from './WaterWash'
import { drawBeach } from './beach'
import { partner,visitorPortrait } from './board'
import { residentScale, visitorScale } from './scale'
import { MenuEmblem } from './Cloth'
import { OrderPad, TurnSpatula } from './Ocean'
import TitleArt from '../TitleArt'
import type { GameSnapshot } from '../campaign/types'
import type { BeachGame } from '../campaign/BeachGame'
import { DEFENDERS, ENEMY_MAP, LEVELS } from '../campaign/data'
import { MARKET } from './shore'

// Reuse the same coastline, actors and palette in the menu, draft and match.
// Only the moving layers need updating after a resize.
export const Coast=memo(function Coast({pick=false,level=1}:{pick?:boolean,level?:number}){
  const ref=useRef<HTMLCanvasElement>(null)
  useEffect(()=>{
    const canvas=ref.current!,g=canvas.getContext('2d')!
    const layer=document.createElement('canvas')
    const rear=layer.getContext('2d')!
    let w=1,h=1,scale=1,x=0,y=0,portrait=false,frame=0,prev=-1
    const resize=()=>{
      const dpr=Math.min(2,devicePixelRatio||1)
      canvas.width=layer.width=w=Math.max(1,Math.round(canvas.clientWidth*dpr))
      canvas.height=layer.height=h=Math.max(1,Math.round(canvas.clientHeight*dpr))
      portrait=w/h<=1.1
      scale=portrait?Math.min(w/1520,h/(pick?2000:2350)):Math.max(w/2600,Math.min(w/2000,h/1060))
      x=portrait?w*.5-(pick?1020:800)*scale:(w-2000*scale)/2
      y=pick?h*.23:(portrait?h*.355:h*.492)
      rear.fillStyle='#33bde9';rear.fillRect(0,0,w,h)
      rear.setTransform(scale,0,0,scale,x,y)
      drawBeach(rear,[],pick?'pick':'home',level)
      // Broad shafts of refracted light behind the title.
      const rays=rear.createLinearGradient(0,-600,0,120)
      rays.addColorStop(0,'#fffeef42');rays.addColorStop(1,'#f8ffff00')
      rear.fillStyle=rays
      if (pick) for(const a of [230,380,1440,1530,1910]){
        rear.beginPath();rear.moveTo(a,-760);rear.lineTo(a+a%113+44,-760);rear.lineTo(a-280,108);rear.lineTo(a-560,108);rear.fill()
      }
      if(!pick)waterWash(rear,w,h,y)
      else paperTooth(rear,w,h,.44)
      g.drawImage(layer,0,0)
    }
    function actor(id:string,px:number,py:number,k:number,t:number,attack=0){
      g.save();g.translate(px,py)
      const s=residentScale(id)
      if(id!=='jellyfish'){
        g.fillStyle='#6443323a';g.beginPath();g.ellipse(0,0,k*s.shadow*1.08,10*k,-.03,0,Math.PI*2);g.fill()
      }
      g.translate(0,-s.lift*k)
      g.scale(k*s.x,k*s.y);partner(g,id,t,attack);g.restore()
    }
    function animate(ms:number){
      frame=requestAnimationFrame(animate)
      if(document.hidden || ms-prev<35)return
      prev=ms
      const t=ms/1000
      g.resetTransform();g.drawImage(layer,0,0)
      g.setTransform(scale,0,0,scale,x,y)
      if(!pick){
        if(portrait){
          g.translate(260,Math.min(0,h*.166/scale-536))
          g.scale(.91,.91)
        }else g.translate(0,Math.min(-74,h*.46/scale-598))
        actor('patrick',392,476,2.36,t+.87)
        actor('squidward',935,464,2.46,t+1.4,.64+.045*Math.cos(t*1.5))
        actor('spongebob',671,586,2.93,t)
        actor('gary',1048,589,1.72,t)
        actor('jellyfish',portrait&&w/h>.56?1250:108,-24+Math.sin(t)*18,1.52,t)
      }
      for(let i=0;i<18;i++){
        const cy=445-((i*237+ms*(.022+i%5*.006))%1350)
        const cx=i*467%2380-164+22*Math.cos(i+t),r=9+i%5*5
        g.beginPath();g.arc(cx,cy,r,0,Math.PI*2)
        g.fillStyle='#efffff22';g.fill();g.strokeStyle='#efffff8c';g.lineWidth=1.8;g.stroke()
        g.beginPath();g.arc(cx-r*.28,cy-r*.38,r*.28,3,5.2)
        g.strokeStyle='#ffffe4dd';g.lineWidth=3;g.stroke()
      }
    }
    const watcher=new ResizeObserver(resize)
    watcher.observe(canvas);resize()
    frame=requestAnimationFrame(animate)
    return ()=>{watcher.disconnect();cancelAnimationFrame(frame)}
  },[pick,level])
  return <canvas ref={ref} className="coastline" aria-hidden="true"/>
})

export function Landing({game,s,start,map,gallery}:{game:BeachGame,s:GameSnapshot,start:(n:number)=>void,map:()=>void,gallery:()=>void}){
  const options=useRef<HTMLDivElement>(null)
  const [choice,highlight]=useState(0)
  const next=LEVELS[s.highestUnlockedLevel-1]
  const entries=[
    {name:next.id>1?'继续冒险':'冒险模式',style:'adventure',open:()=>start(next.id)},
    {name:'选择关卡',style:'guide-tab',open:map},
    {name:'自由对战',style:'excursion free',open:()=>game.startFree(MARKET)},
    {name:'角色图鉴',style:'guide-tab',open:gallery}
  ]
  useEffect(()=>{
    function navigate(e:KeyboardEvent){
      const menu=options.current
      if(!menu || e.defaultPrevented || e.isComposing || e.altKey || e.ctrlKey || e.metaKey || document.querySelector('[role=dialog]'))return
      const focus=document.activeElement
      const inMenu=focus===document.body || menu.contains(focus)
      if(!inMenu && !focus?.closest('.lobby-header'))return
      const buttons=menu.querySelectorAll('button')
      if(e.key==='ArrowUp'||e.key==='ArrowDown'){
        e.preventDefault()
        const step=e.key==='ArrowDown'?1:-1
        buttons[(choice+buttons.length+step)%buttons.length]?.focus({preventScroll:true})
      }else if(inMenu && (e.key==='Enter' || e.key===' ')){
        e.preventDefault()
        if(!e.repeat)buttons[choice]?.click()
      }
    }
    window.addEventListener('keydown',navigate)
    return ()=>window.removeEventListener('keydown',navigate)
  },[choice])
  return <div className="landing">
    <Coast/>
    <TitleArt/>
    <nav className="dock" aria-label="主菜单">
      <OrderPad clip/>
      <h2><MenuEmblem/>蟹堡王菜单</h2>
      <p className="order-status"><span>第 {next.id} 关 · {next.name}</span><span>伙伴 {s.unlockedDefenders.length} / {DEFENDERS.length}</span></p>
      <div className="order-lines" ref={options}>
        <i style={{transform:'translateY('+choice*100+'%)'}}><TurnSpatula/></i>
        {entries.map(({name,style,open},index)=>
          <button key={style+index} className={style} aria-current={choice===index?true:undefined}
            onFocus={()=>highlight(index)}
            onPointerMove={e=>{
              if(e.pointerType==='touch' || choice===index)return
              if(options.current?.contains(document.activeElement))e.currentTarget.focus({preventScroll:true})
              else highlight(index)
            }}
            onClick={open}>{name}</button>
        )}
      </div>
    </nav>
  </div>
}

export const Guest=memo(function Guest({id}:{id:string}){
  const ref=useRef<HTMLCanvasElement>(null)
  useEffect(()=>{
    const canvas=ref.current!,g=canvas.getContext('2d')!,s=visitorScale(id)
    let frame=0,last=-1
    const animate=(ms:number)=>{
      frame=requestAnimationFrame(animate)
      if(document.hidden||ms-last<63)return
      last=ms
      g.resetTransform()
      g.clearRect(0,0,280,340)
      g.translate(142,309)
      g.fillStyle='#6e4a3948'
      g.beginPath();g.ellipse(0,0,s.shadow*1.76,12,0,0,Math.PI*2);g.fill()
      const k=id==='plankton_scout'?1.45:1.78
      g.translate(0,-s.lift*k);g.scale(s.x*k,s.y*k)
      visitorPortrait(g,id,ms*.00068+id.length,0,0,ENEMY_MAP[id].shield>0,false)
    }
    frame=requestAnimationFrame(animate)
    return ()=>cancelAnimationFrame(frame)
  },[id])
  return <canvas ref={ref} width="280" height="340" aria-hidden="true"/>
})

export function Opening({s,game}:{s:GameSnapshot,game:BeachGame}){
  const level=game.getLevel(), phase=(s.intro??0)>1?0:(s.intro??0)>.54?1:2
  return <button className="opening" onClick={()=>game.takeOver()} aria-label="跳过开场">
    {phase===0 ? <Episode level={level}/> :
      <div className="start-call" key={phase}><b>{phase===1?'准备好了吗？':'开工啦！'}</b></div>}
  </button>
}
