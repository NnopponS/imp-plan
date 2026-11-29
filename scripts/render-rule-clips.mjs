// Start a loopback Vite server, then run: node scripts/render-rule-clips.mjs
import {chromium} from 'playwright'
import {mkdir} from 'node:fs/promises'
import {clipDirectory,encodeFrames,fps} from './preview-encode.mjs'

const wanted=process.argv.slice(2)
const url=new URL('scripts/preview-render.html',process.env.PREVIEW_RENDER_BASE??'http://127.0.0.1:4187/imp-plan/')
if(url.hostname!=='127.0.0.1'&&url.hostname!=='localhost')throw Error('Render only from local Vite')
await mkdir(clipDirectory,{recursive:true})
const browser=await chromium.launch({args:['--no-sandbox','--disable-dev-shm-usage','--force-color-profile=srgb']})
let cursor=0
try{
 const probe=await browser.newPage()
 await probe.goto(String(url))
 await probe.waitForFunction(()=>window.previewGames?.length===64)
 const games=(await probe.evaluate(()=>window.previewGames)).filter(game=>!wanted.length||wanted.includes(game))
 await probe.close()
 if(!games.length)throw Error('No rules clips matched')
 await Promise.all(Array.from({length:Math.min(Number(process.env.RENDER_JOBS??3),games.length)},async()=>{
  const page=await browser.newPage({viewport:{width:516,height:216},deviceScaleFactor:1,reducedMotion:'no-preference'})
  await page.goto(String(url))
  await page.waitForFunction(()=>typeof window.renderRulesClip==='function')
  const cdp=await page.context().newCDPSession(page)
  while(cursor<games.length){
   const key=games[cursor++]
   const duration=await page.evaluate(game=>window.renderRulesClip(game),key)
   const sizes=await encodeFrames('rule-'+key,Math.ceil(duration/1000*fps),async i=>{
    await page.evaluate(ms=>window.seekRulesClip(ms),i*1000/fps)
    const {data}=await cdp.send('Page.captureScreenshot',{format:'png',fromSurface:true})
    return Buffer.from(data,'base64')
   })
   console.log(key,duration,...sizes)
  }
  await page.close()
 }))
}finally{await browser.close()}
