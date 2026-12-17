import TitleArt from '../TitleArt'
import { memo, useEffect, useRef } from 'react'
import { BookOpen, FastForward, Move, Settings, Hand } from 'lucide-react'
import { MenuSign, Tide } from './ornaments'
import { visitorPortrait } from './board'
import { residentScale, visitorScale } from './scale'
import { ENEMY_MAP } from '../campaign/data'
import { partner } from './board'
import { bun } from './extra'
import type { GameSnapshot } from '../campaign/types'
import type { BeachGame } from '../campaign/BeachGame'
import type { ReactNode } from 'react'

// Small paintings for the bank and selection book, all using the battle rigs.
export const Painted = memo(function Painted({id}:{id:string}){
  const canvas=useRef<HTMLCanvasElement>(null)
  useEffect(()=>{
    const g=canvas.current?.getContext('2d')
    if(!g)return
    g.resetTransform()
    g.clearRect(0,0,240,270)
    g.lineCap='round';g.lineJoin='round'
    if(id==='bun'){
      g.translate(120,135);g.scale(2.4,2.4)
      bun(g)
    }else{
      // Tiles share a baseline, but portraits need to leave room for the price.
      const enemy=ENEMY_MAP[id],s=enemy?visitorScale(id):residentScale(id)
      const clarinet=id.startsWith('squidward')
      const wide=['gary','gary_race','krabs_coin','patrick_band','larry','patrick_snow','jelly_swarm','plankton_family','plankton_scout','dennis_bike','flying_dutchman','sandy_lasso']
      const k=Math.min(wide.includes(id)?1.38:1.55,225/s.height)
      const near=['anchovy','speedy_anchovy','bucket_anchovy'].includes(id)
      g.translate(near?145:clarinet?95:id==='patrick'||id==='patrick_snow'?106:id==='gary_race'?110:120,248)
      g.scale(s.x*k,s.y*k)
      if(enemy)visitorPortrait(g,id,.18,0,0,enemy.shield>0,false)
      else partner(g,id,1,clarinet?1:id==='spongebob'?.87:0)
    }
  },[id])
  return <canvas ref={canvas} width={240} height={270} aria-hidden="true"/>
})

