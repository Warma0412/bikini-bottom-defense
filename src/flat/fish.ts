import { bandage, fracture, rip, smoke, sweat, type Wear } from './wear'

// Original ink paths. All characters face left; their baseline is y = 0.
// Only static outlines go in this cache. Joints and fins move in local frames.
const outlines = new Map<string, Path2D>()
const ink = '#352714'
const tau = Math.PI * 2
function pen(g: CanvasRenderingContext2D, wear:Wear=0, armor:Wear=0) {
  g.lineJoin = g.lineCap = 'round'
  function paint(path: Path2D, color: string, width: number, edge: string) {
    if (color) { g.fillStyle = color; g.fill(path) }
    if (width) { g.strokeStyle = edge; g.lineWidth = width; g.stroke(path) }
  }
  function p(d: string, color = '', width = 1.65, edge = ink) {
    let path = outlines.get(d)
    if (!path) { path = new Path2D(d); outlines.set(d, path) }
    paint(path, color, width, edge)
  }
  function o(x: number, y: number, rx: number, ry: number, color: string, width = 1.4, tilt = 0, edge = ink) {
    const path = new Path2D()
    path.ellipse(x, y, rx, ry, tilt, 0, tau)
    paint(path, color, width, edge)
  }
  function line(d: string, width = 1, color = ink) { p(d, '', width, color) }
  return {g,p,o,line,wear,armor}
}
type Pen = ReturnType<typeof pen>

export function drawBike(g: CanvasRenderingContext2D, t: number, rolling: boolean) {
  g.save()
  const {p,o,line} = pen(g)
  if (rolling) { g.translate(2, -4 * Math.abs(Math.sin(t*18))); g.rotate(.17) }
  p('M-14 -127L-4 -92L3 -93L-6 -128Z','#e1e6de',2,'#101d24')
  p('M-16 -126L-6 -96L-4 -97L-12 -126Z','#94b0b9',0)
  p('M-10 -108Q-6 -114 2 -112Q9 -109 4 -104L0 -102L6 -80L-3 -77L-8 -101Q-13 -102 -10 -108Z','#76bad2',2,'#112a32')
  line('M-7 -102Q-1 -106 4 -105M-6 -109L-1 -110',1.5,'#e9fcfb')
  p('M-47 -134Q-45 -149 -25 -144Q-10 -139 4 -144C23 -150 26 -133 9 -128Q-10 -120 -37 -125Q-49 -127 -47 -134Z','#283634',2.3,'#100f0a')
  p('M-46 -133Q-21 -127 18 -137Q17 -129 0 -127Q-47 -120 -46 -133','#162524',0)
  line('M-41 -139Q-37 -144 -27 -142',1.7,'#697571')
  p('M-7 -46L-10 -74C-10 -91 11 -92 13 -78L19 -47L12 -44L7 -75Q3 -84 -3 -76L-1 -48Z','#2692b6',2.1,'#12232c')
  line('M-7 -51L-8 -74Q-8 -84 1 -84M10 -76L15 -53',1.7,'#a5f3f6')
  g.translate(3,-42)
  g.rotate(rolling ? t * 23 : .4 + Math.sin(t*1.6)*.035)
  for(let i=0;i<5;i++) {
    p('M-5 -4C-14 -17 -11 -37 -2 -39C8 -42 12 -27 5 -6Z','#edaf3d',1.8)
    p('M-8 -29Q-10 -16 -4 -5L1 -8Q-6 -19 -8 -29','#c58529',0)
    line('M-3 -35Q3 -40 6 -30M5 -26L5 -24',1.6,'#ffe899')
    g.rotate(tau/5)
  }
  o(0,0,11,10,'#d18821',1.8)
  o(0,0,4,4,'#865120')
  o(-3,-6,4,1.3,'#ffe59e',0,-.4)
  g.restore()
}

const skins = {
  anchovy: ['#99935a','#bbb57f','#6b663d','#513417'],
  bucket_anchovy: ['#898c69','#b4b799','#5d604d','#664833'],
  speedy_anchovy: ['#6f9d87','#a2c3a1','#496e68','#31434a'],
}
type Skin = keyof typeof skins

// Both knees tuck during the forward swing. The frayed hems, holes and
// shoes stay attached to the lower leg rather than sliding over the ground.
function leg({g,p,line,wear}:Pen, hip: number, stride:number, lift:number, bob:number, skin:string[], front:boolean) {
  const [body,light,shade,pants] = skin
  const foot = stride * 17 + (front ? 16 : -14)
  const bend = -12 - lift*9
  const knee = (foot + hip) / 2 + bend
  const kneeY = -48 - lift*8 + bob
  const ankleY = -12 - lift*15
  g.save()
  g.translate(foot,ankleY)
  g.rotate(-.14*stride)
  p('M-7 -13L-6 0C-13 -1 -37 6 -35 10C-34 14 -8 11 4 9Q12 7 6 -8L5 -14Z',front?light:body,1.6)
  line('M-30 9L-11 5M-22 9L-8 6M-6 2L1 5',.9,shade)
  g.restore()
  // A continuous silhouette through both segments keeps bent knees soft.
  g.save()
  const middle = (foot+knee)/2, midY=(ankleY+kneeY)/2
  g.beginPath()
  g.moveTo(hip-11,-91+bob)
  g.quadraticCurveTo(hip-10,-80+bob,knee-8,kneeY-6)
  g.quadraticCurveTo(knee-13,kneeY,knee-8,kneeY+7)
  g.lineTo(middle-9,midY-3)
  g.lineTo(middle-11,midY+3)
  g.lineTo(middle-7,midY+1)
  for (const [offset,height] of [[-8,-1],[-5,-4],[-3,0],[0,-3],[5,0],[6,-5],[9,-4]]) {
    g.lineTo(foot+offset,ankleY+height)
  }
  g.lineTo(middle+7,midY+1)
  g.lineTo(middle+11,midY+3)
  g.lineTo(middle+8,midY-2)
  g.lineTo(knee+9,kneeY)
  g.quadraticCurveTo(hip+11,-76+bob,hip+11,-92+bob)
  g.fillStyle=pants
  g.fill()
  g.strokeStyle=ink
  g.lineWidth=1.75
  g.stroke()
  g.translate(knee,kneeY)
  g.rotate(-Math.atan2(foot-knee,ankleY-kneeY))
  g.scale(1, Math.hypot(foot-knee,ankleY-kneeY)/36)
  if (wear && (front || wear===2)) {
    // The same ankle transform animates the exposed shin and the frayed cuff.
    p('M-8 -2 L-3 1 L1 -6 L3 -1 L8 -3 L5 34 L-6 33Z',front?light:body,1.4)
    line('M-8 2L-5 7 M5 1L6 10 M-4 13L-3 28',1.55,shade)
  } else if (front) p('M-6 -4L-3 -2L1 -5L0 1L4 4L0 8L-4 15L-4 8L-8 9L-6 3Z',light,1.05)
  else p('M-5 1L-3 4L1 1L0 8L-3 12L-5 9Z',body,1)
  if (!wear || (!front && wear===1)) line('M-6 18L-6 25M3 7L4 16L6 16M-1 27L0 32',1,'#211608')
  g.restore()
}

