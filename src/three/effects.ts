import * as THREE from 'three'

const PARTICLE_LIMIT = 420
const SIGNAL_LIMIT = 64

export class CombatEffects {
  readonly root = new THREE.Group()
  private particles = new THREE.InstancedMesh(
    new THREE.IcosahedronGeometry(1, 0),
    new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }),
    PARTICLE_LIMIT,
  )
  private pool = Array.from({ length: PARTICLE_LIMIT }, () => ({
    position: new THREE.Vector3(), velocity: new THREE.Vector3(), age: 0, life: 0, size: 0, lift: 0,
  }))
  private ringGeometry = new THREE.TorusGeometry(1, 0.04, 6, 32)
  private beamGeometry = new THREE.CylinderGeometry(1, 1, 1, 6)
  private signals = Array.from({ length: SIGNAL_LIMIT }, () => {
    const mesh = new THREE.Mesh(this.ringGeometry, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, toneMapped: false }))
    mesh.visible = false
    this.root.add(mesh)
    return { mesh, age: 0, life: 0, radius: 1, beam: false }
  })
  private cursor = 0
  private signalCursor = 0
  private dummy = new THREE.Object3D()
  private color = new THREE.Color()

  constructor() {
    this.particles.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    this.particles.frustumCulled = false
    this.root.add(this.particles)
    this.reset()
  }

  burst(position: THREE.Vector3, color: number, count = 10, lift = 0.35) {
    for (let i = 0; i < count; i++) {
      const p = this.pool[this.cursor++ % PARTICLE_LIMIT]
      const a = this.cursor * 2.399963
      p.position.copy(position)
      p.velocity.set(Math.cos(a) * (0.2 + i % 4 * 0.16), 0.3 + i % 5 * 0.17, Math.sin(a) * 0.45)
      p.age = 0
      p.life = 0.45 + i % 4 * 0.1
      p.size = 0.025 + i % 3 * 0.018
      p.lift = lift
      this.particles.setColorAt((this.cursor - 1) % PARTICLE_LIMIT, this.color.setHex(color))
    }
    if (this.particles.instanceColor) this.particles.instanceColor.needsUpdate = true
  }

  ring(position: THREE.Vector3, color: number, radius = 0.7, vertical = false) {
    const s = this.signals[this.signalCursor++ % SIGNAL_LIMIT]
    s.mesh.geometry = this.ringGeometry
    s.mesh.position.copy(position)
    s.mesh.rotation.set(vertical ? 0 : -Math.PI / 2, vertical ? Math.PI / 2 : 0, 0)
    s.mesh.material.color.setHex(color)
    s.mesh.visible = true
    s.radius = radius
    s.life = 0.5
    s.age = 0
    s.beam = false
    s.mesh.scale.setScalar(0.15)
  }

  beam(from: THREE.Vector3, to: THREE.Vector3, color: number, jagged = false) {
    const segments = jagged ? 5 : 1
    let a = from.clone()
    for (let i = 1; i <= segments; i++) {
      const b = from.clone().lerp(to, i / segments)
      if (i < segments) {
        b.y += Math.sin(this.signalCursor + i * 2.3) * 0.17
        b.z += Math.cos(this.signalCursor + i) * 0.12
      }
      const s = this.signals[this.signalCursor++ % SIGNAL_LIMIT]
      s.mesh.geometry = this.beamGeometry
      s.mesh.position.copy(a).lerp(b, 0.5)
      const d = b.clone().sub(a)
      s.mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())
      s.mesh.scale.set(jagged ? 0.023 : 0.029, d.length(), jagged ? 0.023 : 0.029)
      s.mesh.material.color.setHex(color)
      s.mesh.visible = true
      s.life = 0.22
      s.age = 0
      s.beam = true
      a = b
    }
  }

  update(dt: number) {
    this.pool.forEach((p, i) => {
      p.age += dt
      const alive = p.age < p.life
      if (alive) {
        p.velocity.y += p.lift * dt
        p.position.addScaledVector(p.velocity, dt)
      }
      this.dummy.position.copy(p.position)
      this.dummy.scale.setScalar(alive ? p.size * (1 - p.age / p.life) : 0)
      this.dummy.updateMatrix()
      this.particles.setMatrixAt(i, this.dummy.matrix)
    })
    this.particles.instanceMatrix.needsUpdate = true
    this.signals.forEach(s => {
      s.age += dt
      s.mesh.visible = s.age < s.life
      const t = s.life > 0 ? Math.min(1, s.age / s.life) : 1
      s.mesh.material.opacity = (1 - t) * 0.8
      if (!s.beam) s.mesh.scale.setScalar(0.15 + s.radius * t)
    })
  }

  reset() {
    this.cursor = this.signalCursor = 0
    this.pool.forEach(p => { p.life = 0 })
    this.signals.forEach(s => { s.life = 0; s.mesh.visible = false })
    this.update(0)
  }

  get activeCount() {
    return this.pool.filter(p => p.age < p.life).length + this.signals.filter(s => s.age < s.life).length
  }

  dispose() {
    this.particles.geometry.dispose()
    this.particles.material.dispose()
    this.ringGeometry.dispose()
    this.beamGeometry.dispose()
    this.signals.forEach(s => s.mesh.material.dispose())
    this.root.clear()
  }
}
