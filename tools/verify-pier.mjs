// Offline end-to-end playthroughs. Only use keys, the pointer and the public clock.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
import {seedCompletedStory} from './roster-fixture.mjs'
const target=process.argv[2]||new URL('../比奇堡保卫战.html',import.meta.url).href
const out=fileURLToPath(new URL('../.trae/screenshots/ink/',import.meta.url))
await mkdir(out,{recursive:true})
const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})})
const page=await browser.newPage({viewport:{width:1440,height:810},offline:target.startsWith('file:')})
const issues=[]
page.on('pageerror',e=>issues.push(e.message))
page.setDefaultTimeout(9000)
const state=()=>page.evaluate(()=>JSON.parse(window.render_game_to_text()))
const advance=ms=>page.evaluate(ms=>window.advanceTime(ms),ms)
const btn=name=>page.getByRole('button',{name,exact:true}).last().click()
const image=async name=>{
  await page.mouse.move(1,1)
  await page.waitForTimeout(230)
  await page.locator('.sea-change.sweep').waitFor({state:'hidden'})
  await page.screenshot({path:join(out,name+'.png')})
}
const cell=(s,row,col)=>[s.first[0]+col*(s.last[0]-s.first[0])/8,s.first[1]+row*(s.last[1]-s.first[1])/4]
const rows=[2,4,0,3,1]
async function play(mode){
  await page.goto(target)
  await page.waitForFunction(()=>typeof window.render_game_to_text==='function')
  await page.evaluate(()=>{window.hold=performance.now()})
  await btn('自由对战')
  for(let i=0;i<mode;i++)await btn('下一片海域')
  if(mode===2){
    await btn('查看 痞老板')
    assert.match(await page.locator('.field-guide').innerText(),/小蜗/)
    await btn('随机阵容')
    assert.equal((await state()).cards.length,6)
    await btn('清空')
    await btn('10 个卡槽')
  }
  await btn('推荐阵容')
  const pre=await state()
  assert.equal(pre.unlocked.length,24)
  assert.equal(pre.campaignLevel,30)
  assert.equal(pre.level,['珊瑚浅滩','水母田','深海峡谷'][mode])
  assert.equal(pre.cards.length,mode===2?10:6)
  assert.deepEqual(pre.cards.slice(0,2).map(c=>c.id),['grill','spongebob'])
  await image('reef'+mode)
  await btn('开始战斗')
  await advance(2210)
  const incoming=new Set()
  const use=async(id,col,order=rows)=>{
    const s=await state()
    const i=s.cards.findIndex(c=>c.id===id)
    if(i<0||s.cards[i].wait>.01||s.cards[i].cost>s.resources)return
    const row=order.find(v=>!s.residents.some(d=>d[1]===v&&d[2]===col))
    if(row===undefined)return
    await page.keyboard.press(String((i+1)%10))
    await page.mouse.click(...cell(s,row,col))
  }
  for(let n=0;n<52;n++){
    const s=await state()
    if(s.mode!=='playing')break
    for(const e of s.enemies)incoming.add(e.id)
    for(const [x,y] of s.burgers)if(y>136)await page.mouse.click(x,y)
    await use('grill',0)
    await use('spongebob',1)
    if(s.residents.filter(d=>d[2]===1).length===5){
      await use(mode===1?'patrick_snow':'squidward',2)
      if(s.residents.filter(d=>d[2]===2).length>=4){
        if(mode===2){
          await use('gary_race',4)
          await use('krabs_coin',3)
        }
        await use(mode?'sandy_karate':'patrick',5)
      }
    }
    if(n===21||n===34)await image('waves'+mode+'-'+n)
    await advance(4400)
  }
  const end=await state()
  console.log(end.level,end.mode,end.kills,end.elapsed,end.lifebuoys,incoming)
  assert.equal(end.mode,'victory')
  assert.equal(end.campaignLevel,pre.campaignLevel)
  assert.deepEqual(end.done,pre.done)
  assert.deepEqual(end.unlocked,pre.unlocked)
  assert.equal(end.remaining,0)
}
try{
  await seedCompletedStory(page)
  await page.addInitScript(()=>{
    const frame=window.requestAnimationFrame.bind(window)
    window.requestAnimationFrame=f=>frame(t=>f(window.hold??t))
  })
  for(const i of [2,1,0])await play(i)
  assert.deepEqual(issues,[])
}finally{await browser.close()}
