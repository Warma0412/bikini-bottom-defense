import { DEFENDER_CONFIGS, ENEMY_CONFIGS } from '../config'
import type {
  DefenderEntity,
  EnemyEntity,
  FloatingText,
  ParticleEntity,
  ProjectileEntity,
  ResourceEntity,
} from '../types'

const TAU = Math.PI * 2

function drawHealthBar(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  ratio: number,
  color: string,
) {
  context.fillStyle = 'rgba(6, 43, 56, 0.8)'
  context.beginPath()
  context.roundRect(x - width / 2, y, width, 8, 4)
  context.fill()
  if (ratio <= 0) return
  context.fillStyle = color
  context.beginPath()
  context.roundRect(x - width / 2 + 2, y + 2, (width - 4) * Math.max(0, ratio), 4, 2)
  context.fill()
}

function drawLabel(
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  background: string,
) {
  context.font = '800 13px "Microsoft YaHei", sans-serif'
  const width = context.measureText(text).width + 16
  context.fillStyle = background
  context.beginPath()
  context.roundRect(x - width / 2, y - 15, width, 22, 9)
  context.fill()
  context.fillStyle = '#F8FEFF'
  context.textAlign = 'center'
  context.fillText(text, x, y)
}

export function drawDefenders(
  context: CanvasRenderingContext2D,
  defenders: DefenderEntity[],
  elapsedMs: number,
) {
  for (const defender of defenders) {
    const config = DEFENDER_CONFIGS[defender.kind]
    const bob = Math.sin(elapsedMs / 500 + defender.id) * 2
    const x = defender.x
    const y = defender.y + bob

    context.save()
    if (defender.hitFlashMs > 0) {
      context.shadowColor = '#FFFFFF'
      context.shadowBlur = 24
    }

    context.fillStyle = 'rgba(17, 66, 55, 0.25)'
    context.beginPath()
    context.ellipse(x, y + 34, 35, 11, 0, 0, TAU)
    context.fill()

    if (defender.kind === 'spongebob') drawSpongebob(context, x, y, elapsedMs)
    if (defender.kind === 'patrick') drawPatrick(context, x, y)
    if (defender.kind === 'squidward') drawSquidward(context, x, y, elapsedMs)
    if (defender.kind === 'sandy') drawSandy(context, x, y)
    if (defender.kind === 'krabs') drawKrabs(context, x, y)
    if (defender.kind === 'gary') drawGary(context, x, y, elapsedMs)

    drawHealthBar(context, x, y - 50, 62, defender.health / defender.maxHealth, '#7EF18B')
    drawLabel(context, config.shortName, x, y + 53, '#0D6370')
    context.restore()
  }
}

function drawSpongebob(context: CanvasRenderingContext2D, x: number, y: number, elapsedMs: number) {
  context.fillStyle = '#F9D849'
  context.strokeStyle = '#6E5920'
  context.lineWidth = 4
  context.beginPath()
  context.roundRect(x - 27, y - 38, 54, 65, 8)
  context.fill()
  context.stroke()
  context.fillStyle = '#B79124'
  for (const [dx, dy] of [[-14, -22], [12, -13], [-18, 6], [15, 13]]) {
    context.beginPath()
    context.arc(x + dx, y + dy, 3.5, 0, TAU)
    context.fill()
  }
  drawEyes(context, x, y - 12, 13, '#64B8DC')
  context.strokeStyle = '#6A361E'
  context.lineWidth = 3
  context.beginPath()
  context.arc(x, y + 5, 13, 0.18, Math.PI - 0.18)
  context.stroke()
  context.fillStyle = '#FFFFFF'
  context.fillRect(x - 9, y + 12, 7, 8)
  context.fillRect(x + 2, y + 12, 7, 8)
  context.fillStyle = '#754D24'
  context.fillRect(x - 27, y + 22, 54, 11)
  context.strokeStyle = '#F9D849'
  context.lineWidth = 6
  context.beginPath()
  context.moveTo(x + 25, y - 1)
  context.lineTo(x + 41 + Math.sin(elapsedMs / 200) * 3, y - 5)
  context.stroke()
  context.strokeStyle = '#DDFBFF'
  context.lineWidth = 3
  context.beginPath()
  context.arc(x + 43, y - 6, 8, 0, TAU)
  context.stroke()
}

