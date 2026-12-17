import { bandage, fracture, rip, sweat, type Wear } from './wear'

// Drawing-space origin is the middle of the actor's contact shadow.
export type Pen = CanvasRenderingContext2D
const ink='#44342d', paper='#fff9ed'
const paths=new Map<string,Path2D>()
export function paint(g:Pen){
  function finish(shape:Path2D,fill:string|CanvasGradient,stroke:string,width:number){
    if(fill){g.fillStyle=fill;g.fill(shape)}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke(shape)}
  }
  function p(d:string,fill:string|CanvasGradient='',stroke=ink,w=2.3){
    if(!paths.has(d))paths.set(d,new Path2D(d))
    finish(paths.get(d)!,fill,stroke,w)
  }
  function o(x:number,y:number,a:number,b:number,fill:string|CanvasGradient,stroke=ink,w=2,angle=0){
    const s=new Path2D(); s.ellipse(x,y,a,b,angle,0,Math.PI*2);finish(s,fill,stroke,w)
  }
  function line(d:string,color:string,w:number){p(d,'',color,w)}
  return {p,o,line}
}
export function bun(g:Pen) {
  const {p,o}=paint(g)
  p('M-43 10 Q-47 28 -28 33 C-6 40 37 36 41 25 L44 10Z','#de8944','#633723')
  o(0,10,45,16,'#7f4426','#422719')
  p('M-44 5 Q-49 -5 -40 -9 L39 -8 Q52 7 37 8 L26 7 L18 18 L0 13 L-12 14 L-18 11 L-29 13 L-35 7Z','#efa932','#794629',1.8)
  p('M-42 -8 C-57 -4 -47 5 -38 4 Q-31 14 -23 7 Q-11 18 -4 9 Q7 17 16 8 Q26 15 33 7 Q54 9 47 -4 Q47 -10 35 -14Z','#89b540','#45632e',2)
  const c=g.createLinearGradient(0,-38,0,5);c.addColorStop(0,'#ffcf74');c.addColorStop(.64,'#efa43b');c.addColorStop(1,'#ca6f2c')
  p('M-46 -9 C-43 -48 31 -53 45 -14 C54 8 -41 14 -46 -9Z',c,'#794522')
  for(const [x,y] of [[-19,-23],[-7,-30],[3,-20],[12,-27],[20,-13],[-18,-13],[-29,-17],[7,-9],[27,-18]])o(x,y,3.2,1.35,'#fff0b7','',0,x*.06)
}
export function extra(g:Pen,id:string,t:number,a:number,hurt=0,wear:Wear=0){
  const {p,o,line}=paint(g)
  const blink=(t+1)%4.3<.118||hurt>.34
  const tired=wear===2
  const dark='#261d26',silver='#a6b1b9',gold='#ffbc33'
  const sway=Math.sin(t*2.84)
  function pose(x:number,y:number,angle:number,draw:()=>void) {
    g.save()
    g.translate(x,y)
    g.rotate(angle)
    draw()
    g.restore()
  }
  function eyes(x:number,y:number,s:number,lash=false) {
    for(const side of [-1,1]) pose(x+s*side,y,0,()=>{
      g.scale(s/12,s/12)
      if(blink){line('M-10 1 Q-2 -8 10 1',dark,2.7);return}
      if(lash){
        g.save()
        g.scale(side,1)
        line('M4 -11 L5 -18 M7 -9 L11 -16 M10 -7 L15 -10',dark,2)
        g.restore()
      }
      o(0,0,12,14,paper,dark,1.6)
      o(2.6,.2,tired?3:4.1,tired?4.6:6.3,dark,'')
      o(1.5,tired?-1.6:-2.7,1.5,1.9,'#fff','')
      if(wear) {
        g.scale(side,1)
        p('M-11 -9 Q0 -20 10 -7 L11 -3 Q-4 -3 -11 -9Z','#ce9568',dark,1.5)
        line('M-8 12 Q1 19 9 12','#7c4d48',1.9)
      }
    })
  }
  function smile(x:number,y:number,s:number){
    pose(x,y,0,()=>{
      g.scale(s,s)
      if(wear||hurt>.3) {
        line('M-15 5 Q1 -8 17 5',dark,2.6)
        return
      }
      p('M-16 -3 Q-5 3 15 -5 C13 14 -10 18 -16 -3Z','#6c2927',dark,1.6)
      o(-1,7,8,3.6,'#fc7f83','')
    })
  }
  function limb(d:string,color:string,width:number) {
    line(d,ink,width+3.5);line(d,color,width)
  }
  g.save()
  g.lineJoin='round';g.lineCap='round'
  g.scale(1+.05*hurt,1-.067*hurt)
  g.rotate(-.084*hurt)
  if(id==='gary'||id==='gary_race'){
    const green='#77cdd4', pink='#fa9eb4'
    g.save()
    g.scale(1+.047*Math.cos(4*t),1)
    p('M-73 -4 Q-70 -15 -51 -12 C-10 -8 20 -39 46 -28 Q68 -25 74 -10 Q69 0 53 -2 Q43 6 30 0 Q12 9 1 1 Q-12 6 -23 1 Q-36 7 -45 0 Q-61 7 -73 -4Z','#a5ce52')
    p('M-72 -7 Q-23 -23 5 -17 L23 -32 L39 -25 Q59 -39 69 -14 Q67 -6 45 -8 Q21 -4 4 -7Z',green)
    g.translate(-12,-57-a*5)
    g.rotate(-.10+.07*Math.cos(t*2.5)+a*.17)
    p('M-36 42 C-85 -7 -31 -76 7 -56 Q52 -40 39 8 Q29 42 -36 42Z',pink)
    line('M-33 35 C-58 -10 -28 -45 0 -34 C32 -25 28 21 -6 17 C-21 16 -28 -7 -13 -13 Q2 -20 4 -6','#bb2548',5)
    for(const [x,y] of [[-37,-29],[-17,-48],[12,-42],[32,-20],[29,12]])o(x,y,6,5,'#9651a2','')
    line('M-30 -40 Q-20 -52 -8 -51','#ffccdb',2.2)
    if(id==='gary_race'){
      p('M-37 -22 L14 -29 L22 9 L-32 18Z','#fff9e9','#964463',1.5)
      line('M-20 -14L2 -17L-11 9','#b03243',4.2)
      p('M-36 -37L-54 -62L-66 -55L-61 -42L-76 -45L-76 -33L-38 -25Z','#e14444','#74262c',1.6)
    }
    if(wear) fracture(g,-24,-33,tired?1.11:.82,.46)
    if(tired) bandage(g,15,15,1.12)
    g.restore()
    for(const side of [-1,1]) pose(41+side*8,-25,.09*side+Math.sin(t*2+side)*.065+a*.26,()=>{
      g.scale(1,1-wear*.12)
      limb('M0 0 Q-1 -47 2 -83',green,6)
      g.translate(side*8,-88);g.scale(1,blink?.11:1)
      o(0,0,17,20,'#ece675')
      o(5,0,8,11,'#e33e37','#8e3837',1.3)
      if(id==='gary_race'){
        p('M-18 -6Q-17 -17 -13 -18L15 -19L19 -10Z','#f43f3a','#782121',1.5)
        line('M-14 -11L16 -14','#fff6e0',2.65)
      }
      o(6,0,3.8,7,'#222','')
      o(5,-4,1.4,2,paper,'')
    })
    line(wear?'M43 -16Q48 -24 60 -16':'M43 -20Q48 -12 60 -20','#2c5151',2)
    o(40,-19,3.8,1.7,'#ed8d99','')
  }else if(id==='larry'){
    const red='#ef5038',rim='#71281e'
    for(const side of [-1,1]) pose(0,0,0,()=>{
      g.scale(side,1)
      p('M14 -41L18 -1L32 -31L31 -51Z',red,rim,2)
      line('M19 -31 L20 -16','#ff9880',1.9)
      p('M34 -96 Q57 -133 74 -91 Q80 -65 47 -60 Q34 -74 34 -96Z',red,rim,2)
    })
    pose(0,-2*sway-a*4,0,()=>{
      p('M-51 -107 Q-33 -122 -10 -113 L21 -114 Q59 -119 56 -91 L37 -48 L-33 -45 Q-37 -68 -51 -107Z',red,rim)
      p('M-47 -65 Q-7 -51 44 -64 L39 -33 Q25 -23 3 -34 Q-19 -22 -40 -35Z','#7ad1b3',ink,1.85)
      line('M-40 -57 Q-8 -46 41 -56 M-19 -28 L-12 -38 M5 -33L7 -43','#2c887c',2)
      if(wear) rip(g,-18,-44,red,.99)
      if(tired) bandage(g,-18,-94,.93)
      p('M-47 -100 C-28 -119 -4 -111 1 -98 Q9 -118 47 -104 Q62 -80 36 -78 Q16 -75 2 -83 Q-16 -71 -40 -81Z',red,rim,1.82)
      line('M0 -77V-64 M-15 -71Q-8 -68 -1 -71 M1 -71Q7 -68 14 -71',rim,1.6)
      line('M-21 -141 Q-14 -176 -43 -184 M-10 -142 Q-5 -183 17 -178',rim,2.4)
      p('M-26 -134 C-23 -162 21 -163 31 -145 L37 -127 Q42 -110 18 -102 Q-21 -100 -26 -134Z',red,rim,2)
      eyes(7,-141,11.6)
      line('M-17 -156 Q-7 -152 1 -151 M12 -151 Q22 -152 26 -157',dark,2.5)
      if(wear||hurt>.3) line('M-11 -115 Q9 -125 27 -115',dark,2.5)
      else {
        p('M-12 -124 Q5 -118 30 -126 Q10 -97 -12 -124Z',paper,ink,1.59)
        line('M-6 -119 Q10 -113 24 -121 M-3 -118L-3 -122 M9 -121V-114 M19 -123V-116','#865446',1)
      }
      if(tired) sweat(g,-24,-141,t,.88)
      p('M5 -130 Q14 -135 27 -129 Q19 -124 8 -126',red,rim,1.45)
    })
    for(const s of [-1,1]) pose(0,0,0,()=>{
      g.scale(s,1)
      pose(40,-79,a*(s===1?.45:-.33)+.094*Math.sin(t*3+s),()=>{
        limb('M7 1 Q27 22 22 -24',red,13)
        pose(21,-28,s*.091+a*(s===1?.08:-.17),()=>{
          p('M-5 14 C-30 4 -20 -30 -9 -40 Q-6 -28 1 -23 Q5 -41 13 -47 C37 -20 28 9 8 15Z',red,rim,2)
          p('M-17 0 Q4 17 23 -9 Q15 17 3 13 Q-10 12 -17 0Z','#c33129','')
          line('M9 -35 Q15 -30 16 -21','#ffa087',3.2)
          o(17,-15,1.6,2.4,'#ffb692','')
        })
      })
    })
  }else if(id==='jellyfish'){
    g.translate(0,-80+Math.sin(t*3)*7-a*8)
    for(let i=-2;i<=2;i++) pose(i*15,0,.28*Math.sin(4*t+i)+i*a*.068,()=>{
      line('M0 0 C-8 12 13 22 3 36 S2 52 9 59','#98496c',7)
      line('M0 0 C-8 12 13 22 3 36 S2 52 9 59','#fd95bc',4)
    })
    g.scale(1+.044*sway+a*.092,1-.048*sway-.125*wear)
    p('M-48 4 C-57 -78 52 -69 47 5 Q39 12 32 7 Q25 15 15 9 Q3 15 -8 10 Q-19 13 -29 7 Q-40 11 -48 4Z','#ffadcd','#942853')
    o(-13,-34,14,8,'#d64287','');o(25,-23,9,6,'#d64287','')
    line('M-38 -21 Q-35 -32 -27 -35','#ffeaf7',3.6)
    for(const x of [-10,12])o(x,-10,2.3,blink?.55:3.9,'#862956','')
    line(wear?'M-4 -3 Q2 -10 8 -3':'M-3 -7 Q2 -1 6 -7','#862956',2)
    if(wear) bandage(g,-18,-31,.9,.32)
    if(tired) sweat(g,32,-15,t,.85)
  }else if(['sandy','sandy_lasso','sandy_karate','sandy_lab'].includes(id)){
    const cowgirl=id==='sandy_lasso',karate=id==='sandy_karate',scientist=id==='sandy_lab'
    const coat=cowgirl?'#f2bc74':paper, fur='#b87a4c'
    pose(-14,-80,.094*Math.sin(t*3)+.122*a,()=>{
      p('M0 0 Q-25 0 -33 -37 C-70 -107 -111 -17 -62 1 Q-78 -29 -61 -31 Q-68 20 0 19Z',fur)
      line('M-32 -22Q-24 9 -5 7M-49 -20Q-45 15 -7 12M-78 -18Q-81 -50 -59 -49','#854936',1.84)
    })
    for(const side of [-1,1]) pose(0,0,0,()=>{
      g.scale(side,1)
      p('M8 -66L10 -14L29 -12L26 -66Z',coat)
      p('M6 -30L33 -29L34 -16 Q53 -13 45 -3L6 -3Z',cowgirl?'#9b6238':silver)
      p('M6 -7L46 -6 L46 -1L6 0Z',cowgirl?'#713f28':'#6b7274',ink,1.45)
      o(21,-23,4.7,4.1,cowgirl?gold:'#ea5647',ink,1.22)
      line('M11 -14L32 -15',paper,1.7)
    })
    g.translate(0,-2*sway+2*a)
    for(const s of [-1,1]) pose(0,0,0,()=>{
      g.scale(s,1)
      if(karate){
        pose(29,-97,s===1?-.69-a*.79:-.6+a*.53,()=>{
          limb('M0 0Q17 28 30 8',paper,16)
          line('M4 17L15 6M11 23L20 11','#d94438',2.5)
          g.translate(32,5)
          p('M-16 18L-23 -1Q-33 -8 -22 -17L-18 -15L-16 -33Q-12 -42 -6 -35Q-1 -45 6 -36Q14 -41 15 -32Q25 -32 22 -19L18 5L14 19Z','#7fcd42','#2d3518',2.4)
          line('M-6 -35L-7 -24 M6 -36L5 -23 M15 -32L14 -21 M-18 -15Q-8 -22 -5 -7','#3b591b',1.8)
          p('M-17 8L18 5L16 21L-14 23Z','#569d27','#2d3518',1.8)
          line('M-11 13L12 11','#b6df5a',2.8)
        })
        return
      }
      const wave=cowgirl?s<0:s>0
      pose(25,-98,wave?-2.17-.21*Math.sin(4*t)+a*.815:-.56-.057*sway,()=>{
        p('M-9 -6 Q10 -9 12 12 L13 43 L-6 45 Q-13 21 -9 -6Z',coat)
        line('M-7 36L13 34 M-9 12 L10 9',cowgirl?'#a6602f':'#db5446',2.65)
        p('M-5 38 Q-9 42 -7 46 C-19 52 -14 60 -5 54 C-3 65 3 65 6 60 C11 65 16 62 15 56 Q21 47 12 37Z',coat,ink,1.93)
        line('M6 60L5 55 M15 56L13 50','#9e8463',1.35)
        if(s>0&&scientist)pose(2,55,2.17+.21*Math.sin(4*t)-a*.815,()=>{
          p('M-12 -7H20L32 -17V10L18 4H-11Z','#60cabd',dark,2)
          p('M-15 -12L9 -13V4L-14 3Z','#647799',dark,2)
          for(const x of [-9,-3,3])line('M'+x+' -9v9','#98fecd',2)
          o(34,-3,4,12,'#89f4e4',ink,2)
        })
        if(s>0&&cowgirl)pose(4,52,-1.95+a*1.04+.061*sway,()=>{
          line('M0 0 Q4 11 28 6','#673615',5)
          o(24,36,31,35,'','#7f4727',6)
          o(24,36,31,35,'','#edac59',3)
        })
      })
    })
    p('M-24 -110 Q-28 -95 -31 -60 Q-1 -46 31 -60 L25 -110Z',coat)
    if(wear) rip(g,-14,-76,fur,.8)
    line('M1 -99 Q-1 -88 1 -77 L0 -56','#74787c',1.72)
    p('M-2 -86L1 -95L5 -86Z',silver,ink,1)
    p('M9 -92H24V-75L10 -74Z','#ffcd3f','#885537',1.4)
    o(17,-82,4.3,5.4,'#a66126','#684625',1.11)
    line('M12 -85H21 M17 -87L19 -90','#673a25',2.05)
    p('M-32 -110L-31 -99Q2 -91 31 -99L32 -110Z','#b6bfc3')
    for(let i=-2;i<=2;i++)o(i*12,-100-i*i*.79,1.62,1.63,'#65727b','')
    o(-25,-160,11,12,fur);o(23,-162,11,12,fur)
    o(-24,-159,7.4,8.1,'#f2b480','');o(22,-160,7.4,8.1,'#f2b480','')
    o(0,-140,34,33,fur)
    p('M-24 -136 Q-33 -116 -9 -111 Q20 -100 34 -127 Q29 -138 14 -137 Q-12 -133 -24 -136Z','#f3d5a4','')
    eyes(6,-146,11,true)
    if(scientist){
      line('M-35 -149H-17M26 -149H35','#475773',6)
      for(const x of [-7,19]){
        o(x,-146,13.8,13,'#31cdec47','#344968',3)
        line('M'+(x-8)+' -145l6 -7','#f0ffff',2.4)
      }
    }
    o(7,-131,6,4,'#e17286',ink,1.39)
    smile(6,-123,1.07)
    p('M1 -125H13V-118H1Z',paper,ink,1.16)
    line('M7 -124V-119',ink,.95)
    for(const x of [-16,27])o(x,-128,5,2.7,'#f38670','')
    if(!cowgirl){
      o(0,-146,52,52,'#d6f5ff29','#647582',2.5)
      p('M30 -180Q50 -162 45 -139 Q42 -164 30 -180Z','#ffffffcf','')
      o(44,-132,2.2,3.2,paper,'')
      if(tired) fracture(g,-34,-138,.74,-.8)
      for(let i=0;i<5;i++)o(-29+Math.cos(i*1.257)*10,-181+Math.sin(i*1.257)*10,8.7,8.6,'#f686b5','#923957',1.6)
      o(-29,-181,6,6,'#ffde4e')
    }else{
      p('M-51 -170Q-36 -166 -27 -171Q-31 -193 -21 -202L25 -204L31 -174Q44 -170 51 -177Q52 -154 3 -156Q-42 -153 -51 -170Z','#ae724f')
      p('M-28 -180 Q-8 -174 29 -181 L31 -171 Q4 -164 -27 -171Z','#8d352b',ink,1.36)
      p('M0 -184L3 -178 L10 -177 L5 -172 L7 -165 L0 -169 L-7 -165 L-5 -172 L-10 -177 L-3 -178Z',gold,ink,1.12)
      if(tired) {
        bandage(g,-21,-127,.72)
        sweat(g,-34,-144,t,.93)
      }
    }
  }else{
    const puff=id==='puff',skin=puff?'#edc89d':'#acb2bd'
    const hair='#f69346',dress=puff?'#28559b':'#e8619c'
    for(const s of [-1,1])pose(0,0,0,()=>{
      g.scale(s,1)
      limb('M16 -42 L17 -8',skin,10)
      p('M10 -12 Q13 -15 22 -11 Q39 -13 35 -2 Q20 2 8 -2Z',puff?'#283764':'#fbf2e7',ink,1.93)
      if(!puff)line('M10 -5H34 M20 -9L23 -6','#e47899',2.13)
    })
    g.translate(0,-2*sway-4*a)
    if(puff){
      for(const side of [-1,1])pose(0,0,0,()=>{
        g.scale(side,1)
        pose(44,-84,-.65+.19*sway-a*.74,()=>{
          p('M-7 1 Q-4 -19 11 -18 Q26 -14 24 9 L22 21 Q18 29 10 22 L4 18 Q0 14 -7 1Z',skin,ink,1.82)
          line('M13 22L12 4M20 18L17 1','#b77b54',1.55)
        })
      })
      p('M-42 -82 Q-48 -59 -49 -36 Q-22 -22 1 -26 Q36 -24 48 -38 L39 -88Z',dress)
      line('M-45 -42 Q-9 -23 44 -43',paper,4.2)
      line('M-25 -53 L-28 -41 M-14 -51 L-15 -39 M18 -53 L19 -40 M33 -57 L35 -46','#1a3276',1.33)
      if(wear) rip(g,-24,-44,skin,1.08,.28)
      g.scale(1+.131*a,1+.046*a)
      o(0,-101,53,52,skin,ink,2.09)
      p('M-42 -102 C-24 -88 14 -109 44 -105 Q40 -62 3 -54 Q-34 -56 -42 -102Z','#ffe0af','')
      for(let i=-3;i<=3;i++){
        const x=i*13.1,y=-145+.99*i*i
        o(x,y,12.9,15.5,hair,'#864323',1.86)
      }
      p('M-45 -119 C-44 -163 43 -164 44 -118 Q29 -132 19 -122 Q3 -133 -11 -123 Q-21 -132 -45 -119Z',hair,'#8b4428',1.68)
      p('M-22 -154 L-25 -175 Q4 -186 25 -174 L22 -154 Q1 -149 -22 -154Z','#305899',ink,1.86)
      o(1,-175,26,6.8,'#3977ae')
      p('M-22 -157 Q3 -160 23 -156 Q46 -148 14 -146 Q-13 -145 -22 -157Z','#23365c',ink,1.4)
      o(5,-165,7,6.5,'#ffbf3f','#7a4922',1.53)
      line('M5 -169V-162 M2 -167H8 M1 -164 Q5 -160 9 -164','#7e4926',1.31)
      eyes(6,-114,13.7,true)
      p('M-6 -90 Q-3 -97 7 -93 Q14 -98 20 -91 Q14 -81 7 -82 Q1 -83 -6 -90Z','#e84a4e','#842627',1.59)
      line('M-3 -90 Q6 -88 17 -91','#98242c',1.03)
      for(const s of [-1,1]){
        o(4+31*s,-96,7.5,3.5,'#f08b78','')
        for(let i=0;i<3;i++)o(3+(33+i*4)*s,-110+i%2*5,1.61,1.96,'#ae754d','')
      }
      if(wear) sweat(g,-44,-119,t,.95)
      if(tired) bandage(g,-25,-92,.85)
      p('M0 -66 L-25 -78 Q-35 -73 -26 -50 L0 -60 L24 -49 Q32 -60 27 -78Z','#3764ba','#253657',1.85)
      o(1,-64,8.1,7.4,'#e64b3f',ink,1.6)
    }else{
      p('M-28 -97 L30 -97 L28 -62 L41 -31 Q9 -23 -40 -31 L-29 -60Z',dress)
      line('M-32 -43 Q0 -36 35 -43','#feb4cf',3.2)
      p('M-8 -56V-82H5 Q21 -80 14 -68 Q12 -64 -1 -65V-56Z',paper,'#b93f79',1.37)
      o(4,-74,4,3.7,dress,'')
      if(wear) rip(g,12,-44,skin,.94)
      for(const s of [-1,1])pose(0,0,0,()=>{
        g.scale(s,1)
        if(id==='pearl_cheer'){
          pose(26,-81,-1.86-.33*Math.cos(5*t+s)-.62*a,()=>{
            limb('M0 0Q6 12 4 37',skin,12)
            g.translate(4,42)
            for(let j=0;j<13;j++){
              g.rotate(Math.PI*2/13)
              p('M-3 0L-11 -19L-5 -16L-2 -26L4 -19L7 -24L3 0Z',j%2?'#ffde53':'#ff5899','#82244b',1.4)
            }
            o(0,0,8,7,'#fff4cf','#d8487c',1.7)
          })
          return
        }
        pose(26,-81,s<0?-.61+a*.41:-1.56-a*.79+sway*.09,()=>{
          p('M-2 -10 Q17 -15 18 0 Q10 8 -3 9Z',dress)
          p('M9 3 Q23 -6 23 12 L18 31 Q14 40 5 37 Q2 18 9 3Z',skin,ink,1.53)
          if(s>0){
            limb('M10 24L19 57','#5b476d',5.23)
            o(20,59,9.1,9.4,'#646380')
            line('M12 56L28 53','#fee27c',2.25)
            o(14,34,9,8,skin,ink,1.47)
          }
        })
      })
      pose(0,-105,-a*.112,()=>{
        p('M-14 -53 C-22 -99 26 -90 15 -69 Q20 -54 8 -50 Q1 -69 -14 -53Z','#ffbd3e')
        p('M-6 -59 Q-30 -82 -30 -62 Q-29 -47 -5 -54 Q18 -42 18 -60 Q16 -73 -6 -59Z','#ff6eac','#923047',1.73)
        o(-5,-56,5,6,'#e44288','#963d63',1.3)
        p('M-45 7 Q-57 -7 -49 -47 Q-43 -57 33 -48 Q48 -45 45 -2 Q10 19 -45 7Z',skin,ink,2.01)
        p('M-41 -8 C-59 -4 -46 11 -34 13 Q20 26 53 10 Q65 1 47 -7 Q29 -13 -41 -8Z','#c3c9d2',ink,1.73)
        eyes(10,-25,12.4,true)
        for(const x of [-19,39])o(x,-10,6.6,3.2,'#ef91a7','')
        if(wear || hurt>.3) line('M-3 3Q18 -7 33 4',dark,2.2)
        else {
          p('M-5 -5 Q15 -2 35 -8 Q12 18 -5 -5Z',paper,ink,1.61)
          line('M1 -1 Q16 1 27 -3 M6 -4V1 M15 -3V3 M22 -4V1','#865b73',1.16)
        }
        if(wear) bandage(g,-31,-20,.81)
        if(tired) sweat(g,40,-29,t,.93)
        p('M8 -5 Q11 -12 16 -8 Q22 -12 25 -7 Q17 -2 8 -5Z','#ed5285','#92364c',1.23)
      })
    }
  }
  g.restore()
}