export const Plank=memo(function Plank(){
  return <svg className="plank" viewBox="0 0 1340 195" fill="none" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
    <defs>
      <linearGradient id="cedar" x2="0" y2="1">
        <stop stopColor="#f0c67f"/><stop offset=".11" stopColor="#ba864e"/><stop offset=".5" stopColor="#d5a468"/><stop offset=".93" stopColor="#b88047"/><stop offset="1" stopColor="#835032"/>
      </linearGradient>
      <radialGradient id="bun-light"><stop stopColor="#fffde4"/><stop offset=".6" stopColor="#fff2ac"/><stop offset=".85" stopColor="#ffdf88"/><stop offset="1" stopColor="#b57033"/></radialGradient>
      <linearGradient id="bay" x2="1" y2=".6"><stop stopColor="#744127"/><stop offset=".3" stopColor="#905d36"/><stop offset=".96" stopColor="#98683d"/><stop offset="1" stopColor="#704426"/></linearGradient>
    </defs>
    <path d="M1160 36 Q1240 33 1327 37 Q1337 38 1337 49 L1335 144 Q1336 159 1327 159 L1191 155Z" fill="#8f542d" stroke="#301b14" strokeWidth="3.5"/>
    <path d="M1231 37 L1323 38Q1330 38 1329 45L1327 148 Q1328 153 1323 152 L1231 152Z" fill="#b37c44" stroke="#60371a" strokeWidth="2"/>
    <path d="M1255 45L1323 44 M1264 91 q31 -6 64 -1 M1264 103 l49 -3 M1252 119 l31 1" stroke="#784522" strokeWidth="1.6"/>
    <path d="M1268 121 q28 6 49 0 l0 15 q-26 7 -49 0 Z" fill="#95592b" stroke="#4a240f" strokeWidth="2.8"/>
    <path d="M1274 132v-5 q17 4 37 0 v6" stroke="#e6af62" strokeWidth="3"/>
    <path d="M36 8Q240 5 334 8 Q557 4 697 8 Q1067 5 1241 7 Q1257 8 1255 24 L1256 81L1253 88 L1257 95 L1255 168 Q1254 185 1243 183 L907 182 L804 184 L644 181 Q420 184 45 182Z" fill="url(#cedar)" stroke="#351b10" strokeWidth="4"/>
    <path d="M37 14 Q316 10 585 15 T1004 13 L1244 14 Q1250 13 1249 32 L1249 73M59 171 Q335 176 421 173 T780 175 Q1009 174 1246 176" stroke="#f0c788" strokeWidth="3"/>
    {Array.from({length:7},(_,i)=><path key={i} d={`M${155+159*i} 19q48 ${-6+i} 128 -2m-78 154q28 -3 72 0`} stroke="#754021" opacity=".73" strokeWidth="1.6"/>)}
    <path d="M194 27L1235 25L1237 165L194 166Z" fill="#56311b" stroke="#3b1f0f" strokeWidth="3"/>
    {Array.from({length:10},(_,i)=><g transform={`translate(${194+104.25*i} 26)`} key={i}>
      <path d="M0 0L102 1 L101 139 L0 138Z" fill="#ba8955" stroke="#4b2b19" strokeWidth="2"/>
      <path d="M5 3L98 5 L97 134 L4 134Z" fill="url(#bay)" stroke="#55321c" strokeWidth="2.5"/>
      <path d="M6 132L6 6L96 6L88 14L13 14L12 127Z" fill="#412916" opacity=".29"/>
      <path d="M101 4L99 133 M4 137L97 136 M14 15L20 14" stroke="#e1b376" strokeWidth="1.6"/>
      <path d="M93 17L92 128L37 129" stroke="#d59958" opacity=".47" strokeWidth="2.3"/>
    </g>)}
    <g stroke="#46200d" strokeWidth="3.3">
      <path d="M4 94Q1 53 32 25Q56 0 98 3Q137 3 164 33Q185 54 186 95Q187 132 156 160Q134 187 92 186Q53 185 27 154Q4 130 4 94Z" fill="url(#cedar)"/>
      <circle cx="95" cy="93" r="73" fill="#89502f"/>
      <circle cx="95" cy="93" r="66" fill="url(#bun-light)"/>
      <path d="M8 85Q13 16 85 8M38 44Q71 9 119 24M31 118Q44 156 82 160" stroke="#fce09a" strokeWidth="3.4"/>
      <path d="M9 111 Q19 148 44 159 M135 19Q173 42 177 85M28 117Q15 76 49 39" stroke="#653514" strokeWidth="1.8"/>
      <path d="M35 148Q35 139 43 140Q108 137 154 140Q161 140 159 152L157 184Q156 191 150 191L40 191Q30 188 33 182L35 169L32 164L36 159Z" fill="url(#cedar)"/>
      <path d="M38 146Q100 141 154 146 M39 178L63 177 M118 182L153 181" stroke="#efc482" strokeWidth="2.3"/>
      <path d="M37 172L52 171 M135 165L159 165 M33 159L47 160" stroke="#804729" strokeWidth="1.8"/>
    </g>
  </svg>
})
const PhoneTitle=memo(TitleArt)
const FlagMenu=memo(MenuSign)
const Gauge=memo(Tide)
type DeskProps={game:BeachGame,s:GameSnapshot,gallery:()=>void,settings:()=>void,children:ReactNode}
export function Desk({game,s,children,settings,gallery}:DeskProps){
  const island=s.levelId<0
  const teach=s.tutorial
  const remaining=island?s.enemiesRemaining/(s.enemiesRemaining+s.stats.defeated||1):1-s.progress
  return <div className="desk">
    <PhoneTitle/>
    <section className="woodbank">
      <Plank/>
      <div className="counter" aria-label={'美味蟹堡 '+s.resources}><Painted id="bun"/><strong key={s.resources}>{s.resources}</strong></div>
      <div className="paper-rack" aria-label="比奇堡居民卡槽">{children}</div>
      <button aria-label="撤回居民" title={'撤回居民 (R)'+(island?' · 不返还蟹堡':'')} className="drawer" aria-pressed={s.retiring} onClick={()=>game.toggleRetire()}>
        <svg viewBox="0 0 56 67" fill="#bfced1" stroke="#472913" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
          <g transform="rotate(32 28 33)">
            <path d="M14 5L42 5L41 22L32 29L24 29L15 21Z"/><path d="M22 11V19M28 11V20M34 11V19M28 29V43"/>
            <path d="M24 40H33L32 61Q29 64 24 61Z" fill="#9a4628"/>
          </g>
        </svg>
      </button>
      {teach&&!s.selectedDefenderId&&<div className="tutorial-hand" style={{left:(10+5.21*s.loadout.indexOf(teach.kind))+'em'}}><Hand/><b>{teach.kind==='krabs'?'让蟹老板做蟹堡':'点击海绵宝宝'}</b></div>}
    </section>
    {teach&&s.selectedDefenderId&&<div className="tutorial-place" style={{left:teach.x,top:teach.y}}>放到这格试试</div>}
    {s.levelId<0&&<div className="wave-name"><button className="pier-key" aria-label={'战斗速度 '+s.speed+' 倍'} onClick={()=>game.setSpeed()}><FastForward/>{s.speed}×</button>{s.waveLabel} <span>·</span> 剩 {s.enemiesRemaining}</div>}
    <button className="flag-menu" aria-label="菜单" onClick={()=>game.togglePause()}><FlagMenu/></button>
    <div className="gauge" role="progressbar" aria-label="守卫进度" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((1-remaining)*100)} aria-valuetext={s.waveLabel+' · 还剩 '+s.enemiesRemaining+' 个敌人'}><Gauge progress={remaining}/></div>
    <div className="pocket-status">{s.waveLabel} · {s.enemiesRemaining} 名来敌</div>
    {s.phase==='playing' && <div className="sand-controls">
      {!island && <>
        <button aria-label="迁移居民" title="迁移居民" aria-pressed={s.migrating} onClick={()=>game.toggleMigration()}><Move/></button>
        <button aria-label={'战斗速度 '+s.speed+' 倍'} onClick={()=>game.setSpeed()}><FastForward/>{s.speed}×</button>
        <button aria-label="设置" title="设置" onClick={settings}><Settings/></button>
        <button aria-label="居民图鉴" title="居民图鉴" onClick={gallery}><BookOpen/></button>
        <span>{s.levelId?'第 '+s.levelId+' 关':'蟹堡狂欢节'} · {s.waveLabel}</span>
      </>}
    </div>}
  </div>
}