function drawPatrick(context: CanvasRenderingContext2D, x: number, y: number) {
  context.fillStyle = '#F68DA0'
  context.strokeStyle = '#77414B'
  context.lineWidth = 5
  context.beginPath()
  context.moveTo(x, y - 49)
  context.quadraticCurveTo(x + 16, y - 24, x + 31, y + 18)
  context.quadraticCurveTo(x + 20, y + 37, x, y + 34)
  context.quadraticCurveTo(x - 20, y + 37, x - 31, y + 18)
  context.quadraticCurveTo(x - 16, y - 24, x, y - 49)
  context.fill()
  context.stroke()
  drawEyes(context, x, y - 12, 9, '#EAFBFF')
  context.fillStyle = '#A463B4'
  context.fillRect(x - 27, y + 19, 54, 18)
  context.fillStyle = '#79C85E'
  context.beginPath()
  context.arc(x - 14, y + 25, 8, 0, TAU)
  context.arc(x + 15, y + 29, 7, 0, TAU)
  context.fill()
}

function drawSquidward(context: CanvasRenderingContext2D, x: number, y: number, elapsedMs: number) {
  context.fillStyle = '#78C9BC'
  context.strokeStyle = '#315F60'
  context.lineWidth = 4
  context.beginPath()
  context.ellipse(x, y - 14, 24, 35, 0, 0, TAU)
  context.fill()
  context.stroke()
  drawEyes(context, x, y - 25, 10, '#F4EAA8')
  context.fillStyle = '#5BA99F'
  context.beginPath()
  context.roundRect(x - 7, y - 12, 14, 27, 6)
  context.fill()
  context.strokeStyle = '#8F552D'
  context.lineWidth = 6
  context.beginPath()
  context.moveTo(x - 22, y + 10)
  context.quadraticCurveTo(x + 5, y + 5, x + 36, y + Math.sin(elapsedMs / 170) * 3)
  context.stroke()
  context.fillStyle = '#DDBE56'
  context.beginPath()
  context.arc(x + 39, y, 7, 0, TAU)
  context.fill()
  context.fillStyle = '#8D5C37'
  context.fillRect(x - 25, y + 14, 50, 24)
}

function drawSandy(context: CanvasRenderingContext2D, x: number, y: number) {
  context.fillStyle = 'rgba(219, 249, 255, 0.78)'
  context.strokeStyle = '#D7F4F7'
  context.lineWidth = 5
  context.beginPath()
  context.arc(x, y - 13, 38, 0, TAU)
  context.fill()
  context.stroke()
  context.fillStyle = '#B87842'
  context.beginPath()
  context.arc(x, y - 9, 22, 0, TAU)
  context.fill()
  context.fillStyle = '#F5D29E'
  context.beginPath()
  context.ellipse(x + 5, y - 5, 16, 12, 0, 0, TAU)
  context.fill()
  drawEyes(context, x + 3, y - 15, 7, '#FFFFFF')
  context.fillStyle = '#F4F7F8'
  context.strokeStyle = '#789CA8'
  context.lineWidth = 3
  context.beginPath()
  context.roundRect(x - 25, y + 16, 50, 27, 9)
  context.fill()
  context.stroke()
  context.fillStyle = '#FF8FA1'
  context.beginPath()
  context.arc(x, y - 49, 7, 0, TAU)
  context.fill()
  context.fillStyle = '#9A6938'
  context.beginPath()
  context.ellipse(x + 35, y + 8, 20, 9, -0.2, 0, TAU)
  context.fill()
}

function drawKrabs(context: CanvasRenderingContext2D, x: number, y: number) {
  context.fillStyle = '#DD4D43'
  context.strokeStyle = '#77302D'
  context.lineWidth = 4
  context.beginPath()
  context.ellipse(x, y, 29, 34, 0, 0, TAU)
  context.fill()
  context.stroke()
  context.strokeStyle = '#DD4D43'
  context.lineWidth = 8
  context.beginPath()
  context.moveTo(x - 17, y - 25)
  context.lineTo(x - 21, y - 47)
  context.moveTo(x + 17, y - 25)
  context.lineTo(x + 21, y - 47)
  context.stroke()
  context.fillStyle = '#EAF9ED'
  context.beginPath()
  context.arc(x - 21, y - 50, 8, 0, TAU)
  context.arc(x + 21, y - 50, 8, 0, TAU)
  context.fill()
  context.fillStyle = '#1D2B38'
  context.beginPath()
  context.arc(x - 21, y - 50, 3, 0, TAU)
  context.arc(x + 21, y - 50, 3, 0, TAU)
  context.fill()
  context.fillStyle = '#7997C1'
  context.fillRect(x - 28, y + 5, 56, 30)
  context.fillStyle = '#FFE15B'
  context.font = '900 27px serif'
  context.textAlign = 'center'
  context.fillText('¢', x, y + 30)
}

