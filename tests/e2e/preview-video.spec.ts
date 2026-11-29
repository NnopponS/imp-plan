import {expect,test} from '@playwright/test'

test('the selected mobile cover plays native video without loading offscreen previews',async({page})=>{
 await page.setViewportSize({width:390,height:340})
 const requested:string[]=[]
 page.on('request',request=>{if(/\/preview-clips\//.test(request.url()))requested.push(request.url())})
 await page.goto('./season/3/')
 const cover=page.locator('[data-preview-game="heavy13"]')
 await cover.evaluate(node=>node.scrollIntoView({block:'center',behavior:'instant'}))
 const clip=cover.locator('video[data-cover-motion]')
 await expect(clip).toHaveAttribute('data-cover-ready','true')
 await expect.poll(()=>clip.evaluate((v:HTMLVideoElement)=>!v.paused&&v.currentTime>0&&v.muted&&v.loop&&v.playsInline)).toBe(true)
 expect(requested.some(url=>url.includes('heavy13-chamber-mobile'))).toBe(true)
 expect(requested.some(url=>url.includes('heavy13-chamber.'))).toBe(false)
 await page.getByRole('button',{name:'Pause previews',exact:true}).click()
 await expect(clip).toHaveCount(0)
 await expect(cover.locator('img[data-arena-art]')).toBeVisible()
})

test('details loads the authored rules clip only after opening the illustrated example',async({page})=>{
 const urls:string[]=[]
 page.on('request',request=>{if(request.url().includes('rule-blind.'))urls.push(request.url())})
 await page.goto('./season/1/')
 await page.getByRole('button',{name:'Details for Blind Gomoku',exact:true}).click()
 const dialog=page.getByRole('dialog',{name:'Blind Gomoku'})
 expect(urls).toHaveLength(0)
 await dialog.locator('.example-rules summary').click()
 const clip=dialog.locator('video[data-rule-clip="blind"]')
 await dialog.locator('.game-rule-illustration').scrollIntoViewIfNeeded()
 await expect.poll(()=>clip.evaluate((v:HTMLVideoElement)=>!v.paused&&v.currentTime>0)).toBe(true)
 expect(urls.length).toBeGreaterThan(0)
 await page.emulateMedia({reducedMotion:'reduce'})
 await expect(clip).toHaveCount(0)
 await expect(dialog.locator('svg[data-game-preview="blind"]')).toBeVisible()
})

test('a failed clip keeps the original cover and its actions visible',async({page})=>{
 await page.route('**/preview-clips/secret-chamber.*',route=>route.fulfill({status:404,body:''}))
 await page.goto('./season/1/')
 const cover=page.locator('[data-preview-game="blind"]')
 const request=page.waitForResponse(r=>r.url().includes('/preview-clips/secret-chamber.'))
 await cover.evaluate(node=>node.scrollIntoView({block:'center',behavior:'instant'}))
 expect((await request).status()).toBe(404)
 await expect(cover.locator('video')).toHaveCount(0)
 await expect(cover.locator('img[data-arena-art]')).toBeVisible()
 await expect(page.getByRole('button',{name:'Practice Blind Gomoku',exact:true})).toBeVisible()
})

test('a low-core phone animates the two closest eligible covers and keeps other visible art still',async({page})=>{
 await page.addInitScript(()=>Object.defineProperties(navigator,{
  hardwareConcurrency:{value:2},deviceMemory:{value:2},
 }))
 await page.setViewportSize({width:390,height:844})
 await page.goto('./#play')
 const snapshot=()=>page.evaluate(()=>{
  const covers=Array.from(document.querySelectorAll('[data-preview-game]'))
  const active=covers.filter(cover=>cover.querySelector('video[data-cover-motion]')).map(cover=>cover.getAttribute('data-preview-game')!).sort()
  const eligible=covers.flatMap(cover=>{
   const r=cover.getBoundingClientRect()
   const visible=Math.min(r.bottom,innerHeight)-Math.max(r.top,0)
   return r.height&&visible>=r.height/2?[{game:cover.getAttribute('data-preview-game')!,distance:Math.abs((r.top+r.bottom)/2-innerHeight/2)}]:[]
  }).sort((a,b)=>a.distance-b.distance).map(({game})=>game)
  return {active,eligible}
 })
 for(const game of ['blind','heavy13']){
  const target=page.locator('[data-preview-game="'+game+'"]')
  await target.evaluate(node=>node.scrollIntoView({block:'center',behavior:'instant'}))
  await expect.poll(async()=>(await snapshot()).eligible.length).toBeGreaterThan(2)
  await expect.poll(async()=>{
   const {active,eligible}=await snapshot()
   return active.length===2&&active.join(',')===eligible.slice(0,2).sort().join(',')
  }).toBe(true)
  await expect(page.locator('video[data-cover-motion][data-cover-ready="true"]')).toHaveCount(2)
  const [, , still]=(await snapshot()).eligible
  await expect(page.locator('[data-preview-game="'+still+'"] img[data-arena-art]')).toBeVisible()
  await expect(page.locator('[data-preview-game="'+still+'"] video')).toHaveCount(0)
 }
})

test('the desktop gallery keeps loading a slow visible preview instead of abandoning it',async({page})=>{
 await page.setViewportSize({width:1357,height:703})
 let slowRequests=0
 await page.route(/\/preview-clips\/secret-chamber\.(mp4|webm)\?/,async route=>{
  if(++slowRequests===1)await new Promise(resolve=>setTimeout(resolve,6000))
  await route.continue()
 })
 await page.goto('./#play')
 const cover=page.locator('[data-preview-game="blind"]')
 await cover.evaluate(node=>node.scrollIntoView({block:'center',behavior:'instant'}))
 const clip=cover.locator('video[data-cover-motion]')
 await expect(clip).toHaveAttribute('data-cover-ready','true',{timeout:14000})
 await expect.poll(()=>clip.evaluate((v:HTMLVideoElement)=>v.currentTime>0)).toBe(true)
 expect(slowRequests).toBeGreaterThan(0)
})

test('the gallery and rules try the other encoding when the preferred file fails',async({page})=>{
 await page.addInitScript(()=>{
  const native=HTMLMediaElement.prototype.canPlayType
  HTMLMediaElement.prototype.canPlayType=function(type){
   return type.includes('avc1')?'probably':native.call(this,type)
  }
 })
 const formats:string[]=[]
 await page.route(/\/preview-clips\/(secret-chamber|rule-blind)\.(mp4|webm)\?/,route=>{
  const file=new URL(route.request().url()).pathname.split('/').at(-1)!
  formats.push(file)
  return file.endsWith('.mp4')?route.fulfill({status:404,body:''}):route.continue()
 })
 await page.goto('./season/1/')
 const cover=page.locator('[data-preview-game="blind"]')
 await cover.evaluate(node=>node.scrollIntoView({block:'center',behavior:'instant'}))
 await expect(cover.locator('video[data-cover-motion]')).toHaveAttribute('data-cover-ready','true')
 expect(formats.slice(0,2)).toEqual(['secret-chamber.mp4','secret-chamber.webm'])
 await page.getByRole('button',{name:'Details for Blind Gomoku',exact:true}).click()
 const dialog=page.getByRole('dialog',{name:'Blind Gomoku'})
 await dialog.locator('.example-rules summary').click()
 await dialog.locator('.game-rule-illustration').scrollIntoViewIfNeeded()
 const sample=dialog.locator('video[data-rule-clip="blind"]')
 await expect.poll(()=>sample.evaluate((v:HTMLVideoElement)=>v.currentTime>0)).toBe(true)
 expect(formats.filter(file=>file.startsWith('rule-'))).toEqual(['rule-blind.mp4','rule-blind.webm'])
})