function face({g,p,o,line,wear}:Pen, skin:string[], bite:number, hurt:number) {
  const [body,light,shade] = skin
  g.save()
  g.translate(-25,-201)
  if (hurt>.35) {
    line('M-21 -5L-10 0L-21 5M10 -5L-3 0L10 5',3.4,'#241d11')
    line('M-19 8Q-13 11 -10 7M-2 7Q2 11 8 10',1,shade)
  } else {
    for(let i=0; i<2; i++) {
      g.save()
      g.translate(i ? 5 : -11,i ? 0 : 1)
      if (!i) g.scale(.76,.89)
      o(1,3,15,15,'#72516e80',0,-.16)
      if (wear===2) {
        o(0,1,11,12,'#f9f1cc',2,.1,'#58344a')
        line('M6 -2 C10 9 -8 10 -6 0 C-6 -7 4 -6 2 1 L0 2',2.3,'#533141')
        line('M-9 12 Q-2 19 8 13',1.6,shade)
        g.restore()
        continue
      }
      o(0,1,11,12,'#80577b',1.4,.1,'#442538')
      p('M-11 0Q-3 -5 11 1Q7 8 -2 8Q-10 8 -11 0Z','#f9edd0',1.1)
      o(-5,2,2.7,3.8,'#20151b',0)
      p('M-11 -1Q-8 -12 0 -12Q10 -12 11 1Q-2 -4 -11 -1Z','#976b8c',1.2)
      p('M-11 5Q-6 0 10 4Q8 12 0 12Q-10 11 -11 5Z','#6a4669',1,'#542e4a')
      line('M-8 6Q0 4 6 6',.85,'#a07691')
      line('M-11 -6Q-6 -13 4 -14L7 -18',2.15)
      g.restore()
    }
  }
  line('M-11 11L-12 14M-6 11L-5 14',1.6)
  g.translate(-4-8*bite,24)
  g.scale(1+.16*bite,1 + .8*bite+.26*wear)
  p('M-12 0Q-7 -9 8 -7Q22 -4 26 7Q27 12 18 8Q8 4 -8 7Q-14 8 -12 0Z',shade,1.3)
  p('M-10 1Q-5 -5 7 -4Q17 -3 20 5Q10 2 -8 5Z','#49231b',1.1)
  p('M-5 4Q4 -1 12 3Q5 5 -5 4','#9a5741',0)
  line('M-9 9Q0 6 9 9M20 11Q24 13 27 11',.95,shade)
  if (bite > .15) {
    p('M-10 0L-5 -2L-4 2L-8 2Z M-4 -2L1 -3L0 1L-3 1Z',light,1)
    p('M-15 4Q-16 -2 -10 -2L-9 4Z',body,.9)
  }
  g.restore()
}

function bucket({g,p,o,line,armor}:Pen) {
  p('M-50 -221L-46 -270Q-18 -284 11 -273L20 -229L19 -220Q-14 -212 -50 -221Z','#8fa4ad',2.1)
  p('M-45 -269L-38 -267L-40 -223L-49 -226ZM6 -270L11 -271L20 -226L3 -223Z','#596c7c',0)
  p('M-34 -266L-17 -265L-18 -224L-35 -225Z','#b9cdd0',0)
  o(-17,-271,29,6,'#91a2a9',1.35)
  line('M-39 -272Q-21 -276 -9 -274M-34 -256L-32 -260M-35 -247L-28 -258',2,'#e1e4da')
  p('M-53 -228Q-14 -222 20 -230L22 -221Q-11 -214 -53 -219Z','#adbdbe',1.7)
  line('M-46 -221Q-52 -201 -38 -187C-15 -169 15 -200 8 -243',2.4,'#423a30')
  o(8,-243,4,4,'#94a3a7')
  // Branded helmets worn by the customers under Plankton’s control.
  p('M-44 -259L-2 -258L0 -232L-43 -231Z','#f8ebc4',1.3)
  line('M-38 -247L-41 -247L-41 -255L-37 -255M-34 -255L-34 -247M-29 -255L-29 -247M-34 -251L-29 -251M-25 -255L-25 -248Q-22 -246 -20 -248L-20 -255M-16 -247L-16 -255L-12 -250L-8 -255L-7 -247',2.5,'#bd3229')
  line('M-39 -235Q-21 -237 -5 -235M-38 -241L-6 -241',2.5,'#a54f44')
  o(-19,-222,6.7,5.7,'#ef3727',1.1)
  o(-21,-224,2.4,1.7,'#fff2b1',0)
  if(armor) fracture(g,-11,-247,1.22)
  if(armor===2) {
    p('M-46 -270 L-36 -262 L-29 -264 L-26 -254 L-35 -242 L-47 -249Z','#485068',1.8)
    line('M-34 -245 L-38 -236 L-30 -233 L-35 -223',2.7,'#2b3141')
  }
}

function fish(b:Pen, id:Skin, t:number, attack:number, hurt:number, shield:boolean, stopped:boolean) {
  const {g,p,o,line,wear,armor} = b
  const skin=skins[id], [body,light,shade,pants] = skin
  const fast = id==='speedy_anchovy'
  const phase = t*(fast?9:4.8)
  const stride = stopped ? 0 : Math.sin(phase)
  const bob = stopped ? Math.sin(t*3)*1.7 : -3*Math.abs(Math.cos(phase))
  if (fast) g.scale(.88,.91)
  if (id==='bucket_anchovy' && shield) g.scale(1.05,.94)
  leg(b,-11,-stride,stopped?0:Math.max(0,Math.cos(phase)),bob,skin,false)
  leg(b,22,stride,stopped?0:Math.max(0,-Math.cos(phase)),bob,skin,true)
  g.translate(0,bob)
  p('M-21 -114Q-24 -93 -22 -86L-3 -79Q2 -74 10 -77L33 -83Q39 -99 33 -116Z',pants,0)
  line('M-21 -114Q-23 -96 -22 -85M-4 -79Q1 -74 9 -77M33 -115Q38 -99 32 -83',1.75)
  line('M-2 -100Q-2 -85 5 -84L3 -100M23 -93L30 -85',1.15)
  g.translate(3,-106)
  g.rotate((fast?-.16:0) - attack*.23 + .26*hurt - stride*.032 - wear*.074)
  g.translate(-3,106)
  // Far arm and the little ribbed dorsal fin.
  g.save()
  g.translate(-17,-173)
  g.rotate(.075*stride + .26*attack - wear*.3)
  p('M1 3Q-29 30 -43 19C-68 3 -93 12 -89 34Q-86 40 -82 34Q-74 19 -59 24Q-30 36 7 14Z',body,1.55)
  line('M-87 31Q-79 12 -56 20M-61 20Q-50 18 -45 23M-44 23Q-24 30 -4 11',1,shade)
  g.restore()
  p('M-6 -234C23 -227 40 -204 39 -180L35 -179L40 -174Q40 -144 32 -129L13 -153Z',light,1.65)
  line('M9 -219L18 -220M15 -210L26 -211M18 -199L32 -201M22 -189L35 -190M24 -178L34 -178M25 -167L36 -168M27 -156L34 -156',1,shade)
  p('M-20 -108C-20 -145 -43 -163 -40 -196C-39 -218 -27 -244 -11 -242C15 -241 31 -181 34 -114Q19 -103 -20 -108Z',body,1.8)
  p('M-35 -209Q-9 -268 12 -209C19 -179 20 -131 6 -113Q21 -114 32 -118C30 -168 14 -242 -11 -240Q-26 -239 -35 -209',shade+'79',0)
  line('M-29 -218Q-21 -232 -14 -233M-34 -207L-32 -212',2,light)
  line('M12 -196Q21 -184 14 -174M11 -182Q15 -187 9 -193M-23 -157L-19 -145M-17 -159Q-17 -147 -11 -140M-11 -153L-7 -145M-15 -131L-13 -125M11 -127Q19 -135 16 -142',1.05,shade)
  o(17,-156,2.6,4,shade+'9b',0,-.25)
  o(23,-134,2.4,3.6,shade+'aa',0)
  if (fast) {
    p('M14 -219Q38 -217 55 -231L47 -211L63 -209Q52 -196 17 -202Z','#c45247',1.45)
    p('M-38 -218Q-19 -214 18 -220L22 -206Q-8 -201 -41 -208Z','#df7250',1.5)
    line('M-36 -213Q-21 -208 16 -214',2.7,'#f5d397')
  }
  face(b,skin,attack,hurt)
  if (wear) bandage(g,6,-163,1.04)
  if (wear===2) sweat(g,17,-204,t,1.31)
  if (id==='bucket_anchovy' && shield) {
    g.save()
    if (armor) {
      g.translate(-12,-217)
      g.rotate(-armor*.105)
      g.translate(12,217)
    }
    bucket(b)
    g.restore()
  }
  p('M-21 -113Q5 -105 34 -119L35 -108Q4 -96 -21 -105Z','#251d14',1.5)
  p('M-10 -110L3 -110L4 -102L-10 -102Z','#999884',1.3)
  line('M-8 -108L-7 -104M20 -111L21 -104',1.25,'#5e5444')
  if (hurt>.27) {
    p('M11 -142C23 -167 -15 -190 4 -208Q10 -212 8 -202C-3 -191 31 -168 17 -141Q14 -136 11 -142Z',light,1.7)
    line('M14 -148Q21 -166 3 -187',1.05,shade)
  } else {
    g.save()
    g.translate(14,-154)
    g.rotate(-.09*stride+.27*attack-wear*.17)
    p('M1 1C-8 -7 -18 30 -39 28Q-91 29 -84 57Q-81 63 -77 57C-75 34 -56 41 -34 39Q-17 39 2 5',light,1.5)
    line('M-81 55Q-79 30 -50 35C-25 39 -17 27 -4 9M-65 33L-46 32M-78 39L-71 35',1.05,shade)
    g.restore()
  }
}

