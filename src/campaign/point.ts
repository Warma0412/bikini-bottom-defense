// x runs along a lane and z across lanes. y is the lift above the sand,
// used for jumping, floating pickups and thrown food on the painted board.
export class Point {
  constructor(public x=0, public y=0, public z=0) {}
  clone() { return new Point(this.x,this.y,this.z) }
  set(x:number,y:number,z:number){ this.x=x; this.y=y; this.z=z; return this }
  setY(y:number){ this.y=y; return this }
  copy(p:Point){ return this.set(p.x,p.y,p.z) }
  add(p:Point){ return this.set(this.x+p.x,this.y+p.y,this.z+p.z) }
  sub(p:Point){ return this.set(this.x-p.x,this.y-p.y,this.z-p.z) }
  multiplyScalar(k:number){ return this.set(this.x*k,this.y*k,this.z*k) }
  distanceToSquared(p:Point){ return (this.x-p.x)**2 + (this.y-p.y)**2 + (this.z-p.z)**2 }
  distanceTo(p:Point){ return Math.hypot(this.x-p.x,this.y-p.y,this.z-p.z) }
  lerpVectors(a:Point,b:Point,t:number) {
    return this.set(a.x+(b.x-a.x)*t, a.y+(b.y-a.y)*t, a.z+(b.z-a.z)*t)
  }
  lerp(b:Point,t:number){ return this.lerpVectors(this,b,t) }
  toArray(){ return [this.x,this.y,this.z] }
}