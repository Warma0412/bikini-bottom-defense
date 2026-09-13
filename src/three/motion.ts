import * as THREE from 'three'
import { bake } from './sculpt'
import type { V3 } from './sculpt'
import type { DefenderConfig } from './types'

type JointRole = 'arm' | 'leg' | 'claw' | 'instrument' | 'net' | 'lasso' | 'tentacle' | 'stalk' | 'screen' | 'fin'
interface Joint {
  object: THREE.Group
  role: JointRole
  side: number
  rest: THREE.Vector3
}

const rigs = new WeakMap<THREE.Group, Joint[]>()
export const ATTACK_DURATION = 0.5

export function articulate(root: THREE.Group, objects: THREE.Object3D[], pivot: V3, role: JointRole, side = 1) {
  const joint = new THREE.Group()
  joint.name = `joint:${role}:${side}`
  joint.position.set(...pivot)
  root.add(joint)
  root.updateMatrixWorld(true)
  objects.forEach(object => joint.attach(object))
  const joints = rigs.get(root) ?? []
  joints.push({ object: joint, role, side, rest: joint.position.clone() })
  rigs.set(root, joints)
  return joint
}

export function finishRig(root: THREE.Group, muzzle?: V3) {
  const joints = rigs.get(root) ?? []
  joints.forEach(({ object }) => { root.remove(object); bake(object) })
  bake(root)
  joints.forEach(({ object }) => root.add(object))
  if (muzzle) {
    const anchor = new THREE.Object3D()
    anchor.name = 'muzzle'
    anchor.position.set(...muzzle)
    root.add(anchor)
  }
}

export function muzzlePosition(root: THREE.Group) {
  root.updateWorldMatrix(true, true)
  return (root.getObjectByName('muzzle') ?? root).getWorldPosition(new THREE.Vector3())
}

export function animateResident(root: THREE.Group, config: DefenderConfig, time: number, pulse: number, hurt: number, walking = false) {
  const action = Math.sin(Math.PI * Math.max(0, Math.min(1, pulse / ATTACK_DURATION)))
  const breathe = Math.sin(time * 2.2) * 0.008
  const isJelly = config.family === 'jelly'
  const isPuff = config.family === 'puffer'
  const isMelee = config.ability === 'melee'
  // The caller owns yaw and cell placement. Animation only owns local pitch,
  // scale and articulated parts; it must never steer the firing direction.
  root.rotation.x = hurt > 0 ? Math.sin(hurt * 70) * 0.055 : (isMelee ? 0.12 : -0.05) * action
  root.scale.set(1 + breathe + (isPuff ? action * 0.1 : 0), 1 - breathe * 0.5 - (isJelly ? Math.sin(time * 3.3) * 0.055 : 0), 1 + (isJelly ? Math.sin(time * 3.3) * 0.04 : 0))
  for (const joint of rigs.get(root) ?? []) {
    const { object, role, side, rest } = joint
    object.position.copy(rest)
    object.rotation.set(0, 0, 0)
    const sway = Math.sin(time * 2.1 + side * 1.4)
    switch (role) {
      case 'leg':
        object.rotation.x = walking ? Math.sin(time * 19 + side) * 0.5 : action * side * 0.025
        break
      case 'arm':
      case 'claw':
        object.rotation.x = -0.045 * sway - action * (isMelee ? 1 : config.ability === 'produce' ? 0.45 : 0.26)
        object.rotation.z = side * (0.035 * sway + action * 0.12)
        break
      case 'instrument':
        object.rotation.x = action * -0.22
        object.rotation.z = sway * 0.035 + (config.family === 'squid-conductor' ? action * 0.55 : 0)
        break
      case 'net':
        object.rotation.x = sway * 0.055 - action * 0.65
        break
      case 'lasso':
        object.rotation.x = action * Math.sin(time * 24) * 0.5 + 0.035 * sway
        object.rotation.y = action * Math.cos(time * 24) * 0.38
        break
      case 'tentacle':
        object.rotation.x = Math.sin(time * 3 + side) * 0.1 + action * 0.18
        object.rotation.z = Math.cos(time * 2.6 + side) * 0.08
        break
      case 'stalk':
        object.rotation.x = Math.sin(time * 2 + side) * 0.07 + action * 0.08
        break
      case 'screen':
        object.position.y += action * 0.035
        object.rotation.x = Math.sin(time * 1.5) * 0.014 - action * 0.04
        break
      case 'fin':
        object.rotation.y = Math.sin(time * 5.5 + side) * 0.22 + action * 0.25
        break
    }
  }
  return action
}

export function animateEnemyParts(root: THREE.Group, time: number, attack: number, stopped: boolean) {
  for (const { object, role, side } of rigs.get(root) ?? []) {
    object.rotation.set(0, 0, 0)
    if (role === 'fin') object.rotation.y = Math.sin(time * (stopped ? 2 : 8) + side) * 0.3 + attack * 0.15
    if (role === 'tentacle' || role === 'stalk') object.rotation.x = Math.sin(time * 3.5 + side) * 0.12
  }
}

export function jointDiagnostics(root: THREE.Group) {
  return (rigs.get(root) ?? []).map(({ object, role }) => ({ role, rotation: object.rotation.toArray().slice(0, 3) }))
}