// Adapted from the original project’s Godot enemy art. Saved game IDs still
// describe the old mechanics, so the dispatch at the end separates art and AI.
const white='#fffbed', black='#201d25'
function glass({o,line}:Pen,r:number){
  o(0,0,r,r,'#b3f0ff21',1.45,0,'#70b1bf')
  o(-1,-1,r-2,r-2,'',1.9,0,'#ecffffb7')
  line('M-52 -20Q-46 -39 -25 -49M-19 -51L-14 -52',5.8,'#fffdf7d4')
  line('M31 46Q41 41 47 30',3.3,'#fff7fcaa')
}

function copepod(b:Pen,t:number,a:number,h:number,relative=0,flying=false){
  const {g,p,o,line,wear}=b
  const hue=['#4eaa94','#8da554','#4c9c99'][relative]
  const dark=['#328679','#65803d','#357573'][relative]
  const step=Math.sin(t*10+relative*2)
  const bob=-4*Math.abs(step)
  if(!flying)for(const s of [-1,1]){
    g.save();g.translate(s*8,-25)
    g.rotate(s*step*.33)
    g.scale(1,1-.35*Math.max(0,s*step))
    p('M-5 -5L-3 22Q0 28 3 22L4 -5Z',hue,2)
    g.restore()
  }
  g.translate(-8*a,flying?0:bob)
  g.rotate(-.055+.045*step-.06*a)
  for(const s of [-1,1]){
    g.save();g.translate(s*5,-87);g.scale(s,1);g.rotate(.07*Math.sin(t*3+s)+.2*h+wear*(s===1?.6:.21))
    line('M0 1Q5 -27 27 -48M5 -16L2 -24M11 -25L8 -35M18 -37L16 -45M6 -16L14 -19M11 -27L22 -28M18 -37L27 -39',2.5,black)
    g.restore()
  }
  g.save();g.translate(-17,-39);g.rotate(.72*a+.21*step)
  p('M1 -3Q-16 0 -28 -12Q-35 -15 -32 -7Q-21 5 -3 4L6 1',dark,1.7)
  g.restore()
  p('M-23 -70C-23 -104 22 -105 24 -72L25 -40C23 -9 -20 -3 -24 -37Z',hue,1.95)
  p('M8 -92Q19 -87 17 -58Q24 -18 -12 -20C6 -10 26 -24 24 -48C23 -69 27 -84 8 -92',dark,0)
  line('M-17 -81Q-13 -88 -5 -89',2.8,'#9edcd1')
  g.save();g.translate(-6,-65)
  if(h>.35||t%3.6>3.48)line('M-15 1Q-3 -9 13 0',3.5)
  else {
    o(0,0,15.7,19.5,'#f6e897',1.75)
    o(-5,-1,6.3-wear,10.4-wear,'#cb3123',1.15)
    o(-7,-6,2.3,2.6,white,0)
    p('M-15 -7Q-7 -29 11 -14L-4 -7Z',hue,1.3)
  }
  p(wear?'M-20 -16 Q-7 -33 15 -11 Q-11 -22 -20 -11Z':'M-20 -18L-8 -13Q-1 -18 16 -23Q11 -13 -8 -7Q-16 -9 -20 -18Z',black,1.3)
  g.restore()
  g.save();g.translate(-5,-39);g.scale(1,1+.52*a)
  if(wear){
    p('M-12 6 Q-4 -10 13 3 L15 9 Q5 5 -12 10Z','#581f27',1.6)
  }else{
    p('M-13 -1Q1 2 16 -7Q12 13 -3 12Q-13 9 -13 -1Z','#581f27',1.4)
    p('M-12 0Q0 3 15 -6L11 0Q-2 7 -11 3Z',white,.8)
    p('M-8 9Q-3 4 -1 7Q4 4 7 7Q-1 13 -8 9','#f78784',0)
  }
  g.restore()
  if(relative===1){
    p('M-22 -41Q-18 -23 -4 -25Q13 -28 17 -43Q25 -24 -4 -15L-10 -20L-16 -18Q-23 -26 -22 -41Z','#a57b51')
    p('M-22 -39Q-17 -46 -4 -44Q10 -49 14 -41Q5 -38 -4 -42Q-14 -37 -22 -39Z','#b97e4b')
  }else if(relative===2){
    p('M-21 -84L-22 -97L-14 -105L2 -103L11 -108L18 -103L20 -84Z','#c2793f')
    p('M-36 -86C-22 -94 27 -91 38 -86Q15 -79 -36 -86Z','#dda14c')
  }
  g.save();g.translate(19,-40);g.rotate(.15*step+.93*a+.34*wear)
  p('M1 -5Q15 -10 13 -27Q18 -34 20 -30Q24 -10 12 -3Q4 4 0 2',hue,1.9)
  g.restore()
  if(wear) sweat(g,17,-72,t,.86)
  if(wear===2) bandage(g,7,-40,.79,.59)
}

