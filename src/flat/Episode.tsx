import { memo, useLayoutEffect, useRef } from 'react'
import { CHAPTERS } from '../campaign/chapters'
import { paperTooth } from './WaterWash'
import type { LevelConfig } from '../campaign/types'

// Five colour keys for the hand-painted episode cards.
const inks=[
  ['#306f7a','#7ab8b3','#397d83','#f4d791','#539a89'],
  ['#55658b','#b3a9b9','#846a92','#fed59f','#da9699'],
  ['#9a5338','#e7b276','#b76c50','#f6ebae','#e1d786'],
  ['#283952','#608995','#475875','#89cabb','#75b9ae'],
  ['#343f4b','#829986','#385f60','#f6cd7c','#b5b359']
]
function field(g:CanvasRenderingContext2D,w:number,h:number,palette:number){
  const [edge,mid,deep,light,gold]=inks[palette]
  const sweep=g.createLinearGradient(w*.12,0,w*.87,h)
  sweep.addColorStop(0,edge)
  sweep.addColorStop(.4,mid)
  sweep.addColorStop(.68,deep)
  sweep.addColorStop(1,edge)
  g.fillStyle=sweep
  g.fillRect(0,0,w,h)
  let seed=508
  const next=()=>((seed=(seed*16807)%2147483647)/2147483647)
  for(let i=0;i<26;i++){
    const y=next()*h
    g.fillStyle=(i%4?edge:light)+'14'
    g.beginPath();g.moveTo(-.1*w,y)
    for(let j=0;j<=12;j++)g.lineTo(j*w/12,y+next()*h*.04+Math.sin(j*.64+i)*h*.03)
    g.lineTo(w,y+h*.065);g.lineTo(0,y+h*.033);g.fill()
  }
  const blossom=new Path2D('M-11 -29 C-12 -46 -48 -95 -21 -103 S12 -65 12 -28 C49 -85 101 -80 93 -43 Q88 -19 29 -5 C117 -2 122 55 82 58 Q55 59 18 23 C49 111 -12 126 -18 81 Q-20 67 -10 25 C-34 69 -112 89 -96 44 Q-90 22 -28 3 C-118 -6 -113 -65 -73 -60 Q-39 -53 -11 -29Z')
  const unit=Math.min(w/1340,h/760)
  g.lineJoin='round'
  for(const [i,[x,y,scale]] of [[.08,.1,2.3],[.36,.16,.84],[.89,.13,1.92],[.14,.89,1.7],[.74,.84,.92],[1,.84,1.98],[.5,.96,.58]].entries()){
    g.save()
    g.translate(x*w,y*h)
    g.rotate(next()*3.5)
    g.scale(unit*scale,unit*scale)
    g.fillStyle=(i%2?edge:gold)+'62';g.fill(blossom)
    g.lineWidth=3.4;g.strokeStyle=light+'b3';g.stroke(blossom)
    g.beginPath();g.ellipse(0,0,11,12,-.4,0,Math.PI*2)
    g.fillStyle=light+'93';g.fill()
    g.restore()
  }
  paperTooth(g,w,h,.82)
}
export const Episode=memo(function Episode({level}:{level:LevelConfig}){
  const art=useRef<HTMLCanvasElement>(null)
  useLayoutEffect(()=>{
    const canvas=art.current!
    const g=canvas.getContext('2d',{alpha:false})!
    function paint(){
      const w=canvas.clientWidth,h=canvas.clientHeight
      const ratio=Math.min(2,devicePixelRatio,1800/Math.max(1,w,h))
      canvas.width=Math.round(w*ratio)
      canvas.height=Math.round(h*ratio)
      field(g,canvas.width,canvas.height,Math.max(0,CHAPTERS.indexOf(level.chapter)))
    }
    const observer=new ResizeObserver(paint)
    observer.observe(canvas)
    return ()=>observer.disconnect()
  },[level])
  return <div className="episode">
    <canvas ref={art} aria-hidden="true"/>
    <div className="episode-type">
      <span>{level.id>0?level.chapter+' · 第 '+level.id+' 关':'自由对战'}</span>
      <b>{level.name}</b>
      <span>{level.id===4?'五路开放！':level.activeRows.length+' 条路'}</span>
    </div>
  </div>
})
