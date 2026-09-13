import { memo, useEffect, useRef } from 'react'
import * as THREE from 'three'
import { DEFENDER_MAP, ENEMY_MAP } from './data'
import { createBurgerModel, createDefenderModel, createEnemyModel, disposeObject } from './models'

type PortraitKind = 'defender' | 'enemy' | 'burger'
const cache = new Map<string, HTMLCanvasElement>()
let renderer: THREE.WebGLRenderer | null = null

function portrait(kind: PortraitKind, id: string) {
  const key = `${kind}:${id}`
  const cached = cache.get(key)
  if (cached) return cached
  if (!renderer) {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true })
    renderer.setSize(192, 192, false)
    renderer.setPixelRatio(1)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.1
  }
  const scene = new THREE.Scene()
  const model = kind === 'burger' ? createBurgerModel() : kind === 'defender' ? createDefenderModel(DEFENDER_MAP[id]) : createEnemyModel(ENEMY_MAP[id])
  model.rotation.y = -0.12
  model.updateMatrixWorld(true)
  const bounds = new THREE.Box3().setFromObject(model)
  const size = bounds.getSize(new THREE.Vector3()), center = bounds.getCenter(new THREE.Vector3())
  const half = Math.max(size.y, size.x) * 0.62
  const camera = new THREE.OrthographicCamera(-half, half, half, -half, 0.1, 20)
  camera.position.copy(center).add(new THREE.Vector3(0.9, 0.55, 5))
  camera.lookAt(center)
  const light = new THREE.DirectionalLight(0xfff0d5, 2.8)
  light.position.set(-3, 5, 5)
  scene.add(model, light, new THREE.HemisphereLight(0xddf8f4, 0x939c73, 2.4))
  renderer.setClearColor(0x000000, 0)
  renderer.render(scene, camera)
  const output = document.createElement('canvas')
  output.width = output.height = 192
  output.getContext('2d')!.drawImage(renderer.domElement, 0, 0)
  cache.set(key, output)
  disposeObject(model)
  scene.clear()
  return output
}

export const ModelPortrait = memo(function ModelPortrait({ kind, id = '', locked = false }: { kind: PortraitKind; id?: string; locked?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const name = kind === 'burger' ? '美味蟹堡' : kind === 'defender' ? DEFENDER_MAP[id].name : ENEMY_MAP[id].name
  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!
    ctx.clearRect(0, 0, 192, 192)
    ctx.filter = locked ? 'grayscale(1) brightness(.25)' : 'none'
    ctx.drawImage(portrait(kind, id), 0, 0)
  }, [kind, id, locked])
  return <canvas className="model-portrait" ref={ref} width={192} height={192} role="img" aria-label={locked ? '未解锁居民剪影' : name} />
})

if (import.meta.hot) import.meta.hot.dispose(() => {
  renderer?.dispose()
  renderer?.forceContextLoss()
  renderer = null
  cache.clear()
})