function plankton(b:Pen,id:string,t:number,a:number,h:number,shield:boolean){
  const {g,p,line,o}=b
  if(id==='plankton_family'){
    for(const [x,y,s,relative] of [[-44,-46,.73,1],[50,-33,.77,2],[0,0,.88,0]]){
      g.save();g.translate(x,y);g.scale(s,s)
      copepod(b,t,a,h,relative);g.restore()
    }
  }else if(id==='plankton_scout'){
    g.translate(-a*6,-9+Math.sin(t*3)*3)
    if(b.wear) g.rotate(b.wear*(.04+Math.sin(t*5)*.036))
    g.save();g.scale(1.08,1)
    o(0,-39,63,14,'#4a5370',2.4)
    o(0,-41,48,10,'#23283f',1.3)
    g.restore()
    g.save();g.translate(-2,-18);g.scale(.96,.88)
    copepod(b,t,a,h,0,true);g.restore()
    g.save();g.translate(0,-73)
    if(shield) {
      // The dome extends below the rim, which hides its lower half.
      p('M-62 38Q-67 -80 0 -80Q68 -80 62 38Z','#b3f0ff21',1.7,'#6bb5c9')
      line('M-60 36Q-63 -78 0 -78Q66 -78 60 36',2.2,'#e0fffeaa')
      line('M-53 -5Q-51 -35 -39 -51M-33 -59L-28 -63',5.5,'#fffdf8ce')
      line('M55 5Q55 19 54 24',2.7,'#e6fffdcb')
      if(b.armor) fracture(g,31,-36,1.17,.18)
      if(b.armor===2) fracture(g,-36,-17,.98,-.88)
    }
    g.restore()
    p('M-62 -37Q-54 -5 -7 -2Q37 1 62 -34Z','#51536b',2.1)
    o(-4,-10,30,5,'#a9e4ef',1.8)
    o(-4,-10,24,3,'#f6ffff',0)
    p('M-68 -42Q-44 -28 68 -42L65 -39Q-48 -24 -68 -39Z','#bbdeee',1.3)
    p('M-68 -40Q-47 -20 68 -40L79 -28C69 -12 -65 -9 -80 -30Z','#93a9bc',1.9)
    p('M-78 -30Q12 -13 78 -31Q64 -13 -63 -22Z','#65718a',0)
    line('M-65 -37Q-30 -24 56 -36',2.4,'#e1f6fc')
    for(let i=-2;i<=2;i++){
      const x=i*31,y=-24-i*i*1.4
      const color=b.wear===2?(Math.sin(t*9)>.2?'#ff3b21':'#582037'):Math.sin(i+t*5)>0?'#ff7759':'#ffda66'
      o(x,y,5.4,4.2,color,1.6)
      o(x-1,y-1.4,2,1.1,white,0)
    }
    if(!shield)line('M18 -31L13 -26L18 -24L13 -20M-48 -34L-42 -28L-49 -23',1.8)
    if(b.wear) {
      rip(g,43,-29,'#393240',.91,-.09)
      smoke(g,49,-41,t,b.wear===2?1.77:.99)
    }
    if(b.wear===2) {
      line('M43 -27 Q66 -32 72 -17 L86 -23 M43 -28 Q51 -17 68 -15',5.3,'#382136')
      line('M43 -27 Q66 -32 72 -17 L86 -23 M43 -28 Q51 -17 68 -15',2.5,'#ee8059')
      smoke(g,-47,-37,t,.92)
    }
  }else{
    g.scale(1.03,1.04)
    copepod(b,t,a,h,id==='plankton_cousin'?1:0)
  }
}

function karen(b:Pen,t:number,a:number,h:number,shield:boolean){
  const {g,p,o,line}=b
  const dark='#373749',steel='#78768e'
  for(const x of [-29,11,36]){
    o(x,-8,8,8,dark)
    o(x,-8,4,4,'#b3c3cd')
    g.save();g.translate(x,-8);g.rotate(-8*t)
    line('M-3 -1L3 1',1.8,dark);g.restore()
  }
  p('M-39 -20L20 -26L43 -21L43 -12L-20 -10L-39 -13Z','#8689a1')
  p('M-39 -20L-23 -18L-22 -10L-39 -13Z','#b6c5d4',1)
  line('M-24 -18L42 -21',1.3,dark)
  p('M-3 -67L10 -69L10 -22L-3 -21Z',steel)
  line('M0 -25L0 -64',2.5,'#b7c0d9')
  p('M-6 -65L13 -65L12 -50L-6 -49Z','#54576d')
  g.translate(-9*a,-2*Math.sin(t*6))
  g.rotate(-.045*a+.05*h+.057*b.wear)
  // Hinged antenna, bright green oscilloscope and a wheeled console.
  line('M2 -125L1 -139L23 -146',3.3,dark)
  o(24,-146,4.1,4.1,'#68ecaf')
  p('M-46 -120L27 -130L50 -123L49 -63L25 -59L-46 -60Z','#777b9d',1.9)
  p('M-50 -125L27 -124L28 -58L-49 -60Z','#a1a4bd',1.7)
  line('M-46 -121L22 -121M-46 -120L-45 -69',2.5,'#d7e6ff')
  for(let i=0;i<4;i++)lineBar(g,34+i*3,-110,34+i*3,-95,1.55,dark)
  p('M-40 -114Q-5 -117 17 -113Q21 -94 18 -74Q-9 -71 -40 -75Q-45 -95 -40 -114Z','#162432',1.7)
  g.save()
  g.translate(-12,-94);g.scale(.97,.28+.85*Math.abs(Math.sin(t*5))+.08*a)
  const trace=h>.35?'M-27 -3L-16 -7L-10 14L-1 -15L5 5L15 -15L24 7':'M-27 0L-21 0L-17 -5L-12 3L-5 -11L-1 12L4 -15L10 9L15 -4L19 0L27 0'
  line(trace,4.5,'#32ee8272');line(trace,1.8,h>.35||b.wear===2?'#f4516c':b.wear===1?'#ffbc60':'#76ffa6')
  g.restore()
  line('M-38 -102L-38 -110L-23 -111',1.7,'#ffffff52')
  o(-33,-67,2.9,2.9,'#5eff90',1)
  line('M-22 -67L-7 -67M7 -67L18 -67',2.8,dark)
  if(shield){
    p('M-52 -126L29 -126L52 -123L52 -117L26 -121L-53 -121Z','#d6eeff',1.2)
    p('M-54 -79L-46 -79L-45 -64L-30 -63L-30 -56L-54 -57Z M24 -77L32 -78L32 -56L10 -56L10 -62L24 -63Z','#aaddf3',1.6)
  }else line('M-19 -115L-24 -107L-17 -104L-22 -99',1.5,'#b8e8fb')
  if(b.armor) fracture(g,30,-74,.48+.2*b.armor)
  if(b.wear) fracture(g,4,-89,.78)
  if(b.wear===2) smoke(g,32,-118,t,1.24)
}

function lineBar(g:CanvasRenderingContext2D,x:number,y:number,xx:number,yy:number,w:number,color:string){
  g.beginPath();g.moveTo(x,y);g.lineTo(xx,yy);g.strokeStyle=color;g.lineWidth=w;g.stroke()
}

function jelly(b:Pen,t:number,shield:boolean,swarm=false) {
  const {g,p,o,line,wear} = b
  const s = Math.sin(t*4.8)
  g.translate(0,-73-s*4)
  if (shield) {
    o(0,0,73,75,'#a6e9fb38',2,0,'#809abc')
    o(-2,-2,69,71,'#f6fcea14',2.3,0,'#eeebefd9')
    line('M-57 40Q-42 68 -2 69',5.8,'#f5e4fd9f')
  }
  if(wear) g.rotate(.125*wear)
  for(let i=0;i<5;i++) {
    g.save(); g.translate(-38+i*18,3); g.rotate(-.14+.23*Math.cos(i*3+t*4.8))
    g.scale(.91,(i%2?1:.78)*(1-.14*wear))
    p('M-5 -11C-23 22 14 18 -4 48Q-7 55 2 53C31 24 -6 14 6 -9Z',swarm?'#60bed6':'#ec8eae',1.7,swarm?'#29576b':'#832e5a')
    g.restore()
  }
  g.scale(1+s*.05,1-s*.115-.15*wear)
  p('M-55 7C-61 -78 52 -81 57 3Q44 17 25 7Q4 18 -12 8Q-27 20 -40 9Q-47 15 -55 7Z',swarm?'#78d9ec':'#f3acc2',1.8,swarm?'#29576b':'#7b3156')
  o(15,-41,11,6,swarm?'#279cc4':'#cb568c',1.1,.3,swarm?'#29576b':'#98375d')
  o(37,-20,5,7,swarm?'#279cc4':'#d45e8c',1.05,-.45,swarm?'#29576b':'#98375d')
  o(-24,-36,9,5,swarm?'#279cc4':'#da6996',1.02,-.51,swarm?'#29576b':'#98375d')
  o(-6,-26,12,7,swarm?'#279cc4':'#d35a8f',1,0,swarm?'#29576b':'#98375d')
  line('M-41 -23Q-35 -40 -11 -46M-4 -47L1 -47',3,'#ffefde')

  if (shield) {
    line('M-62 -27Q-54 -47 -30 -56M-25 -59L-18 -61',6.3,'#fffdf6ef')
    line('M45 47Q55 40 59 28',3,'#fcfdffbd')
    if(b.armor) fracture(g,41,-29,.62+.25*b.armor)
  }
  if(wear && !swarm) bandage(g,-24,-16,1.17)
  if(wear===2) {
    line('M5 9 Q29 0 39 6 M-6 7 Q16 0 26 0',2.3,swarm?'#46859c':'#ba5582')
    sweat(g,33,-21,t,.98)
  }
}

