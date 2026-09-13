import * as THREE from 'three'
import { INK, WHITE, bake, ball, box, eyes, part, profile, ring, rod, smile, tube } from './sculpt'
import { articulate, finishRig } from './motion'
import type { V3 } from './sculpt'
import type { DefenderConfig, EnemyConfig } from './types'

// Y-up, local +Z is forward; battle yaw maps it to world +X.
function shoes(g: THREE.Group, color = INK, spacing = 0.21) {
  return [-1, 1].map(s => ball(g, color, [s * spacing, 0.09, 0.07], [0.19, 0.09, 0.25], 'shoe'))
}

function sponge(c: DefenderConfig) {
  const g = new THREE.Group()
  const feet = shoes(g)
  for (const s of [-1, 1]) {
    const begin = g.children.length
    rod(g, WHITE, [s * 0.21, 0.12, 0], [s * 0.21, 0.4, 0], 0.055)
    ring(g, 0xc74c41, [s * 0.21, 0.25, 0], 0.057, 0.009).rotation.x = Math.PI / 2
    articulate(g, [feet[s < 0 ? 0 : 1], ...g.children.slice(begin)], [s * 0.21, 0.4, 0], 'leg', s)
  }
  box(g, 0x925537, [0, 0.45, 0], [0.8, 0.24, 0.47], 0.04, 'shorts')
  box(g, WHITE, [0, 0.63, 0], [0.84, 0.16, 0.5], 0.035, 'shirt')
  box(g, 0xf7ce37, [0, 1.11, 0], [0.94, 0.88, 0.51], 0.12, 'sponge')
  const pores = [[-0.35, 1.4, 0.06], [0.34, 1.42, 0.05], [-0.38, 1.13, 0.036], [0.37, 0.84, 0.054], [-0.32, 0.84, 0.045], [0.38, 1.05, 0.035]]
  pores.forEach(([x, y, r]) => ball(g, 0xc2a330, [x, y, 0.25], [r, r * 0.76, 0.009], 'pore'))
  eyes(g, 1.23, 0.29, 0.19, 0.18)
  ball(g, 0xfadc51, [0, 1.13, 0.43], [0.073, 0.09, 0.18], 'nose')
  for (const s of [-1, 1]) {
    ball(g, 0xf19b60, [s * 0.31, 0.99, 0.26], [0.095, 0.05, 0.012], 'cheek')
    box(g, WHITE, [s * 0.055, 0.925, 0.285], [0.09, 0.115, 0.06], 0.012, 'tooth')
    for (let i = -1; i <= 1; i++) rod(g, INK, [s * 0.19 + i * 0.1, 1.39, 0.3], [s * 0.19 + i * 0.125, 1.5, 0.3], 0.013)
    const armStart = g.children.length
    ball(g, WHITE, [s * 0.48, 0.78, 0], [0.09, 0.1, 0.14], 'sleeve')
    rod(g, 0xf9d443, [s * 0.49, 0.75, 0], [s * 0.58, 0.49, 0.15], 0.035)
    ball(g, c.family === 'sponge-karate' ? 0xdc403f : 0xf9d443, [s * 0.58, 0.5, 0.16], c.family === 'sponge-karate' ? [0.17, 0.16, 0.17] : [0.068, 0.07, 0.07], 'hand')
    articulate(g, g.children.slice(armStart), [s * 0.48, 0.78, 0], 'arm', s)
  }
  smile(g, 0.99, 0.28, 0.28)
  profile(g, 0xda4541, [[0, 0.1], [0.055, 0], [0.03, -0.15], [0, -0.19], [-0.05, -0.13]], 0.025, [0, 0.63, 0.29], 0.006)
  if (c.family === 'sponge-karate') {
    box(g, 0xd84040, [0, 1.44, -0.01], [0.95, 0.1, 0.53], 0.025, 'headband')
    tube(g, 0xd84040, [[-0.46, 1.42, 0], [-0.58, 1.38, -0.1], [-0.64, 1.15, -0.1]], 0.047)
  }
  if (c.family === 'sponge-jelly') {
    const begin = g.children.length
    rod(g, 0xd3a165, [0.58, 0.5, 0.16], [0.74, 1.65, 0.12], 0.026)
    ring(g, 0xed76b7, [0.76, 1.71, 0.12], 0.25, 0.027)
    for (let i = -1; i <= 1; i++) tube(g, 0xe4ded4, [[0.54, 1.71 + i * 0.09, 0.12], [0.76, 1.71 + i * 0.08, 0.2], [0.98, 1.71 + i * 0.09, 0.12]], 0.008)
    articulate(g, g.children.slice(begin), [0.58, 0.5, 0.16], 'net')
  }
  return g
}

