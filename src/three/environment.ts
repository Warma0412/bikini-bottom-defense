import * as THREE from 'three'
import { BOARD_LEFT, BOARD_TOP, BOARD_WIDTH, BOARD_DEPTH, ENEMY_SPAWN_X, CELL_Z, ROWS, COLS, cellWorld } from './data'
import { bake, ball, box, clay, part, profile, ring, rod, tube } from './sculpt'
import type { V3 } from './sculpt'

function pineapple() {
  const g = new THREE.Group()
  const profilePoints = [[0, 0], [0.49, 0.04], [0.67, 0.45], [0.7, 1.02], [0.54, 1.63], [0.3, 1.89], [0, 1.94]]
  part(g, new THREE.LatheGeometry(profilePoints.map(p => new THREE.Vector2(p[0], p[1])), 24), 0xe7a544, [0, 0, 0], 'pineapple-house')
  for (let i = 0; i < 10; i++) {
    for (const direction of [-1, 1]) {
      const points: V3[] = []
      for (let j = 0; j <= 18; j++) {
        const y = 0.15 + j * 0.088, a = i * Math.PI / 5 + y * direction * 1.1
        const radius = 0.69 * Math.sqrt(Math.max(0.05, 1 - ((y - 0.8) / 1.3) ** 2))
        points.push([Math.sin(a) * radius, y, Math.cos(a) * radius])
      }
      tube(g, 0xc5883d, points, 0.018, 'pineapple-diamond')
    }
  }
  const door = box(g, 0x459cae, [0.07, 0.43, 0.66], [0.42, 0.78, 0.1], 0.16, 'door')
  door.rotation.x = 0.05
  ring(g, 0xb7d8d7, [0.07, 0.46, 0.74], 0.145, 0.025)
  ball(g, 0xe5c861, [0.23, 0.43, 0.73], [0.025, 0.025, 0.025], 'doorknob')
  for (const x of [-0.32, 0.36]) {
    ring(g, 0x398fa2, [x, 1.18, 0.58], 0.155, 0.033)
    ball(g, 0x80cccd, [x, 1.18, 0.575], [0.142, 0.142, 0.037], 'window')
  }
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4
    const leaf = profile(g, i % 2 ? 0x4d9e68 : 0x68b56c, [[-0.07, 0], [-0.22, 0.36], [-0.04, 1.02], [0.08, 0.6], [0.1, 0]], 0.055, [0, 1.75, 0], 0.035)
    leaf.rotation.y = a
    leaf.rotation.z = 0.2 + (i % 3) * 0.16
  }
  const chimney = rod(g, 0x87b2b5, [-0.4, 1.5, -0.03], [-0.52, 2.2, -0.03], 0.073)
  chimney.name = 'chimney'
  return bake(g)
}

function moai() {
  const g = new THREE.Group()
  box(g, 0x789cac, [0, 1.09, 0], [0.91, 2.12, 0.77], 0.25, 'moai')
  box(g, 0x6e91a1, [0, 1.42, 0.47], [0.75, 0.19, 0.31], 0.06, 'brow')
  box(g, 0x87a7b3, [0, 1.1, 0.49], [0.23, 0.65, 0.31], 0.05, 'nose')
  for (const s of [-1, 1]) {
    box(g, 0x285361, [s * 0.23, 1.31, 0.42], [0.2, 0.18, 0.07], 0.03, 'window')
    box(g, 0x7198a4, [s * 0.51, 1.11, 0.07], [0.21, 0.67, 0.37], 0.1, 'ear')
  }
  box(g, 0x345d6a, [0, 0.4, 0.4], [0.36, 0.7, 0.08], 0.12, 'entry')
  return bake(g)
}