function swarm(b:Pen,t:number) {
  for(const [i,x,y,s] of [[0,-48,-50,.59],[1,40,-67,.59],[2,0,0,.72]]){
    b.g.save();b.g.translate(x-5*Math.sin(t*3+i),y)
    b.g.scale(s,s)
    jelly(b,t+i*.72,false,true)
    b.g.restore()
  }
}

function grime(b:Pen,t:number,a:number,h:number,sky:boolean,shield:boolean){
  const {g,p,o,line}=b
  const spin=t*2.25, hop=Math.abs(Math.sin(t*4))
  g.translate(-5*a,sky?-80+5*Math.cos(t*4):-68-7*hop)
  g.scale(1+.05*h+.042*a-.038*b.wear,1+.04*hop-.075*h-.115*b.wear)
  if(!sky){
    g.save();g.translate(0,9*hop)
    p('M47 45Q58 24 74 37Q80 41 72 45Q90 44 87 59Q84 65 78 62Q64 67 28 62Z','#f5d694',1.45,'#af7743')
    line('M51 57Q63 43 68 50M69 52Q79 49 82 55',1.8,'#fff1bd')
    g.restore()
    for(let i=0;i<4;i++){
      const f=(1+(t*1.65+i*.25)%1)%1
      o(57+29*f,42-f*46+(i%3)*6,4-f*3,3-2*f,'#bb8f59',0)
    }
  }
  o(0,0,66,65,sky?'#ad8055ce':'#9c6c42e0',2.15,0,'#512e20')
  p('M-56 31Q6 84 59 -25C76 38 3 102 -56 31Z','#692a1f45',0)
  g.save()
  g.rotate(sky?Math.sin(t*2)*.31:-spin)
  for (const [x,y,r] of [[-49,-21,5],[-44,-35,4],[-40,-26,2],[-19,52,7],[43,27,9],[37,42,5],[34,-38,4],[47,-28,3],[50,-17,2],[22,-49,7],[-24,-45,4]]){
    o(x,y,r,r,'#58261264',.95,0,'#54230775')
    o(x-r*.27,y-r*.34,r*.35,r*.24,'#f0b68192',0,-.45)
  }
  g.restore()
  g.save()
  g.translate(-9,-8);g.rotate(.10*Math.sin(spin)-a*.2)
  for(const sign of [-1,1]){
    g.save();g.scale(sign,1)
    if(h>.25||b.wear===2)line('M24 -11L7 -6L24 -3',3.4)
    else{
      p('M2 -8Q16 -13 28 -24C29 -2 10 5 2 -8Z','#f3df97',1.6)
      o(11,-7,4,3.6,'#31191a',0)
      p('M0 -10Q13 -13 35 -36Q34 -18 4 -6Z','#3a1b14',1.2)
      line('M8 0Q15 6 26 -5',1.4,'#70331d')
    }
    g.restore()
  }
  g.scale(1+.08*a,1+.26*a)
  if(b.wear) {
    p('M-25 22 Q-2 -5 26 24 Q31 39 10 37 Q-34 38 -25 22Z','#511f1f',1.9)
    p('M-22 20 Q0 0 24 22 L17 26 Q-1 16 -20 27Z','#fff4d0',1.4)
    line('M-25 39 Q-11 48 1 44',1.6,'#623021')
  }else{
    p('M-34 7Q-4 23 38 3C25 51 -24 42 -34 7Z','#511f1f',1.7)
    p('M-31 9Q3 23 35 6L29 17L22 20L20 17L18 21L4 25L2 22L1 25L-21 22Z','#fff4d0',1.1)
    line('M-14 16L-12 23M-3 16L-3 23M10 16L11 22M27 11L28 16',1.15)
    p('M-13 32Q-11 25 -4 29Q8 23 12 32Q-2 37 -13 32','#e57b66',.8)
    line('M-36 12Q-36 6 -30 5M33 1Q40 -1 41 6M-6 41Q3 43 10 39',1.6)
  }
  g.restore()
  line('M-56 -15Q-50 -43 -19 -54M-9 -55L-4 -56',5.4,'#fff1b9b7')
  line('M28 51Q45 43 54 23',3.1,'#ffe3a4ae')
  if(sky&&shield){
    g.scale(1.22,1.22);glass(b,60)
    if(b.armor) fracture(g,36,-15,.65+.21*b.armor)
  }
  if(b.wear) sweat(g,43,-28,t,1.14)
  if(b.wear===2) bandage(g,34,19,1.02,-.86)
}

function dutchman(b:Pen,t:number,a:number,h:number){
  const {g,p,o,line}=b
  const hat='#265b4e', highlight='#c8f87b',skin='#92dd74',dark='#30664b'
  g.translate(-a*7,-4-3*Math.sin(t*4))
  g.globalAlpha*=.92-b.wear*.13
  g.save();g.translate(8,-41);g.rotate(.15*Math.sin(t*3))
  p('M-21 -8C-38 53 61 38 56 14Q55 9 44 7Q51 29 21 16Q34 17 37 9Q23 19 6 -16Z',skin,4.5,'#bbff95b8')
  p('M-21 -8C-38 53 61 38 56 14Q55 9 44 7Q51 29 21 16Q34 17 37 9Q23 19 6 -16Z',skin,1.65,dark)
  line('M-10 16Q14 36 41 22',2.1,highlight)
  g.restore()
  p('M-28 -94L12 -100Q43 -94 38 -55L51 -41L40 -42L48 -32L30 -40L25 -34L26 -43L19 -40L11 -61L7 -20L-9 -32L-17 -23L-18 -34L-31 -28Z','#458e57',2,dark)
  p('M5 -85L17 -83L12 -73L19 -69L8 -46Z',highlight,1.4,dark)
  if(b.wear) rip(g,25,-56,skin,.77)
  for(let i=0;i<3;i++)o(15,-57+7*i,2,2,'#f3ed80',1)
  // Long fingers and sleeves have separate shoulder pivots.
  for(const s of [-1,1]){
    g.save();g.translate(s<0?-25:32,s<0?-78:-67)
    g.rotate((s<0?.98:-1.4)+a*.7+.13*Math.cos(t*4+s))
    p('M3 -8Q-18 -2 -22 -12L-26 4Q-1 16 6 4','#479b5e',1.7,dark)
    p('M-19 -11L-27 -15L-32 4L-23 7Z',highlight,1.55,dark)
    p('M-29 -11Q-33 -22 -48 -16Q-51 -13 -43 -13Q-54 -11 -52 -2Q-49 0 -46 -7Q-43 0 -36 0L-31 -1Z',skin,1.45,dark)
    line('M-46 -8Q-43 -11 -40 -10',1.2,dark)
    g.restore()
  }
  p('M24 -97L35 -88L32 -76L26 -76Z','#37794b',0)
  g.translate(-8,-96);g.rotate(.045*Math.sin(t*3)+a*.05)
  p('M13 -12L33 -8Q37 -19 43 -18L42 -9L50 -7L40 -4L45 3Q38 3 32 -3L22 1Z','#558948')
  p('M-20 -18L22 -19Q34 -9 19 9Q12 18 19 27Q23 45 7 52L6 38Q-2 57 -18 58L-14 42Q-27 53 -37 48Q-28 39 -32 23Q-40 0 -20 -18Z','#70af4f',1.7,dark)
  p('M11 22Q14 26 13 40L9 32Q6 43 -11 52L-7 39Q-13 40 -24 46L-21 37Q-11 36 -4 27L-7 34Z','#5d993d',0)
  line('M1 31L-6 46M-18 28Q-16 35 -23 41M9 28L13 35',1.2,dark)
  p('M-28 -16L19 -19Q27 -10 12 2Q17 24 -12 24Q-36 25 -30 6Z',skin,1.65,dark)
  g.save();g.translate(-12,16);g.scale(1,1+.45*a)
  p('M-18 -4Q-3 3 18 -10Q14 11 -6 10Q-19 11 -18 -4Z','#304b34',1.3)
  p('M-16 -2L-12 5L-9 -1L-4 4L-2 -2L4 3L6 -4L10 1L14 -7Q2 0 -16 -2Z','#faffbf',.9)
  g.restore()
  for(const x of [-26,-8]){
    if(h>.25)lineBar(g,x-7,-1,x+7,-6,2.8,dark)
    else {
      o(x,-4,10,10.5,'#fff16b',1.3)
      o(x-3,-2,2.8,4.1,black,0)
    }
  }
  p('M-34 -16L-13 -9L9 -18L7 -11L-14 -4L-35 -9Z',dark,1.5)
  p('M-20 1Q-30 3 -42 7C-52 14 -39 22 -28 14L-15 4',skin,1.65,dark)
  line('M-42 12L-37 9',1.6,highlight)
  p('M-21 -36C-13 -60 10 -54 27 -31L61 -39L55 -31L61 -29L55 -26L60 -23Q19 -8 -47 -17L-59 -40Z',hat,1.9,dark)
  line('M-51 -32L-40 -22Q10 -16 49 -26',2.8,highlight)
  o(-1,-36,8,7.1,'#ecffc3',1)
  o(-4,-36,1.9,2.3,hat,0);o(2,-36,2,2.3,hat,0)
  line('M-4 -31L-4 -27M0 -31L0 -27M3 -31L3 -27',2.3,'#ecffc3')
  if(b.wear) rip(g,25,-29,skin,.74,.03)
  if(b.wear===2) {
    bandage(g,7,9,.73)
    sweat(g,19,-7,t,.93)
  }
}

