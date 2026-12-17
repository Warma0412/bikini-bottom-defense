// Read directly from each fighter. A heal can undo a torn costume on the
// very next frame, without bookkeeping or stale effects on reused portraits.
export type Wear = 0 | 1 | 2
export function wear(remaining:number,max:number):Wear {
  return remaining<=max*.32 ? 2 : remaining<=max*.65 ? 1 : 0
}

type Pen = CanvasRenderingContext2D
// These details are attached in the same local frame as the moving head,
// sleeve, shell or panel, before any foreground arms and props are drawn.
function local(g:Pen,x:number,y:number,scale:number,angle:number) {
  g.save()
  g.translate(x,y)
  g.rotate(angle)
  g.scale(scale,scale)
}

function path(d:string){
  let shape:Path2D|undefined
  return () => shape??=new Path2D(d)
}

const plaster = path('M-11 -7 Q-17 -7 -17 0 Q-17 7 -11 7 L11 7 Q17 7 17 0 Q17 -7 11 -7 Z')
const gauze = path('M-6 -6.4 H6 V6.4 H-6Z')
const holes = path('M-12 -2v.4 M-10 2v.4 M-3 0v.4 M3 0v.4 M10 -2v.4 M12 2v.4')
export function bandage(g:Pen,x:number,y:number,scale=1,angle=-.5){
  local(g,x,y,scale,angle)
  g.fillStyle='#efa965';g.fill(plaster())
  g.strokeStyle='#713c2b';g.lineWidth=1.8;g.stroke(plaster())
  g.fillStyle='#fff4d6';g.fill(gauze())
  g.strokeStyle='#a86240';g.lineWidth=1;g.stroke(gauze())
  g.lineWidth=1.9;g.stroke(holes())
  g.restore()
}

const tear = path('M-16 -3 L-9 -3 L-12 -9 L-4 -5 L1 -8 L4 -3 L14 -5 L10 0 L16 4 L4 3 L7 9 L-3 5 L-11 8 L-8 2Z')
const seam = path('M-17 1 L-12 4 L-15 9 M-6 10 L-3 8 L2 10 M15 -9 L9 -8')
export function rip(g:Pen,x:number,y:number,inner:string,scale=1,angle=-.32){
  local(g,x,y,scale,angle)
  g.fillStyle=inner;g.fill(tear())
  g.strokeStyle='#43272c';g.lineWidth=1.9;g.stroke(tear())
  g.strokeStyle='#fffae7';g.lineWidth=1.6;g.stroke(seam())
  g.restore()
}

const drop = path('M0 -15 C2 -6 9 0 8 7 C7 16 -6 16 -8 7 Q-10 1 0 -15Z')
const shine = path('M-3 1 Q-6 6 -2 8')
export function sweat(g:Pen,x:number,y:number,t:number,scale=1){
  const slide=(t*.8)%1
  local(g,x,y+slide*slide*14,scale*(.88+.12*Math.sin(slide*Math.PI)),.19)
  g.globalAlpha*=Math.min(1,slide*8,(1-slide)*8)
  g.fillStyle='#72dcfc';g.fill(drop())
  g.strokeStyle='#19587c';g.lineWidth=1.8;g.stroke(drop())
  g.strokeStyle='#fcffff';g.lineWidth=3.1;g.stroke(shine())
  g.restore()
}

const crack = path('M-19 -17 L-8 -14 L0 0 L-2 -12 L4 -18 M-11 16 L0 0 L10 5 L20 2 M0 0 L-13 -2')
export function fracture(g:Pen,x:number,y:number,scale=1,angle=0){
  local(g,x,y,scale,angle)
  g.lineWidth=3.8;g.strokeStyle='#fffdebcb';g.stroke(crack())
  g.lineWidth=1.9;g.strokeStyle='#283446';g.stroke(crack())
  g.restore()
}

const puff = path('M-8 6 C-16 6 -15 -6 -7 -6 C-6 -15 7 -16 8 -6 C17 -6 16 8 8 8 Q-2 14 -8 6Z')
export function smoke(g:Pen,x:number,y:number,t:number,scale=1){
  for(let i=0;i<3;i++){
    const time=(t*.92+i/3)%1
    local(g,x+time*scale*18,y-time*scale*47,scale*(.3+time),time*4)
    g.globalAlpha*=.85*(1-time)
    g.fillStyle=i%2?'#4c4560':'#7d7080';g.fill(puff())
    g.strokeStyle='#3d3448';g.lineWidth=1.6;g.stroke(puff())
    g.restore()
  }
}
