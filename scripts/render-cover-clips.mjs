// Reproduce the authored cover loops with Chromium and FFmpeg; no runtime SVG mutation.
// npm ci; npx playwright install chromium; node scripts/render-cover-clips.mjs
import {chromium} from 'playwright'
import {readdir,readFile,mkdir} from 'node:fs/promises'
import {clipDirectory,encodeFrames,fps} from './preview-encode.mjs'
const motionScript=(await readFile(new URL('./cover-motion-source.mjs',import.meta.url),'utf8')).replace('export function','function')+'\nwindow.activateArtwork=activateArtwork;'

const frames=Math.round(2.2*fps)
const wanted=process.argv.slice(2)
const all=await Promise.all((await readdir('public/art')).sort().filter(f=>f.endsWith('.svg')).map(async f=>[f,await readFile('public/art/'+f,'utf8')]))
const list=all.filter(([f,s])=>s.includes('data-cover-at=')&&(!wanted.length||wanted.includes(f.slice(0,-4))))
if(!wanted.length&&list.length!==68)throw Error('Expected 64 covers and 4 mobile crops, got '+list.length)
if(!list.length)throw Error('No inputs matched')
await mkdir(clipDirectory,{recursive:true})
const browser=await chromium.launch({args:['--no-sandbox','--disable-dev-shm-usage','--force-color-profile=srgb']})
let cursor=0
try{
 await Promise.all(Array.from({length:Math.min(Number(process.env.RENDER_JOBS??3),list.length)},async()=>{
  const page=await browser.newPage({deviceScaleFactor:1})
  await page.setContent('<style>html,body{margin:0;overflow:hidden;background:#261a16}body>svg{display:block;width:100vw;height:100vh}</style>')
  await page.addScriptTag({content:motionScript})
  const cdp=await page.context().newCDPSession(page)
  while(cursor<list.length){
   const [file,source]=list[cursor++],stem=file.slice(0,-4)
   const [width,height]=await page.evaluate(svg=>{
    const activated=window.activateArtwork(svg)
    if(!activated)throw Error('No authored motion cues')
    document.querySelector('body>svg')?.remove()
    document.body.insertAdjacentHTML('beforeend',activated)
    const root=document.querySelector('body>svg')
    const rect=root.viewBox.baseVal
    root.pauseAnimations()
    root.setCurrentTime(0)
    const width=576
    return [width,Math.max(2,2*Math.round(width*rect.height/rect.width/2))]
   },source)
   await page.setViewportSize({width,height})
   const sizes=await encodeFrames(stem,frames,async i=>{
    await page.evaluate(t=>document.querySelector('body>svg').setCurrentTime(t),i/fps)
    const {data}=await cdp.send('Page.captureScreenshot',{format:'png',fromSurface:true})
    return Buffer.from(data,'base64')
   })
   console.log(stem,width,height,...sizes)
  }
  await page.close()
 }))
}finally{await browser.close()}