function bass(b:Pen,t:number,a:number,h:number){
  const {g,p,o,line}=b
  const olive='#90a04e',salmon='#f4ac67',pants='#b76537',ochre='#666d32'
  const stride=Math.sin(6*t)
  for(const s of [-1,1]){
    g.save();g.translate(s*28+stride*s*9,-10*Math.max(0,s*stride))
    p('M-8 -29L-8 -13Q-26 -11 -23 -5Q-19 0 13 -2L9 -29Z',olive)
    line('M-13 -10L-18 -6M-7 -10L-13 -6',1,ochre)
    p('M-14 -41L-18 -17L16 -17L14 -41Z',pants)
    line('M-15 -22L16 -23',1.2,'#7a4226')
    g.restore()
  }
  g.translate(-5*a,-3*Math.abs(stride))
  p('M34 -56Q62 -64 67 -74Q76 -55 68 -43L46 -41Z',olive)
  line('M48 -53L67 -63M50 -50L62 -51',1.2,ochre)
  p('M-52 -61L51 -69Q59 -30 13 -27Q-43 -26 -52 -61Z',pants)
  p('M-48 -52Q-40 -30 5 -27Q-11 -35 -31 -51Z','#94502d',0)
  p('M-49 -95C-54 -122 -41 -144 -9 -144Q27 -146 32 -100C48 -94 70 -63 45 -48C16 -35 -41 -35 -57 -56Q-67 -75 -49 -95Z',olive,1.8)
  p('M-18 -142Q9 -146 15 -128L10 -100L28 -99Q24 -140 -18 -142Z','#798c47',0)
  line('M-25 -137Q-13 -141 -6 -140',2.4,'#c0ce7a')
  p('M-41 -73C-60 -58 -40 -42 0 -44Q24 -45 28 -71Z','#c2c879',0)
  p('M-44 -98Q-46 -90 -9 -92Q1 -109 18 -103Q30 -99 31 -92Q59 -86 54 -60Q7 -50 -52 -62Q-68 -66 -58 -84Z',salmon)
  p('M21 -102Q14 -97 21 -80L29 -69L23 -61L53 -65Q41 -84 20 -83Z','#d68751',0)
  p('M-56 -65Q-51 -57 22 -62L50 -67L53 -60Q-4 -53 -35 -59Q-49 -60 -56 -65Z','#d07b4a',0)
  if(b.wear) rip(g,-31,-72,olive,1.08)
  if(b.wear===2) {
    rip(g,8,-83,olive,.76,.44)
    sweat(g,20,-118,t,1.09)
  }
  line('M-34 -90Q-35 -77 -27 -76M-14 -68Q-1 -74 -13 -81M11 -69L23 -70M-1 -49Q4 -47 6 -51',1.4,'#93532e')
  g.save();g.translate(29,-92);g.rotate(.42*a+.15*stride)
  p('M-8 4Q3 -10 20 11Q29 25 10 41L2 38L-2 32L-10 30Q-9 22 5 18Q5 14 -3 11',olive)
  line('M-1 30L6 24M5 34L11 28M12 36L16 32',1.1,ochre)
  g.restore()
  g.translate(-5-a*6,-116)
  // Round black frames, a sagging double chin and the pickle under his tongue.
  p('M-41 -5Q-63 6 -43 15Q-25 34 5 16Q15 8 11 3',olive,1.45)
  for(const [x,w] of [[-39,12],[-11,15]]){
    o(x,-6,w,14.5,white,4.1,0,black)
    if(h>.25)lineBar(g,x-7,-7,x+6,-5,3.6,black)
    else{
      o(x-4,-4,2.8,4,black,0)
      g.save();g.translate(x,-6);g.scale(w/15,1)
      p('M-13 -2Q-12 -12 0 -12Q11 -12 12 -2Z','#bfcc86',1.1)
      line('M-8 -7L-3 -9',1.9,white)
      g.restore()
    }
  }
  line('M-28 -9L-25 -9M5 -12L24 -19M23 -16Q28 -20 29 -14',3.5,black)
  if(b.wear===2) fracture(g,-9,-7,.62,.1)
  g.save();g.translate(-28,10);g.scale(1+a*.16,1+a*.55)
  if(b.wear && a<.15) line('M-16 6 Q-2 -5 18 4',2.4)
  else {
    p('M-18 -3Q-1 6 19 -4Q4 14 -15 7Z','#612925',1.3)
    p('M-14 4Q-4 0 5 5Q-6 9 -14 6Z','#de7470',.85)
  }
  if(a>.15){
    o(-10,5,8,2.8,'#8fbd44',1.3,.04)
    line('M-14 5L-11 5M-8 5L-6 5',.9,ochre)
  }
  g.restore()
  line('M-33 23Q-22 27 -8 18M-11 6Q-7 4 -6 9',1.3,ochre)
  p('M-48 6Q-50 17 -31 20Q-23 21 -12 15Q-38 28 -48 6Z','#617538',0)
  o(11,-1,2.5,1.7,ochre,0);o(15,4,1.8,1.5,ochre,0)
}