function coral(color: number, seed: number) {
  const g = new THREE.Group()
  const main: V3[] = [[0, 0, 0], [0.07, 0.34, 0], [-0.04, 0.73, 0], [0.12, 1.06, 0.02]]
  tube(g, color, main, 0.066, 'coral-trunk')
  for (const s of [-1, 1]) {
    tube(g, color, [[0.03, 0.25 + (seed % 2) * 0.2, 0], [s * 0.32, 0.48, 0.03], [s * 0.4, 0.79, 0.06]], 0.052, 'coral-branch')
    ball(g, color, [s * 0.4, 0.79, 0.06], [0.052, 0.07, 0.052], 'coral-tip')
    tube(g, color, [[s * 0.3, 0.44, 0.03], [s * 0.58, 0.56, 0.04], [s * 0.62, 0.73, 0.04]], 0.037)
  }
  return bake(g)
}

export function buildEnvironment() {
  const root = new THREE.Group()
  const lanes: THREE.Mesh[] = []
  const kelp: THREE.Group[] = []
  const light = new THREE.DirectionalLight(0xfff2d5, 2.6)
  light.position.set(-4, 10, 6)
  light.castShadow = true
  Object.assign(light.shadow.camera, { left: -11, right: 11, top: 9, bottom: -9, near: 1, far: 30 })
  light.shadow.mapSize.set(2048, 2048)
  light.shadow.normalBias = 0.035
  light.shadow.bias = -0.0002
  light.shadow.radius = 3
  root.add(light, new THREE.HemisphereLight(0xc9f4ef, 0x8b9d78, 2))
  const fill = new THREE.DirectionalLight(0xa5e7f0, 0.7)
  fill.position.set(5, 4, -5)
  root.add(fill)

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), clay(0x4eaeb4))
  floor.rotation.x = -Math.PI / 2
  floor.position.y = -0.52
  floor.receiveShadow = true
  root.add(floor)
  const island = new THREE.Shape()
  island.moveTo(-7.8, -4)
  island.bezierCurveTo(-9.2, 0, -8.1, 4.5, -5.5, 4.9)
  island.bezierCurveTo(-1, 5.5, 4.9, 5.2, 7.5, 4.1)
  island.bezierCurveTo(9, 2.7, 8.3, -3.1, 7, -4.2)
  island.bezierCurveTo(2.7, -5.2, -4.8, -5, -7.8, -4)
  const terrain = new THREE.Mesh(new THREE.ExtrudeGeometry(island, { depth: 0.19, steps: 1, bevelEnabled: true, bevelSize: 0.27, bevelThickness: 0.14, bevelSegments: 3, curveSegments: 20 }), clay(0xd6d3a3))
  terrain.rotation.x = -Math.PI / 2
  terrain.scale.x = (BOARD_WIDTH + 5.2) / 15.82
  terrain.position.set((BOARD_WIDTH - 10.62) / 2, -0.34, 0.36)
  terrain.receiveShadow = true
  root.add(terrain)

  for (let row = 0; row < ROWS; row++) {
    const lane = box(root, row % 2 ? 0xebd79d : 0xe1d4a0, [BOARD_LEFT + BOARD_WIDTH / 2, -0.065, cellWorld(row, 0).z], [BOARD_WIDTH, 0.12, CELL_Z - 0.085], 0.055, `lane:${row}`)
    lane.castShadow = false
    lanes.push(lane)
    for (let col = 0; col < COLS; col++) {
      const point = cellWorld(row, col)
      const mark = new THREE.Mesh(new THREE.CircleGeometry(0.023, 8), new THREE.MeshBasicMaterial({ color: 0xaba476, transparent: true, opacity: 0.42, depthWrite: false }))
      mark.rotation.x = -Math.PI / 2
      mark.position.set(point.x, 0.004, point.z)
      root.add(mark)
    }
    const gate = new THREE.Group()
    box(gate, 0x64b8a8, [0, 0.16, 0], [0.4, 0.26, 0.53], 0.07, 'gate-base')
    ring(gate, 0xf4d680, [0, 0.36, 0.05], 0.18, 0.045)
    gate.position.set(BOARD_LEFT - 0.46, 0, cellWorld(row, 0).z)
    root.add(bake(gate))
    const flag = new THREE.Group()
    rod(flag, 0x47797e, [0, 0, 0], [0, 0.66, 0], 0.025)
    profile(flag, 0xe58169, [[0, 0], [0.34, 0.12], [0, 0.26]], 0.02, [0, 0.38, 0], 0.008)
    flag.position.set(ENEMY_SPAWN_X + 0.35, 0, cellWorld(row, 0).z)
    root.add(bake(flag))
  }
  const home = pineapple()
  home.position.set(-6.25, 0, -1.65)
  home.rotation.y = 0.25
  root.add(home)
  const stoneHouse = moai()
  stoneHouse.position.set(-6.4, 0, 1.2)
  stoneHouse.rotation.y = 0.3
  root.add(stoneHouse)
  const rock = new THREE.Group()
  ball(rock, 0xae8e79, [0, 0.42, 0], [0.79, 0.55, 0.65], 'patrick-rock')
  rod(rock, 0xc9bd9c, [0, 0.85, 0], [0, 1.15, 0], 0.021)
  box(rock, 0xc9bd9c, [0, 1.12, 0], [0.37, 0.03, 0.03], 0.01, 'antenna')
  rock.position.set(-6.3, 0, 3.5)
  root.add(bake(rock))

  const scatter = new THREE.Group()
  for (let i = 0; i < 46; i++) {
    const front = i % 2 === 0
    const x = -7.2 + ((i * 2.76) % (BOARD_WIDTH + 3.9))
    const z = front ? BOARD_TOP + BOARD_DEPTH + 0.65 + (i % 3) * 0.22 : BOARD_TOP - 0.7 - (i % 3) * 0.27
    const r = 0.08 + (i % 4) * 0.047
    ball(scatter, [0x76999b, 0xe9dfbd, 0xa7b8a0][i % 3], [x, r * 0.4 - 0.04, z], [r * 1.5, r * 0.65, r], 'pebble')
  }
  root.add(bake(scatter))
  const colors = [0xe78782, 0xc497bb, 0xf2bb75, 0x499c88]
  for (let i = 0; i < 13; i++) {
    const c = coral(colors[i % 4], i)
    c.position.set(-7 + (i * 3.3) % (BOARD_WIDTH + 4.1), -0.06, i % 2 ? BOARD_TOP - 1 : BOARD_TOP + BOARD_DEPTH + 1)
    c.scale.setScalar(0.45 + (i % 4) * 0.19)
    c.rotation.y = i * 1.4
    root.add(c)
    kelp.push(c)
  }
  const border = new THREE.Group()
  for (let i = 0; i < 38; i++) {
    const x = -7 + (i * 1.43) % (BOARD_WIDTH + 4.1), z = i % 2 ? -3.7 : 4.25
    for (let blade = 0; blade < 3; blade++) {
      profile(border, blade % 2 ? 0x65aa7f : 0x4f9c7e, [[-0.055, 0], [-0.1, 0.18], [0.04 + blade * 0.06, 0.36 + (i % 3) * 0.1], [0.07, 0]], 0.016, [x + blade * 0.1, -0.06, z], 0.01)
    }
  }
  root.add(bake(border))

  const bubbles = new THREE.InstancedMesh(new THREE.SphereGeometry(0.04, 8, 6), new THREE.MeshBasicMaterial({ color: 0xd7f4eb, transparent: true, opacity: 0.35, depthWrite: false }), 32)
  bubbles.frustumCulled = false
  root.add(bubbles)
  const dummy = new THREE.Object3D()
  const animate = (time: number) => {
    kelp.forEach((object, i) => { object.rotation.z = Math.sin(time * 0.8 + i) * 0.04 })
    for (let i = 0; i < 32; i++) {
      dummy.position.set(-8 + (i * 3.31) % 16, ((time * 0.15 + i * 0.27) % 3.8) + 0.1, -4.5 + (i * 2.31) % 9)
      dummy.scale.setScalar(0.6 + i % 3 * 0.35)
      dummy.updateMatrix()
      bubbles.setMatrixAt(i, dummy.matrix)
    }
    bubbles.instanceMatrix.needsUpdate = true
  }
  const setRows = (rows: number[]) => lanes.forEach((lane, row) => {
    lane.material.color.setHex(rows.includes(row) ? (row % 2 ? 0xebd79d : 0xe1d4a0) : 0x8caf9c)
  })
  return { root, animate, setRows, light }
}