function drawGary(context: CanvasRenderingContext2D, x: number, y: number, elapsedMs: number) {
  context.fillStyle = 'rgba(102, 229, 185, 0.28)'
  context.beginPath()
  context.ellipse(x + 35, y + 28, 75 + Math.sin(elapsedMs / 500) * 5, 14, 0, 0, TAU)
  context.fill()
  context.fillStyle = '#65BFEF'
  context.strokeStyle = '#2E6C8C'
  context.lineWidth = 4
  context.beginPath()
  context.ellipse(x - 6, y + 12, 34, 20, 0, 0, TAU)
  context.fill()
  context.stroke()
  context.fillStyle = '#F58EA1'
  context.beginPath()
  context.arc(x + 8, y, 24, 0, TAU)
  context.fill()
  context.stroke()
  context.strokeStyle = '#7B536C'
  context.lineWidth = 4
  context.beginPath()
  context.arc(x + 8, y, 14, 0, TAU)
  context.stroke()
  context.strokeStyle = '#65BFEF'
  context.lineWidth = 5
  context.beginPath()
  context.moveTo(x - 27, y + 3)
  context.lineTo(x - 34, y - 25)
  context.moveTo(x - 8, y - 3)
  context.lineTo(x - 10, y - 31)
  context.stroke()
  context.fillStyle = '#F4F0AD'
  context.beginPath()
  context.arc(x - 35, y - 29, 8, 0, TAU)
  context.arc(x - 10, y - 35, 8, 0, TAU)
  context.fill()
  context.fillStyle = '#C63137'
  context.beginPath()
  context.arc(x - 35, y - 29, 3, 0, TAU)
  context.arc(x - 10, y - 35, 3, 0, TAU)
  context.fill()
}

function drawEyes(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  spacing: number,
  color: string,
) {
  context.fillStyle = color
  context.beginPath()
  context.ellipse(x - spacing / 2, y, 7, 10, 0, 0, TAU)
  context.ellipse(x + spacing / 2, y, 7, 10, 0, 0, TAU)
  context.fill()
  context.fillStyle = '#172D36'
  context.beginPath()
  context.arc(x - spacing / 2, y + 1, 3, 0, TAU)
  context.arc(x + spacing / 2, y + 1, 3, 0, TAU)
  context.fill()
}

export function drawEnemies(
  context: CanvasRenderingContext2D,
  enemies: EnemyEntity[],
  elapsedMs: number,
) {
  const sorted = [...enemies].sort((a, b) => a.renderY - b.renderY)
  for (const enemy of sorted) {
    const config = ENEMY_CONFIGS[enemy.kind]
    const bob = Math.sin(elapsedMs / 340 + enemy.id) * 2
    const x = enemy.x
    const y = enemy.renderY + bob
    context.save()
    if (enemy.kind === 'flyingDutchman') context.globalAlpha = 0.76
    if (enemy.hitFlashMs > 0) {
      context.shadowColor = '#FFFFFF'
      context.shadowBlur = 26
    }
    context.fillStyle = 'rgba(12, 52, 56, 0.3)'
    context.beginPath()
    context.ellipse(x, y + 33, 36, 10, 0, 0, TAU)
    context.fill()

    if (enemy.kind === 'planktonScout') drawPlankton(context, x, y)
    if (enemy.kind === 'spongeRobot') drawRobot(context, x, y)
    if (enemy.kind === 'bubbleBass') drawBubbleBass(context, x, y)
    if (enemy.kind === 'flyingDutchman') drawDutchman(context, x, y)

    drawHealthBar(context, x, y - 57, 70, enemy.health / enemy.maxHealth, '#FF6E72')
    if (enemy.maxShield > 0 && enemy.shield > 0) {
      drawHealthBar(context, x, y - 46, 70, enemy.shield / enemy.maxShield, '#69DFFA')
    }
    drawLabel(context, config.name.replace('海绵宝宝', '海绵'), x, y + 54, '#693A43')

    if (enemy.slowUntilMs > elapsedMs) {
      context.strokeStyle = '#9DF5EF'
      context.lineWidth = 3
      context.setLineDash([5, 5])
      context.beginPath()
      context.arc(x, y, 42, 0, TAU)
      context.stroke()
      context.setLineDash([])
    }
    if (enemy.stunUntilMs > elapsedMs) {
      context.fillStyle = '#FFE56D'
      context.font = '22px serif'
      context.fillText('★', x - 20, y - 53)
      context.fillText('★', x + 17, y - 48)
    }
    context.restore()
  }
}