function robot(b:Pen,t:number,a:number,h:number,shield:boolean){
  const {g,p,o,line}=b
  const metal='#8a98a2',edge='#363748',steel='#b5c5ce',gold='#e1b945'
  const stride=Math.sin(t*6)
  for(const s of [-1,1]){
    g.save()
    g.translate(s*22+stride*s*7,-Math.max(0,s*stride)*8)
    p('M-5 -42L-6 -6L6 -6L6 -42Z',metal)
    line('M-6 -18L6 -18M-6 -22L6 -22M-6 -26L6 -26',1.6,edge)
    p('M-21 -1Q-26 -17 -6 -13L-5 -16L10 -16L12 -2Z',edge)
    line('M-16 -10L-10 -11M-19 -5L10 -6',1.4,steel)
    g.restore()
  }
  g.translate(-5*a,-3*Math.abs(stride))
  g.rotate(-a*.06+h*.06)
  line('M-3 -124L-3 -140L15 -146',4,edge)
  o(16,-146,5,5,'#f24145');o(15,-147,2,2,white,0)
  p('M-46 -117L-36 -126L46 -124L43 -40L34 -34L-47 -37Z',shield?'#a28236':'#54657a',2)
  p('M-47 -118L35 -118L34 -34L-47 -34Z',shield?gold:metal,1.9)
  line('M-43 -113L28 -113M-42 -112L-42 -62',2.1,'#fff0a1')
  p('M22 -117L34 -117L34 -56L28 -56Z',shield?'#c3a039':'#6f818e',0)
  for(const x of [-39,27])for(const y of [-109,-62])o(x,y,2.2,2.2,steel,1.1)
  p('M-37 -102Q-1 -105 24 -101L24 -75L-37 -74Z','#253143',2.25)
  for(const x of [-22,6]){
    o(x,-89,9,9,'#901830',0)
    if(b.wear===2 && x>0) {
      line('M1 -94 L11 -85 M11 -94 L1 -85',2.8,'#ff7356')
      continue
    }
    o(x,-89,6.6,h>.25?1.6:6.6,'#fa4745',0)
    o(x-2,-90,2.5,2.5,'#ffdbc4',0)
  }
  p('M-13 -79L-29 -79Q-35 -85 -28 -86L-12 -86Z',gold)
  line('M-31 -64L16 -64',3.3,black)
  p('M-21 -64L-21 -56L-12 -56L-12 -64ZM-8 -64L-8 -56L0 -56L0 -64Z',white,1.2)
  p('M-47 -54L35 -54L34 -35L-47 -35Z','#976139')
  p('M-47 -54L35 -54L35 -46L-47 -46Z',white,1)
  p('M-14 -53L-6 -53L-8 -49L-5 -41L-10 -37L-16 -41L-13 -49Z','#d53235',1.2)
  line('M-37 -42L-25 -42M6 -42L18 -42',3.5)
  if(!shield)line('M5 -118L-2 -111L4 -108L-3 -102M28 -74L15 -70L21 -65L13 -60',1.8)
  if(b.armor) fracture(g,-31,-102,.48+b.armor*.21,-.48)
  if(b.wear) {
    rip(g,18,-46,'#3b4057',.85,.19)
    smoke(g,24,-119,t,b.wear===2?1.24:.68)
  }
  if(b.wear===2) fracture(g,-33,-100,.92,-.4)
  for(const s of [-1,1]){
    g.save();g.translate(44*s,-74)
    g.rotate(s*.22+.93*a+.21*stride)
    if(b.wear===2&&s===1){
      line('M0 2 Q12 13 4 21 L7 26 M3 2 Q-3 14 2 17',2.6,'#c9493e')
      o(0,-3,9,9,metal)
      o(0,-3,5,5,edge)
      g.restore()
      continue
    }
    p('M-5 -4L-6 31L6 31L5 -4Z',steel)
    line('M-5 7L5 7M-5 13L5 13M-5 19L5 19M-5 25L5 25',1.65,edge)
    o(0,-3,9,9,metal)
    o(0,-3,5,5,steel)
    p('M-6 28L6 28L11 37L5 44L4 37L-3 36L-7 44L-10 39Z',metal)
    g.restore()
  }
}

function ray(b:Pen,t:number,a:number,h:number){
  const {g,p,o,line}=b
  const suit='#d53545',blue='#3157a1',dark='#263274',gold='#efb449'
  const stride=Math.sin(t*5)
  for(const s of [-1,1]){
    g.save();g.translate(13*s+stride*8*s,-7*Math.max(0,s*stride))
    p('M-9 -56Q-12 -41 -7 -24L8 -23Q11 -47 7 -59Z',suit)
    p('M-11 -31L10 -32L7 -16L11 -3Q-4 1 -24 -2Q-29 -6 -8 -12Z',blue)
    line('M-9 -28L9 -29M-22 -4L9 -5',1.75,'#7dc6f8')
    g.restore()
  }
  g.translate(-4*a,-3*Math.abs(stride))
  g.rotate(-a*.05)
  p('M-25 -101Q-34 -87 -22 -79L-17 -58L-21 -49L-1 -40L22 -50L18 -59Q31 -74 27 -99Z',suit)
  p('M19 -97L25 -96L22 -79L16 -65L4 -68L12 -77Z','#a61d37',0)
  line('M-19 -84Q-13 -80 -8 -86Q-5 -80 7 -85M-16 -75L-6 -72L2 -75M-10 -83L-9 -68',1.1,'#812837')
  p('M-21 -63L21 -63L23 -50L0 -40L-21 -49Z',blue)
  p('M-21 -66L23 -67L24 -56L-22 -55Z',gold,1.7)
  o(-5,-62,7.5,7.5,'#fcd761')
  o(-5,-62,3.8,3.8,'#ca8734',1.3)
  if(b.wear) rip(g,1,-78,blue,.94)
  // Pivoting gauntlet with a charged palm.
  for (const s of [-1,1]){
    g.save();g.translate(s*30,-89);g.scale(s,1)
    g.rotate(s<0?-.21-.92*a:.11*Math.cos(t*3))
    p('M-9 -8Q9 -18 13 2Q20 7 14 21L-1 26Q-7 14 -3 10Q-11 9 -9 -8Z',suit)
    p('M1 -6Q13 -4 5 9L3 14L-2 16L0 9Z','#a31d3d',0)
    p('M-5 15L20 12L14 41L-1 41Z',blue)
    p('M-2 35Q11 30 18 40Q22 53 10 51L5 52L0 50Q-8 52 -8 44L-12 41Q-11 35 -2 35Z',dark)
    line('M-8 41L1 39M-2 49L-2 43M6 50L7 44M13 49L14 42',1.1,'#8a9edf')
    if(s<0){
      o(4,44,7+a*4,7+a*4,'#4feaff',1.5)
      o(2,42,3+a*2,3+a*2,white,0)
    }
    g.restore()
  }
  g.translate(-4,-118)
  p('M-59 11Q-34 -1 -12 -27L-10 -18Q-4 -23 4 -20L7 -30L26 -12L60 9L54 20L28 26L17 21Q-4 31 -22 20L-43 26L-57 17Z',blue,1.95)
  p('M-50 14Q-30 8 -20 -5L-13 11L11 -1L19 9L45 8L55 13L26 22L16 16Q-7 24 -20 15L-37 22Z',dark,0)
  p('M-38 2Q-19 -22 7 -9Q22 -4 22 4L15 15Q-10 21 -30 13Z','#11172a',1.7)
  if(h>.25)line('M-30 6L-16 8M-3 8L13 4',3.4,'#fd94ae')
  else{
    p('M-31 0Q-15 0 -12 10L-26 8Z M-5 10Q1 -1 16 0L10 8Z','#ff3444',1.2)
    line('M-26 4L-19 6M4 6L9 4',1.5,'#ffa36d')
  }
  line('M-45 7Q-27 -9 -15 -16M14 -15L31 -2',2.4,'#92d7ff')
  if(b.wear===2) fracture(g,17,6,.8,.09)
}

function wheel({g,o,line}:Pen,t:number,x:number,y:number){
  g.save();g.translate(x,y);g.rotate(-t*7)
  o(0,0,22,22,'#292332',1.9)
  o(0,0,15,15,'#a4b9bd',1.5)
  o(0,0,11,11,'#5e6070')
  for(let i=0;i<6;i++){
    g.rotate(tau/6)
    line('M0 -3L0 -12',2.2,'#cddde4')
    line('M-1 -20L5 -18',1.4,'#534c55')
  }
  o(0,0,5,5,'#bfccd2')
  g.restore()
}

