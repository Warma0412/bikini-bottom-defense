// The map is painted once on entry. All coordinates are relative to the
// paper, except the rocks, which keep their shape on a tall phone.
type Pen = CanvasRenderingContext2D
type XY = [number, number]
const tau = Math.PI * 2
const dice = (seed: number) => () => ((seed = (Math.imul(1664525, seed)+1013904223) >>> 0) / 4294967296)

// Seamless wet pigment. Coarse pools, their broken rims and fine paper grain
// are sampled together, so the same texture can also bleed into rock faces.
let pigment: HTMLCanvasElement | undefined
function makePigment() {
  if (pigment) return pigment
  const n = 512, mask = n-1, rand = dice(723844)
  const depth = new Float32Array(n*n)
  for (const [size, weight] of [[128,.67],[64,.57],[32,.52],[16,.47],[8,.39],[4,.37],[2,.33],[1,.31]]) {
    const side = n/size, tile = new Float32Array(side*side)
    for (let i=0;i<tile.length;i++) tile[i]=rand()-.5
    for (let y=0;y<n;y++) {
      const row = Math.floor(y/size), r0 = row*side, r1 = ((row+1)%side)*side
      const v = y/size-row
      for (let x=0;x<n;x++) {
        const ix = Math.floor(x/size), jx = (ix+1)%side, u = x/size-ix
        const a = tile[r0+ix]*(1-u)+tile[r0+jx]*u
        const b = tile[r1+ix]*(1-u)+tile[r1+jx]*u
        depth[y*n+x] += weight*(a+(b-a)*v)
      }
    }
  }
  const paper = document.createElement('canvas')
  paper.width=paper.height=n
  const pen=paper.getContext('2d')!, image=pen.createImageData(n,n)
  for (let y=0;y<n;y++) for (let x=0;x<n;x++) {
    const i=y*n+x
    const warm=depth[((y+107)&mask)*n+((x+217)&mask)], cold=depth[((y+142)&mask)*n+((x+321)&mask)]
    const a=depth[((n+y+warm*9)&mask)*n+((n+x+cold*10)&mask)]
    const rim = Math.max(0,1-Math.abs(a+.32)*9)
    const base = 128+a*115-rim*31+depth[i]*30
    image.data[i*4]=base+warm*52
    image.data[i*4+1]=base+cold*19
    image.data[i*4+2]=base-warm*31+cold*32
    image.data[i*4+3]=255
  }
  pen.putImageData(image,0,0)
  pigment=paper
  return paper
}