function star() {
  const g = new THREE.Group()
  const points: [number, number][] = [[0, 1.53], [-0.17, 1.02], [-0.63, 0.85], [-0.4, 0.65], [-0.36, 0.09], [-0.14, 0.19], [0, 0.38], [0.17, 0.18], [0.36, 0.09], [0.4, 0.65], [0.63, 0.85], [0.18, 1.02]]
  profile(g, 0xf18f99, points, 0.36, [0, 0, 0], 0.095)
  ball(g, 0xf3a1a5, [0, 0.71, 0.15], [0.37, 0.39, 0.23], 'belly')
  box(g, 0x94ca51, [0, 0.37, 0.06], [0.76, 0.27, 0.52], 0.1, 'shorts')
  for (const s of [-1, 1]) {
    ball(g, 0xa777b2, [s * 0.23, 0.39, 0.322], [0.08, 0.08, 0.012], 'shorts-flower')
    ball(g, 0xa777b2, [s * 0.29, 0.31, 0.315], [0.09, 0.05, 0.012], 'shorts-flower')
  }
  eyes(g, 1.12, 0.245, 0.106, 0.12, 0x212e3a)
  smile(g, 0.91, 0.39, 0.17)
  ball(g, 0xcc6c76, [0, 0.62, 0.38], [0.024, 0.03, 0.008], 'navel')
  return g
}

function squid(c: DefenderConfig) {
  const g = new THREE.Group()
  for (const x of [-0.3, -0.1, 0.1, 0.3]) {
    const tentacle = tube(g, 0x76bba8, [[x * 0.65, 0.52, 0], [x, 0.19, 0], [x + 0.07, 0.07, 0.22]], 0.07, 'tentacle')
    articulate(g, [tentacle], [x * 0.65, 0.52, 0], 'tentacle', x * 10)
  }
  box(g, c.family === 'squid-conductor' ? 0x273e4c : 0xb47d43, [0, 0.62, 0], [0.45, 0.45, 0.4], 0.09, 'shirt')
  rod(g, 0x7bbda9, [0, 0.77, 0], [0, 0.96, 0], 0.09)
  ball(g, 0x84c9b5, [0, 1.23, 0], [0.39, 0.39, 0.29], 'head')
  eyes(g, 1.22, 0.27, 0.138, 0.13, 0x823f2e)
  for (const s of [-1, 1]) {
    box(g, 0x84c9b5, [s * 0.14, 1.3, 0.31], [0.255, 0.082, 0.105], 0.025, 'eyelid')
    const arm = tube(g, 0x78bdaa, [[s * 0.23, 0.75, 0], [s * 0.43, 0.58, 0.14], [s * 0.36, 0.77, 0.28]], 0.051, 'arm')
    articulate(g, [arm], [s * 0.23, 0.75, 0], 'arm', s)
  }
  ball(g, 0x75b5a2, [0, 1.07, 0.36], [0.105, 0.25, 0.115], 'nose')
  if (c.family === 'squid-conductor') {
    profile(g, WHITE, [[-0.1, 0.12], [0.1, 0.12], [0, -0.2]], 0.02, [0, 0.75, 0.215], 0.005)
    const baton = rod(g, WHITE, [0.35, 0.77, 0.3], [0.65, 1.27, 0.3], 0.018)
    articulate(g, [baton], [0.35, 0.77, 0.3], 'instrument')
    box(g, 0xdd694d, [0, 0.79, 0.255], [0.2, 0.07, 0.04], 0.012, 'bow-tie')
  } else {
    const begin = g.children.length
    rod(g, 0x2f353c, [0.29, 0.37, 0.38], [0.11, 1.01, 0.37], 0.043)
    for (let i = 0; i < 5; i++) ball(g, 0xe7c871, [0.145 + i * 0.027, 0.85 - i * 0.088, 0.41], [0.017, 0.025, 0.015], 'clarinet-key')
    part(g, new THREE.ConeGeometry(0.095, 0.13, 12, 1, true), 0x303945, [0.31, 0.36, 0.38], 'clarinet-bell').rotation.z = -0.24
    articulate(g, g.children.slice(begin), [0.11, 1.01, 0.37], 'instrument')
  }
  return g
}

