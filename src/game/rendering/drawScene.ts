import {
  BOARD_COLS,
  BOARD_HEIGHT,
  BOARD_ROWS,
  BOARD_WIDTH,
  BOARD_X,
  BOARD_Y,
  CELL_HEIGHT,
  CELL_WIDTH,
  DEFENDER_CONFIGS,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  cellCenter,
} from '../config'
import type { DefenderKind } from '../types'

const TAU = Math.PI * 2

function roundedRect(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  context.beginPath()
  context.roundRect(x, y, width, height, radius)
}

export function drawBackground(context: CanvasRenderingContext2D, elapsedMs: number) {
  const gradient = context.createLinearGradient(0, 0, 0, WORLD_HEIGHT)
  gradient.addColorStop(0, '#087C9D')
  gradient.addColorStop(0.48, '#11A7B1')
  gradient.addColorStop(1, '#076680')
  context.fillStyle = gradient
  context.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT)

  context.save()
  context.globalAlpha = 0.11
  context.fillStyle = '#E6FFFF'
  context.beginPath()
  context.moveTo(110, 0)
  context.lineTo(310, WORLD_HEIGHT)
  context.lineTo(490, WORLD_HEIGHT)
  context.lineTo(300, 0)
  context.fill()
  context.beginPath()
  context.moveTo(760, 0)
  context.lineTo(950, WORLD_HEIGHT)
  context.lineTo(1080, WORLD_HEIGHT)
  context.lineTo(910, 0)
  context.fill()
  context.restore()

  for (let index = 0; index < 18; index += 1) {
    const speed = 0.004 + (index % 4) * 0.001
    const y = ((elapsedMs * speed + index * 77) % (WORLD_HEIGHT + 100)) - 50
    const x = 32 + ((index * 163) % (WORLD_WIDTH - 64)) + Math.sin(elapsedMs / 1200 + index) * 9
    const radius = 4 + (index % 5) * 2.1
    context.strokeStyle = `rgba(224, 255, 255, ${0.2 + (index % 3) * 0.06})`
    context.lineWidth = 2
    context.beginPath()
    context.arc(x, WORLD_HEIGHT - y, radius, 0, TAU)
    context.stroke()
  }

  drawDistantFlower(context, 110, 108, 42, '#6DE5D3')
  drawDistantFlower(context, 1130, 88, 54, '#FF91A0')
  drawDistantFlower(context, 840, 126, 25, '#FFE376')
}

function drawDistantFlower(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
) {
  context.save()
  context.globalAlpha = 0.28
  context.strokeStyle = color
  context.lineWidth = 8
  for (let index = 0; index < 5; index += 1) {
    const angle = (index / 5) * TAU
    context.beginPath()
    context.arc(x + Math.cos(angle) * size * 0.7, y + Math.sin(angle) * size * 0.7, size * 0.5, 0, TAU)
    context.stroke()
  }
  context.restore()
}

export function drawBoard(
  context: CanvasRenderingContext2D,
  elapsedMs: number,
  hoverCell: { row: number; col: number } | null,
  selectedKind: DefenderKind,
  occupied: Set<string>,
  canAfford: boolean,
  ready: boolean,
) {
  context.save()
  context.shadowColor = 'rgba(0, 38, 63, 0.32)'
  context.shadowBlur = 20
  context.shadowOffsetY = 12
  roundedRect(context, BOARD_X - 12, BOARD_Y - 12, BOARD_WIDTH + 24, BOARD_HEIGHT + 24, 30)
  context.fillStyle = '#135E64'
  context.fill()
  context.restore()

  for (let row = 0; row < BOARD_ROWS; row += 1) {
    for (let col = 0; col < BOARD_COLS; col += 1) {
      const x = BOARD_X + col * CELL_WIDTH
      const y = BOARD_Y + row * CELL_HEIGHT
      const even = (row + col) % 2 === 0
      const laneGradient = context.createLinearGradient(x, y, x, y + CELL_HEIGHT)
      laneGradient.addColorStop(0, even ? '#E9C87B' : '#DDB66B')
      laneGradient.addColorStop(1, even ? '#CFA457' : '#C39A50')
      context.fillStyle = laneGradient
      context.fillRect(x + 1, y + 1, CELL_WIDTH - 2, CELL_HEIGHT - 2)

      context.fillStyle = 'rgba(79, 97, 56, 0.16)'
      for (let dot = 0; dot < 5; dot += 1) {
        const dotX = x + 13 + ((dot * 29 + row * 17 + col * 9) % 80)
        const dotY = y + 14 + ((dot * 19 + row * 11 + col * 21) % 60)
        context.beginPath()
        context.arc(dotX, dotY, 1.5 + (dot % 2), 0, TAU)
        context.fill()
      }
    }
  }

  context.strokeStyle = 'rgba(28, 91, 85, 0.27)'
  context.lineWidth = 2
  for (let row = 0; row <= BOARD_ROWS; row += 1) {
    context.beginPath()
    context.moveTo(BOARD_X, BOARD_Y + row * CELL_HEIGHT)
    context.lineTo(BOARD_X + BOARD_WIDTH, BOARD_Y + row * CELL_HEIGHT)
    context.stroke()
  }
  for (let col = 0; col <= BOARD_COLS; col += 1) {
    context.beginPath()
    context.moveTo(BOARD_X + col * CELL_WIDTH, BOARD_Y)
    context.lineTo(BOARD_X + col * CELL_WIDTH, BOARD_Y + BOARD_HEIGHT)
    context.stroke()
  }

  for (let row = 0; row < BOARD_ROWS; row += 1) {
    const y = BOARD_Y + row * CELL_HEIGHT + CELL_HEIGHT - 9
    context.strokeStyle = 'rgba(40, 111, 82, 0.45)'
    context.lineWidth = 3
    for (let blade = 0; blade < 16; blade += 1) {
      const x = BOARD_X + blade * 61 + ((row * 23) % 31)
      const wave = Math.sin(elapsedMs / 700 + blade) * 4
      context.beginPath()
      context.moveTo(x, y)
      context.quadraticCurveTo(x + wave, y - 9, x + 3 + wave, y - 17)
      context.stroke()
    }
  }

  if (hoverCell) {
    const { row, col } = hoverCell
    const x = BOARD_X + col * CELL_WIDTH + 4
    const y = BOARD_Y + row * CELL_HEIGHT + 4
    const invalid = occupied.has(`${row}:${col}`) || !canAfford || !ready
    roundedRect(context, x, y, CELL_WIDTH - 8, CELL_HEIGHT - 8, 16)
    context.fillStyle = invalid ? 'rgba(255, 82, 96, 0.28)' : 'rgba(255, 246, 137, 0.4)'
    context.fill()
    context.strokeStyle = invalid ? '#FF5C6D' : '#FFF271'
    context.lineWidth = 4
    context.setLineDash([8, 6])
    context.stroke()
    context.setLineDash([])

    if (!invalid) {
      const config = DEFENDER_CONFIGS[selectedKind]
      const center = cellCenter(row, col)
      context.save()
      context.globalAlpha = 0.56
      context.font = '48px "Apple Color Emoji", sans-serif'
      context.textAlign = 'center'
      context.textBaseline = 'middle'
      context.fillText(config.icon, center.x, center.y)
      context.restore()
    }
  }
}

