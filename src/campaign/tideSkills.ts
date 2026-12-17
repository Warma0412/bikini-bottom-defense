import { BOARD_LEFT,CELL_X,DEFENDER_MAP,ENEMY_MAP } from './data'
import type { DefenderUnit as Friend,EnemyUnit as Fish } from './types'
import type { CombatEffects } from './effects'
import type { GameAudio } from '../game/audio'
import { ATTACK_DURATION,shotOrigin } from './attack'

// The saucer keeps moving through layered crowd control. Heavy armour also resists pushes.
export const controlTime=(e:Fish,seconds:number)=>e.kind==='plankton_scout'?seconds*.4:seconds
export const pushScale=(e:Fish)=>e.kind==='plankton_scout'?.15:e.kind==='sponge_robot'?.5:1

const head=(a:Friend|Fish)=>a.position.clone().setY(.78)
const close=(a:Friend|Fish,b:Friend|Fish,n:number)=>Math.abs(a.row-b.row)<=n&&Math.abs(a.position.x-b.position.x)<=CELL_X*(n+.18)
export function tideAttack(d:Friend,t:number,party:Friend[],fish:Fish[],fx:CombatEffects,sound:GameAudio,damage:(e:Fish,n:number)=>void){
  const c=DEFENDER_MAP[d.kind]
  const start=()=>{
    d.attackClock=c.interval
    d.attackPulse=ATTACK_DURATION
  }
  if(c.ability==='chorus'){
    const hurt=party.filter(a=>a.row===d.row&&a.health<a.maxHealth)
    if(hurt.length){
      start()
      sound.play('heal')
      fx.ring(head(d),c.accent,1.25)
      for(const a of hurt){
        a.health=Math.min(a.maxHealth,a.health+c.healing!)
        fx.stamp(head(a),'heart')
        fx.beam(head(d),head(a),c.accent)
      }
    }
    return
  }
  if(c.ability==='shock'){
    const targets=fish.filter(e=>!e.buried && close(e,d,2) && e.position.distanceTo(d.position)<=CELL_X*2.25)
    if(targets.length){
      start()
      sound.play('hit')
      fx.ring(d.position,c.accent,2.25*CELL_X)
      for(const e of targets){
        e.stunUntil=Math.max(t+controlTime(e,1),e.stunUntil)
        fx.ring(head(e),c.accent,.39)
        damage(e,c.damage)
      }
    }
    return
  }
  const ahead=fish.filter(e=>e.row===d.row && e.position.x-d.position.x>=-.22)
    .sort((a,b)=>a.position.x-b.position.x)
  if(c.ability==='root'){
    const targets=ahead.filter(e=>ENEMY_MAP[e.kind].movement!=='flying'&&e.position.x-d.position.x<=2.24*CELL_X)
    const target=targets.find(e=>e.buried)??targets[0]
    if(!target)return
    target.buried=false
    target.position.y=0
    target.stunUntil=Math.max(target.stunUntil,t+controlTime(target,2))
    target.tangledUntil=t+controlTime(target,2)
    fx.beam(head(d),target.position.clone().setY(.24),c.accent)
    fx.ring(target.position,c.accent,.56)
    sound.play('hit')
    start()
    damage(target,c.damage)
    return
  }
  const open=ahead.filter(e=>!e.buried)
  if(!open.length)return
  start()
  if(c.ability==='prism'){
    const target=open.find(e=>e.shield>0)??open[0]
    target.shield=Math.max(0,target.shield-210)
    fx.throwItem([shotOrigin(d),head(target)],'coin')
    fx.stamp(head(target),'impact')
    sound.play('coin')
    damage(target,c.damage)
  }else if(c.ability==='bounce'){
    const path=[shotOrigin(d)]
    let hit:Fish|undefined=open[0]
    const used=new Set<Fish>()
    sound.play('shoot')
    for(let hop=0;hop<3&&hit;hop++){
      used.add(hit)
      const end=head(hit)
      path.push(end)
      fx.ring(end,c.accent,.39)
      damage(hit,Math.round(c.damage*.75**hop))
      hit=fish.filter(e=>!used.has(e)&&!e.buried&&e.position.distanceTo(end)<3.35)
        .sort((a,b)=>a.position.distanceToSquared(end)-b.position.distanceToSquared(end))[0]
    }
    fx.throwItem(path,'snow')
  }
}

export function raiderAction(e:Fish,t:number,dt:number,fish:Fish[],party:Friend[],fx:CombatEffects,sound:GameAudio){
  const loc=e.position
  if(e.kind==='plankton'){
    if(e.buried && loc.x<BOARD_LEFT+3.5*CELL_X){
      e.buried=false
      fx.ring(loc,0xffdd85,.68)
    }
    loc.y=e.buried?-.89:0
  }
  if(e.kind==='dennis'){
    if(!e.charged){
      const block=party.find(d=>d.row===e.row&&!d.relocation&&loc.x-d.position.x>=0&&loc.x-d.position.x<.82)
      if(block){
        e.charged=true
        if(block.kind!=='sandy_karate'){
          e.vault={time:0,from:loc.x}
          fx.ring(loc,0xffbd92,.44)
        }
      }
    }
    if(e.vault){
      const flight=e.vault
      flight.time=Math.min(.8,flight.time+dt)
      const q=flight.time/.8
      loc.y=1.23*4*q*(1-q)
      loc.x=flight.from-q*1.63
      if(q>=1){e.vault=undefined;fx.ring(loc,0xffcd8d,.56)}
      return true
    }
  }
  if((e.kind==='karen_mobile'||e.kind==='jelly_swarm')&&t>=(e.pulseAt??0)){
    const boost=e.kind==='karen_mobile'
    const allies=fish.filter(a=>a!==e&&a.health>0&&close(e,a,2)&&(boost || a.health<a.maxHealth))
    e.pulseAt=t+(allies.length?(boost?5:4):.32)
    if(allies.length){
      e.attackPulse=.35
      const color=boost?0x3ce4a0:0xff88ba
      fx.ring(loc.clone().setY(.22),color,1.7)
      sound.play(boost?'hit':'heal')
      for(const a of allies){
        if(boost)a.hasteUntil=t+3
        else {a.health=Math.min(a.maxHealth,a.health+45);fx.stamp(head(a),'heart')}
        fx.beam(head(e),head(a),color)
      }
    }
  }
  return false
}
