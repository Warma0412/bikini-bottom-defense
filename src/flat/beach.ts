// Painted backdrop in the same coordinates as the battle hit targets. The
// extra horizon, shore and sky outside the frame are used by wider screens.
type Pigment = string | CanvasGradient
const tau = 2 * Math.PI

// Reuse one small seamless grain tile rather than reading back the game canvas.
let paper: HTMLCanvasElement | undefined
function paperTile() {
  if (paper) return paper
  paper = document.createElement('canvas')
  const n = 384
  paper.width = paper.height = n
  const ctx = paper.getContext('2d')!
  const field = new Float32Array(n*n)
  let seed = 21446
  const rand = () => (seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296-.5
  for(const [spacing,strength] of [[1,120],[3,70],[8,60],[16,61],[48,79],[96,98]]) {
    const m = n/spacing, values = Float32Array.from({length:m*m},rand)
    for(let y=0; y<n; y++){
      const iy = Math.floor(y/spacing), b = y/spacing-iy, i0 = m*iy, i1 = m*((iy+1)%m)
      for(let x=0; x<n; x++){
        const u = Math.floor(x/spacing), v = (u+1)%m, a = x/spacing-u
        const t = values[i0+u]*(1-a)+values[i0+v]*a
        const h = values[i1+u]*(1-a)+values[i1+v]*a
        field[y*n+x] += strength*(t+(h-t)*b)
      }
    }
  }
  const image = ctx.createImageData(n,n)
  for(let i=0; i<field.length; i++) {
    image.data[i*4]=image.data[i*4+1]=image.data[i*4+2]=128+field[i]
    image.data[i*4+3]=255
  }
  ctx.putImageData(image,0,0)
  return paper
}

export function drawBeach(g:CanvasRenderingContext2D, activeRows:number[],stage?:'home'|'pick',level=1) {
  g.save()
  g.lineCap = g.lineJoin = 'round'
  let seed = 97861
  const rnd = () => (seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
  const pick = (set:string[]) => set[Math.floor(rnd()*set.length)]
  const path = (d:string,fill:Pigment='',stroke='',weight=2.3) => {
    const p = new Path2D(d)
    if(fill) {g.fillStyle=fill;g.fill(p)}
    if(stroke) {g.lineWidth=weight;g.strokeStyle=stroke;g.stroke(p)}
    return p
  }
  const oval = (x:number,y:number,w:number,h:number,color:Pigment,edge='',line=1.6,a=0) => {
    g.beginPath()
    g.ellipse(x,y,w,h,a,0,tau)
    if(color) {g.fillStyle=color;g.fill()}
    if(edge) {g.strokeStyle=edge;g.lineWidth=line;g.stroke()}
  }
  const fade = (x1:number,y1:number,x2:number,y2:number,...set:string[]) => {
    const gradient = g.createLinearGradient(x1,y1,x2,y2)
    set.forEach((c,i)=>gradient.addColorStop(i/(set.length-1),c))
    return gradient
  }
  function wash(x:number,y:number,w:number,h:number,color:string,a=0) {
    g.save()
    g.translate(x,y)
    g.rotate(a)
    g.scale(w,h)
    const f = g.createRadialGradient(0,0,0,0,0,1)
    f.addColorStop(0,color)
    f.addColorStop(.61,color.slice(0,7)+Math.round(parseInt(color.slice(-2),16)*.76).toString(16).padStart(2,'0'))
    f.addColorStop(1,color.slice(0,7)+'00')
    g.fillStyle=f
    g.fillRect(-1,-1,2,2)
    g.restore()
  }
  function grain(alpha:number,scale=1) {
    g.save()
    g.globalCompositeOperation='soft-light'
    g.globalAlpha=alpha
    g.scale(scale,scale)
    g.fillStyle=g.createPattern(paperTile(),'repeat')!
    g.fillRect(-525/scale,-455/scale,3050/scale,2040/scale)
    g.restore()
  }
  function flower(x:number,y:number,s:number,turn:number,color:string) {
    g.save();g.translate(x,y);g.rotate(turn);g.scale(s,s*.92)
    for(let j=0;j<5;j++){
      path(j%2?'M-16 23 C-57 98 62 110 16 23':'M-16 23 C-50 133 59 104 16 23','',color,5)
      g.rotate(tau/5)
    }
    oval(0,0,9,10,'',color,4)
    g.restore()
  }
  function pipe(x:number,y:number,s:number,turn:number) {
    g.save();g.translate(x,y);g.rotate(turn);g.scale(s,s)
    g.globalAlpha=.63
    path('M-8 -58L-22 -58 -24 -75 Q-35 -80 -34 -66 L-31 -51 Q-32 -48 -12 -47 L-3 -48 M-8 -91 Q-17 -111 -4 -113 Q9 -115 3 -91','#778acb','#5879af',1.6)
    path('M-18 -79 Q-12 -8 -9 0 L10 1 L19 -80 Q11 -93 -18 -79',fade(-15,0,19,0,'#657acb','#acbbff','#647ec1'),'#4872af',1.8)
    path('M-22 -81 L-22 -72 Q0 -78 22 -72 L21 -82 Q-1 -89 -22 -81','#a2b5ec','#5476a9',1.6)
    path('M-9 -35 Q6 -32 12 -36 M0 -72 L-1 -11','','#5b76a8',1.3)
    oval(4,-51,4,6,'#89caf7','#6275bb')
    g.restore()
  }
  // Extend the painted sky and lagoon into the margins of a tall screen.
  const matrix=g.getTransform()
  const top=-matrix.f/matrix.d
  const bottom=(g.canvas.height-matrix.f)/matrix.d
  if(top < -450){
    g.fillStyle=fade(0,top,0,-450,'#32d7ea','#159fd2','#1283ca')
    g.fillRect(-520,top-1,3040,-top-440)
    for(const x of [350,550,1310,1640,1740,1850,2090]){
      const y=top-10
      path(`M${x} ${y}l${x%133+35} 0L${x-331} -480L${x-613} -480Z`,fade(0,y,0,-480,'#e6ffff35','#efffff00'))
    }
    for(const [x,y,s] of [[80,-1030,2.1],[1640,-620,1.35],[390,-1595,1.6],[1106,-975,.7],[1740,-1840,1.92]]){
      flower(x,y,s,.42,'#81ebff84')
    }
    for(let i=0;i<34;i++){
      const x=i*381%2100,y=-520-i*113%1820,r=4+i*9%31
      oval(x,y,r,r,'#92ebff20','#a7faff87',2.6)
      oval(x-r*.32,y-r*.6,r*.25,r*.12,'#fffad4c7')
    }
  }
  if(bottom>1580){
    g.fillStyle=fade(0,1580,0,bottom,'#91cec6','#7bccc9','#369eb5')
    g.fillRect(-520,1570,3040,bottom-1569)
  }
  // Clear water, a low distant ridge, and the little row of vent houses.
  g.fillStyle=fade(0,-450,0,130,'#1283ca','#1abce6','#39d5f4','#6dc5f4')
  g.fillRect(-510,-455,3020,700)
  for(let i=0;i<50;i++) wash(-490+rnd()*2970,-448+rnd()*592,130+rnd()*160,29+rnd()*100,pick(['#88fbe81c','#d5f6ff19','#4da9f514']))
  for(const [x,y,s,a] of [[-287,12,1.6,.2],[62,-175,1.44,1.1],[427,-9,.83,.03],[717,-231,1.64,.5],[1148,-199,.79,.1],[1268,13,.41,.6],[1741,-112,1.65,.2],[2052,9,.97,.1],[2328,-196,1.9,.5]]) {
    flower(x,y,s,a,a<.3?'#a6f6de82':'#76b5e788')
  }
  path('M-530 107 Q-276 21 -10 83 T490 103 T911 70 T1429 107 Q1565 120 1685 91 Q1900 75 2169 107 Q2298 33 2534 85 V237 H-525 Z','#a1b5e780')
  for(const [x,y,s,a] of [[-323,143,1.23,.06],[-247,156,.85,-.2],[395,141,.77,.18],[1023,149,.86,-.14],[1505,142,1.01,-.03],[2189,145,1.51,.24],[2296,176,1.29,-.17]]) pipe(x,y,s,a)
  const land = path('M-522 108 Q-270 91 11 117 T520 126 Q752 116 1008 119 Q1192 121 1413 116 Q1543 122 1783 113 Q2065 124 2236 98 Q2397 82 2530 107 V1585 H-525Z',
    fade(0,110,0,456,'#b2d9ca','#d4e9cc','#eef1ce','#fff8cf'))
  g.save();g.clip(land)
  g.fillStyle=fade(0,456,0,1600,'#fff8cf','#f8f0c9','#fff6cb','#cde3c9','#91cec6')
  g.fillRect(-510,456,3020,1140)
  for(let i=0;i<435;i++) {
    wash(-490+rnd()*3020,130+rnd()*1440,rnd()*211+28,rnd()*72+18,pick(['#fff8da59','#d1b38414','#fee78836','#bbd7c124','#fffceb38']),rnd()*.5-.25)
  }
  for(const [x,y,w,h,a] of [[431,1111,487,98,-.17],[683,1065,273,92,-.18],[-228,651,301,151,.02],[2038,676,393,219,.21],[2398,332,299,156,.15],[986,1441,524,136,-.14]]) {
    wash(x,y,w,h,x>2000?'#94cbb65c':'#94cbb671',a)
    wash(x+65,y-11,w*.786,h*.85,'#86c6bf4d',a)
  }
  g.restore()
  // A path with a graphite-like edge, using different knots for every side
  // instead of straight lines. Insets let the irregular borders touch.
  function patch(x:number,y:number,w:number,h:number,rough:number,r:number) {
    const p = new Path2D()
    p.moveTo(x+r,y)
    for(const [u,v,dx,dy,size] of [[x,y,1,0,w],[x+w,y,0,1,h],[x+w,y+h,-1,0,w],[x,y+h,0,-1,h]]) {
      let ax=u+r*dx, ay=v+r*dy
      const angle=rnd()*tau
      for(let i=1;i<=12;i++){
        const t = r+(size-2*r)*i/12
        const d = rough * (.57*Math.sin(i*.612+angle)+.2*Math.cos(i*1.47+angle)+(rnd()-.5)*.81)
        const bx=u+t*dx-dy*d, by=v+t*dy+dx*d
        p.quadraticCurveTo(ax,ay,(ax+bx)*.5,(ay+by)*.5)
        ax=bx;ay=by
      }
      const cx = u+dx*size, cy = v+dy*size
      p.lineTo(ax,ay)
      p.quadraticCurveTo(cx,cy,cx-dy*r,cy+dx*r)
    }
    p.closePath()
    return p
  }
  function flecks(x:number,y:number,count:number,size:number,w:number,h:number) {
    for(let i=0;i<count;i++){
      const px=x+rnd()*w, py=y+rnd()*h
      const d=(.55+rnd()**2*1.86)*size
      const color=pick(['#59442786','#714d3479','#b08b657a','#64463171','#8d775979','#fff6cfcd'])
      oval(px,py,d*(.79+rnd()*.57),d*.82,color,'',0,rnd()*tau)
      if(i%4===0) oval(px+2+rnd()*5,py-rnd()*6,d*.47,d*.52,color)
    }
  }
  function sandSquare(row:number,col:number) {
    seed=35831+row*15096+col*87
    const x=248+170*col, y=195+162*row
    const dark=(row+col)%2===0
    const shape=patch(x+4,y+4,162,154,3.14+rnd()*1.82,8+rnd()*10)
    if(dark){
      for(const [size,color] of [[18,'#c69e6125'],[11,'#bb925a38'],[6+rnd()*2,'#97724ca8']] as const){
        g.lineWidth=size
        g.strokeStyle=color
        g.stroke(shape)
      }
      g.fillStyle=pick(['#d5bf96','#d5c399','#cfba8c','#dfc69b','#d7c397'])
      g.fill(shape)
      g.save();g.clip(shape)
      g.translate(2+rnd()*2,2)
      g.lineWidth=3+rnd()*3
      g.strokeStyle='#87623d3c'
      g.stroke(shape)
      g.restore()
      // A broken second brush pass gives each eroded lip its own thickness.
      g.beginPath()
      for(let j=0;j<13;j++){
        g.lineWidth=.8+3.1*rnd()
        g.strokeStyle=j%2?'#97683e4d':'#fce4b72a'
        g.setLineDash([6+rnd()*24,115+rnd()*75])
        g.lineDashOffset=rnd()*110
        g.stroke(shape)
      }
      g.setLineDash([])
      g.lineDashOffset=0
    }
    g.save()
    g.clip(shape)
    for(let i=0;i<(dark?13:5);i++) {
      const ax=x+8+rnd()*149,ay=y+8+rnd()*145
      const w = rnd()*63+25,h=9+rnd()*32
      const color=pick(dark?['#fff9de22','#f8d6a423','#a67e4612','#b69c7322','#fbecd637']:['#b7a06a26','#d4be932a','#f7d2902f','#ede6b125'])
      wash(ax,ay,w,h,color,rnd()-.5)
    }
    const blotX=x+38+rnd()*78,blotY=y+39+rnd()*83
    const dabs=3+Math.floor(rnd()*22)
    for(let i=0;i<dabs;i++){
      const u=blotX+rnd()*54-27,v=blotY+rnd()*52-26
      wash(u,v,14+rnd()*26,6+rnd()*22,dark?'#feeccc0d':'#a498670e',-.41)
    }
    if(rnd()>.45) {
      for(let n=0;n<11;n++){
        const b=x+rnd()*114-10,c=y+rnd()*147
        path('M'+b+' '+c+' q19 -1 27 1 t23 -1','',n%3?'#9c76461b':'#ffffe32b',rnd()*3)
      }
    }
    flecks(x+4,y+6,dark?17:9,.87,158,149)
    flecks(x+19+rnd()*80,y+17+rnd()*95,dark?13:4,.93,57,31)
    g.restore()
  }
  for(const row of activeRows) {
    const laneY=195+row*162
    wash(1011,laneY+81,1114,125,'#ffe39c41')
    const lane = patch(248,laneY,1530,162,6,13)
    g.fillStyle='#f5eec2'
    g.fill(lane)
    g.lineWidth=10
    g.strokeStyle='#d2ac7931'
    g.stroke(lane)
  }
  for(const row of activeRows) for(let col=0;col<9;col++) sandSquare(row,col)
  seed=57608
  flecks(-490,150,2370,.81,2983,1435)
  for(let i=0;i<107;i++){
    const x=rnd()*2920-460,y=124+rnd()*1398
    flecks(x,y,4+Math.floor(rnd()*12),.68,43,26)
  }
  grain(.12,1.24)


  // The street is drawn at a slight angle. The left edge of the standard
  // frame cuts through each building, but wide views reveal the whole house.
  function windowAt(x:number,y:number,sx:number,sy:number,a=0) {
    g.save();g.translate(x,y);g.rotate(a);g.scale(sx,sy)
    oval(0,0,25,31,fade(-19,0,13,0,'#456197','#91c9fa','#466198'),'#172e61',2.6)
    oval(2,-1,18,24,'#304577','#142d54',1.5)
    oval(5,0,15,21,fade(-14,-16,15,10,'#4276c4','#88d0fc','#6389dc'),'#2b4679',1.7)
    path('M-7 5 L10 -17 M-4 11 L16 -12','','#c1f0ff99',2.6)
    g.restore()
  }
  function pineappleHouse() {
    const rind = path('M-148 327 Q-212 308 -216 189 C-223 35 -124 -77 -35 -49 C77 -82 164 71 155 191 Q162 297 107 331 Q52 350 -2 340 Z',
      fade(-198,105,155,173,'#bd4924','#ec7421','#f6a72a','#ffab1a','#f28317'),'#562411',3.8)
    g.save();g.clip(rind)
    for(let i=-4;i<=5;i++) {
      const y=5+i*106
      const d='M-239 '+(y-57)+' q164 260 421 361'
      path(d,'','#e4621155',13)
      path(d,'','#9e4216',3)
      path('M-239 '+(y-48)+' q164 260 421 361','','#ffed4d5a',3)
      path('M-235 '+(y+185)+' Q-29 '+(y+213)+' 180 '+(y-45),'','#ae430f',3.7)
      path('M-235 '+(y+178)+' Q-29 '+(y+206)+' 180 '+(y-52),'','#ffe43762',2.1)
    }
    for(let i=0;i<33;i++) {
      const x=-196+rnd()*355,y=6+rnd()*298
      path('M'+x+' '+y+' q4 6 -2 24 q-2 -17 2 -24','#a74415bc')
    }
    wash(-48,284,230,108,'#e64b215c',-.34)
    grain(.3,.62)
    g.restore()
    windowAt(-102,118,1.28,1.16,.08)
    windowAt(143,228,.64,.97,.18)
    path('M30 353 Q24 292 34 253 Q42 210 74 205 Q118 195 123 240 L125 334 L116 338 Q75 339 43 356 Z',
      fade(37,207,122,213,'#334e99','#78acff','#9dd3ff','#6988da'),'#192e68',3.5)
    path('M42 351 L42 277 Q43 218 78 216 C104 211 114 227 115 259 L116 337',
      fade(43,222,123,255,'#b9daff','#6893d9','#97c1fd'),'#2f4471',2.3)
    path('M52 337 Q44 250 63 232 Q75 218 89 230 Q104 241 104 271 L105 324Z',
      fade(41,230,107,323,'#aecff9','#719be7','#90b8fc'),'#293e78',2.6)
    path('M55 333 Q46 253 68 231','','#cee8ffac',2.2)
    for(const [x,y] of [[40,322],[37,285],[44,239],[58,218],[83,210],[109,219],[119,248],[118,293],[119,324]]) {
      oval(x,y,2,2.4,'#b6d7ff','#253572',1.1)
    }
    g.save();g.translate(80,279);g.scale(.85,1.03)
    for(let i=0;i<7;i++){
      path('M-2 -13 L-2 -24 Q0 -29 2 -24 L3 -14Z','#6795ea','#1b3064',1.4)
      g.rotate(tau/7)
    }
    oval(0,0,18,17,'#618adb','#182b68',1.6)
    oval(.1,.1,14,14,'#a7cefc','#223876',1.4)
    oval(1,0,5,6,'#496ab4','#254278',1.6)
    oval(1,-1,2,3,'#9abeea')
    g.restore()
    // The leaves sweep out beyond the upper left corner on uncropped displays.
    for(const [a,h,w] of [[-1.1,121,45],[-.61,143,41],[.03,177,42],[.82,156,49],[1.33,112,32],[-.29,133,43],[.45,119,29]]) {
      g.save();g.translate(-29,-8);g.rotate(a);g.scale(w/32,h/120)
      path('M-7 10 C-37 -34 -22 -91 -1 -120 C-12 -96 49 -42 12 10 Z',fade(-13,-22,0,-112,'#277541','#69b535','#a4dc42'),'#205636',2.8)
      path('M2 7 Q-8 -47 0 -101','','#265e337a',2.3)
      g.restore()
    }
  }
  function stoneHouse() {
    const edge='#10213b'
    oval(-36,714,159,18,'#433f6644','',1, -.132)
    const face=path('M-148 735 Q-130 545 -94 398 Q-22 372 53 389 L111 691 Q79 734 -6 736Z',
      fade(-105,578,92,535,'#2b3c57','#4d6f86','#24425a','#44617b'),edge,3.3)
    g.save();g.clip(face)
    for(let i=0;i<93;i++){
      const x=-98+rnd()*210,y=372+rnd()*352
      wash(x,y,4+rnd()*15,3+rnd()*12,pick(['#52628157','#13335660','#b7d5eb36']))
    }
    grain(.63,.71);g.restore()
    path('M79 493 L95 485 L109 578 L95 588Z','#426581',edge,2.6)
    path('M19 506 L38 507 L73 596 L48 619 L29 615Z','#122c48',edge,2.7)
    const nose=path('M38 507 L60 502 L84 603 Q76 614 47 619Z',fade(39,518,74,519,'#425c7a','#7b9eb1','#6189a7'),edge,3.3)
    g.save();g.clip(nose);grain(.72,.57);g.restore()
    windowAt(11,545,1.02,.91,.234)
    windowAt(72,523,.61,.739,-.036)
    const top=path('M-132 500 L-110 400 Q-35 366 51 388 Q58 394 72 470 Q-24 523 -132 500Z',
      fade(-59,458,56,440,'#2e5774','#365973','#4a7696','#688aa2'),edge,3.2)
    g.save();g.clip(top);grain(.72,.64);g.restore()
    oval(-27,395,82,18,'#6d91a6','#162e4b',2.4,-.068)
    const brow=path('M-145 492 Q-5 523 67 466 L85 468 L91 498 Q-3 542 -155 525 Z',
      fade(-83,528,56,486,'#2a425e','#5989a8','#7c94b2'),edge,3.4)
    path('M-118 502 Q4 528 84 469 L67 465 Q-17 523 -143 492Z','#7fa4bf',edge,1.9)
    g.save();g.clip(brow);grain(.7,.82);g.restore()
    path('M36 724 L34 663 Q35 626 59 626 Q84 623 88 705 Z','#172743',edge,2.5)
    path('M40 723 Q29 641 53 631 Q71 619 80 704Z',fade(38,653,83,648,'#745129','#b78947','#976f3c'),edge,2.2)
    path('M48 719 Q39 662 47 639 M56 715 Q55 683 53 632 M68 708 Q67 671 60 630 M73 708 Q72 666 67 636','','#644624',1.7)
    oval(74,674,3.5,5.5,'#e9e2ab','#372e26',1.2)
    for(const x of [86,153]) {
      g.save();g.translate(x,0)
      const p=path('M0 724 L60 671 L89 670 L36 729 Z','#a3a1a5','#2a2a39',2.5)
      path('M0 724 L36 725 L36 729 L0 727Z','#414157','#29233b',1.7)
      for(let i=1;i<5;i++) path('M'+(8*i)+' 721 l55 -49','','#54536b',.85)
      g.clip(p);grain(.54,.48)
      g.restore()
    }
  }
  function rockHouse() {
    oval(-20,986,165,12,'#342b4556','',1,-.129)
    const stone=path('M-178 982 Q-191 794 -41 775 C45 769 107 810 126 865 Q147 905 150 948 Q120 977 78 977 Q58 996 15 996 Q-77 1013 -178 982Z',
      fade(-68,980,110,800,'#2c2124','#432520','#5d3833','#4d2d29'),'#1f1821',3.4)
    g.save();g.clip(stone)
    for(let i=0;i<68;i++) {
      const x=-92+rnd()*173,y=801+rnd()*118
      wash(x,y,6+rnd()*21,14+rnd()*34,x<15?'#33202046':'#b4919147',rnd()*.7-.78)
    }
    path('M7 821 l26 -8 -4 -8 20 12 15 18 -28 -16 -2 10 -27 -5Z','#cba9a35a')
    path('M71 883 q16 9 29 39 l-8 -8 1 10 -13 -12Z','#cb9b9452')
    grain(.54,.77);g.restore()
    path('M-27 773 L-24 699 L-19 699 L-18 774 M-72 730 L19 748 L20 742 L41 757 L18 765 L19 758 L-76 738Z','#ddb339','#755321',2.6)
    path('M-16 743 L21 751 20 746 L32 755','','#fff485',2.1)
  }
  if(stage==='home'){
    const building=(x:number,y:number,k:number,draw:()=>void)=>{
      g.save();g.translate(x,y);g.scale(k,k);draw();g.restore()
    }
    building(211,4,1.04,pineappleHouse)
    building(1028,-246,.69,stoneHouse)
    building(1270,-420,.64,rockHouse)
    for(const [x,y,h] of [[405,-46,.8],[1942,-98,1.26],[1168,-361,.8],[833,-202,1.46]]){
      flower(x,y,h,.5,'#e6fcbd5c')
    }
  }else if(!stage){
    pineappleHouse()
    stoneHouse()
    rockHouse()
  }


  function fanShell(x:number,y:number,size:number,a:number,hue='#e084d1') {
    g.save();g.translate(x,y);g.rotate(a);g.scale(size,size)
    oval(0,4,52,10,'#775d8363')
    const rim='#592d60'
    for(const i of [-3,-2,3,2,-1,0,1]) {
      g.save();g.rotate(i*.326)
      const h=1-Math.abs(i)*.071
      g.scale(1,h)
      path('M-6 1 Q-26 -45 -15 -58 Q0 -74 14 -56 Q23 -44 6 2Z',fade(-15,-55,12,-48,'#a746a5',hue,'#ffbdeb',hue),rim,1.86)
      path('M-5 -1 Q-16 -34 -6 -57','','#fce0fcba',2.2)
      path('M1 -5 Q-7 -34 -4 -46','','#742f7d80',1.3)
      g.restore()
    }
    oval(0,0,13,6,hue,rim,1.7)
    g.restore()
  }
  function rock(x:number,y:number,w:number,h:number,a:number) {
    g.save();g.translate(x,y);g.rotate(a);g.scale(w/30,h/20)
    const s = path('M-29 4 Q-22 -19 -4 -17 Q18 -19 30 4 Q24 12 -5 10 Q-24 10 -29 4Z',fade(0,-16,1,11,'#a4acca','#696f94','#505677'),'#353852',1.64)
    path('M-22 1 Q-11 -13 -1 -12 L-2 -8 8 -8 Q-10 -3 -22 1Z','#e2eff9a4')
    g.clip(s)
    grain(.42,.5);g.restore()
  }
  function kelp(x:number,y:number,s:number) {
    g.save();g.translate(x,y);g.scale(s,s)
    oval(2,-2,66,12,'#526f7260')
    const seaweeds=[[-.61,102,-.3],[-.23,127,.07],[.35,111,-.03],[.61,82,.25],[.01,148,.28],[-.48,76,-.2],[.44,95,.01]]
    for(const [a,height,k] of seaweeds) {
      g.save();g.rotate(a);g.scale(k<0?-1:1,height/147)
      const shape=path('M-5 -11 C7 -49 -21 -50 -8 -83 Q1 -103 -7 -119 Q-12 -135 3 -152 Q1 -137 9 -122 C24 -91 -5 -91 10 -62 Q20 -31 0 -11Z',
        fade(-6,-18,4,-140,'#195952','#288354','#81bc47','#b5d84c'),'#214e41',1.9)
      path('M-1 -14 Q11 -43 1 -61 Q-5 -73 4 -98 Q10 -107 1 -123','','#285037bf',1.58)
      g.clip(shape);grain(.5,.52);g.restore()
    }
    const branches='M-30 -5 Q-23 -30 -47 -51 M-32 -30 Q-27 -49 -23 -45 M-40 -41 L-41 -55 M-37 -21 Q-46 -36 -54 -27 M-49 -31 L-56 -40 M-42 -29 L-40 -37'
    path(branches,'','#744221',8.3)
    path(branches,'','#ffc965',5.3)
    for(const [u,v] of [[33,-21],[24,-10],[46,-34]]) {
      for(let i=0;i<11;i++) {
        const a=i*tau/11
        oval(u+Math.cos(a)*7,v+Math.sin(a)*7,7.9,2.3,'#e3adf0','#726092',.84,a)
      }
      oval(u,v,4,3,'#8a61ae','#522369',.9)
    }
    rock(-27,-6,20,13,-.11)
    rock(35,-6,19,11,.16)
    rock(-7,-2,23,14,-.1)
    g.restore()
  }
  function coral(x:number,y:number,size:number,hue:string) {
    g.save();g.translate(x,y);g.scale(size,size)
    oval(0,6,73,14,'#70457938')
    const d='M-8 7 Q-20 -12 -9 -51 Q-19 -74 -8 -109 M-9 -53 Q21 -60 11 -83 M-8 -35 Q-50 -42 -42 -81 M-42 -58 Q-61 -61 -60 -75 M-8 -14 Q44 -17 39 -81 M36 -38 Q63 -45 59 -63 M-13 -91 Q-31 -87 -31 -102'
    path(d,'','#71364d',16.8)
    path(d,'',hue,12)
    path('M-11 1 Q-20 -12 -13 -42 M40 -55 Q40 -66 36 -77 M-47 -67 L-46 -76','','#ffdfaa99',2.3)
    rock(-17,-1,29,17,.17)
    rock(10,5,22,12,.1)
    g.restore()
  }
  // Replace inactive lanes with little reefs. Their depth is deliberately
  // capped at the edge of the next playable tile.
  if(!stage && activeRows.length<5){
    const single=activeRows.length===1
    for(const [x,y,w,h] of [[684,285,680,99],[1295,943,760,148],[1780,259,337,82]]){
      wash(x,y,w,h,'#53c5b940',-.05)
    }
    for(const [x,y,k] of [[520,329,.62],[1515,329,.75],[889,978,.51],[1762,1005,.68]]){
      kelp(x,y,k)
      rock(x+k*70,y+k*13,k*41,k*26,.01)
    }
    coral(1170,325,.74,'#f76e72')
    fanShell(790,287,.65,.23)
    fanShell(445,957,.9,-.4)
    coral(1365,980,.92,'#f5899b')
    if(single){
      coral(1640,447,.74,'#ff9281')
      fanShell(885,457,.68,-.53)
      kelp(557,824,.59)
      coral(688,887,.53,'#ff7364')
      fanShell(1142,842,.85,.05)
      for(let i=0;i<6;i++){
        const x=604+i*176,y=417+Math.sin(i*2.4)*38
        rock(x,y,12+i,9,.12)
        rock(1700-i*116,794+19*Math.cos(i),21,14,-.06)
      }
    }
  }
  if(bottom>1660){
    for(let i=0;i<36;i++){
      const y=1674+i*177%1184
      wash((i*217)%2186,y,165+(i*79)%202,22+(i*141)%40,'#c8eed52b',-.06)
    }
    kelp(112,bottom+50,2.73)
    coral(343,bottom+15,1.82,'#ff8f7e')
    fanShell(685,bottom-44,1.6,.23)
    kelp(1894,bottom+70,2.92)
    coral(1667,bottom+65,2.23,'#f08ac1')
  }
  if(stage==='home'){
    kelp(-4,755,2.38)
    coral(105,728,1.67,'#ff8d71')
    kelp(1966,704,2.15)
    coral(1780,704,1.35,'#fc85aa')
    fanShell(1128,665,.94,.5)
    fanShell(420,668,.68,-.24)
    for(const [x,y,w] of [[330,570,31],[1890,641,34],[1237,603,15],[1084,390,21]])rock(x,y,w,w*.63,-.23)
  }else if(stage==='pick'){
    coral(1912,356,1.27,'#fc85aa')
    kelp(1990,373,1.47)
    kelp(1124,251,.86)
    fanShell(1883,878,.83,.19)
  }else kelp(1601,148,.97)
  if(!stage || stage==='pick'){
    const dusk=level===-4||level>=9
    const bloom=level===-3||level>=5
    if(dusk||bloom){
      const tint=fade(0,-150,0,1100,...(dusk?['#222a7cb5','#6152a58c','#7488be59','#32519582']:['#ed8dd258','#e1a2dc48','#ffb0c133','#e8a8ca55']))
      g.fillStyle=tint;g.fillRect(-550,-700,3200,2800)
      coral(1896,830,.87,dusk?'#6bd9cf':'#f15a92')
      kelp(1974,835,.8)
      for(let i=0;i<11;i++){
        const x=1812+i*103%180,y=241+i*113%489
        oval(x,y,3,3,'#fffca6')
        wash(x,y,17,17,'#fef7ad77')
      }
    }
  }
  kelp(29,1209,1.13)
  fanShell(929,1135,1.06,-.48)
  fanShell(1943,1040,.63,.091,'#ddafcd')
  oval(284,1105,25,7,'#627d9c40')
  rock(285,1105,18,12,.08)
  for(const [x,y,s] of [[-301,351,1.31],[-422,1314,1.6],[2190,867,1.46],[2432,362,.82],[994,1465,1.24],[1941,1506,1.13]]) kelp(x,y,s)
  for(const [x,y,s] of [[-362,368,.89],[2116,891,1.4],[2153,231,.86],[605,1475,1.56],[2012,1510,1.62]]) coral(x,y,s,x%2?'#ff8365':'#fb7e99')
  for(const [x,y,s] of [[-222,500,.7],[2164,1096,.98],[2322,420,.42],[781,1472,.77],[1733,1255,.75]]) fanShell(x,y,s,.32)
  for(const [x,y,s] of [[-155,501,.81],[2212,1114,.69],[2366,415,.95],[839,1464,.62],[1659,1267,.88]]) rock(x,y,31*s,21*s,-.033)
  for(const [x,y,s] of [[16,344,.31],[145,314,.36],[643,980,.24],[1882,43,.24],[1256,12,.33],[1321,1122,.34]]) {
    flower(x,y,s,.42,x<100?'#ffed5bbc':'#f0e3ce39')
  }
  g.restore()
}