export function paintSeabed(g:Pen,w:number,h:number,detail=true) {
  if (w<=0||h<=0) return
  const rand=dice(931782)
  const s=Math.min(w/1450,h/1024)
  const scale=detail?Math.min(1.4*s,Math.sqrt(w*h)/1218):Math.min(w/700,h/500)
  const grain=g.createPattern(makePigment(),'repeat')!
  function texture(x:number,y:number,width:number,height:number,opacity:number,k:number) {
    g.save()
    g.globalAlpha*=opacity
    g.imageSmoothingQuality='high'
    g.globalCompositeOperation='overlay'
    g.fillStyle=grain
    g.scale(k,k)
    g.fillRect(x/k,y/k,width/k,height/k)
    g.restore()
  }
  function spot(x:number,y:number,rx:number,ry:number,color:string,tilt=0) {
    g.beginPath()
    g.ellipse(x,y,rx,ry,tilt,0,tau)
    g.fillStyle=color
    g.fill()
  }
  function wash(x:number,y:number,rx:number,ry:number,hex:string,tilt=0) {
    g.save()
    g.translate(x,y)
    g.rotate(tilt)
    g.scale(rx,ry)
    const c = g.createRadialGradient(0,0,0,0,0,1)
    c.addColorStop(0,hex)
    c.addColorStop(.48,hex)
    c.addColorStop(1,hex.slice(0,7)+'00')
    g.fillStyle=c
    g.fillRect(-1,-1,2,2)
    g.restore()
  }
  // Dry, uneven edges between the main knots of an ink line.
  function edge(points:XY[],rough:number,closed=true) {
    const p=new Path2D()
    p.moveTo(...points[0])
    for (let i=1;i<points.length+Number(closed);i++) {
      const [x,y]=points[i-1], [xx,yy]=points[i%points.length]
      const steps=Math.ceil(Math.hypot(xx-x,yy-y)/5.2)
      let d=0
      for (let k=1;k<steps;k++) {
        d=d*.44+(rand()-.5)*rough
        p.lineTo(x+(xx-x)*k/steps+d,y+(yy-y)*k/steps+(rand()-.5)*rough)
      }
      p.lineTo(xx,yy)
    }
    if (closed) p.closePath()
    return p
  }
  function ink(p:Path2D,color:string,width:number) {
    g.strokeStyle=color
    g.lineWidth=width
    g.stroke(p)
  }
  function stain(p:Path2D,color:string|CanvasGradient) {
    g.fillStyle=color
    g.fill(p)
  }

  g.save()
  g.beginPath()
  g.rect(0,0,w,h)
  g.clip()
  g.lineJoin=g.lineCap='round'
  const ground=g.createLinearGradient(0,0,0,h)
  ground.addColorStop(0,detail?'#a4bcb2':'#dae4cf')
  ground.addColorStop(.39,detail?'#ceddce':'#f4edd2')
  ground.addColorStop(.79,detail?'#e6e8da':'#f6efd6')
  ground.addColorStop(1,detail?'#d5dfcc':'#e4e5c9')
  g.fillStyle=ground
  g.fillRect(0,0,w,h)
  if (!detail) g.globalAlpha*=.53
  wash(.59*w,.62*h,w*.44,h*.45,'#fff9ed7f')
  wash(.07*w,.24*h,w*.29,h*.32,'#517c7a38')
  wash(.94*w,.73*h,w*.22,h*.39,'#81ada32c')
  const colors=['#567b7e13','#86a28a24','#fffce936','#8cb4a629','#fffff83d','#fff2c517']
  for(let i=0;i<(detail?118:32);i++){
    const r=scale*(45+rand()*262)
    wash(w*rand(),h*rand(),r,r*(.19+rand()*.65),colors[i%colors.length],rand()*.95-.48)
  }

  // Blunt pools of pigment on the shadow side, a sliver of dry paper on the crest.
  function ridge(knots:XY[],size:number,opacity:number){
    const top:XY[]=[], bottom:XY[]=[], glint:XY[]=[]
    let wobble=0, breadth=1
    const count=knots.length-1
    if (h>w) {
      const mid=knots[Math.floor(count/2)][1]
      knots=knots.map(([x,y]):XY=>[x,mid+(y-mid)*w/h])
    }
    for(let i=0;i<count;i++){
      const a=knots[Math.max(0,i-1)],b=knots[i],c=knots[i+1],d=knots[Math.min(i+2,count)]
      const steps=Math.max(4,Math.ceil((c[0]-b[0])*w/(4*scale)))
      for(let j=0;j<steps;j++){
        const t=j/steps, u=t*t, v=u*t
        const x=(b[0]+(c[0]-b[0])*t)*w
        wobble=.79*wobble+(rand()-.5)*scale*2.2
        const y=h*(b[1]*(2*v-3*u+1)+c[1]*(3*u-2*v)+.5*(c[1]-a[1])*(v-2*u+t)+.5*(d[1]-b[1])*(v-u))+wobble
        breadth=.94*breadth+.06+(rand()-.5)*.22
        const thickness=size*scale*Math.min(1,(i+t)*1.8,(count-i-t)*1.9)*Math.max(.16,breadth)
        top.push([x,y])
        bottom.push([x,y+thickness])
        glint.push([x,y-thickness*(.5+rand()*.2)])
      }
    }
    function ribbon(points:XY[],color:string){
      const p=new Path2D()
      for(const [x,y] of points) p.lineTo(x,y)
      p.closePath()
      stain(p,color)
    }
    g.save()
    g.globalAlpha*=opacity
    ribbon(top.concat(bottom.reverse()),'#527a75')
    const l=Math.floor(rand()*top.length*.6), r=Math.floor(l+top.length*.33)
    ribbon(top.slice(l,r).concat(glint.slice(l,r).reverse()),'#fffff9')
    g.restore()
  }
  ridge([[-.02,.08],[.05,.027],[.09,-.03]],15,.18)
  ridge([[.22,.039],[.29,.049],[.35,.043],[.40,.016]],8,.2)
  ridge([[-.03,.37],[.1,.302],[.24,.261],[.33,.212],[.39,.127],[.45,.094],[.54,.077]],10,.16)
  ridge([[.28,.34],[.33,.301],[.36,.245],[.401,.213],[.472,.205],[.56,.226],[.67,.198],[.72,.205],[.79,.263],[.837,.267]],9,.126)
  ridge([[.642,.048],[.708,.071],[.754,.063],[.85,.115],[.905,.179],[1.01,.235]],11,.14)
  ridge([[.915,.132],[.929,.157],[.975,.189]],5,.18)
  ridge([[-.03,.456],[.063,.415],[.156,.419],[.224,.371],[.278,.35]],10,.105)
  ridge([[.315,.479],[.365,.451],[.407,.413],[.471,.379]],11,.095)
  ridge([[.676,.285],[.78,.343],[.875,.308],[.98,.355],[1.05,.347]],15,.09)
  ridge([[.772,.372],[.84,.422],[.867,.438],[.899,.469],[.936,.474],[.965,.489],[1.024,.466]],13,.235)
  ridge([[.792,.36],[.858,.394],[.912,.396],[.96,.43],[1.03,.416]],6,.134)
  ridge([[-.02,.65],[.077,.681],[.158,.719],[.248,.776],[.32,.81]],9,.173)
  ridge([[.063,.621],[.119,.64],[.205,.702],[.264,.724],[.338,.742],[.369,.75]],7,.15)
  ridge([[.05,.782],[.11,.789],[.207,.854],[.26,.881],[.334,.865],[.411,.874],[.481,.837],[.546,.822],[.617,.769]],12,.174)
  ridge([[.444,.776],[.522,.781],[.616,.74],[.68,.679]],13,.135)
  ridge([[.64,.78],[.774,.72],[.893,.677],[.967,.596],[1.03,.561]],15,.123)
  ridge([[.40,.958],[.487,.96],[.524,.914],[.621,.876],[.683,.831],[.75,.831]],8,.105)
  ridge([[.002,.923],[.046,.908],[.075,.948],[.154,.967],[.248,1.025]],16,.14)

  const specks = ['#292e37','#fdfbec','#4d5244','#9f6745','#444239','#233e3d','#de935b','#fafce5']
  for (let i=0;i<Math.min(2500,w*h/(scale*scale*980));i++) {
    g.save()
    const x=w*rand(),y=h*rand()
    const r=(.55+rand()**2*2.24)*scale
    const color = specks[Math.floor(rand()*specks.length)]
    g.globalAlpha*=.17+rand()**2*.53
    spot(x,y,r,r*(.48+rand()*.56),color,rand()*tau)
    if(i%7===0)spot(x+rand()*r*8,y+rand()*r*9,r*.62,r*.44,color)
    if(i%13===0)spot(x,y,r*1.35,r*1.13,color+'38')
    g.restore()
  }
  texture(0,0,w,h,.22,1.52*scale)
  texture(0,0,w,h,.12,.75*scale)

  if (detail) {
    // Slate, sea glass, plum basalt and ochre. The outline, facets and
    // reflected light are separate washes so no two stones share a stamp.
    const indigo=['#0c1837','#7789a8','#252951','#719a8f','#443976','#182445','#c6d8ea']
    const glass=['#25304d','#7aa7bd','#455780','#71ac9e','#755188','#29456b','#d8f7e4']
    const violet=['#1a1b35','#a4a1bd','#473364','#728494','#794f87','#2c1c50','#f6e4ff']
    const ochre=['#562d1c','#fdce88','#95593d','#d98b53','#e8a265','#834630','#fff6db']
    const jade=['#273837','#60958f','#49544f','#749b85','#7e384e','#2b5151','#c2ddd7']
    function stone(u:number,v:number,scaleX:number,scaleY:number,tilt:number,colors:string[]){
      const [line,light,deep,sea,bruise,shade,shine]=colors
      g.save()
      g.translate(w*u,h*v)
      g.rotate(tilt)
      g.scale(s*scaleX,s*scaleY)
      const size=Math.max(Math.abs(scaleX),scaleY)
      const thickness=size>.56?4.1:9
      const contour:XY[]=[[-156,33],[-141,2],[-120,-11],[-93,-51],[-70,-68],[-35,-73],[3,-92],[27,-86],[56,-74],[84,-71],[98,-57],[110,-31],[134,-10],[143,12],[137,39],[125,56],[99,62],[54,73],[15,87],[-12,82],[-87,80],[-106,72],[-111,60],[-147,50]]
      const rim=contour.map(([x,y]):XY=>[x+(rand()-.5)*16,y+(rand()-.5)*14])
      if(size<.56) {
        // The pebbles settle on their own shallow facets.
        const slope=rand()-.5
        for (const pt of rim) {
          pt[0]+=(pt[1]-15)*slope
          if (pt[1]>44) pt[1]=61+(pt[1]-61)*.48+rand()*17
          if (pt[1]<-28) pt[1]-=rand()*24
        }
      } else if (colors===glass) {
        for (const pt of rim) pt[0]-=pt[1]*.21
      }
      const p=edge(rim,4.5)
      g.save()
      g.translate(scaleX>0?14:-14,20)
      wash(6,23,195,115,'#26414152')
      stain(edge(rim,9),'#385a5470')
      g.restore()
      const tint=g.createLinearGradient(-60,-81,2,84)
      tint.addColorStop(0,light)
      tint.addColorStop(.63,deep)
      tint.addColorStop(1,shade)
      stain(p,tint)
      g.save()
      g.clip(p)
      stain(edge([[-165,32],[-104,5],[-59,-54],[-38,-61],[88,-45],[37,-80],[9,-109],[-165,-70]],5),light+'76')
      stain(edge([[-94,99],[-65,44],[16,40],[70,12],[103,-43],[171,9],[180,88]],6),sea+'8e')
      stain(edge([[157,-34],[116,22],[103,50],[36,81],[-114,69],[-42,44],[15,56],[49,32],[74,-51]],5),shade+'85')
      for (let j=0;j<45;j++) {
        const x=rand()*295-147,y=rand()*156-78,d=13+rand()**2*58
        const tone=[light,deep,sea,bruise,shade][j%5]
        wash(x,y,d,d*(.44+rand()*.71),tone+'74',rand()*.68-.51)
      }
      if (size>.56) {
        const dark = colors===glass?deep:line
        stain(edge([[-95,82],[-42,35],[-16,24],[22,18],[16,39],[28,43],[43,32],[72,35],[32,57],[6,58],[-28,78]],9),dark+'94')
        wash(-36,45,56,38,dark+'63',-.3)
        wash(108,-37,97,81,shade+'68',.53)
        stain(edge([[-37,-81],[27,-77],[48,-57],[54,-44],[16,-59],[-11,-66],[-20,-52],[-80,-56]],5),light+'57')
      }
      const width=size>.56?1.23:2.65
      g.translate(rand()*95,rand()*85)
      texture(-280,-205,530,425,.61,width)
      texture(-280,-205,530,425,.16,width*.48)
      g.restore()
      ink(p,line+'50',thickness*2.1)
      ink(p,line+'dd',thickness)
      ink(edge(rim.slice(14,23),3,false),line+'9e',thickness*.98)
      const accents:XY[][]=[
        [[-164,46],[-140,49],[-114,48],[-106,44],[-90,44]],
        [[77,66],[109,60],[138,59],[152,55]],
        [[-6,-81],[-43,-67],[-71,-61],[-95,-48],[-104,-33]],
        [[85,-65],[94,-56],[100,-36]],
        [[-66,6],[-32,-20],[-26,-18],[-13,-24]],
        [[109,-9],[88,21],[77,21],[57,41]]
      ]
      for (let j=0;j<accents.length;j++) {
        if(size<.56&&j>2) break
        ink(edge(accents[j],2.4,false),[line+'c4',line+'ef',shine+'83',shine+'ca',line+'71',line+'94'][j],thickness*(j<2?.73:.57))
      }
      for (let j=0;j<(size>.55?23:7);j++) {
        const x=rand()*187-95,y=rand()*89-45,r=rand()*2+1
        spot(x,y,r,r*.71,j%4?line+'89':shine+'be',rand()*tau)
      }
      if(size>.55){
        stain(edge([[-99,-35],[-60,-55],[-19,-60],[-80,-51]],2),shine+'77')
        ink(edge([[-10,-55],[29,-48],[11,-21]],3,false),shine+'48',4.8)
        spot(-85,38,4,3,'#e8bb7dcd')
      }
      g.restore()
    }
    const tall = h>=w
    stone(.069,.117,.30,.325,-.24,jade)
    stone(.203,.09,.72,.71,-.34,glass)
    stone(.269,.165,.13,.14,-.29,violet)
    stone(tall ? .927 : .904,tall ? .837 : .895,tall ? .52 : .74,tall ? .53 : .78,-.03,indigo)
    stone(.774,.975,-.21,.25,-.15,ochre)
    stone(.823,.986,.11,.12,-.05,ochre)
    stone(.058,tall ? .835 : .887,.26,.28,.22,ochre)
    if(!tall){
      stone(.265,.973,.188,.215,-.16,violet)
      stone(.306,.958,-.12,.14,-.07,violet)
    }
    if (!tall) stone(.961,.712,-.224,.248,.12,ochre)
    function shell(x:number,y:number,size:number,angle:number) {
      g.save()
      g.translate(w*x,h*y)
      g.rotate(angle)
      g.scale(s*size,s*size)
      const shape=new Path2D('M-8 14Q-17 11 -21 1Q-23 -7 -18 -8Q-18 -15 -12 -16Q-9 -23 -2 -21Q7 -23 9 -18Q17 -17 17 -11Q23 -8 21 -2Q26 6 7 16L8 19Q9 22 6 21Q0 18 -6 21Q-11 22 -8 14Z')
      g.save()
      g.translate(3,5)
      stain(shape,'#47606465')
      g.restore()
      const enamel=g.createLinearGradient(-8,-19,-3,20)
      enamel.addColorStop(0,'#f4c7dd')
      enamel.addColorStop(.48,'#e9c1e7')
      enamel.addColorStop(1,'#ba87b7')
      stain(shape,enamel)
      ink(shape,'#493954',2.3)
      ink(new Path2D('M-17 -8Q-17 4 -7 12M-11 -15Q-11 1 -4 11M-2 -20Q-3 3 -1 12M9 -17Q12 -11 2 13M17 -10Q16 1 6 12'),'#69416faa',1.55)
      ink(new Path2D('M-15 -9L-15 -11M-8 -12Q-9 -19 -5 -18M1 -19Q6 -19 7 -15M12 -11L12 -9'),'#fff6edca',2.5)
      g.restore()
    }
    shell(tall ? .075 : .094,tall ? .852 : .92,1.06,.54)
    shell(tall ? .902 : .866,tall ? .803 : .805,.99,-.4)
    shell(.127,.137,.83,.32)
  }
  g.restore()
}
