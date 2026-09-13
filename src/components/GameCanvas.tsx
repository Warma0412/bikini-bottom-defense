import { useEffect, useRef } from 'react'
import { WORLD_HEIGHT, WORLD_WIDTH } from '../game/config'
import type { GameEngine } from '../game/GameEngine'
import { renderGame } from '../game/rendering/renderGame'
import type { Point } from '../game/types'

interface GameCanvasProps {
  engine: GameEngine
}

function toWorldPoint(canvas: HTMLCanvasElement, clientX: number, clientY: number): Point {
  const bounds = canvas.getBoundingClientRect()
  return {
    x: ((clientX - bounds.left) / bounds.width) * WORLD_WIDTH,
    y: ((clientY - bounds.top) / bounds.height) * WORLD_HEIGHT,
  }
}

export function GameCanvas({ engine }: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const context = canvas.getContext('2d')
    if (!context) return

    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = WORLD_WIDTH * pixelRatio
    canvas.height = WORLD_HEIGHT * pixelRatio
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)

    let animationFrame = 0
    let previousTime = performance.now()
    const frame = (now: number) => {
      const deltaMs = now - previousTime
      previousTime = now
      engine.update(deltaMs)
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)
      renderGame(context, engine)
      animationFrame = requestAnimationFrame(frame)
    }
    animationFrame = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(animationFrame)
  }, [engine])

  return (
    <canvas
      ref={canvasRef}
      className="game-canvas"
      aria-label="比奇堡保卫战五路战场"
      onClick={(event) => {
        engine.handleWorldClick(
          toWorldPoint(event.currentTarget, event.clientX, event.clientY),
        )
      }}
      onPointerMove={(event) => {
        engine.setHoverFromPoint(
          toWorldPoint(event.currentTarget, event.clientX, event.clientY),
        )
      }}
      onPointerLeave={() => engine.setHoverFromPoint(null)}
    />
  )
}
