import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {seedCompletedStory} from './roster-fixture.mjs'

const url=process.argv[2]??new URL('../比奇堡保卫战.html',import.meta.url).href
const out=fileURLToPath(new URL('../.trae/screenshots/v6/',import.meta.url))
await mkdir(out,{recursive:true})
const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})})
try{
  for(const [width,height] of [[960,410],[390,844],[844,390]]){
    const page=await browser.newPage({viewport:{width,height},hasTouch:true,offline:url.startsWith('file:')})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.setDefaultTimeout(5500)
    const press=name=>page.getByRole('button',{name,exact:true}).tap()
    const grid=page.locator('.almanac-grid')
    const offset=()=>grid.evaluate(g=>g.scrollTop)
    const settled=()=>page.locator('.modal').evaluate(async el=>{
      await document.fonts.ready
      await Promise.all(el.getAnimations().map(animation=>animation.finished))
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    })
    const positions=async()=>Promise.all(['.modal>header','.modal>header button','.gallery-tabs'].map(x=>page.locator(x).boundingBox()))
    const client=await page.context().newCDPSession(page)
    await seedCompletedStory(page)
    await page.goto(url)
    await press('角色图鉴')
    await grid.waitFor()
    await settled()
    const top=await positions()
    const r=await grid.boundingBox()
    const x=Math.round(r.x+r.width*.56),y=Math.round(r.y+r.height*.88)
    assert.ok(top.every(b=>b.y>=0&&b.y+b.height<=r.y+1))
    if(width===960){
      await page.mouse.move(x,y)
      await page.mouse.wheel(0,3800)
    }else{
      const send=(type,dy)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y:y-dy}]})
      await send('touchStart',0)
      for(let i=1;i<=8;i++){
        await send('touchMove',Math.round(r.height*.09*i))
        await page.waitForTimeout(42)
      }
      await page.waitForTimeout(155)
      await send('touchEnd',0)
    }
    await page.waitForTimeout(width===960?350:1450)
    assert.ok(await offset()>50,'No card scrolling')
    assert.deepEqual(await positions(),top)
    await press('来袭对手')
    await page.getByRole('region',{name:'对手卡片'}).waitFor()
    assert.equal(await offset(),0)
    assert.deepEqual(await positions(),top)
    await grid.evaluate(g=>{g.scrollTop=g.scrollHeight})
    await press('比奇堡居民')
    await page.getByRole('region',{name:'居民卡片'}).waitFor()
    assert.equal(await offset(),0)
    await grid.evaluate(g=>{g.scrollTop=g.scrollHeight})
    await page.waitForTimeout(155)
    const bottom=await offset()
    assert.deepEqual(await positions(),top)
    await page.screenshot({path:out+'scroll-'+width+'.png'})
    const last=await grid.locator('.view-actor').last().boundingBox()
    await page.touchscreen.tap(last.x+last.width/2,Math.max(last.y,r.y)+20)
    await press('返回图鉴')
    await grid.waitFor()
    await settled()
    assert.equal(await offset(),bottom)
    assert.deepEqual(await positions(),top)
    assert.equal(await page.evaluate(()=>document.activeElement.dataset.actor),await grid.locator('.view-actor').last().getAttribute('data-actor'))
    await press('关闭')
    await page.locator('.modal').waitFor({state:'hidden'})
    await press('角色图鉴')
    await press('放大查看 海绵宝宝')
    await page.locator('.spot').waitFor()
    await settled()
    const close=page.locator('.modal>header button')
    const atTop=await close.boundingBox()
    const content=page.locator('.modal-content')
    await content.evaluate(el=>{el.scrollTop=el.scrollHeight})
    assert.deepEqual(await close.boundingBox(),atTop)
    await press('关闭')
    await page.locator('.modal').waitFor({state:'hidden'})
    await press('选择关卡')
    await page.locator('.level-strip').waitFor()
    await settled()
    const mapTop=await close.boundingBox()
    await content.evaluate(el=>{el.scrollTop=el.scrollHeight})
    assert.deepEqual(await close.boundingBox(),mapTop)
    await press('关闭')
    await page.locator('.modal').waitFor({state:'hidden'})
    assert.deepEqual(errors,[])
    console.log(width,height,'OK',bottom)
    await page.close()
  }
}finally{await browser.close()}