function drawPlankton(context: CanvasRenderingContext2D, x: number, y: number) {
  context.fillStyle = '#587D9E'
  context.strokeStyle = '#233E58'
  context.lineWidth = 4
  context.beginPath()
  context.ellipse(x, y + 10, 33, 22, 0, 0, TAU)
  context.fill()
  context.stroke()
  context.fillStyle = '#66BB55'
  context.beginPath()
  context.ellipse(x, y - 11, 14, 27, 0, 0, TAU)
  context.fill()
  context.stroke()
  context.fillStyle = '#E9EF9B'
  context.beginPath()
  context.ellipse(x, y - 14, 8, 11, 0, 0, TAU)
  context.fill()
  context.fillStyle = '#C92D38'
  context.beginPath()
  context.arc(x, y - 14, 4, 0, TAU)
  context.fill()
  context.strokeStyle = '#345C31'
  context.lineWidth = 3
  context.beginPath()
  context.moveTo(x - 5, y - 34)
  context.lineTo(x - 14, y - 48)
  context.moveTo(x + 5, y - 34)
  context.lineTo(x + 14, y - 48)
  context.stroke()
}

function drawRobot(context: CanvasRenderingContext2D, x: number, y: number) {
  context.fillStyle = '#C3B04C'
  context.strokeStyle = '#4D4D38'
  context.lineWidth = 5
  context.beginPath()
  context.roundRect(x - 31, y - 38, 62, 72, 8)
  context.fill()
  context.stroke()
  context.fillStyle = '#354753'
  context.fillRect(x - 25, y - 24, 50, 28)
  context.fillStyle = '#F44747'
  context.beginPath()
  context.arc(x - 12, y - 10, 6, 0, TAU)
  context.arc(x + 12, y - 10, 6, 0, TAU)
  context.fill()
  context.strokeStyle = '#354753'
  context.lineWidth = 4
  context.beginPath()
  context.moveTo(x - 13, y + 17)
  context.lineTo(x + 13, y + 17)
  context.stroke()
  context.strokeStyle = '#94948A'
  context.lineWidth = 7
  context.beginPath()
  context.moveTo(x - 30, y + 2)
  context.lineTo(x - 45, y + 25)
  context.moveTo(x + 30, y + 2)
  context.lineTo(x + 45, y + 25)
  context.stroke()
}

function drawBubbleBass(context: CanvasRenderingContext2D, x: number, y: number) {
  context.fillStyle = '#708D4D'
  context.strokeStyle = '#32452D'
  context.lineWidth = 5
  context.beginPath()
  context.ellipse(x, y, 43, 46, 0, 0, TAU)
  context.fill()
  context.stroke()
  context.fillStyle = '#B9D58B'
  context.beginPath()
  context.ellipse(x + 8, y + 4, 28, 29, 0, 0, TAU)
  context.fill()
  context.fillStyle = '#FFFFFF'
  context.beginPath()
  context.arc(x - 12, y - 21, 10, 0, TAU)
  context.arc(x + 8, y - 20, 10, 0, TAU)
  context.fill()
  context.fillStyle = '#242D2B'
  context.beginPath()
  context.arc(x - 12, y - 21, 4, 0, TAU)
  context.arc(x + 8, y - 20, 4, 0, TAU)
  context.fill()
  context.fillStyle = '#A84955'
  context.beginPath()
  context.ellipse(x + 8, y + 15, 20, 12, 0, 0, TAU)
  context.fill()
  context.strokeStyle = '#9DEBFA'
  context.lineWidth = 5
  context.beginPath()
  context.arc(x, y, 50, 0, TAU)
  context.stroke()
}

function drawDutchman(context: CanvasRenderingContext2D, x: number, y: number) {
  context.fillStyle = '#55D99C'
  context.strokeStyle = '#207F62'
  context.lineWidth = 4
  context.beginPath()
  context.moveTo(x - 34, y + 34)
  context.quadraticCurveTo(x - 43, y - 26, x, y - 44)
  context.quadraticCurveTo(x + 43, y - 26, x + 34, y + 34)
  context.lineTo(x + 17, y + 19)
  context.lineTo(x, y + 37)
  context.lineTo(x - 17, y + 19)
  context.closePath()
  context.fill()
  context.stroke()
  context.fillStyle = '#F9FFBF'
  context.beginPath()
  context.arc(x - 13, y - 13, 8, 0, TAU)
  context.arc(x + 13, y - 13, 8, 0, TAU)
  context.fill()
  context.fillStyle = '#283D38'
  context.beginPath()
  context.arc(x - 13, y - 13, 3, 0, TAU)
  context.arc(x + 13, y - 13, 3, 0, TAU)
  context.fill()
  context.fillStyle = '#693D2D'
  context.beginPath()
  context.moveTo(x - 32, y - 32)
  context.lineTo(x, y - 59)
  context.lineTo(x + 32, y - 32)
  context.closePath()
  context.fill()
}