function sandy(c: DefenderConfig) {
  const g = new THREE.Group()
  const feet = shoes(g, 0xebeae1)
  for (const s of [-1, 1]) {
    const leg = rod(g, WHITE, [s * 0.21, 0.15, 0], [s * 0.2, 0.57, 0], 0.115)
    articulate(g, [leg, feet[s < 0 ? 0 : 1]], [s * 0.2, 0.57, 0], 'leg', s)
    const begin = g.children.length
    tube(g, WHITE, [[s * 0.31, 0.82, 0], [s * 0.46, 0.57, 0.03], [s * 0.51, 0.63, 0.22]], 0.086)
    ball(g, 0xc38853, [s * 0.51, 0.65, 0.23], [0.092, 0.095, 0.1], 'glove')
    articulate(g, g.children.slice(begin), [s * 0.31, 0.82, 0], 'arm', s)
  }
  box(g, WHITE, [0, 0.72, 0], [0.62, 0.63, 0.47], 0.16, 'suit')
  ring(g, 0xa2b6b5, [0, 1.02, 0], 0.29, 0.05).rotation.x = Math.PI / 2
  ball(g, 0xb17b48, [0, 1.27, 0], [0.29, 0.29, 0.26], 'head')
  for (const s of [-1, 1]) ball(g, 0xae7547, [s * 0.22, 1.49, -0.02], [0.13, 0.15, 0.065], 'ear')
  ball(g, 0xe6c290, [0, 1.19, 0.235], [0.18, 0.11, 0.082], 'muzzle')
  eyes(g, 1.31, 0.215, 0.11, 0.095, 0x423028)
  ball(g, 0x69452f, [0, 1.22, 0.32], [0.06, 0.043, 0.038], 'nose')
  box(g, WHITE, [0, 1.1, 0.3], [0.09, 0.09, 0.027], 0.01, 'tooth')
  box(g, 0xe66c63, [0.12, 0.78, 0.243], [0.11, 0.16, 0.016], 0.02, 'suit-badge')
  const tail = ball(g, 0xb07b47, [-0.05, 0.78, -0.37], [0.2, 0.35, 0.2], 'tail')
  tail.rotation.z = -0.38
  if (c.family === 'sandy-lasso') {
    ball(g, 0x965c35, [0, 1.52, 0], [0.46, 0.045, 0.36], 'hat-brim')
    box(g, 0xc18e50, [0, 1.65, 0], [0.44, 0.24, 0.38], 0.085, 'hat')
    const begin = g.children.length
    ring(g, 0xddb665, [0.59, 1.05, 0.26], 0.33, 0.025)
    tube(g, 0xddb665, [[0.48, 0.64, 0.23], [0.6, 0.78, 0.23], [0.31, 1, 0.26]], 0.024)
    articulate(g, g.children.slice(begin), [0.48, 0.64, 0.23], 'lasso')
  } else {
    const helmet = ball(g, 0xc0eee5, [0, 1.26, 0], [0.405, 0.4, 0.405], 'glass-helmet')
    helmet.material.transparent = true
    helmet.material.opacity = 0.15
    helmet.material.depthWrite = false
    for (let i = 0; i < 5; i++) ball(g, 0xec6ea6, [0.22 + Math.cos(i * 1.257) * 0.085, 1.58 + Math.sin(i * 1.257) * 0.085, 0.18], [0.063, 0.063, 0.025], 'flower')
    ball(g, 0xffd551, [0.22, 1.58, 0.22], [0.046, 0.046, 0.023], 'flower-center')
  }
  return g
}