function dennis(b:Pen,t:number,a:number,h:number,riding:boolean){
  const {g,p,o,line}=b
  const dark='#282431',grey='#565463',metal='#bfc2bf',skin='#8f985b',red='#b83433'
  const stride=Math.sin(t*6)
  if(riding){
    wheel(b,t,-49,-23);wheel(b,t,47,-23)
    p('M-51 -22L-28 -68L38 -57L48 -25L33 -23L5 -44L-28 -32Z',grey)
    p('M-21 -51Q-26 -74 -49 -68L-53 -51Z','#b54c36')
    o(-49,-58,7,12,'#ffd35b',2)
    o(-50,-59,3,8,'#fffacb',0)
    line('M-51 -22L-35 -75L-46 -81M-8 -27L69 -35',7.5,dark)
    line('M-51 -22L-35 -75L-46 -81M-8 -27L69 -35',4.3,metal)
    o(-9,-36,18,14,'#959da9')
    line('M-21 -37L-2 -39M-18 -33L-5 -35M-16 -28L-5 -29',1.4,dark)
    p('M23 -52Q48 -67 69 -44L36 -39Z','#a8463b')
    if(b.wear) smoke(g,58,-42,t,b.wear===2?1.47:.73)
    g.translate(7,-14-2*Math.sin(t*15));g.rotate(-.12)
    g.scale(.91,.92)
    p('M-8 -47Q-28 -44 -20 -33L5 -25L23 -30L24 -53Z',dark)
  }else for(const s of [-1,1]){
    g.save()
    g.translate(s*17+s*stride*9,-8*Math.max(0,s*stride))
    p('M-12 -61L-13 -25L11 -24L14 -61Z',dark)
    p('M-16 -35L17 -35L15 -4L-29 -3Q-33 -14 -11 -17Z',dark)
    p('M-17 -33L19 -33L15 -28L-14 -28Z',grey,1.3)
    line('M-22 -12L-12 -13M-9 -29L-9 -18L-3 -12',1.6,'#7f7884')
    p('M-28 -6L14 -7L16 -2L-28 -1Z','#918a81')
    o(6,-18,4,4,metal)
    g.restore()
  }
  g.translate(-a*6,riding?0:-Math.abs(stride)*3)
  g.rotate(-a*.055)
  p('M-22 -99Q-40 -94 -42 -74L-41 -58L-24 -59L-8 -80Z',skin)
  g.save();g.translate(-38,-75);g.rotate(-.32*a)
  o(-5,1,12,9,dark)
  o(-9,-4,4,5,grey);o(-5,-7,4,5,grey);o(-1,-6,4,5,grey)
  g.restore()
  p('M-29 -100L-19 -51L21 -50L36 -95Z','#9c9c94')
  p('M-3 -96L-20 -59L-30 -59L-36 -96L-16 -105Z M10 -105L38 -94L27 -53L0 -56Z',dark)
  if(b.wear) rip(g,-25,-71,skin,.8,-.66)
  p('M-24 -91L-7 -66L7 -92', '',1.65,'#dbd0ac')
  o(-8,-67,2.7,4.1,'#eee2c7',1)
  p('M-23 -59L27 -59L24 -45L-21 -45Z',dark)
  line('M-17 -48L-12 -48M5 -48L17 -48',1.4,'#514a4e')
  o(-6,-52,9,7,metal);o(-10,-52,2.5,2.6,dark,0);o(-3,-52,2.5,2.6,dark,0)
  p('M-33 -105Q-33 -134 -18 -136L10 -134Q21 -117 9 -96L-3 -85L-21 -86Z',skin)
  p('M-30 -128L10 -131L9 -108L-1 -102L-6 -123L-30 -120Z','#686a3d',0)
  line('M-26 -124Q-17 -127 -10 -124M-9 -124L6 -128',1.7)
  // Biker shades, crimson kerchief and broad curled hat brim.
  p('M-42 -121L14 -123L14 -119L4 -117Q1 -102 -14 -110L-17 -116L-21 -115Q-30 -99 -40 -112Z','#181825')
  line('M-36 -117L-32 -114M-32 -117L-30 -116M-12 -117L-8 -113M-7 -117L-4 -114',2.2,h>.2?'#fa7765':metal)
  p('M-37 -109L-17 -109L15 -103L-15 -81L-33 -90Z',red)
  p('M8 -105Q23 -119 37 -108L19 -100L30 -93L10 -95Z',red)
  for(const [x,y] of [[-26,-103],[-14,-100],[-5,-101],[-19,-91],[-29,-95],[19,-106]]){
    g.save();g.translate(x,y);g.rotate(.3);line('M-2 0L2 0M0 -2L0 2',1.45,'#f1ddc6');g.restore()
  }
  if(b.wear===2) {
    fracture(g,-6,-115,.45)
    sweat(g,12,-119,t,.7)
  } else {
    p('M-33 -131Q-32 -153 -22 -149Q-15 -145 3 -151Q14 -151 19 -129Z',dark,1.95)
    p('M-34 -138L16 -139L20 -130L-35 -130Z','#634a3e')
    line('M-30 -141Q-29 -148 -26 -146L-20 -145',1.7,'#817684')
    for (const x of [-25,-12,2,14])o(x,-134,2.1,2.2,metal,.8)
    p('M-59 -136Q-23 -128 8 -132Q34 -134 44 -143Q44 -119 -3 -125Q-54 -123 -59 -136Z',dark,1.85)
    line('M-50 -132Q-29 -128 -15 -129M21 -129L36 -134',1.6,'#7b7176')
    if(b.wear) rip(g,12,-137,grey,.71)
  }
  g.save();g.translate(27,-90)
  g.rotate((riding?1.04:.32+stride*.2)+(riding?.13:.7)*a)
  p('M-10 -5Q12 -15 17 10Q24 25 12 44L-5 43Q3 31 -6 21Q-14 16 -10 -5Z',skin)
  p('M-11 10Q-13 -10 -4 -12Q14 -18 20 9Z',metal)
  p('M-11 9L7 7L4 -11Q17 -8 20 9Z','#8e9095',0)
  line('M-7 -6L-3 -8',1.7,'#e2e8e9')
  p('M-7 30L16 35L11 48Q10 56 -7 56L-14 52L-15 45Z',dark)
  line('M-8 34L11 39M-12 48L-5 50M-8 44L-3 46',1.55,'#726b75')
  g.restore()
  if(riding){
    p('M18 -40L-6 -33L-2 -14L-16 -9L-15 -2L16 -4L22 -29Z',dark)
    line('M-4 -24L15 -29M-11 -7L12 -11',1.8,metal)
    o(10,-19,4,4,metal)
  }
}

export function drawFish(g:CanvasRenderingContext2D,id:string,t:number,action:number,hurt:number,shielded:boolean,stopped:boolean,condition:Wear=0,armor:Wear=0) {
  g.save()
  const b=pen(g,condition,armor)
  if(stopped)t=0
  if(hurt>0){
    g.translate(9*hurt,-4*hurt)
    g.globalAlpha*=1-.44*hurt
  }
  switch(id){
    case 'bubble_bass': bass(b,t,action,hurt); break
    case 'sponge_robot': robot(b,t,action,hurt,shielded); break
    case 'dirty_bubble':
    case 'dirty_bubble_air': grime(b,t,action,hurt,id==='dirty_bubble_air',shielded); break
    case 'wild_jelly': jelly(b,t,shielded); break
    case 'jelly_swarm': swarm(b,t); break
    case 'flying_dutchman': dutchman(b,t,action,hurt); break
    case 'man_ray': ray(b,t,action,hurt); break
    case 'dennis':
    case 'dennis_bike': dennis(b,t,action,hurt,id==='dennis_bike'); break
    case 'karen_mobile': karen(b,t,action,hurt,shielded); break
    case 'plankton_scout':
    case 'plankton_family':
    case 'plankton_cousin':
    case 'plankton': plankton(b,id,t,action,hurt,shielded); break
    default: fish(b,id in skins?id as Skin:'anchovy',t,action,hurt,shielded,stopped)
  }
  g.restore()
}
