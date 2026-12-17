import { useEffect, useRef } from 'react'
import { ArrowLeft, ChevronLeft, ChevronRight, Play } from 'lucide-react'
import { DEFENDER_MAP, ENEMY_MAP } from '../campaign/data'
import { partner, visitorPortrait } from './board'
import { residentScale, visitorScale } from './scale'
import { cardCost } from './shore'

// One short piece of character background, separate from in-game abilities.
const notes: Record<string,string> = {
  spongebob:'住在菠萝屋里的蟹堡王煎锅厨师。他喜欢和派大星吹泡泡、抓水母，也常找珊迪切磋空手道。',
  patrick:'住在石头底下的粉红海星。碰上下雪天，他和海绵宝宝可以打一整天雪仗。',
  patrick_band:'章鱼哥为泡泡碗组建了一支乐队。拿起鼓槌的派大星也加入了排练。',
  squidward:'蟹堡王的收银员，也是住在两位好朋友中间的音乐爱好者。最喜欢的乐器是单簧管。',
  krabs:'蟹堡王的老板，也是珍珍的爸爸。他最爱听收银机的叮当声，最怕痞老板偷走蟹堡秘方。',
  sandy:'来自得克萨斯州的松鼠科学家。她住在海底的圆顶树屋里，出门戴着有粉色小花的空气头盔。',
  gary:'海绵宝宝养的海蜗牛，叫起来像只猫。海绵宝宝还曾带他参加蜗牛大赛。',
  pearl:'蟹老板的鲸鱼女儿。和爸爸不一样，她喜欢逛商场，也热爱啦啦队表演。',
  puff:'比奇堡驾驶学校的老师。最让她头疼的学员，当然是一次又一次回来补考的海绵宝宝。',
  larry:'酷爱健身的龙虾救生员，常在海滩上锻炼。',
  grill:'蟹堡王厨房里的煎台。海绵宝宝就是在这里把肉饼煎得滋滋作响。',
  jellyfish:'水母田的常客。海绵宝宝和派大星常拿着捕网去找它们，一不留神就会挨电。',
  anchovy:'第一天去蟹堡王应聘时，海绵宝宝就碰上了一大群坐巴士来吃蟹堡的鳀鱼。',
  bucket_anchovy:'痞老板在电影里用海之霸的桶形头盔控制居民。瞧，这条鳀鱼也戴上了一只。',
  bubble_bass:'爱挑剔的蟹堡王常客。他声称蟹堡里少了酸黄瓜，结果酸黄瓜就藏在自己的舌头下面。',
  flying_dutchman:'驾驶幽灵船的绿色海盗。他的海盗帽、尖牙和一大把胡子在海底格外显眼。',
  plankton:'海之霸的老板。个头虽小，偷蟹堡秘方的计划可不少。',
  plankton_family:'单打独斗总是失败，痞老板干脆叫来了一大群亲戚，想靠人多拿下蟹堡王。',
  karen_mobile:'痞老板的电脑妻子，常帮他出谋划策。绿色波形是她在屏幕上说话的标志。',
  dirty_bubble:'海超人和大洋游侠的老对头。巨大的棕色泡泡里藏着一张坏笑的脸。',
  man_ray:'海超人和大洋游侠的宿敌，戴着宽大的蓝色面具。海绵宝宝和派大星曾经教他怎样当个好人。',
  dennis:'在电影里，痞老板雇他追赶海绵宝宝和派大星。黑帽、墨镜、面巾和大靴子都是他的标志。',
  sponge_robot:'痞老板想用机器替身绕过蟹堡王的看守。方脑袋、红眼睛和金属手臂暴露了它的身份。'
}
const same:Record<string,string>={
  speedy_anchovy:'anchovy',wild_jelly:'jellyfish',jelly_swarm:'jellyfish',plankton_cousin:'plankton_family',
  dirty_bubble_air:'dirty_bubble'
}
function story(id:string) {
  return notes[id]??notes[same[id]??id.split('_')[0]]
}

export function CloseupArt({id,play}:{id:string;play:{current:number}}){
  const ref=useRef<HTMLCanvasElement>(null)
  useEffect(()=>{
    const g=ref.current?.getContext('2d')
    if(!g)return
    const enemy=ENEMY_MAP[id], s=enemy?visitorScale(id):residentScale(id)
    const k=Math.min(5.1,548/s.height,['plankton_family','jelly_swarm','gary','gary_race'].includes(id)?4.15:4.6)
    let frame=0,last=0
    const render=(ms:number)=>{
      frame=requestAnimationFrame(render)
      if(document.hidden || ms-last<32)return
      last=ms
      const t=ms*.001, phase=Math.max(0,Math.min(1,(ms-play.current)/890))
      const x=id.startsWith('squidward')?305:id.endsWith('anchovy')?393:350
      g.resetTransform()
      g.clearRect(0,0,700,700)
      g.translate(x,611)
      g.fillStyle='#64412749'
      g.beginPath();g.ellipse(0,0,s.shadow*k,k*9,0,0,Math.PI*2);g.fill()
      g.translate(0,-k*s.lift)
      g.scale(k*s.x,k*s.y)
      const action=Math.sin(phase*Math.PI)
      if(enemy)visitorPortrait(g,id,t,action,0,enemy.shield>0,false)
      else partner(g,id,t,action,0)
    }
    frame=requestAnimationFrame(render)
    return ()=>cancelAnimationFrame(frame)
  },[id,play])
  return <div className="spot-art"><canvas ref={ref} width={700} height={700}/></div>
}

export function Closeup({id,ids,level,change,back}:{id:string;ids:string[];level:number;change:(id:string)=>void;back:()=>void}){
  const play=useRef(-1000), i=ids.indexOf(id)
  const item=id in DEFENDER_MAP ? DEFENDER_MAP[id] : ENEMY_MAP[id]
  const produces='ability' in item && (item.ability==='produce'||item.ability==='trap')
  const healing='healing' in item?item.healing:0
  useEffect(()=>{
    function next(e:KeyboardEvent){
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        e.preventDefault()
        change(ids[(i+ids.length+(e.key==='ArrowRight'?1:-1))%ids.length])
      }
    }
    window.addEventListener('keydown',next)
    return ()=>window.removeEventListener('keydown',next)
  },[ids,i,change])
  return <section className="spot">
    <div className="spot-stage">
      <CloseupArt id={id} play={play}/>
    </div>
    <div className="spot-page">
      <div className="spot-counter"><button autoFocus onClick={back}><ArrowLeft/>返回图鉴</button><span>{i+1} / {ids.length}</span></div>
      <h3>{item.name}</h3>
      <p>{story(id)}</p>
      <h4>{item.title}</h4>
      <p>{item.description}</p>
      <dl>{[['cost' in item?'花费':'护盾','cost' in item?cardCost(level,id):item.shield],['生命',item.health],[produces?'产出':healing?'治疗':'伤害',produces?25:healing||item.damage]].map(([key,value])=><div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>
      <div className="spot-actions">
        <button aria-label="上一张" onClick={()=>change(ids[(i+ids.length-1)%ids.length])}><ChevronLeft/></button>
        <button onClick={()=>{play.current=performance.now()}}><Play/>看动作</button>
        <button aria-label="下一张" onClick={()=>change(ids[(i+1)%ids.length])}><ChevronRight/></button>
      </div>
    </div>
  </section>
}