function crab(c: DefenderConfig) {
  const g = new THREE.Group()
  const lobster = c.family === 'lobster'
  shoes(g, 0x762f39, 0.22)
  ball(g, lobster ? 0xe34d45 : 0x669bbe, [0, 0.49, 0], [0.4, 0.32, 0.3], 'torso')
  box(g, lobster ? 0x4ba99c : 0x54537e, [0, 0.22, 0], [0.6, 0.2, 0.37], 0.05, 'shorts')
  if (lobster) for (const s of [-1, 1]) ball(g, 0xf66754, [s * 0.18, 0.65, 0.19], [0.21, 0.24, 0.17], 'chest')
  ball(g, 0xdc4c42, [0, lobster ? 1 : 0.91, 0], [0.3, 0.24, 0.26], 'head')
  for (const s of [-1, 1]) {
    rod(g, 0xd74c43, [s * 0.14, 1, 0], [s * 0.17, 1.36, 0.03], 0.048)
    ball(g, WHITE, [s * 0.17, 1.36, 0.055], [0.083, 0.14, 0.07], 'eye')
    ball(g, INK, [s * 0.17, 1.38, 0.117], [0.028, 0.07, 0.018], 'pupil')
    const begin = g.children.length
    rod(g, 0xd64f46, [s * 0.3, 0.66, 0], [s * 0.53, 0.79, 0.03], lobster ? 0.13 : 0.06)
    profile(g, 0xe9574c, [[-0.16, -0.17], [-0.23, 0.04], [-0.11, 0.26], [0, 0.09], [0.11, 0.26], [0.23, 0.02], [0.13, -0.17]], 0.15, [s * 0.6, 0.88, 0.08], 0.035)
    articulate(g, g.children.slice(begin), [s * 0.3, 0.66, 0], 'claw', s)
  }
  smile(g, 0.88, 0.26, 0.17)
  if (!lobster) {
    box(g, 0x463247, [0, 0.34, 0.3], [0.67, 0.067, 0.035], 0.01, 'belt')
    box(g, 0xeabd52, [0, 0.34, 0.331], [0.12, 0.1, 0.035], 0.015, 'buckle')
  }
  return g
}

function snail() {
  const g = new THREE.Group()
  ball(g, 0x69bfba, [0, 0.18, 0], [0.57, 0.17, 0.34], 'foot')
  ball(g, 0xe690a4, [0.07, 0.59, -0.09], [0.4, 0.46, 0.31], 'shell')
  const spiral: V3[] = []
  for (let i = 0; i <= 36; i++) {
    const t = i / 36, a = t * Math.PI * 4
    spiral.push([0.07 + Math.cos(a) * 0.3 * (1 - t), 0.6 + Math.sin(a) * 0.34 * (1 - t), 0.223])
  }
  tube(g, 0xa9557f, spiral, 0.025, 'shell-spiral')
  for (const s of [-1, 1]) {
    const begin = g.children.length
    rod(g, 0x62bebe, [s * 0.17, 0.2, 0.25], [s * 0.25, 0.97, 0.31], 0.03)
    ball(g, 0xdbe98c, [s * 0.25, 0.97, 0.32], [0.12, 0.16, 0.09], 'eye')
    ball(g, 0xd84a3e, [s * 0.25, 0.97, 0.407], [0.065, 0.075, 0.02], 'iris')
    ball(g, INK, [s * 0.25, 0.98, 0.425], [0.022, 0.036, 0.01], 'pupil')
    articulate(g, g.children.slice(begin), [s * 0.17, 0.2, 0.25], 'stalk', s)
  }
  return g
}

function puffer(c: DefenderConfig | EnemyConfig) {
  const g = new THREE.Group()
  ball(g, c.color, [0, 0.68, 0], [0.5, 0.5, 0.41], 'round-body')
  ball(g, 0xf4dfaf, [0, 0.56, 0.235], [0.39, 0.31, 0.24], 'belly')
  eyes(g, 0.88, 0.34, 0.158, 0.12, 0x558777)
  for (const s of [-1, 1]) {
    const fin = ball(g, 0xdba16e, [s * 0.47, 0.66, 0], [0.2, 0.09, 0.18], 'fin')
    articulate(g, [fin], [s * 0.43, 0.66, 0], 'fin', s)
  }
  if ('ability' in c) {
    ball(g, 0xcd724b, [0, 1.11, -0.03], [0.26, 0.14, 0.21], 'hair')
    box(g, 0x4ba1b1, [0, 0.31, 0], [0.6, 0.16, 0.51], 0.07, 'skirt')
    smile(g, 0.68, 0.476, 0.15)
  } else {
    for (let i = 0; i < 16; i++) {
      const a = i * Math.PI * 2 / 16
      rod(g, 0xe5bb7b, [Math.cos(a) * 0.43, 0.68 + Math.sin(a) * 0.43, -0.03], [Math.cos(a) * 0.64, 0.68 + Math.sin(a) * 0.64, -0.03], 0.065, 0.006)
    }
    ring(g, 0x75494b, [0, 0.67, 0.463], 0.069, 0.023)
  }
  return g
}

