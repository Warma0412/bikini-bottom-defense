import { BOARD_LEFT,BOARD_TOP,CELL_X,CELL_Z,DEFENDER_MAP } from '../campaign/data'
import type { CombatEffects } from '../campaign/effects'
import type { Point } from '../campaign/point'
import type { DefenderUnit,EnemyUnit,ProjectileUnit,ResourceUnit } from '../campaign/types'
import { drawBeach } from './beach'
import { drawBike, drawFish } from './fish'
import { drawFriend } from './friends'
import { FOOT_IN_TILE, TILE_H, TILE_W, residentScale, visitorScale } from './scale'
import { manager } from './manager'
import { extra, paint, bun, type Pen } from './extra'

interface Field {
  levelId:number
  incoming?:{kind:string,row:number,at:number}
  elapsed:number
  rows:number[]
  defenders:DefenderUnit[]
  enemies:EnemyUnit[]
  projectiles:ProjectileUnit[]
  resources:ResourceUnit[]
  rides:{row:number,x:number,visible:boolean,moving:boolean}[]
  fallen:{kind:string,position:Point,seconds:number}[]
  hover:{row:number,col:number}|null
  moving:number|null
  choice:string
  remove:boolean
  movingMode:boolean
  effects:CombatEffects
  idle:number
}
const left=248, top=195
const wx=(x:number)=>left+(x-BOARD_LEFT)*TILE_W/CELL_X
const wy=(z:number)=>top+(z-BOARD_TOP)*TILE_H/CELL_Z
const foot=(row:number)=>top+FOOT_IN_TILE+TILE_H*row
const ground=(z:number)=>wy(z)+FOOT_IN_TILE-TILE_H*.5
const xCenter=(col:number)=>left+TILE_W*(.5+col)
const phase=(value:number,period:number)=>Math.sin(Math.min(1,Math.max(0,value/period))*Math.PI)

