import { Point } from './point'

type Mark = 'ring' | 'impact' | 'heart' | 'beam' | 'snow' | 'coin'

// The board paints these cues after the characters and before the pickups.
// Keep the same bounded pool when many lane attacks arrive on a single tick.
class Signal {
  visible = false
  mark: Mark = 'ring'
  position = new Point(0, 0, 0)
  delta = new Point(0, 0, 0)
  path: Point[] = []
  age = 0
  life = 0
  angle = 0
  scale = 1
  radius = 0
  opacity = 1
  color = ''
}

export class CombatEffects {
  readonly signals = Array.from({ length: 64 }, () => new Signal())
  private cursor = 0

  private add(mark: Mark, at: Point, life: number) {
    const s = this.signals[this.cursor++ % this.signals.length]
    s.mark = mark
    s.position.copy(at)
    s.visible = true
    s.age = s.angle = 0
    s.life = life
    s.scale = s.opacity = 1
    s.path.length = 0
    return s
  }

  ring(position: Point, color: number, radius = .7) {
    const s = this.add('ring', position, .5)
    s.color = '#' + color.toString(16).padStart(6, '0')
    s.radius = radius
    s.scale = .15
  }

  stamp(position: Point, kind: 'heart' | 'impact') {
    const healing = kind === 'heart'
    const s = this.add(kind, position, healing ? .95 : .32)
    s.position.y += healing ? .86 : .23
  }

  throwItem(points: Point[], kind: 'coin' | 'snow') {
    if (points.length < 2) return
    const s = this.add(kind, points[0], kind === 'coin' ? .28 : .18 * (points.length - 1))
    // Capture the throw when damage is resolved. Targets may move or vanish.
    for (const point of points) s.path.push(point.clone())
  }

  beam(from: Point, to: Point, color: number, jagged = false) {
    const segments = jagged ? 5 : 1
    const ink = '#' + color.toString(16).padStart(6, '0')
    let a = from
    for (let i = 1; i <= segments; i++) {
      const b = from.clone().lerp(to, i / segments)
      if (i < segments) {
        b.y += Math.sin(this.cursor + i * 2.3) * .17
        b.z += Math.cos(this.cursor + i) * .12
      }
      const s = this.add('beam', a, .22)
      s.position.lerp(b, .5)
      s.delta.copy(b).sub(a)
      s.color = ink
      a = b
    }
  }

  update(dt: number) {
    for (const s of this.signals) {
      if (!s.visible) continue
      s.age += dt
      if (s.age >= s.life) {
        s.visible = false
        continue
      }
      const t = s.age / s.life
      if (s.mark === 'coin' || s.mark === 'snow') {
        const step = t * (s.path.length - 1)
        const hop = Math.min(Math.floor(step), s.path.length - 2)
        const q = step - hop
        s.position.lerpVectors(s.path[hop], s.path[hop + 1], q)
        s.position.y += Math.sin(q * Math.PI) * (hop ? .37 : .58)
        s.angle = step * 2 * Math.PI
        s.scale = 1 - .13 * hop
      } else if (s.mark === 'heart' || s.mark === 'impact') {
        s.position.y += dt * .66
        s.opacity = Math.min(1, 3 * (1 - t))
      } else {
        s.opacity = (1 - t) * .8
        if (s.mark === 'ring') s.scale = .15 + s.radius * t
      }
    }
  }

  reset() {
    this.cursor = 0
    for (const s of this.signals) {
      s.visible = false
      s.path.length = 0
    }
  }

  get activeCount() {
    return this.signals.reduce((count, s) => count + Number(s.visible), 0)
  }
}
