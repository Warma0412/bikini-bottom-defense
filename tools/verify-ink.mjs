// node tools/verify-ink.mjs [http://127.0.0.1:5187/]
// Without a URL, exercise the bundled game with network access disabled.
import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import assert from 'node:assert/strict'

const target = process.argv[2] || new URL('../比奇堡保卫战.html',import.meta.url).href
const offline = new URL(target).protocol === 'file:'
const out = fileURLToPath(new URL('../.trae/screenshots/ink/',import.meta.url))
await mkdir(out,{recursive:true})
const browser = await chromium.launch({
  headless:true,
  ...(process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH} : {channel:'chrome'}),
  args:['--disable-webgl']
})
const issues = []
const read = page => page.evaluate(() => JSON.parse(window.render_game_to_text()))
const tick = (page,ms) => page.evaluate(ms => window.advanceTime(ms),ms)
const button = (page,name) => page.getByRole('button',{name,exact:true})
const cell = ({first,last},row,col) => [
  first[0] + (last[0]-first[0])*col/8,
  first[1] + (last[1]-first[1])*row/4,
]
const openingSquad = [['grill',50],['spongebob',100],['patrick',75],['squidward',175]]

async function open(phone = false) {
  const page = await browser.newPage({
    offline,
    ...(phone ? {viewport:{width:896,height:414},deviceScaleFactor:2,isMobile:true,hasTouch:true}
      : {viewport:{width:1600,height:896}})
  })
  page.setDefaultTimeout(10000)
  page.on('pageerror',e => issues.push(e.message))
  page.on('console',m => { if(m.type()==='error') issues.push(m.text()) })
  if(offline) page.on('request',r => {
    if(/^https?:/.test(r.url())) issues.push('Unexpected request '+r.url())
  })
  // Keep native browser frame delivery for React, resize and graphics. Hold
  // the frame timestamp once the title appears so only advanceTime runs combat.
  await page.addInitScript(()=>{
    const frame = window.requestAnimationFrame.bind(window)
    window.requestAnimationFrame = fn => frame(time=>fn(window.heldFrameTime ?? time))
  })
  await page.goto(target)
  await page.waitForFunction(()=>typeof window.render_game_to_text==='function' &&
    JSON.parse(window.render_game_to_text()).mode==='campaign',null,{timeout:25000})
  await page.evaluate(()=>document.fonts.ready)
  for(const mode of ['冒险模式','自由对战','残局挑战'])await button(page,mode).waitFor({state:'visible'})
  await page.waitForTimeout(650)
  await page.evaluate(()=>{window.heldFrameTime=performance.now()})
  return page
}

async function finishOpening(page,level,flow='skip') {
  const skip=button(page,'跳过开场')
  await skip.waitFor({state:'visible'})
  const intro=await read(page)
  assert.equal(intro.level,level)
  assert.equal(intro.art,'hand-drawn')
  assert.equal(intro.mode,'playing')
  assert.equal(intro.intro,2.2)
  assert.equal(intro.elapsed,0)
  assert(intro.waiting)
  if(flow==='auto'){
    await tick(page,1100)
    const mid=await read(page)
    assert.equal(mid.intro,1.1)
    assert.equal(mid.elapsed,0)
    assert.deepEqual(mid.enemies,intro.enemies)
    assert.deepEqual(mid.residents,intro.residents)
    await tick(page,1100)
  }else if(flow==='tap') await skip.tap()
  else await skip.click()
  await skip.waitFor({state:'hidden'})
  await tick(page,0)
  const s=await read(page)
  assert(!s.waiting)
  assert.equal(s.intro,0)
  assert.equal(s.elapsed,0)
  return s
}

