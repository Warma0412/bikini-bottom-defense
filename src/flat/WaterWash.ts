// The watercolour layer is drawn onto the static plate, never onto a moving actor.
let tooth:HTMLCanvasElement|undefined
function stipple() {
  if(tooth)return tooth
  const tile=document.createElement('canvas')
  const size=384
  tile.width=tile.height=size
  const g=tile.getContext('2d')!
  let s=1608
  const rand=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)-.5
  // Build up horizontal watery patches and the finer tooth of the paper.
  g.fillStyle='#808080';g.fillRect(0,0,size,size)
  for(const [w,h,alpha] of [[7,14,.69],[15,26,.36],[54,83,.22],[104,159,.22],[384,384,.2]]){
    const layer=document.createElement('canvas')
    layer.width=w;layer.height=h
    const wash=layer.getContext('2d')!
    const ink=wash.createImageData(w,h)
    for(let i=0;i<ink.data.length;i+=4){
      const shade=128+rand()*240
      ink.data[i]=shade+rand()*69
      ink.data[i+1]=shade+rand()*20
      ink.data[i+2]=shade+rand()*102
      ink.data[i+3]=255
    }
    wash.putImageData(ink,0,0)
    // Mirrored edges keep the grain seamless, even through a resize.
    g.globalAlpha=alpha
    for (const a of [-1,1])for(const b of [-1,1]){
      g.setTransform(a,0,0,b,size/2,size/2)
      g.drawImage(layer,0,0,size/2,size/2)
    }
  }
  tooth=tile
  return tile
}

export function waterWash(g:CanvasRenderingContext2D,w:number,h:number,horizon:number) {
  g.save()
  g.resetTransform()
  const surf=g.createLinearGradient(0,0,0,horizon*1.18)
  surf.addColorStop(0,'#359cad')
  surf.addColorStop(.26,'#4fa8afe8')
  surf.addColorStop(.63,'#83cecd73')
  surf.addColorStop(.87,'#9ed8d227')
  surf.addColorStop(1,'#9bd8d200')
  g.fillStyle=surf
  g.fillRect(0,0,w,horizon*1.18)
  for(const [x,y,scale,rotation] of [[.035,.27,.127,-.16],[.55,.08,.18,.1],[.992,.26,.15,.79],[.143,.93,.087,.28]]){
    g.save()
    g.translate(x*w,y*horizon)
    const size=Math.min(w,h*1.4)*scale/160
    g.scale(size,size*.9)
    g.rotate(rotation)
    g.lineJoin='round';g.lineCap='round'
    g.lineWidth=4.2
    g.strokeStyle=rotation>0?'#bde5d14f':'#b5e3dd5a'
    const shape=new Path2D('M-20 -12C-60 -79 -12 -92 -6 -24C37 -108 67 -42 15 -14C92 -24 72 36 23 8C52 85 0 79 -3 23C-66 98 -96 7 -32 7C-112 -40 -83 -75 -20 -12Z')
    g.stroke(shape)
    g.beginPath();g.ellipse(-5,-3,7,9,.4,0,Math.PI*2);g.stroke();g.restore()
  }
  g.fillStyle='#e2d5a421'
  g.fillRect(0,0,w,h)
  paperTooth(g,w,h,.58)
  g.restore()
}

export function paperTooth(g:CanvasRenderingContext2D,w:number,h:number,strength:number) {
  g.save()
  g.resetTransform()
  g.globalAlpha=strength
  g.globalCompositeOperation='soft-light'
  g.fillStyle=g.createPattern(stipple(),'repeat')!
  const k=Math.max(.85,Math.min(w,h)/710)
  g.scale(k*1.31,k)
  g.fillRect(0,0,w/(k*1.31),h/k)
  g.restore()
}