function jelly(c: DefenderConfig | EnemyConfig) {
  const g = new THREE.Group()
  const points = [[0, 0.8], [0.19, 0.81], [0.41, 0.85], [0.46, 0.94], [0.41, 1.13], [0.27, 1.26], [0, 1.3]].map(p => new THREE.Vector2(...p as [number, number]))
  part(g, new THREE.LatheGeometry(points, 24), c.color, [0, 0, 0], 'jelly-bell')
  ring(g, 0xf4aacb, [0, 0.85, 0], 0.415, 0.045).rotation.x = Math.PI / 2
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3, x = Math.cos(a) * 0.27, z = Math.sin(a) * 0.27
    const tentacle = tube(g, 0xc77abb, [[x, 0.85, z], [x + 0.08, 0.58, z], [x - 0.05, 0.34, z + 0.06], [x + 0.1, 0.08, z]], 0.034, 'tentacle')
    articulate(g, [tentacle], [x, 0.85, z], 'tentacle', i)
    ball(g, 0xd7519b, [Math.cos(a) * 0.32, 1.07, Math.sin(a) * 0.32], [0.065, 0.055, 0.065], 'spot')
  }
  return g
}

function computer() {
  const g = new THREE.Group()
  box(g, 0x45586b, [0, 0.09, 0], [0.65, 0.17, 0.38], 0.07, 'base')
  rod(g, 0x89a5a6, [0, 0.16, 0], [0, 0.62, 0], 0.075)
  const begin = g.children.length
  box(g, 0x87a5ae, [0, 0.96, 0], [0.83, 0.72, 0.4], 0.08, 'monitor')
  box(g, 0x244c50, [0, 1, 0.219], [0.64, 0.48, 0.052], 0.055, 'screen')
  tube(g, 0x90edbd, [[-0.25, 0.97, 0.255], [-0.11, 0.97, 0.255], [-0.04, 1.12, 0.255], [0.03, 0.88, 0.255], [0.1, 1.04, 0.255], [0.25, 1.04, 0.255]], 0.02, 'waveform')
  ball(g, 0xf58d60, [0.26, 0.695, 0.24], [0.035, 0.025, 0.015], 'power')
  articulate(g, g.children.slice(begin), [0, 0.62, 0], 'screen')
  return g
}

function whale() {
  const g = new THREE.Group()
  shoes(g, WHITE)
  box(g, 0xef87ae, [0, 0.44, 0], [0.66, 0.55, 0.46], 0.16, 'dress')
  box(g, 0xb1b7c4, [0, 1.01, 0], [0.83, 0.64, 0.62], 0.21, 'head')
  box(g, 0xdee1dd, [0, 0.88, 0.29], [0.71, 0.24, 0.1], 0.075, 'jaw')
  eyes(g, 1.17, 0.3, 0.2, 0.097)
  for (const s of [-1, 1]) {
    const flipper = ball(g, 0xa5adbf, [s * 0.46, 0.58, 0], [0.16, 0.28, 0.075], 'flipper')
    articulate(g, [flipper], [s * 0.4, 0.78, 0], 'arm', s)
  }
  ring(g, 0xfacb43, [0, 1.41, 0], 0.12, 0.042).rotation.x = Math.PI / 2
  rod(g, INK, [0.45, 0.44, 0.2], [0.55, 0.88, 0.2], 0.035)
  ball(g, 0x829d9e, [0.55, 0.92, 0.2], [0.09, 0.1, 0.09], 'microphone')
  return g
}

