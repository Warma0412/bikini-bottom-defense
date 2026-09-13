import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export type V3 = [number, number, number]
export const INK = 0x243c46
export const WHITE = 0xfffdf1

export function clay(color: number, metalness = 0) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.66, metalness })
}

export function part(parent: THREE.Group, geometry: THREE.BufferGeometry, color: number, position: V3, name = 'form') {
  const mesh = new THREE.Mesh(geometry, clay(color))
  mesh.position.set(...position)
  mesh.castShadow = true
  mesh.receiveShadow = true
  mesh.name = name
  parent.add(mesh)
  return mesh
}

export function ball(parent: THREE.Group, color: number, position: V3, scale: V3, name = 'soft-form') {
  const mesh = part(parent, new THREE.SphereGeometry(1, 18, 12), color, position, name)
  mesh.scale.set(...scale)
  return mesh
}

export function box(parent: THREE.Group, color: number, position: V3, size: V3, radius = 0.06, name = 'shell') {
  return part(parent, new RoundedBoxGeometry(...size, 2, radius), color, position, name)
}

export function rod(parent: THREE.Group, color: number, from: V3, to: V3, radius: number, endRadius = radius) {
  const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to)
  const mesh = part(parent, new THREE.CylinderGeometry(endRadius, radius, a.distanceTo(b), 10), color, [0, 0, 0], 'limb')
  mesh.position.copy(a).lerp(b, 0.5)
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.sub(a).normalize())
  return mesh
}

export function tube(parent: THREE.Group, color: number, points: V3[], radius = 0.024, name = 'trim') {
  return part(parent, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), Math.max(12, points.length * 3), radius, 6, false), color, [0, 0, 0], name)
}

export function ring(parent: THREE.Group, color: number, position: V3, radius: number, thickness = 0.035) {
  return part(parent, new THREE.TorusGeometry(radius, thickness, 8, 28), color, position, 'rim')
}

export function profile(parent: THREE.Group, color: number, points: [number, number][], depth: number, position: V3, bevel = 0.055) {
  const shape = new THREE.Shape()
  shape.moveTo(...points[0])
  for (const p of points.slice(1)) shape.lineTo(...p)
  shape.closePath()
  const geometry = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSegments: 3, steps: 1, bevelSize: bevel, bevelThickness: bevel, curveSegments: 8 })
  geometry.translate(0, 0, -depth / 2)
  return part(parent, geometry, color, position, 'profile')
}

export function eyes(parent: THREE.Group, y: number, z: number, spacing = 0.17, size = 0.16, iris = 0x54a9cc) {
  for (const side of [-1, 1]) {
    ball(parent, WHITE, [side * spacing, y, z], [size, size * 1.12, size * 0.6], 'eye')
    ball(parent, iris, [side * spacing + 0.025, y, z + size * 0.54], [size * 0.55, size * 0.61, size * 0.17], 'iris')
    ball(parent, INK, [side * spacing + 0.032, y, z + size * 0.66], [size * 0.29, size * 0.4, size * 0.12], 'pupil')
    ball(parent, WHITE, [side * spacing + 0.01, y + size * 0.23, z + size * 0.76], [size * 0.13, size * 0.16, size * 0.06], 'eye-highlight')
  }
}

export function smile(parent: THREE.Group, y: number, z: number, width = 0.25) {
  tube(parent, 0x743e36, [[-width, y + 0.035, z], [0, y - 0.06, z + 0.02], [width, y + 0.035, z]], 0.018, 'smile')
}

// Static clay sub-parts deliberately meet at garment/joint datums.
// Merge only after the named assembly exists, keeping a semantic inventory.
export function bake(root: THREE.Group) {
  root.updateMatrixWorld(true)
  const inverseRoot = root.matrixWorld.clone().invert()
  const groups = new Map<string, { material: THREE.Material; geometry: THREE.BufferGeometry[] }>()
  const sourceGeometry = new Set<THREE.BufferGeometry>()
  const sourceMaterials = new Set<THREE.Material>()
  const inventory: string[] = []
  root.traverse(object => {
    if (!(object instanceof THREE.Mesh)) return
    inventory.push(object.name)
    const material = object.material as THREE.MeshStandardMaterial
    const key = [material.type, material.color?.getHex(), material.roughness, material.metalness, material.opacity, material.emissive?.getHex(), material.emissiveIntensity, material.depthWrite].join(':')
    if (!groups.has(key)) groups.set(key, { material: material.clone(), geometry: [] })
    const geometry = object.geometry.clone().applyMatrix4(inverseRoot.clone().multiply(object.matrixWorld))
    const flat = geometry.index ? geometry.toNonIndexed() : geometry
    if (flat !== geometry) geometry.dispose()
    flat.deleteAttribute('uv')
    groups.get(key)!.geometry.push(flat)
    sourceGeometry.add(object.geometry)
    sourceMaterials.add(material)
  })
  root.clear()
  groups.forEach(({ material, geometry }) => {
    const merged = mergeGeometries(geometry)
    if (merged) {
      const mesh = new THREE.Mesh(merged, material)
      mesh.castShadow = !material.transparent
      mesh.receiveShadow = true
      root.add(mesh)
    }
    geometry.forEach(g => g.dispose())
  })
  sourceGeometry.forEach(g => g.dispose())
  sourceMaterials.forEach(m => m.dispose())
  root.userData.parts = inventory
  return root
}
