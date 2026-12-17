import { memo, type RefObject } from 'react'
import { Swords, Users } from 'lucide-react'
import { LEVELS } from '../campaign/data'
import type { collectionFor, Shelf } from '../campaign/collection'
import type { GameSnapshot } from '../campaign/types'
import { Painted } from './Desk'
import { cardCost } from './shore'

// An unopened letter has no portrait underneath. The seal changes ink by chapter.
export const Invitation=memo(function Invitation({stage,foe=false}:{stage:number,foe?:boolean}){
  const ink=['#b9442e','#845078','#a45926','#355d82','#467060'][Math.max(0,Math.floor((stage-1)/6))]
  return <svg className="invitation" viewBox="0 0 170 128" aria-hidden="true">
    <ellipse cx="84" cy="110" rx="63" ry="8" fill="#684e3642"/>
    <g transform={'rotate('+(stage%2?-5:4)+' 85 68)'} stroke="#68442d" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round">
      <path d="M17 28L76 25L150 26Q154 26 154 32L153 102Q153 107 148 107L17 108Q13 105 14 101L13 30Z" fill="#ca9162"/>
      <path d="M14 26L58 24L149 24Q153 24 153 30L152 102L124 104L81 102L16 104L12 100Z" fill={foe?'#dfc6a0':'#ffe1aa'}/>
      <path d="M14 101L72 57L99 56L151 101" fill={foe?'#eddbb4':'#ffedc2'} strokeWidth="1.7"/>
      <path d="M14 32L79 83Q85 88 91 82L153 33" fill="#b8794980" stroke="none"/>
      <path d="M14 27Q19 24 28 25L149 24L152 28L90 76Q85 81 80 76Z" fill={foe?'#f3e1ba':'#fff0c9'} strokeWidth="2"/>
      <path d="M28 29L80 69M94 66L141 29" stroke="#b88f60" strokeWidth="1.5" fill="none" strokeDasharray="4 4"/>
      <path d="M30 89L50 89M23 95L59 95M133 83L144 92" stroke="#a86b40" strokeWidth="1.4" opacity=".7"/>
      <path d="M63 70Q59 63 67 56Q68 48 78 50Q84 44 92 49Q102 48 103 55Q111 63 106 69Q109 79 102 81Q100 91 89 90Q82 95 77 89Q66 90 66 82Q58 79 63 70Z" fill={foe?'#466765':ink} strokeWidth="2"/>
      <circle cx="85" cy="69" r="16.5" stroke="#48291f" opacity=".42" strokeWidth="1.8" fill="none"/>
      <path d="M69 61Q74 52 83 52" fill="none" stroke="#fff0bc" opacity=".7"/>
      <path d="M79 64C79 57 92 56 92 63C92 69 84 67 84 73M84 78V79" stroke="#ffe6a3" strokeWidth="4.5" fill="none"/>
    </g>
  </svg>
})

export function Album({shelf,book,s,change,open,grid}:{grid:RefObject<HTMLDivElement>;shelf:Shelf;book:ReturnType<typeof collectionFor>;s:GameSnapshot;change:(shelf:Shelf)=>void;open:(id:string)=>void}){
  const friends=shelf==='defenders'
  const {found,pending}=book
  return <>
    <div className="gallery-tabs segmented">
      <button className={friends?'active':''} onClick={()=>change('defenders')}><Users/>比奇堡居民</button>
      <button className={!friends?'active':''} onClick={()=>change('enemies')}><Swords/>来袭对手</button>
      <span className="found-count">{friends?'已加入':'已遇见'} {found.length} / {found.length+pending.length}</span>
    </div>
    <div key={shelf} ref={grid} className="almanac-grid" role="region" aria-label={friends?'居民卡片':'对手卡片'}>
      {found.map(({actor:entry})=>{
        const supply='ability' in entry && (entry.ability==='produce'||entry.id==='grill')
        return <article key={entry.id} className="almanac-card">
          <div className="portrait-stage">
            <button type="button" className="view-actor" aria-label={'放大查看 '+entry.name} data-actor={entry.id}
              onClick={()=>open(entry.id)}>＋</button>
            <Painted id={entry.id}/>
          </div>
          <h3>{entry.name}</h3><span className="resident-role">{entry.title}</span>
          <p>{entry.description}</p>
          <dl><div><dt>{'cost' in entry ? '蟹堡' : '护盾'}</dt><dd>{'cost' in entry ? cardCost(s.levelId,entry.id) : entry.shield}</dd></div><div><dt>生命</dt><dd>{entry.health}</dd></div>
            <div><dt>{supply?'产出':'healing' in entry?'治疗':'伤害'}</dt><dd>{supply?25:'healing' in entry?entry.healing:entry.damage}</dd></div>
          </dl>
        </article>
      })}
      {pending.map(({actor,stage})=><article className="almanac-card locked" key={actor.id} data-stage={stage}>
        <div className="sealed-scene"><Invitation stage={stage} foe={!friends}/></div>
        <h3>{friends?'未解锁':'未遇见'}</h3>
        <span>{friends?'通关第 '+stage+' 关后加入':'冒险第 '+stage+' 关出没'}</span>
        <small>{LEVELS[stage-1]?.name}</small>
      </article>)}
    </div>
  </>
}