export function drawProjectiles(
  context: CanvasRenderingContext2D,
  projectiles: ProjectileEntity[],
  elapsedMs: number,
) {
  for (const projectile of projectiles) {
    context.save()
    if (projectile.source === 'spongebob') {
      context.fillStyle = 'rgba(222, 253, 255, 0.58)'
      context.strokeStyle = '#E8FFFF'
      context.lineWidth = 3
      context.beginPath()
      context.arc(projectile.x, projectile.y, 10, 0, TAU)
      context.fill()
      context.stroke()
      context.beginPath()
      context.arc(projectile.x - 5, projectile.y - 5, 3, 0, TAU)
      context.stroke()
    } else if (projectile.source === 'squidward') {
      context.translate(projectile.x, projectile.y)
      context.rotate(Math.sin(elapsedMs / 100) * 0.2)
      context.fillStyle = '#C9FFF7'
      context.font = '900 28px Georgia, serif'
      context.fillText('♪', 0, 0)
    } else {
      context.translate(projectile.x, projectile.y)
      context.rotate(elapsedMs / 180)
      context.fillStyle = '#9A6633'
      context.strokeStyle = '#56361E'
      context.lineWidth = 3
      context.beginPath()
      for (let point = 0; point < 8; point += 1) {
        const angle = (point / 8) * TAU
        const radius = point % 2 === 0 ? 15 : 9
        const px = Math.cos(angle) * radius
        const py = Math.sin(angle) * radius
        if (point === 0) context.moveTo(px, py)
        else context.lineTo(px, py)
      }
      context.closePath()
      context.fill()
      context.stroke()
    }
    context.restore()
  }
}

export function drawResources(
  context: CanvasRenderingContext2D,
  resources: ResourceEntity[],
  elapsedMs: number,
) {
  for (const resource of resources) {
    const pulse = 1 + Math.sin(elapsedMs / 160 + resource.id) * 0.06
    context.save()
    context.translate(resource.x, resource.y)
    context.scale(pulse, pulse)
    context.shadowColor = '#FFE456'
    context.shadowBlur = 18
    context.fillStyle = '#FFDD42'
    context.strokeStyle = '#8B5F16'
    context.lineWidth = 5
    context.beginPath()
    context.arc(0, 0, 25, 0, TAU)
    context.fill()
    context.stroke()
    context.fillStyle = '#A36A13'
    context.font = '900 28px Georgia, serif'
    context.textAlign = 'center'
    context.fillText('¢', 0, 10)
    context.fillStyle = '#FFFFFF'
    context.font = '900 12px "Microsoft YaHei", sans-serif'
    context.fillText('+25', 0, -34)
    context.restore()
  }
}

export function drawEffects(
  context: CanvasRenderingContext2D,
  particles: ParticleEntity[],
  floatingTexts: FloatingText[],
) {
  for (const particle of particles) {
    const alpha = Math.max(0, 1 - particle.ageMs / particle.lifetimeMs)
    context.save()
    context.globalAlpha = alpha
    context.fillStyle = particle.color
    context.strokeStyle = particle.color
    if (particle.type === 'bubble') {
      context.lineWidth = 2
      context.beginPath()
      context.arc(particle.x, particle.y, particle.size, 0, TAU)
      context.stroke()
    } else if (particle.type === 'note') {
      context.font = `${particle.size * 3}px Georgia, serif`
      context.fillText('♪', particle.x, particle.y)
    } else {
      context.translate(particle.x, particle.y)
      context.rotate(particle.ageMs / 130)
      context.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size)
    }
    context.restore()
  }

  context.save()
  context.textAlign = 'center'
  context.font = '900 20px "Microsoft YaHei", sans-serif'
  for (const text of floatingTexts) {
    context.globalAlpha = Math.max(0, 1 - text.ageMs / 900)
    context.lineWidth = 5
    context.strokeStyle = '#154459'
    context.strokeText(text.text, text.x, text.y)
    context.fillStyle = text.color
    context.fillText(text.text, text.x, text.y)
  }
  context.restore()
}