function shadow(g:Pen,x:number,y:number,w:number) {
  const {o}=paint(g)
  const depth=Math.min(11,w*.22)
  o(x+1,y,w,depth,'#46394c31','',0,-.015)
  o(x-2,y+1,w*.92,depth*.86,'#5341523a','',0,.02)
  o(x-4,y+2,w*.78,depth*.57,'#59475638','')
}
function ink(g:Pen,x:number,y:number,scale=1) {
  g.save()
  g.translate(x,y);g.scale(scale,scale)
  g.lineJoin='round';g.lineCap='round'
}
export function partner(g:Pen,id:string,t:number,action=0,hurt=0){
  g.save()
  g.lineJoin='round';g.lineCap='round'
  if(id==='krabs' || id==='krabs_coin') manager(g,t,action,hurt,id==='krabs_coin')
  else if(!drawFriend(g,id,t,action,hurt)) extra(g,id,t,action)
  g.restore()
}
export function visitorPortrait(g:Pen,id:string,t:number,attack:number,hurt:number,shield:boolean,stopped:boolean){
  g.save()
  g.lineJoin='round';g.lineCap='round'
  drawFish(g,id,t,attack,hurt,shield,stopped)
  g.restore()
}
function onTile(g:Pen,id:string,x:number,y:number,t:number,action=0,hurt=0,spawn=1){
  const s=residentScale(id)
  ink(g,x,y-s.lift,spawn)
  g.scale(s.x,s.y)
  partner(g,id,t,action,hurt)
  g.restore()
}
function bubble(g:Pen,x:number,y:number,r:number){
  ink(g,x,y,r/60)
  const {o,p}=paint(g)
  const tint=g.createRadialGradient(5,3,6,0,0,61)
  tint.addColorStop(0,'#e6faff10');tint.addColorStop(.6,'#f8ffff28');tint.addColorStop(.83,'#c9f1ec62');tint.addColorStop(1,'#fefefe9c')
  o(0,0,60,60,tint,'#eeeeff9c',1.2)
  const frost=g.createLinearGradient(-23,-59,21,60)
  frost.addColorStop(0,'#e8c9f38c');frost.addColorStop(.22,'#faf4ec20');frost.addColorStop(.65,'#dbeffa18');frost.addColorStop(.94,'#f4b4dda8');frost.addColorStop(1,'#e0faf492')
  o(0,0,59,59,frost,'')
  p('M-47 -25 Q-36 -49 -9 -50 Q4 -50 -5 -40 Q-23 -36 -34 -20 Q-45 -14 -47 -25','#fffff4d9','')
  o(-49,-7,4.6,6.8,'#fffff7e6','')
  p('M43 28Q34 46 11 51Q29 43 43 28','#ffffffd4','')
  g.restore()
}
function note(g:Pen,x:number,y:number,k:number){
  ink(g,x,y,k)
  const {p}=paint(g)
  p('M3 -22L3 9 C-3 7 -14 12 -13 19 C-12 25 6 22 6 12L6 -11 Q23 -2 14 9Q29 -3 3 -22Z','#241423','#251521',1.6)
  g.restore()
}
function shot(g:Pen,p:ProjectileUnit,t:number) {
  const c=DEFENDER_MAP[p.source], pos=p.position
  const x=wx(pos.x),y=foot(p.row)-80+Math.sin(t*7+p.id)*3
  if(p.delivery){
    ink(g,x,wy(pos.z)+26-pos.y*77,.54);g.rotate(p.angle);bun(g);g.restore()
  } else if (c.family.startsWith('squid')){
    const pitch=y-1+Math.sin(x*.03)*11
    note(g,x,pitch,.86)
    note(g,x-24,pitch+13,c.ability==='sonic'?.85:.57)
  } else if(c.ability==='projectile') bubble(g,x,y-4,43+2*Math.sin(x*.02))
  else if(c.ability==='freeze'){
    ink(g,x,y,.79);g.rotate(t*3)
    const {p:shape}=paint(g)
    for(let i=0;i<6;i++){g.rotate(Math.PI/3);shape('M0 0L-7 -16L-1 -34L7 -16Z','#94e3f9','#f5ffff',2)}
    g.restore()
  } else if(c.ability==='splash'){
    ink(g,x,y,.85)
    const {o,p:shape}=paint(g)
    shape('M-19 -6 Q-61 -14 -42 0 Q-60 15 -21 7Z','#f5b03e','#ba6239',1.5)
    o(0,0,22,13,'#c78c51','#6b4226')
    shape('M-9 -14Q-30 -18 -29 0Q-29 14 -9 14Z','#85532f')
    g.restore()
  }else{
    const {o}=paint(g)
    for(let i=0;i<3;i++)o(x-10*i,y,8+i*5,25+i*6,'',c.ability==='knockback'?'#d19d54':'#f198dc',3)
  }
}
function health(g:Pen,x:number,y:number,f:number,color:string){
  g.save()
  g.translate(x,y+1)
  g.beginPath();g.roundRect(-34,-4.5,68,9,4);g.fillStyle='#683e31';g.fill()
  g.fillStyle=f<.26?'#ff6546':color
  g.beginPath();g.roundRect(-32,-2.5,Math.max(1,64*f),5,2);g.fill()
  g.restore()
}
function friend(g:Pen,d:DefenderUnit,t:number){
  const x=wx(d.position.x+d.offset.x)
  const y=foot(d.row)+(d.relocation?d.offset.z*TILE_H/CELL_Z:0)
  const spawn=d.spawn
  shadow(g,x,y,residentScale(d.kind).shadow*spawn)
  onTile(g,d.kind,x,y-d.offset.y*84,t+d.id*.972,phase(d.attackPulse,.5),phase(d.hurt,.18),spawn)
  if(d.health<d.maxHealth)health(g,x,y,d.health/d.maxHealth,'#97e568')
}
function sandWake(g:Pen,x:number,y:number,t:number,depth:number){
  ink(g,x,y-4)
  const {p,o}=paint(g)
  g.globalAlpha=Math.min(1,depth*2)
  o(0,0,64,10,'#7b4b2c30','')
  p('M-58 1 Q-49 -11 -37 -5 Q-26 -13 -17 -7 Q-3 -12 9 -6 Q24 -12 35 -5 Q49 -10 59 1 Q45 8 15 6 Q-29 11 -58 1Z','#edcd86','#b28a54',1.65)
  p('M-42 -4 Q-21 -10 -6 -5 M3 -4 Q20 -9 34 -4 M-35 3 Q-26 5 -13 3','','#fff0bd',2.8)
  for(let i=0;i<8;i++){
    const k=(t*1.5+i*.371)%1
    const size=2.3+(i%4)*.73
    o(20+i%3*11+k*44,-Math.sin(k*Math.PI)*(15+(i%4)*3),size,size*.68,'#e8c688','#ba9157',.8)
  }
  g.restore()
}
// Keep combat cues out of the eyes and away from the next lane.
function visitorStatus(g:Pen,e:EnemyUnit,x:number,y:number,t:number){
  const s=visitorScale(e.kind)
  const {p}=paint(g)
  if((e.tangledUntil??0)>t){
    ink(g,x,y,Math.min(1.18,s.shadow/40))
    g.rotate(.035*Math.sin(t*8))
    p('M-50 2 Q-58 -16 -38 -12 Q-34 -26 -25 -21 C-23 -7 6 -9 22 -18 Q30 -35 36 -11 Q57 -13 48 -1 Q17 9 -50 2Z','#5ed8c5c9','#247c74',2.2)
    p('M-40 -8Q-16 3 16 -8M24 -10L28 -14','','#d1fff6',3)
    g.restore()
  }else if(e.stunUntil>t){
    ink(g,x+s.shadow*.72,y-s.height+18)
    for(let i=0;i<3;i++){
      const a=t*4+i*2.094
      ink(g,Math.cos(a)*20,Math.sin(a)*8,.74+.2*Math.sin(a))
      g.rotate(a)
      p('M0 -10L3 -4L10 -3L5 2L6 9L0 6L-7 9L-5 2L-10 -3L-3 -4Z','#ffe950','#985623',1.7)
      g.restore()
    }
    g.restore()
  }else if((e.hasteUntil??0)>t){
    ink(g,x+s.shadow*.88+3*Math.sin(t*11),y-s.height*.26,.93)
    p('M17 -14L5 0L13 11L3 11L-5 0L6 -14Z M32 -14L20 0L28 11L18 11L10 0L21 -14Z','#ffb337','#99502e',1.7)
    p('M9 -11L0 0L4 6 M24 -11L15 0L19 6','','#fff7a5',2)
    g.restore()
  }
}
function visitor(g:Pen,e:EnemyUnit,t:number,idle:number){
  const pos=e.position
  const x=wx(pos.x),y=ground(pos.z)
  const freeze=e.frozenUntil>t
  const s=visitorScale(e.kind)
  const altitude=Math.max(0,pos.y)*76
  const depth=Math.min(1,Math.max(0,-pos.y/.9))
  const baseline=y-s.lift-altitude
  if(depth<1)shadow(g,x,y,s.shadow*(1-altitude*.0025))
  g.save()
  if(depth){
    g.beginPath()
    g.rect(x-135,y-300,270,296)
    g.clip()
  }
  ink(g,x,baseline+depth*93)
  g.scale(s.x,s.y)
  visitorPortrait(g,e.kind,t+idle+.49*e.id,phase(e.attackPulse,.35),phase(e.hurt,.14),e.shield>0,freeze||e.stunUntil>t)
  g.restore()
  g.restore()
  if(depth)sandWake(g,x,y,t,depth)
  if(e.kind!=='plankton_scout'&&e.health<e.maxHealth&&!depth&&!altitude)health(g,x,baseline,e.health/e.maxHealth,'#ffb95c')
  if(e.kind==='plankton_scout'){
    const ratio=(e.health+e.shield)/(e.maxHealth+e.maxShield)
    ink(g,x,baseline,.88)
    const {p}=paint(g)
    p('M-68 -7 H72 Q79 0 72 7 H-68 Q-75 0 -68 -7','#6c4031','#41261a',2.7)
    g.fillStyle=e.shield?'#7deaf6':'#ef7963'
    g.beginPath();g.roundRect(-67,-4,136*ratio,8,4);g.fill()
    g.restore()
  }
  if(freeze){
    const bottom=e.kind==='wild_jelly'||e.kind==='dirty_bubble_air'?30:0
    ink(g,x,baseline-bottom,Math.min(.98,s.shadow/48))
    paint(g).p('M-53 3L-70 -84L-37 -132L-12 -94L13 -136L70 -94L54 4Z','#79e7ff9e','#eefdfa',4)
    g.restore()
  }
  if(!freeze&&!depth)visitorStatus(g,e,x,baseline,t)
  if(e.slowUntil>t&&e.kind!=='wild_jelly'){
    const {o}=paint(g)
    for(let i=0;i<4;i++)o(x-27+i*18,y+2+Math.sin(i*7+t*3)*3,9,4,'#91c798c4','')
  }
}

