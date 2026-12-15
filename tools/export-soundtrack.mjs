import { chromium } from 'playwright'
import { build } from 'vite'
import { fileURLToPath } from 'node:url'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import assert from 'node:assert/strict'

const output=fileURLToPath(new URL('../原声/',import.meta.url))
const browser=await chromium.launch(process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH} : {channel:'chrome'})
try {
  await mkdir(output,{recursive:true})
  const page=await browser.newPage({offline:true})
  const [result]=await build({configFile:false,logLevel:'error',build:{
    lib:{entry:'src/game/islandBand.ts',name:'band',formats:['iife']},write:false
  }})
  await page.addScriptTag({content:result.output[0].code})
  const rate=44100
  for(const [track,bpm,bars,file] of [
    ['menu',104,16,'01-贝壳小夜曲'],['battle',120,24,'02-浪花快递'],['final',140,16,'03-急流大游行']
  ]){
    // Give the last chord time to decay for standalone listening.
    const frames=Math.ceil(rate*(bars*240/bpm+1.6))
    const blob=await page.evaluate(async({rate,frames,track,bpm,bars})=>{
      const ctx=new OfflineAudioContext(2,frames,rate)
      const group=new band.IslandBand(ctx,ctx.destination,{})
      for(let i=0;i<bars;i++) group.bar(track,i,i*240/bpm)
      const buffer=await ctx.startRendering()
      const L=buffer.getChannelData(0),R=buffer.getChannelData(1)
      let peak=0
      for(let i=0;i<frames;i++)peak=Math.max(peak,Math.abs(L[i]),Math.abs(R[i]))
      if(peak<.02 || !Number.isFinite(peak))throw new Error('Invalid signal')
      const pcm=new Int16Array(frames*2)
      for(let i=0;i<frames;i++){
        const gain=29490/peak*Math.min(1,(frames-i)/(rate*.3))
        pcm[i*2]=Math.round(L[i]*gain)
        pcm[i*2+1]=Math.round(R[i]*gain)
      }
      const bytes=new Uint8Array(pcm.buffer)
      let encoded=''
      for(let i=0;i<bytes.length;i+=24576)encoded+=btoa(String.fromCharCode(...bytes.subarray(i,i+24576)))
      return encoded
    },{rate,frames,track,bpm,bars})
    const data=Buffer.from(blob,'base64')
    assert.equal(data.length,frames*4)
    const header=Buffer.alloc(44)
    header.write('RIFF',0)
    header.writeUInt32LE(36+data.length,4)
    header.write('WAVEfmt ',8)
    header.writeUInt32LE(16,16)
    header.writeUInt16LE(1,20)
    header.writeUInt16LE(2,22)
    header.writeUInt32LE(rate,24)
    header.writeUInt32LE(4*rate,28)
    header.writeUInt16LE(4,32)
    header.writeUInt16LE(16,34)
    header.write('data',36)
    header.writeUInt32LE(data.length,40)
    await writeFile(join(output,file+'.wav'),Buffer.concat([header,data]))
    console.log(file, frames,'frames')
  }
} finally {
  await browser.close()
}