async function siege(page,phone=false) {
  const entrance=button(page,'残局挑战')
  if(phone)await entrance.tap()
  else await entrance.click()
  const s=await finishOpening(page,'蟹堡王大作战',phone?'tap':'auto')
  assert.equal(s.resources,2175)
  assert.deepEqual(s.cards.map(c=>[c.id,c.cost]),openingSquad)
  assert.deepEqual(await page.locator('.paper-rack button').allTextContents(),['50','100','75','175'])
  assert.equal(s.residents.length,25)
  assert.equal(new Set(s.residents.map(r=>r[1]*9+r[2])).size,25)
  assert.equal(s.enemies.length,3)
  assert.equal(s.shots.filter(([id])=>id==='spongebob').length,2)
  assert.equal(s.shots.filter(([id])=>id==='squidward').length,1)
  assert.equal(s.remaining,73)
  assert.deepEqual(s.lifebuoys,[0,1,2,3,4].map(row=>[row,'ready']))
}

async function freeDraft(page) {
  await button(page,'自由对战').click()
  await button(page,'开始战斗').waitFor({state:'visible'})
  const draft=await read(page)
  assert.equal(draft.mode,'loadout')
  assert.equal(draft.level,'珊瑚浅滩')
  assert.equal(draft.resources,125)
  assert.equal(draft.slots,6)
  assert.equal(draft.cards.length,0)
  assert(await button(page,'开始战斗').isDisabled())
  await tick(page,4000)
  assert.equal((await read(page)).elapsed,0)
}

async function screen(page,name) {
  await page.mouse.move(1,1)
  await page.waitForTimeout(200)
  const file = join(out,name)
  await page.screenshot({path:file+'.png'})
  const s = await read(page)
  await writeFile(file+'.json',JSON.stringify(s,null,2))
  console.log(name,s.mode,s.level??'主菜单',s.elapsed??0,s.residents?.length??0,s.enemies?.length??0,s.resources??0)
}

async function place(page,key,row,col) {
  await page.keyboard.press(String(key))
  const s = await read(page)
  const card = s.cards[key-1]
  assert.equal(s.selected,card.id)
  await page.mouse.click(...cell(s,row,col))
  const planted = await read(page)
  assert(planted.residents.some(([id,r,c])=>id===card.id && r===row && c===col))
  assert.equal(planted.resources,s.resources-card.cost)
  assert(planted.cards[key-1].wait>0)
  assert.equal(planted.selected,'')
}

