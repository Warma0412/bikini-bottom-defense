import { memo, useEffect, useRef } from 'react'
import { BookOpen, Map, Sparkles, Anchor, Compass, Flag } from 'lucide-react'
import { drawBeach } from './beach'
import { partner,visitorPortrait } from './board'
import { residentScale, visitorScale } from './scale'
import { Sign } from '../Signs'
import TitleArt from '../TitleArt'
import type { GameSnapshot } from '../campaign/types'
import type { BeachGame } from '../campaign/BeachGame'
import { ENEMY_MAP } from '../campaign/data'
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
      portrait=w/h<1.1
      scale=portrait?Math.min(w/1520,h/2000):Math.max(w/2600,Math.min(w/2000,h/1060))
      x=portrait?w*.5-(pick?1020:800)*scale:(w-2000*scale)/2
      y=pick?h*.23:(portrait?h*.355:h*.492)
      rear.fillStyle='#33bde9';rear.fillRect(0,0,w,h)
      rear.setTransform(scale,0,0,scale,x,y)
      drawBeach(rear,[],pick?'pick':'home',level)
      // Broad shafts of refracted light behind the title.
      const rays=rear.createLinearGradient(0,-600,0,120)
      rays.addColorStop(0,'#fffeef42');rays.addColorStop(1,'#f8ffff00')
      rear.fillStyle=rays
      for(const a of [230,380,1440,1530,1910]){
        rear.beginPath();rear.moveTo(a,-760);rear.lineTo(a+a%113+44,-760);rear.lineTo(a-280,108);rear.lineTo(a-560,108);rear.fill()
      }
      g.drawImage(layer,0,0)
    }
    function actor(id:string,px:number,py:number,k:number,t:number,attack=0){
      g.save();g.translate(px,py)
      const s=residentScale(id)
      g.fillStyle='#6443323a';g.beginPath();g.ellipse(0,0,k*s.shadow*1.08,10*k,-.03,0,Math.PI*2);g.fill()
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
        if(portrait){g.translate(260,0);g.scale(.91,.91)}else{g.translate(0,Math.min(-74,h*.46/scale-598))}
        actor('patrick',392,476,2.36,t+.87)
        actor('squidward',935,464,2.46,t+1.4,.47+.51*Math.cos(t*1.5))
        actor('spongebob',671,586,2.93,t)
        actor('gary',1048,589,1.72,t)
        actor('jellyfish',108,-24+Math.sin(t)*18,1.52,t)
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
  return <div className="landing">
    <Coast/>
    <TitleArt/>
    <nav className="dock" aria-label="游戏模式">
      <i className="mast"/><i className="mast-rope"/>
      <button className="plaque adventure" onClick={()=>start(s.highestUnlockedLevel)}>
        <Sign/><span><Compass/>{s.highestUnlockedLevel>1?'继续冒险':'冒险模式'}</span>
      </button>
      <button className="plaque free" onClick={()=>game.startFree(MARKET)}>
        <Sign sea/><span><Sparkles/>自由对战</span>
      </button>
      <button className="plaque siege" onClick={()=>game.startShore()}>
        <Sign/><span><Flag/>残局挑战</span>
      </button>
      <div className="guideposts">
        <button onClick={map}><Map/>冒险地图</button>
        <button onClick={gallery}><BookOpen/>角色图鉴</button>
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
  const level=game.getLevel(), phase=(s.intro??0)>1.34?0:(s.intro??0)>.7?1:2
  return <button className="opening" onClick={()=>game.takeOver()} aria-label="跳过开场">
    {phase===0 && s.levelId>0 && s.eligibleResidents.length<=6 && <div className="advance-scout">{level.enemyPool.map(id=><Guest id={id} key={id}/>)}</div>}
    <div className="start-call" key={phase}>
      <b>{phase===0?level.name:phase===1?'准备好了吗？':'开工啦！'}</b>
      {phase===0 && <span><Anchor/>{s.levelId>0?'冒险 · 第 '+s.levelId+' 关':s.levelId===-1?'残局挑战':'自由对战'}</span>}
    </div>
  </button>
}