export function createBurgerModel() {
  const g = new THREE.Group()
  ball(g, 0xeaae4e, [0, 0.12, 0], [0.28, 0.14, 0.28], 'bun-top')
  part(g, new THREE.CylinderGeometry(0.275, 0.26, 0.07, 20), 0xdd9c49, [0, -0.17, 0], 'bun-bottom')
  part(g, new THREE.CylinderGeometry(0.275, 0.275, 0.07, 20), 0x713f30, [0, -0.08, 0], 'patty')
  box(g, 0xf5d759, [0, -0.025, 0], [0.46, 0.028, 0.46], 0.02, 'cheese').rotation.y = 0.28
  ring(g, 0x75b849, [0, 0.01, 0], 0.234, 0.041).rotation.x = Math.PI / 2
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4, r = 0.05 + (i % 3) * 0.065
    ball(g, WHITE, [Math.cos(a) * r, 0.241 - r * 0.2, Math.sin(a) * r], [0.012, 0.008, 0.026], 'sesame')
  }
  return bake(g)
}

function grill() {
  const g = new THREE.Group()
  for (const s of [-1, 1]) {
    rod(g, 0x5f737b, [s * 0.28, 0.04, -0.2], [s * 0.28, 0.6, -0.2], 0.05)
    rod(g, 0x5f737b, [s * 0.28, 0.04, 0.2], [s * 0.28, 0.6, 0.2], 0.05)
  }
  box(g, 0x549291, [0, 0.62, 0], [0.83, 0.42, 0.57], 0.08, 'grill')
  box(g, 0x2c414a, [0, 0.85, 0], [0.74, 0.025, 0.49], 0.015, 'grate')
  for (let i = 0; i < 7; i++) rod(g, 0x99b4b4, [-0.32 + i * 0.105, 0.87, -0.23], [-0.32 + i * 0.105, 0.87, 0.23], 0.014)
  const burger = createBurgerModel()
  burger.scale.setScalar(0.7)
  burger.position.y = 1.02
  g.add(burger)
  for (const s of [-1, 1]) ball(g, 0xe96c43, [s * 0.18, 0.61, 0.3], [0.045, 0.045, 0.019], 'knob')
  return g
}

export function createDefenderModel(c: DefenderConfig) {
  let g: THREE.Group
  if (c.family.startsWith('sponge')) g = sponge(c)
  else if (c.family === 'star') g = star()
  else if (c.family.startsWith('squid')) g = squid(c)
  else if (c.family.startsWith('sandy')) g = sandy(c)
  else if (c.family === 'crab' || c.family === 'lobster') g = crab(c)
  else if (c.family === 'snail') g = snail()
  else if (c.family === 'puffer') g = puffer(c)
  else if (c.family === 'jelly') g = jelly(c)
  else if (c.family === 'computer') g = computer()
  else if (c.family === 'whale') g = whale()
  else g = grill()
  const muzzle: V3 = c.family.startsWith('sponge') ? [0, 1.03, 0.59] : c.family.startsWith('squid') ? [0, 0.85, 0.49] : c.family === 'snail' ? [0, 0.3, 0.57] : [0, 0.88, 0.55]
  finishRig(g, muzzle)
  g.rotation.order = 'YXZ'
  g.name = `resident:${c.id}`
  g.userData.baseY = 0
  return g
}