try {
  const page = await open()
  await screen(page,'home')
  await siege(page)
  await screen(page,'open')
  await tick(page,630)
  const active = await read(page)
  assert.equal(active.waiting,false)
  assert(active.elapsed>0)
  await button(page,'海绵宝宝').click()
  assert.equal((await read(page)).selected,'spongebob')
  await page.mouse.click(...cell(active,3,6),{button:'right'})
  const cancelled = await read(page)
  assert.equal(cancelled.selected,'')
  assert.equal(cancelled.residents.length,25)
  assert.equal(cancelled.resources,2175)
  await tick(page,2300)
  await screen(page,'battle')

  await button(page,'菜单').click()
  await button(page,'设置').click()
  await screen(page,'settings')
  const before = await read(page)
  await tick(page,5000)
  const after = await read(page)
  assert.equal(after.elapsed,before.elapsed)
  assert.deepEqual(after.residents,before.residents)
  assert.deepEqual(after.enemies,before.enemies)
  assert.equal(await page.locator('.game-canvas').count(),1)
  await button(page,'关闭').last().click()
  assert.equal((await read(page)).mode,'paused')
  await freeDraft(page)
  await screen(page,'draft')
  for(const name of ['蟹堡烤炉','海绵宝宝','派大星','章鱼哥']) await button(page,'选择 '+name).click()
  assert.deepEqual((await read(page)).cards.map(c=>[c.id,c.cost]),openingSquad)
  await button(page,'开始战斗').click()
  const empty=await finishOpening(page,'珊瑚浅滩')
  assert.equal(empty.resources,125)
  assert.equal(empty.residents.length,0)
  assert.equal(empty.enemies.length,0)
  await tick(page,2250)
  await screen(page,'empty')

  await place(page,1,2,0)
  await tick(page,5600)
  const drops = await read(page)
  assert.equal(drops.resources,75)
  assert(drops.burgers.length>=2,'expected a sky drop and a grill drop')
  const [x,y] = drops.burgers[0]
  await page.mouse.move(x,y)
  assert.equal((await read(page)).resources,75,'hover should not collect a burger here')
  await page.mouse.click(x,y)
  assert.equal((await read(page)).resources,100)
  await place(page,2,2,2)
  await tick(page,Math.max(0,16500-(await read(page)).elapsed*1000))
  const planted = await read(page)
  assert.equal(planted.residents.length,2)
  assert(planted.enemies.some(e=>e.row===2))
  await screen(page,'planted')

  // Let the first line of defence go, then play through with real inputs.
  await tick(page,185000)
  assert.equal((await read(page)).mode,'defeat')
  await siege(page)
  await tick(page,210000)
  assert.equal((await read(page)).mode,'defeat')
  await button(page,'再次挑战').click()
  const start=await finishOpening(page,'蟹堡王大作战')
  assert.equal(start.resources,2175)
  for (const [row,col] of [[1,0],[1,1],[3,0],[0,0],[2,0],[4,0]]) {
    const money=(await read(page)).resources
    await button(page,'撤回居民').click()
    await page.mouse.click(...cell(start,row,col))
    assert.equal((await read(page)).resources,money,'no refund in the shore levels')
    await place(page,4,row,col)
    await tick(page,8000)
  }
  await screen(page,'reinforced')
  await tick(page,210000)
  const won=await read(page)
  assert.equal(won.mode,'victory')
  assert.equal(won.kills,73)
  assert.equal(won.campaignLevel,1)
  await button(page,'重新选阵').click()
  const saved=await read(page)
  assert.equal(saved.mode,'loadout')
  assert.equal(saved.level,'珊瑚浅滩')
  assert.equal(saved.slots,6)
  assert.deepEqual(saved.cards.map(c=>[c.id,c.cost]),openingSquad)
  await button(page,'10 个卡槽').click()
  assert.equal((await read(page)).slots,10)
  await screen(page,'deck')
  for (const name of ['发明家珊迪','小蜗','珊迪','水母','拉里','蟹老板']) {
    await button(page,'选择 '+name).click()
  }
  await button(page,'开始战斗').click()
  const ten=await finishOpening(page,'珊瑚浅滩')
  assert.equal(new Set(ten.cards.map(c=>c.id)).size,10)
  await page.keyboard.press('0')
  assert.equal((await read(page)).selected,'krabs')
  await page.keyboard.press('Escape')
  assert.equal((await read(page)).selected,'')
  await button(page,'菜单').click()
  await button(page,'返回主菜单').click()
  await freeDraft(page)
  await button(page,'上一片海域').click()
  const festival=await read(page)
  assert.equal(festival.level,'蟹堡狂欢节')
  assert.equal(festival.resources,3750)
  assert.equal(festival.slots,6)
  await button(page,'五形态').click()
  await button(page,'开始战斗').click()
  const forms=await finishOpening(page,'蟹堡狂欢节')
  assert.equal(forms.cards.filter(c=>c.id.startsWith('spongebob')).length,5)
  for (let i=0;i<5;i++) await place(page,i+1,i,2)
  await tick(page,9600)
  await screen(page,'forms')
  await page.close()

  const phone = await open(true)
  await siege(phone,true)
  await phone.setViewportSize({width:390,height:844})
  await screen(phone,'portrait')
  await phone.setViewportSize({width:896,height:414})
  await screen(phone,'mobile')
  await phone.touchscreen.tap(...cell(await read(phone),3,6))
  await tick(phone,580)
  const mobile = await read(phone)
  assert(!mobile.waiting && mobile.elapsed>0,'tap should start the mobile battle')
  await button(phone,'派大星').tap()
  await phone.touchscreen.tap(...cell(mobile,3,6))
  assert((await read(phone)).residents.some(([id,row,col])=>id==='patrick' && row===3 && col===6))
  await button(phone,'菜单').tap()
  assert(await button(phone,'自由对战').isVisible())
  await phone.close()
  assert.deepEqual(issues,[])
  console.log('Hand-drawn battle passed in Chrome.',target)
} catch(e) {
  const page = browser.contexts().flatMap(c=>c.pages()).find(p=>!p.isClosed())
  if(page) await screen(page,'failure').catch(()=>{})
  if(issues.length) console.error(issues)
  throw e
} finally {
  await browser.close()
}
