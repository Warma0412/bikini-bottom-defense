// Exercise all gallery portraits, their animations and the squad picker.
import {chromium} from 'playwright'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {seedCompletedStory} from './roster-fixture.mjs'
const url=process.argv[2]??new URL('../比奇堡保卫战.html',import.meta.url).href
const out=fileURLToPath(new URL('../.trae/screenshots/cast/',import.meta.url))
await mkdir(out,{recursive:true})
const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})})
try{
  const page=await browser.newPage({viewport:{width:1440,height:810},offline:url.startsWith('file:'),hasTouch:true})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.setDefaultTimeout(6000)
  const button=name=>page.getByRole('button',{name,exact:true})
  const click=async name=>button(name).click()
  const save=async (name,ms=300)=>{
    await page.mouse.move(1,1)
    await page.waitForTimeout(ms)
    await page.locator('.sea-change.sweep').waitFor({state:'hidden'})
    await page.screenshot({path:join(out,name+'.png')})
  }
  await seedCompletedStory(page)
  await page.goto(url)
  await click('角色图鉴')
  await save('gallery')
  async function roster(side,count) {
    const names=await page.locator('.almanac-card h3').allTextContents()
    assert.equal(new Set(names).size,count)
    const home=side==='friends'?'蟹老板':'痞老板'
    await click('放大查看 '+home)
    await save(side)
    await click('看动作')
    await save(side+'-move',380)
    assert.equal(await page.locator('.spot-art canvas').count(),1)
    const seen=new Set()
    for(let i=0;i<count;i++){
      await page.waitForTimeout(100)
      seen.add(await page.locator('.spot h3').innerText())
      assert.ok((await page.locator('.spot p').first().innerText()).length>8)
      const ink=await page.locator('.spot-art canvas').evaluate(c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data.some((x,i)=>i%4===3&&x>160))
      assert.ok(ink,'empty drawing '+i)
      await click('下一张')
    }
    assert.equal(seen.size,count)
    assert.equal(await page.locator('.spot h3').innerText(),home)
    console.log('PASS',count,side)
    await page.keyboard.press('Escape')
    await button('放大查看 '+home).waitFor()
  }
  await roster('friends',24)
  await click('来袭对手')
  await save('catalog')
  await roster('visitors',18)
  await page.setViewportSize({width:390,height:844})
  await button('放大查看 痞老板的飞碟').tap()
  await save('phone')
  await button('上一张').tap()
  await page.setViewportSize({width:844,height:390})
  await save('wide')
  await click('返回图鉴')
  await click('关闭')
  await click('自由对战')
  await click('下一片海域')
  await click('下一片海域')
  await click('查看 凯伦')
  assert.match(await page.locator('.field-guide').innerText(),/提速/)
  await click('图鉴')
  await click('放大查看 金币蟹老板')
  await save('gold')
  await click('返回图鉴')
  await click('关闭')
  await button('推荐阵容').waitFor()
  await click('下一片海域')
  const state=()=>page.evaluate(()=>JSON.parse(window.render_game_to_text()))
  const tick=ms=>page.evaluate(ms=>window.advanceTime(ms),ms)
  const rowOrder=[2,4,1,3,0],columns=[0,1,2,5,3,4]
  await page.setViewportSize({width:1440,height:810})
  if(await button('清空').isEnabled())await click('清空')
  for(const name of ['蟹老板','金币蟹老板','雪球派大星','空手道珊迪','鼓手派大星','啦啦队珍珍'])await click('选择 '+name)
  await save('team')
  await click('开始战斗')
  await tick(2400)
  let s=await state()
  assert.equal(s.level,'蟹堡狂欢节')
  const set=new Set()
  for(let j=0;j<5;j++){
    for(const [slot,col] of columns.entries()){
      s=await state()
      const c=s.cards[slot],row=rowOrder[(j+slot)%5]
      if(c.wait>.01||c.cost>s.resources)continue
      await page.keyboard.press(String(slot+1))
      await page.mouse.click(s.first[0]+col*(s.last[0]-s.first[0])/8,s.first[1]+row*(s.last[1]-s.first[1])/4)
      if((await state()).residents.some(([id,r,b])=>id===c.id&&r===row&&b===col))set.add(c.id)
    }
    await tick(5400)
    s=await state()
    for(const [x,y] of s.burgers)if(y>135)await page.mouse.click(x,y)
  }
  assert.equal(set.size,6)
  await save('festival')
  await tick(15000)
  await save('charge')
  s=await state()
  assert.ok(s.kills>0)
  console.log('PASS festival squad',Array.from(set),s.kills)
  assert.deepEqual(errors,[])
  console.log('PASS gallery and draft, mobile and desktop')
}finally{await browser.close()}
