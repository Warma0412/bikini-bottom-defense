import { chromium } from 'playwright'
import { createRequire } from 'node:module'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import assert from 'node:assert/strict'

const require = createRequire(import.meta.url)
const { PNG } = require(path.join(path.dirname(require.resolve('playwright-core/package.json')), 'lib/utilsBundle.js'))
const output = path.resolve('.trae/screenshots/squad-update')
await mkdir(output, { recursive: true })
const browser = await chromium.launch({
  headless: true,
  ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }),
  args: ['--enable-webgl', '--ignore-gpu-blocklist'],
})
const url = process.env.GAME_URL || 'http://127.0.0.1:5175/'
const errors = []
const report = { complete: false, failure: null, checks: [], captures: [], graphics: {}, errors }

function check(condition, name) { assert(condition, name); report.checks.push(name); console.log(`PASS ${name}`) }
async function open(viewport) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1 })
  const page = await context.newPage()
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
  await page.goto(url, { waitUntil: 'networkidle' })
  await page.waitForFunction(() => window.__bikini?.inspect().graphics.geometries > 0)
  return { context, page }
}
const inspect = page => page.evaluate(() => window.__bikini.inspect())

async function capture(page, name) {
  await page.screenshot({ path: path.join(output, `${name}.png`) })
  const buffer = await page.locator('.game-canvas').screenshot()
  const image = PNG.sync.read(buffer)
  const colors = new Set()
  for (let y = Math.floor(image.height * 0.15); y < image.height * 0.85; y += 5) {
    for (let x = 0; x < image.width; x += 5) {
      const i = (y * image.width + x) * 4
      colors.add(`${image.data[i] >> 3}:${image.data[i + 1] >> 3}:${image.data[i + 2] >> 3}`)
    }
  }
  check(colors.size > 60, `${name}: canvas has rendered geometry (${colors.size} colors)`)
  report.captures.push(name)
  return buffer
}
async function place(page, name, row, col) {
  const before = await inspect(page)
  const button = page.getByRole('button', { name, exact: true })
  await button.scrollIntoViewIfNeeded()
  await button.click()
  const cell = (await inspect(page)).cells.find(c => c.row === row && c.col === col)
  await page.mouse.move(cell.x, cell.y)
  await page.mouse.click(cell.x, cell.y)
  await page.waitForFunction(n => window.__bikini.inspect().residents.length === n, before.residents.length + 1)
  const after = await inspect(page)
  check(after.snapshot.selectedDefenderId === '', `${name}: one-shot placement clears selection`)
  check(after.residents.some(d => d.row === row && d.col === col), `${name}: exact cell ${row},${col}`)
  check(after.residents.every(d => Math.abs(d.facing - Math.PI / 3) < 0.001), 'all deployed residents face right with a 30-degree viewer bias')
}
async function tray(page) {
  const metrics = await page.locator('.seed-rack').evaluate(element => {
    const box = element.getBoundingClientRect()
    return { width: element.clientWidth, scrollWidth: element.scrollWidth, cards: [...element.querySelectorAll('.seed-card')].map(card => {
      const r = card.getBoundingClientRect()
      return { top: r.top, inside: r.left >= box.left && r.right <= box.right + 1, textFits: card.scrollWidth <= card.clientWidth && card.scrollHeight <= card.clientHeight }
    }) }
  })
  check(metrics.scrollWidth <= metrics.width + 1, 'resident tray does not scroll horizontally')
  check(metrics.cards.every(c => c.inside && c.textFits && c.top === metrics.cards[0].top), 'all carried cards and names fit on one row')
  check(await page.getByRole('button', { name: '迁移居民', exact: true }).isVisible(), 'migration tool visible')
  check(await page.getByRole('button', { name: '设置', exact: true }).isVisible(), 'settings tool visible')
  const cells = (await inspect(page)).cells
  check(Math.abs(cells[0].y - cells[8].y) < 0.01, 'battle lanes are horizontal')
}
async function clickCell(page, row, col, button = 'left') {
  const cell = (await inspect(page)).cells.find(c => c.row === row && c.col === col)
  await page.mouse.click(cell.x, cell.y, { button })
}
async function checkMigration(page) {
  const before = await inspect(page), original = before.residents[0]
  await page.getByRole('button', { name: '迁移居民', exact: true }).click()
  await clickCell(page, original.row, original.col)
  check((await inspect(page)).snapshot.movingResidentId === original.uid, 'migration selects the existing instance')
  const target = (await inspect(page)).cells.find(c => c.row === original.row && c.col === 1)
  await page.mouse.move(target.x, target.y)
  check((await inspect(page)).preview.visible, 'migration destination preview visible')
  await page.mouse.click(target.x, target.y, { button: 'right' })
  let current = await inspect(page)
  check(current.residents[0].col === original.col && !current.snapshot.migrating, 'right click cancels without removing resident')
  await page.getByRole('button', { name: '迁移居民', exact: true }).click()
  await clickCell(page, original.row, original.col)
  await clickCell(page, original.row, 1)
  await page.waitForFunction(uid => !window.__bikini.inspect().residents.find(d => d.uid === uid)?.relocating, original.uid)
  current = await inspect(page)
  const moved = current.residents.find(d => d.uid === original.uid)
  check(moved.col === 1 && moved.health === original.health && moved.id === original.id, 'migration keeps the resident identity and life')
  check(current.snapshot.resources === before.snapshot.resources && current.snapshot.stats.placed === before.snapshot.stats.placed, 'migration costs nothing and does not count as deployment')
  check(current.residents.length === before.residents.length, 'migration never deletes a resident')
}
async function layout(page, width, height) {
  const metrics = await page.evaluate(() => ({
    width: document.documentElement.scrollWidth,
    height: document.documentElement.scrollHeight,
    boxes: [...document.querySelectorAll('.lobby-header,.campaign-dock,.battle-header,.resident-tray,.battle-footer')].map(el => {
      const r = el.getBoundingClientRect()
      return { cls: el.className, x: r.x, y: r.y, right: r.right, bottom: r.bottom }
    }),
  }))
  check(metrics.width <= width && metrics.height <= height, `${width}x${height}: no page overflow`)
  check(metrics.boxes.every(r => r.x >= 0 && r.right <= width + 1 && r.y >= 0 && r.bottom <= height + 1), `${width}x${height}: all HUD controls in bounds`)
}

