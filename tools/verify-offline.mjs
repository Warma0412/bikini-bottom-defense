// Exercise the bundled file without a server, network or GPU.
import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { join } from 'node:path'

const out=fileURLToPath(new URL('../.trae/screenshots/offline/',import.meta.url))
const target=process.argv[2]??new URL('../比奇堡保卫战.html',import.meta.url).href
await mkdir(out,{recursive:true})
const browser=await chromium.launch({
  headless:true,
  ...(process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH} : {channel:'chrome'}),
  args:['--disable-webgl']
})
const errors=[]
try {
  const page=await browser.newPage({offline:true,viewport:{width:1440,height:810}})
  page.setDefaultTimeout(5500)
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('Unexpected request '+r.url())})
  await page.addInitScript(()=>{
    const context=HTMLCanvasElement.prototype.getContext
    window.canvasModes=new Set()
    HTMLCanvasElement.prototype.getContext=function(mode,...args){
      window.canvasModes.add(mode)
      return context.call(this,mode,...args)
    }
    const frame=requestAnimationFrame.bind(window)
    window.requestAnimationFrame=fn=>frame(t=>fn(window.clock??t))
  })
  const button=name=>page.getByRole('button',{name,exact:true})
  const click=name=>button(name).click()
  const read=()=>page.evaluate(()=>JSON.parse(window.render_game_to_text()))
  const tick=ms=>page.evaluate(n=>window.advanceTime(n),ms)
  const picture=async name=>{
    await page.mouse.move(1,1)
    await page.waitForTimeout(310)
    await page.screenshot({path:join(out,name+'.png')})
  }
  await page.goto(target)
  await button('冒险模式').waitFor()
  await page.setViewportSize({width:390,height:844})
  await picture('phone')
  await page.setViewportSize({width:1440,height:810})
  await click('玩法说明')
  await picture('help')
  await click('知道了')
  await click('设置')
  await page.getByRole('checkbox',{name:'背景音乐'}).uncheck()
  await click('关闭')
  await click('开启音乐')
  await click('冒险地图')
  assert.equal(await page.locator('.level-node').count(),15)
  await picture('map')
  await page.evaluate(()=>{window.clock=performance.now()})
  await click('开始本关')
  await click('跳过开场')
  await tick(0)
  const state=await read()
  assert.equal(state.game,'adventure')
  assert.equal(state.art,'hand-drawn')
  await picture('start')
  const x=col=>state.first[0]+(state.last[0]-state.first[0])*col/8
  const y=(state.first[1]+state.last[1])/2
  const card=await button('海绵宝宝').boundingBox()
  await page.mouse.move(card.x+card.width/2,card.y+card.height/2)
  await page.mouse.down()
  await page.mouse.move(x(1),y,{steps:10})
  await page.mouse.up()
  assert.equal((await read()).residents.length,1)
  await click('迁移居民')
  await page.mouse.click(x(1),y)
  await page.mouse.click(x(2),y)
  await tick(500)
  assert.equal((await read()).residents[0][2],2)
  await click('菜单')
  const paused=await read()
  await tick(4000)
  assert.equal((await read()).elapsed,paused.elapsed)
  await click('继续防守')
  await tick(7000)
  await click('海绵宝宝')
  await page.mouse.click(x(1),y)
  await tick(150000)
  const win=await read()
  assert.equal(win.mode,'victory')
  assert.ok(win.done.includes(1))
  await picture('win')
  assert.deepEqual(await page.evaluate(()=>Array.from(window.canvasModes)),['2d'])
  await page.reload()
  await button('继续冒险').waitFor()
  assert.equal((await read()).campaignLevel,2)
  await page.evaluate(()=>{window.clock=performance.now()})
  await click('继续冒险')
  await click('跳过开场')
  await tick(180000)
  const lose=await read()
  assert.equal(lose.mode,'defeat')
  assert.equal(lose.campaignLevel,2)
  await click('返回主菜单')
  await button('角色图鉴').waitFor()
  assert.deepEqual(await page.evaluate(()=>Array.from(window.canvasModes)),['2d'])
  assert.deepEqual(errors,[])
  console.log('PASS offline Canvas 2D, music, drag, migration, pause, victory, saved progress, defeat and menu')
}finally{await browser.close()}