export class Board {
  private g:Pen
  private back=document.createElement('canvas')
  private key=''
  private flights:{x:number,y:number,at:number}[]=[]
  collect(r:ResourceUnit,elapsed:number){
    const p=this.project(r.position)
    this.flights.push({...p,at:elapsed})
  }
  clear(){this.flights=[]}
  private sx=1
  private sy=1
  private x0=0
  private y0=0
  private dpr=1
  constructor(readonly canvas:HTMLCanvasElement){
    this.g=canvas.getContext('2d',{alpha:false})!
  }
  resize(w:number,h:number){
    this.dpr=Math.min(devicePixelRatio||1,2)
    this.canvas.width=Math.round(w*this.dpr);this.canvas.height=Math.round(h*this.dpr)
    this.sx=Math.min(w/2000,h/1020)
    this.sy=Math.min(h/1120,this.sx*1.12)
    this.x0=(w-2000*this.sx)*.5;this.y0=(h-1120*this.sy)*.5
    this.key=''
    this.clear()
  }
  project(v:Pick<Point,'x'|'y'|'z'>){
    return {x:this.x0+wx(v.x)*this.sx, y:this.y0+(wy(v.z)-v.y*82)*this.sy}
  }
  cell(px:number,py:number){
    const col=Math.floor(((px-this.x0)/this.sx-left)/TILE_W),row=Math.floor(((py-this.y0)/this.sy-top)/TILE_H)
    return row>=0&&row<5&&col>=0&&col<9?{row,col}:null
  }
  pick(px:number,py:number,res:ResourceUnit[]){
    return res.find(r=>{
      const {x,y}=this.project(r.position)
      return Math.hypot((px-x)/this.sx,(py-y)/this.sy)<Math.max(55,13/this.sx)
    })
  }
  private transform(g:Pen){
    g.setTransform(this.sx*this.dpr,0,0,this.sy*this.dpr,this.x0*this.dpr,this.y0*this.dpr)
  }
  draw(state:Field){
    const {rows,hover,defenders,enemies,elapsed:t}=state,g=this.g
    const landscape=state.levelId+':'+rows.join()
    if(landscape!==this.key){
      this.back.width=this.canvas.width;this.back.height=this.canvas.height
      const paint=this.back.getContext('2d',{alpha:false})!
      const wash=paint.createLinearGradient(0,0,0,this.back.height)
      wash.addColorStop(0,'#44bbe4');wash.addColorStop(.32,'#9cd9e6');wash.addColorStop(.42,'#fbf1c6');wash.addColorStop(.8,'#c6ded0')
      paint.fillStyle=wash;paint.fillRect(0,0,this.back.width,this.back.height)
      this.transform(paint)
      drawBeach(paint,rows,undefined,state.levelId)
      this.key=landscape
    }
    g.resetTransform();g.drawImage(this.back,0,0)
    this.transform(g)
    g.lineCap='round';g.lineJoin='round'
    const show=hover&&rows.includes(hover.row)&&(state.choice||state.movingMode||state.remove)
    const taken=hover&&defenders.some(d=>d.col===hover.col&&d.row===hover.row)
    if(state.levelId===1&&!defenders.length&&state.choice&&!state.idle&&!show){
      const x=xCenter(1),y=foot(2)
      g.save()
      g.fillStyle='#fdffaf9e';g.strokeStyle='#fffbd0';g.lineWidth=5
      g.beginPath();g.roundRect(x-79,y-143,158,148,13);g.fill();g.stroke()
      g.globalAlpha=.66
      onTile(g,state.choice,x,y,t,0,0,1)
      g.restore()
    }
    if(show&&hover){
      g.fillStyle=taken?'#ea685440':'#fff7a899'
      g.beginPath();g.roundRect(xCenter(hover.col)-80,top+hover.row*TILE_H+5,160,152,13);g.fill()
    }
    if(state.incoming&&state.incoming.at-t<=2.6&&state.incoming.at>t&&!state.idle){
      const input=state.incoming
      const art=visitorScale(input.kind)
      ink(g,1884+Math.sin(t*8)*6,foot(input.row)-74)
      const {o,p}=paint(g)
      o(0,0,58,58,'#fff6becc','#9b542a',3)
      p('M-45 -16L-46 15L-78 0Z','#ec6948','#813d1b',3)
      g.translate(0,43);g.scale(.57*art.x,.57*art.y)
      visitorPortrait(g,input.kind,0,0,0,true,true)
      g.restore()
    }
    for(const r of state.rides){
      if(!r.visible)continue
      const x=r.moving?wx(r.x):177
      shadow(g,x,foot(r.row),38)
      ink(g,x,foot(r.row),.94);drawBike(g,t,r.moving);g.restore()
    }
    for(const row of rows){
      for(const d of defenders){
        if(d.row!==row)continue
        if(d.id===state.moving)g.globalAlpha=.45
        friend(g,d,t+state.idle)
        g.globalAlpha=1
      }
      if(show&&hover&&hover.row===row&&!taken){
        const id=state.choice||defenders.find(d=>d.id===state.moving)?.kind
        if(id){g.save();g.globalAlpha=.58;onTile(g,id,xCenter(hover.col),foot(row),t);g.restore()}
      }
      for(const e of enemies)if(e.row===row)visitor(g,e,t,state.idle)
    }
    for(const {kind,position,seconds} of state.fallen){
      const s=visitorScale(kind)
      const x=wx(position.x),y=ground(position.z)-position.y*65-s.lift
      const fade=Math.max(0,1-(seconds*2)**3)
      ink(g,x,y);g.rotate(1.53*Math.min(1,seconds*3.5));g.globalAlpha=fade
      g.scale(s.x*fade,s.y*fade)
      visitorPortrait(g,kind,t,0,1,false,true);g.restore()
    }
    for(const p of state.projectiles)shot(g,p,t)
    if((state.levelId===-3||state.levelId===-4||state.levelId>=5)&&(!state.incoming || state.incoming.at-t>2.6)){
      for(let i=0;i<3;i++){
        const x=1891+Math.cos(t*.69+i*3)*52
        const y=327+i*184+24*Math.sin(i+t)
        ink(g,x,y,.42+i*.055)
        g.globalAlpha=.51
        partner(g,'jellyfish',t+i)
        g.restore()
      }
    }
    for(const fx of state.effects.signals){
      if(!fx.visible)continue
      const color=fx.color,x=wx(fx.position.x)
      const low=fx.position.y<.2&&fx.mark==='ring'
      const y=low?ground(fx.position.z)-5:wy(fx.position.z)+18-fx.position.y*77
      ink(g,x,y)
      g.globalAlpha=.76*fx.opacity
      const {p,o}=paint(g)
      if(fx.mark==='coin'){
        g.globalAlpha=1
        g.scale(.28+.72*Math.abs(Math.cos(fx.angle)),1)
        o(0,0,19,19,'#ffba24','#833f12',2.6)
        o(0,0,15,15,'#ffca43','#fffab4',2)
        p('M6 -7Q-3 -12 -7 -6Q-9 -1 0 0Q10 1 5 7Q2 10 -7 7M0 -12V12','','#aa5d14',3.1)
      }else if(fx.mark==='snow'){
        g.globalAlpha=1
        g.scale(fx.scale,fx.scale)
        o(0,0,16,16,'#bde7fe','#365778',2)
        o(-2,-2,14,12,'#fcffff','')
        o(4,-7,2.9,2.3,'#ccedff','')
      }else if(fx.mark==='beam'){
        // Adjacent links share endpoints, including jumps and lane changes.
        const dx=fx.delta.x*TILE_W/CELL_X,dy=fx.delta.z*TILE_H/CELL_Z-fx.delta.y*77
        g.rotate(Math.atan2(dy,dx))
        const length=.5*Math.hypot(dx,dy)
        g.beginPath();g.moveTo(-length,0);g.lineTo(0,-3);g.lineTo(length,1)
        g.strokeStyle=color;g.lineWidth=6;g.stroke();g.strokeStyle='white';g.lineWidth=2;g.stroke()
      }else if(fx.mark==='heart'){
        p('M0 -5 Q-19 -26 -24 -9 Q-29 5 0 25 Q26 4 24 -9 Q18 -26 0 -5','#ef6861','#fff5ef',2)
      }else if(fx.mark==='impact'){
        p('M-4 -17L7 -36L13 -13L31 -16L18 2L29 18L7 12L-2 30L-12 9L-35 12L-18 -4L-29 -21Z','#fffca6','#dd772c',2)
      }else o(0,0,fx.scale*84,fx.scale*(low?21:84),'',color,4)
      g.restore()
    }
    for(const r of state.resources){
      const pos=r.position
      ink(g,wx(pos.x),wy(pos.z)-pos.y*82,Math.min(.96,.26+r.age*1.2))
      g.rotate(state.idle?.5:.24*Math.sin(r.id+3*t))
      const halo=g.createRadialGradient(0,0,28,0,0,73)
      halo.addColorStop(0,'#ffffb1ac');halo.addColorStop(1,'#ffff8b00')
      g.fillStyle=halo;g.fillRect(-78,-78,156,156)
      if(r.age>13)g.globalAlpha=.6+.38*Math.cos(t*11)
      bun(g);g.restore()
    }
    if(this.flights.length){
      this.flights=this.flights.filter(f=>t-f.at<.46)
      for(const f of this.flights){
        const n=Math.max(0,(t-f.at)/.46),q=n*(2-n)
        const w=this.canvas.width/this.dpr,h=this.canvas.height/this.dpr
        const tall=h>=w*1.5
        const targetX=tall?w*.146:95*this.sx
        const targetY=tall?h*.5-w*.28:95*this.sx
        const x=(f.x*(1-q)+targetX*q-this.x0)/this.sx
        const y=(f.y*(1-q)+targetY*q-this.y0)/this.sy-50*Math.sin(n*Math.PI)
        ink(g,x,y,1-.62*q)
        g.rotate(-n);bun(g)
        g.restore()
      }
    }
  }
}