export function drawHome(context: CanvasRenderingContext2D, health: number, elapsedMs: number) {
  const shake = health <= 1 ? Math.sin(elapsedMs / 45) * 3 : 0
  context.save()
  context.translate(shake, 0)

  context.fillStyle = '#B7803D'
  context.beginPath()
  context.ellipse(123, 644, 103, 24, 0, 0, TAU)
  context.fill()

  context.fillStyle = '#E99828'
  context.strokeStyle = '#603D22'
  context.lineWidth = 7
  context.beginPath()
  context.moveTo(72, 565)
  context.quadraticCurveTo(58, 426, 120, 335)
  context.quadraticCurveTo(183, 428, 169, 565)
  context.closePath()
  context.fill()
  context.stroke()

  context.strokeStyle = 'rgba(113, 67, 27, 0.55)'
  context.lineWidth = 3
  for (let index = 0; index < 5; index += 1) {
    context.beginPath()
    context.moveTo(75, 420 + index * 32)
    context.lineTo(165, 465 + index * 32)
    context.stroke()
    context.beginPath()
    context.moveTo(165, 420 + index * 32)
    context.lineTo(75, 465 + index * 32)
    context.stroke()
  }

  context.fillStyle = '#44669B'
  context.strokeStyle = '#173558'
  context.lineWidth = 6
  context.beginPath()
  context.arc(120, 490, 25, 0, TAU)
  context.fill()
  context.stroke()
  context.fillStyle = '#10283F'
  context.beginPath()
  context.arc(120, 490, 10, 0, TAU)
  context.fill()

  context.fillStyle = '#4D8BB2'
  roundedRect(context, 91, 540, 58, 91, 26)
  context.fill()
  context.stroke()

  context.strokeStyle = '#4C8B47'
  context.lineWidth = 12
  context.lineCap = 'round'
  for (let index = 0; index < 8; index += 1) {
    const angle = -2.8 + index * 0.8
    context.beginPath()
    context.moveTo(121, 350)
    context.lineTo(121 + Math.cos(angle) * 72, 350 + Math.sin(angle) * 58)
    context.stroke()
  }

  context.fillStyle = '#F7FCFF'
  context.strokeStyle = '#16445C'
  context.lineWidth = 4
  roundedRect(context, 40, 274, 158, 50, 18)
  context.fill()
  context.stroke()
  context.fillStyle = '#16445C'
  context.font = '900 23px "Microsoft YaHei", sans-serif'
  context.textAlign = 'center'
  context.fillText('菠萝屋防线', 119, 307)

  context.fillStyle = '#173F57'
  roundedRect(context, 58, 331, 122, 20, 10)
  context.fill()
  const ratio = Math.max(0, health / 5)
  if (ratio > 0) {
    const hpGradient = context.createLinearGradient(62, 0, 174, 0)
    hpGradient.addColorStop(0, '#FF6C72')
    hpGradient.addColorStop(1, '#FFE36B')
    context.fillStyle = hpGradient
    roundedRect(context, 62, 335, 114 * ratio, 12, 6)
    context.fill()
  }
  context.restore()
}

export function drawLaneMarkers(context: CanvasRenderingContext2D) {
  context.save()
  context.fillStyle = 'rgba(244, 255, 251, 0.84)'
  context.font = '700 14px "Microsoft YaHei", sans-serif'
  context.textAlign = 'center'
  for (let row = 0; row < BOARD_ROWS; row += 1) {
    const center = cellCenter(row, 0)
    context.beginPath()
    context.arc(213, center.y, 17, 0, TAU)
    context.fill()
    context.fillStyle = '#176176'
    context.fillText(String(row + 1), 213, center.y + 5)
    context.fillStyle = 'rgba(244, 255, 251, 0.84)'
  }
  context.restore()
}
