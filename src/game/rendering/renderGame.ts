import {
  DEFENDER_CONFIGS,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from '../config'
import type { GameEngine } from '../GameEngine'
import { drawDefenders, drawEffects, drawEnemies, drawProjectiles, drawResources } from './drawEntities'
import { drawBackground, drawBoard, drawHome, drawLaneMarkers } from './drawScene'

export function renderGame(context: CanvasRenderingContext2D, engine: GameEngine) {
  context.clearRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT)
  drawBackground(context, engine.elapsedMs)

  const selectedConfig = DEFENDER_CONFIGS[engine.selectedDefenderId]
  const occupied = new Set(
    engine.defenders.map((defender) => `${defender.row}:${defender.col}`),
  )
  drawBoard(
    context,
    engine.elapsedMs,
    engine.hoverCell,
    engine.selectedDefenderId,
    occupied,
    engine.resources >= selectedConfig.cost,
    engine.cooldowns[engine.selectedDefenderId] <= 0,
  )
  drawLaneMarkers(context)
  drawHome(context, engine.homeHealth, engine.elapsedMs)
  drawDefenders(context, engine.defenders, engine.elapsedMs)
  drawProjectiles(context, engine.projectiles, engine.elapsedMs)
  drawEnemies(context, engine.enemies, engine.elapsedMs)
  drawResources(context, engine.resourceDrops, engine.elapsedMs)
  drawEffects(context, engine.particles, engine.floatingTexts)
}
