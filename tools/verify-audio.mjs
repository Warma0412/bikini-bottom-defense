// Run with node tools/verify-audio.mjs. No server or sound device is required.
import { chromium } from 'playwright'
import { build } from 'vite'
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const browser = await chromium.launch(process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH} : {channel:'chrome'})
try {
  const page = await browser.newPage({ offline: true })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  for (const name of ['audio','islandBand']) {
    const [result] = await build({root, configFile:false, logLevel:'error', build:{
      lib:{entry:'src/game/'+name+'.ts', name, formats:['iife']}, minify:false, write:false
    }})
    await page.addScriptTag({content:result.output[0].code})
  }

  // Render two complete passes to cover the melody handover and loop point.
  for (const [name, bpm, bars] of [['menu',104,16],['battle',120,24],['final',140,16]]) {
    const metrics = await page.evaluate(async ([name,bpm,bars]) => {
      const rate = 24000, length = 2*bars*240/bpm
      const ctx = new OfflineAudioContext(2, Math.ceil(rate*length), rate)
      const band = new islandBand.IslandBand(ctx, ctx.destination, {})
      for (let i=0;i<2*bars;i++) band.bar(name,i,i*240/bpm)
      const result = await ctx.startRendering()
      const left=result.getChannelData(0), right=result.getChannelData(1)
      let energy=0, peak=0, difference=0, quiet=0, maxQuiet=0
      for (let i=0;i<left.length;i++) {
        energy += (left[i]**2+right[i]**2)*.5
        peak = Math.max(peak,Math.abs(left[i]),Math.abs(right[i]))
        difference += (left[i]-right[i])**2
        quiet = Math.abs(left[i])+Math.abs(right[i]) < .001 ? quiet+1 : 0
        maxQuiet = Math.max(maxQuiet,quiet)
      }
      return {name,seconds:length,peak,rms:Math.sqrt(energy/left.length),stereo:Math.sqrt(difference/left.length),gap:maxQuiet/rate}
    },[name,bpm,bars])
    console.log(metrics)
    assert(metrics.peak < .95 && metrics.rms > .025 && metrics.stereo > .004 && metrics.gap < .1)
  }

  // Exercise the public controls and monitor both buses in a real audio context.
  assert(await page.evaluate(() => {
    window.game = new audio.GameAudio()
    return !game.context
  }))
  await page.mouse.click(10,10)
  await page.waitForFunction(() => game.context?.state === 'running')
  for (const hidden of [true,false]) {
    await page.evaluate(hidden => {
      Object.defineProperty(document,'hidden',{configurable:true,value:hidden})
      document.dispatchEvent(new Event('visibilitychange'))
    },hidden)
    await page.waitForFunction(expected => game.context.state === expected,hidden?'suspended':'running')
  }
  const checks = await page.evaluate(async () => {
    const music = game.context.createAnalyser(), fx = game.context.createAnalyser()
    music.fftSize = fx.fftSize = 8192
    game.music.connect(music)
    game.effects.connect(fx)
    const sample = (node,ms=460) => new Promise(resolve => setTimeout(() => {
      const data = new Float32Array(node.fftSize)
      node.getFloatTimeDomainData(data)
      resolve(Math.max(...data.map(Math.abs)))
    }, ms))
    const menu = await sample(music)
    game.setMusicMuted(true)
    const muted = await sample(music)
    game.play('coin')
    const coin = await sample(fx,95)
    game.setMuted(true)
    game.play('win')
    const noFx = await sample(fx)
    game.setMusicMuted(false)
    game.setMusicScene('battle')
    const battle = await sample(music)
    game.setMusicScene('paused')
    const paused = await sample(music)
    game.setMusicScene('battle')
    const resumed = await sample(music)
    game.setMusicScene('final')
    const final = await sample(music)
    game.setMusicVolume(0)
    const zero = await sample(music)
    game.setMusicVolume(.4)
    const raised = await sample(music)
    game.setMusicScene('silent')
    const silent = await sample(music)
    const ctx = game.context
    game.dispose()
    return {menu,muted,coin,noFx,battle,paused,resumed,final,zero,raised,silent,closed:ctx.state}
  })
  console.log(checks)
  for (const id of ['menu','coin','battle','resumed','final','raised']) assert(checks[id]>.001,id)
  for (const id of ['muted','noFx','paused','zero','silent']) assert(checks[id]<.0001,id)
  assert.equal(checks.closed,'closed')
  assert.deepEqual(errors,[])
} finally {
  await browser.close()
}