try {
  const { page, context } = await open({ width: 1440, height: 900 })
  await capture(page, 'lobby-desktop')
  await layout(page, 1440, 900)
  await page.getByRole('button', { name: '开始本关', exact: true }).click()
  await page.waitForFunction(() => window.__bikini.inspect().cells[0].y > 155)
  await place(page, '海绵宝宝', 2, 3)
  await tray(page)
  await checkMigration(page)
  await page.waitForFunction(() => window.__bikini.inspect().snapshot.elapsed > 4.9, null, { timeout: 20000 })
  const resource = (await inspect(page)).resources[0]
  check(!!resource, 'resource generated')
  const money = (await inspect(page)).snapshot.resources
  await page.mouse.move(resource.x, resource.y)
  await page.waitForFunction(m => window.__bikini.inspect().snapshot.resources >= m + 25, money)
  check(true, 'hover collects burger without clicking')
  await page.getByRole('button', { name: '战斗速度 1 倍', exact: true }).click()
  await place(page, '海绵宝宝', 2, 3)
  await page.getByRole('button', { name: '暂停', exact: true }).click()
  const time = (await inspect(page)).snapshot.elapsed
  await page.waitForTimeout(400)
  check((await inspect(page)).snapshot.elapsed === time, 'pause freezes simulation')
  await page.getByRole('button', { name: '继续防守', exact: true }).click()
  await page.waitForFunction(() => window.__bikini.inspect().snapshot.phase === 'victory', null, { timeout: 70000 })
  check((await inspect(page)).snapshot.unlockedDefenders.includes('krabs'), 'real adventure win unlocks Krabs')
  await page.getByRole('button', { name: '返回冒险地图', exact: true }).click()
  await page.reload({ waitUntil: 'networkidle' })
  check((await inspect(page)).snapshot.highestUnlockedLevel === 2, 'adventure progress survives reload')
  const saveBefore = (await inspect(page)).snapshot.completedLevels
  await page.getByRole('button', { name: '居民挑战', exact: true }).click()
  await page.getByRole('button', { name: '开始挑战', exact: true }).click()
  check((await inspect(page)).snapshot.phase === 'loadout', 'challenge starts in squad selection')
  check(await page.locator('.loadout-card').count() === 16, 'all 16 residents available to choose')
  const selectionTime = (await inspect(page)).snapshot.elapsed
  await page.waitForTimeout(300)
  check((await inspect(page)).snapshot.elapsed === selectionTime, 'enemy wave is frozen before confirmation')
  check(await page.getByRole('button', { name: '选择 凯伦', exact: true }).isDisabled(), 'seventh resident cannot be added')
  await page.getByRole('button', { name: '移除 蟹老板', exact: true }).click()
  await page.getByRole('button', { name: '选择 凯伦', exact: true }).click()
  await page.getByRole('button', { name: '移除 派大星', exact: true }).click()
  await page.getByRole('button', { name: '选择 空手道海绵宝宝', exact: true }).click()
  await page.screenshot({ path: path.join(output, 'squad-selection.png') })
  await page.getByRole('button', { name: '开始防守', exact: true }).click()
  check(await page.locator('.seed-card').count() === 6, 'battle carries exactly six selected residents')
  check(await page.getByRole('button', { name: '蟹老板', exact: true }).count() === 0, 'bench residents absent from the battle tray')
  await tray(page)
  const setup = [
    ['海绵宝宝', 0, 3], ['珊迪', 4, 3], ['章鱼哥', 2, 3], ['水母', 1, 4],
    ['凯伦', 3, 4], ['空手道海绵宝宝', 0, 6],
    ['海绵宝宝', 1, 3], ['珊迪', 2, 4], ['章鱼哥', 4, 4], ['水母', 3, 3],
    ['凯伦', 0, 4], ['海绵宝宝', 3, 2], ['珊迪', 1, 5], ['章鱼哥', 0, 5],
  ]
  for (const [name, row, col] of setup) await place(page, name, row, col)
  const earlier = (await inspect(page)).snapshot.elapsed
  await page.waitForFunction(t => window.__bikini.inspect().snapshot.elapsed >= Math.max(t + 3, 22), earlier, { timeout: 45000 })
  check((await inspect(page)).snapshot.stats.defeated > 0, 'challenge residents attack and defeat enemies')
  const first = await capture(page, 'challenge-desktop')
  const pose = (await inspect(page)).residents.map(d => d.joints)
  await page.waitForTimeout(350)
  const second = await page.locator('.game-canvas').screenshot()
  check(!first.equals(second), '3D battlefield animation changes rendered pixels')
  check(JSON.stringify(pose) !== JSON.stringify((await inspect(page)).residents.map(d => d.joints)), 'resident joint animations move over time')
  const shots = (await inspect(page)).shots
  check(shots.every(p => p.position[0] >= p.origin[0]), 'projectiles travel right from their emission points')
  report.graphics = (await inspect(page)).graphics
  await page.getByRole('button', { name: '设置', exact: true }).click()
  const frozen = (await inspect(page)).snapshot.elapsed
  const frozenPose = (await inspect(page)).residents.map(d => d.joints)
  await page.waitForTimeout(350)
  check((await inspect(page)).snapshot.elapsed === frozen, 'settings suspend combat input and time')
  check(JSON.stringify((await inspect(page)).residents.map(d => d.joints)) === JSON.stringify(frozenPose), 'settings also freeze joint animations')
  await page.getByRole('checkbox', { name: '柔光效果', exact: true }).uncheck()
  await page.getByRole('button', { name: '关闭', exact: true }).click()
  await capture(page, 'challenge-no-post')
  await page.getByRole('button', { name: '设置', exact: true }).click()
  await page.getByRole('button', { name: '全景', exact: true }).click()
  await page.getByRole('button', { name: '关闭', exact: true }).click()
  await capture(page, 'challenge-wide')
  await page.getByRole('button', { name: '设置', exact: true }).click()
  await page.getByRole('button', { name: '近景', exact: true }).click()
  await page.getByRole('button', { name: '打开比奇堡图鉴', exact: true }).click()
  check(await page.locator('.almanac-card:not(.locked)').count() === 16, 'challenge gallery shows every resident')
  const captionsFit = await page.locator('.almanac-card').evaluateAll(cards => cards.every(card => {
    const last = card.querySelector('dl')?.getBoundingClientRect()
    const bounds = card.getBoundingClientRect()
    return last && last.bottom <= bounds.bottom
  }))
  check(captionsFit, 'gallery names and attributes are inside each card')
  const portraits = await page.locator('.almanac-card canvas').evaluateAll(nodes => nodes.map(canvas => {
    const data = canvas.getContext('2d').getImageData(0, 0, 192, 192).data
    let pixels = 0
    for (let i = 3; i < data.length; i += 4) if (data[i] > 20) pixels++
    return pixels
  }))
  check(portraits.every(count => count > 800), 'all resident portraits contain model pixels')
  await page.screenshot({ path: path.join(output, 'resident-gallery.png') })
  await page.getByRole('button', { name: '海怪敌人', exact: true }).click()
  check(await page.locator('.almanac-card').count() === 12, 'enemy gallery has all 12 entries')
  await page.screenshot({ path: path.join(output, 'enemy-gallery.png') })
  await page.getByRole('button', { name: '关闭', exact: true }).click()
  await capture(page, 'challenge-close')
  await page.getByRole('button', { name: '战斗速度 1 倍', exact: true }).click()
  await page.waitForFunction(() => ['victory', 'defeat'].includes(window.__bikini.inspect().snapshot.phase), null, { timeout: 140000 })
  const challengeEnd = (await inspect(page)).snapshot
  check(challengeEnd.phase === 'victory', `challenge full battle ends in victory (${Math.round(challengeEnd.elapsed)} seconds, ${challengeEnd.stats.defeated} defeated)`)
  await page.screenshot({ path: path.join(output, 'challenge-victory.png') })
  await page.getByRole('button', { name: '返回冒险地图', exact: true }).click()
  assert.deepEqual((await inspect(page)).snapshot.completedLevels, saveBefore)
  check(true, 'challenge does not change adventure completion')
  await context.close()

  for (const [width, height] of [[390, 844], [844, 390], [320, 740]]) {
    const { page, context } = await open({ width, height })
    await capture(page, `lobby-${width}x${height}`)
    await layout(page, width, height)
    await page.getByRole('button', { name: '居民挑战', exact: true }).click()
    await page.getByRole('button', { name: '开始挑战', exact: true }).click()
    await page.screenshot({ path: path.join(output, `squad-${width}x${height}.png`) })
    check(await page.getByRole('button', { name: '开始防守', exact: true }).isVisible(), `${width}x${height}: squad confirmation visible`)
    await page.getByRole('button', { name: '开始防守', exact: true }).click()
    await page.waitForTimeout(250)
    await place(page, '海绵宝宝', 2, 2)
    await page.waitForFunction(() => window.__bikini.inspect().snapshot.elapsed > 0.6)
    await layout(page, width, height)
    await tray(page)
    const cells = (await inspect(page)).cells
    const stage = await page.locator('.game-canvas').boundingBox()
    check(cells.every(c => c.x >= stage.x && c.x <= stage.x + stage.width && c.y >= stage.y && c.y <= stage.y + stage.height), `${width}x${height}: all 45 placement cells visible`)
    await capture(page, `battle-${width}x${height}`)
    await page.getByRole('button', { name: '居民图鉴', exact: true }).click()
    await page.screenshot({ path: path.join(output, `gallery-${width}x${height}.png`) })
    await context.close()
  }
  check(errors.length === 0, 'no browser errors')
  report.complete = true
} catch (error) {
  report.failure = error.stack || String(error)
  throw error
} finally {
  await writeFile(path.join(output, 'verification.json'), JSON.stringify(report, null, 2))
  await browser.close()
}