function fish(c: EnemyConfig) {
  const g = new THREE.Group()
  const shark = c.family === 'shark-ball'
  ball(g, c.color, [0, 0.66, 0], [shark ? 0.53 : 0.47, 0.44, 0.34], 'body')
  ball(g, 0xd3e8d2, [-0.08, 0.49, 0.16], [0.35, 0.21, 0.21], 'belly')
  const tail = profile(g, c.color, [[0, 0], [0.36, 0.24], [0.34, -0.25]], 0.08, [0.42, 0.67, 0], 0.035)
  articulate(g, [tail], [0.42, 0.67, 0], 'fin', 0)
  profile(g, shark ? 0x405c70 : 0x55a6ae, [[-0.22, 0], [0.1, 0.35], [0.22, 0]], 0.07, [0.04, 1.02, 0], 0.025)
  eyes(g, 0.82, 0.29, 0.14, 0.12, 0x2a4856)
  for (const s of [-1, 1]) {
    const fin = ball(g, c.color, [s * 0.34, 0.58, 0.28], [0.14, 0.075, 0.18], 'fin')
    articulate(g, [fin], [s * 0.3, 0.58, 0.28], 'fin', s)
  }
  if (shark) {
    box(g, 0x3b3a48, [-0.07, 0.58, 0.364], [0.36, 0.12, 0.024], 0.026, 'mouth')
    for (let i = 0; i < 4; i++) profile(g, WHITE, [[-0.03, 0.04], [0.03, 0.04], [0, -0.02]], 0.01, [-0.2 + i * 0.085, 0.6, 0.388], 0.003)
  } else smile(g, 0.68, 0.37, 0.14)
  if (c.family === 'bucket-fish') {
    part(g, new THREE.CylinderGeometry(0.27, 0.35, 0.43, 16), 0x92aab4, [0, 1.22, 0], 'bucket')
    ring(g, 0xcddadd, [0, 1.01, 0], 0.35, 0.032).rotation.x = Math.PI / 2
    tube(g, 0x5c7c8d, [[-0.3, 1.12, 0], [-0.33, 1.37, 0], [0, 1.54, 0], [0.33, 1.37, 0], [0.3, 1.12, 0]], 0.018)
  }
  if (c.family === 'fish-king') {
    part(g, new THREE.CylinderGeometry(0.3, 0.34, 0.22, 12), 0xf4c54d, [0, 1.16, 0], 'crown')
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 2 / 5
      rod(g, 0xf9cc4e, [Math.cos(a) * 0.28, 1.24, Math.sin(a) * 0.28], [Math.cos(a) * 0.31, 1.52, Math.sin(a) * 0.31], 0.09, 0.005)
      ball(g, 0xe96b65, [Math.cos(a) * 0.31, 1.51, Math.sin(a) * 0.31], [0.044, 0.044, 0.044], 'crown-jewel')
    }
  }
  return g
}

export function createEnemyModel(c: EnemyConfig) {
  let g: THREE.Group
  if (c.family.includes('puffer')) g = puffer(c)
  else if (c.family === 'jelly') g = jelly(c)
  else if (c.family === 'shell-crab') {
    g = snail()
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) rod(g, 0xca735c, [s * 0.23, 0.23, (i - 1) * 0.18], [s * 0.57, 0.065, (i - 1) * 0.24], 0.047)
    }
  } else if (c.family === 'urchin') {
    g = new THREE.Group()
    ball(g, c.color, [0, 0.57, 0], [0.42, 0.42, 0.42], 'core')
    for (let i = 0; i < 28; i++) {
      const y = 1 - 2 * (i + 0.5) / 28, a = i * 2.4, r = Math.sqrt(1 - y * y)
      const d = new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r)
      rod(g, c.color, [d.x * 0.34, 0.57 + d.y * 0.34, d.z * 0.34], [d.x * 0.64, 0.57 + d.y * 0.64, d.z * 0.64], 0.065, 0.006)
    }
    eyes(g, 0.63, 0.4, 0.135, 0.105)
  } else if (c.family === 'eel') {
    g = new THREE.Group()
    tube(g, c.color, [[0.7, 0.26, 0], [0.48, 0.52, 0], [0.18, 0.3, 0], [-0.08, 0.65, 0], [-0.38, 0.72, 0]], 0.16, 'eel-body')
    ball(g, c.color, [-0.38, 0.72, 0], [0.28, 0.22, 0.22], 'head')
    eyes(g, 0.79, 0.19, 0.1, 0.085)
    for (let i = 0; i < 4; i++) ball(g, 0xe4d770, [-0.1 + i * 0.15, 0.5, 0.13], [0.03, 0.04, 0.035], 'electric-mark')
  } else g = fish(c)
  finishRig(g)
  if (c.family === 'fish-king') g.scale.setScalar(1.38)
  if (c.family === 'speed-fish') g.scale.setScalar(0.82)
  g.name = `enemy:${c.id}`
  return g
}

export function setOpacity(root: THREE.Object3D, opacity: number) {
  root.traverse(object => {
    if (!(object instanceof THREE.Mesh)) return
    const material = object.material as THREE.Material
    material.transparent = true
    material.opacity = opacity
    material.depthWrite = false
    object.castShadow = false
  })
}

export function disposeObject(root: THREE.Object3D) {
  const geometries = new Set<THREE.BufferGeometry>(), materials = new Set<THREE.Material>()
  root.traverse(object => {
    if (!(object instanceof THREE.Mesh)) return
    geometries.add(object.geometry)
    for (const material of Array.isArray(object.material) ? object.material : [object.material]) materials.add(material)
  })
  geometries.forEach(g => g.dispose())
  materials.forEach(m => m.dispose())
}
