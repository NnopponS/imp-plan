import {test,expect} from '@playwright/test'

test('public game guides are readable without scripts and discoverable from the library',async({browser,baseURL,request})=>{
 const context=await browser.newContext({javaScriptEnabled:false,viewport:{width:320,height:700}})
 try{
  const page=await context.newPage()
  await page.goto(baseURL!)
  await page.getByRole('link',{name:'Game guides',exact:true}).click()
  await expect(page.getByRole('heading',{name:'Game guides',exact:true})).toBeVisible()
  await expect(page.locator('a[data-game-guide]')).toHaveCount(64)
  await page.getByRole('link',{name:'Blind Gomoku',exact:true}).click()
  await expect(page.getByRole('heading',{name:'Blind Gomoku',exact:true})).toBeVisible()
  await expect(page.getByText(/Make five in a line/)).toBeVisible()
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href','https://nnoppons.github.io/imp-plan/games/blind-gomoku/')
  const link=page.getByRole('link',{name:'Play now',exact:true})
  await expect(link).toHaveAttribute('href','../../season/1/?play=blind&lang=en')
  await expect(link).toBeInViewport({ratio:1})
  await expect(page.getByRole('link',{name:'Practice setup',exact:true})).toHaveAttribute('href','../../season/1/?practice=blind&lang=en')
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320)
  const sitemap=await (await request.get(baseURL!+'sitemap.xml')).text()
  expect(sitemap.match(/<loc>/g)).toHaveLength(345)
  expect(sitemap).toContain('/games/color-link/')
 }finally{await context.close()}
})

test('translated guides retain real language links, rules content and practice destinations without JavaScript',async({browser,baseURL})=>{
 const context=await browser.newContext({javaScriptEnabled:false,viewport:{width:320,height:700}})
 try{
  const page=await context.newPage()
  await page.goto(baseURL!+'games/color-link/')
  for(const [locale,language,heading,lang] of [
   ['th','ไทย','เชื่อมสี','th'],
   ['ko','한국어','컬러 링크','ko'],
   ['ja','日本語','カラーリンク','ja'],
   ['zh','简体中文','彩色连线','zh-Hans'],
  ]){
   await page.locator('.guide-language summary').press('Enter')
   await page.locator('.language-links').getByRole('link',{name:language,exact:true}).click()
   await expect(page).toHaveURL(new URL(locale+'/games/color-link/',baseURL!).href)
   await expect(page.locator('html')).toHaveAttribute('lang',lang)
   await expect(page.getByRole('heading',{level:1,name:heading,exact:true})).toBeVisible()
   await expect(page.locator('a.play')).toHaveAttribute('href','../../../'+locale+'/season/3/?play=colorLink')
   await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href','https://nnoppons.github.io/imp-plan/'+locale+'/games/color-link/')
   await expect(page.locator('link[rel=alternate][hreflang=en]')).toHaveAttribute('href','https://nnoppons.github.io/imp-plan/games/color-link/')
   await expect(page.locator('.language-note a[hreflang=en]')).toHaveAttribute('href','../../../games/color-link/')
   expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320)
  }
  await page.locator('.guide-language summary').click()
  await page.locator('.language-links').getByRole('link',{name:'English',exact:true}).click()
  await expect(page.getByRole('heading',{level:1,name:'Color Link',exact:true})).toBeVisible()
 }finally{await context.close()}
})

test('translated library cards expose their actual guide URLs before scripts load',async({browser,baseURL})=>{
 const context=await browser.newContext({javaScriptEnabled:false,viewport:{width:320,height:700}})
 try{
  const page=await context.newPage()
  for(const locale of ['th','ko','ja','zh']){
   await page.goto(baseURL!+locale+'/')
   const cards=page.locator('a[data-game-guide]')
   await expect(cards).toHaveCount(64)
   await expect(cards.first()).toHaveAttribute('href','/imp-plan/'+locale+'/games/blind-gomoku/')
   expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320)
   await cards.first().click()
   await expect(page).toHaveURL(new URL(locale+'/games/blind-gomoku/',baseURL!).href)
  }
 }finally{await context.close()}
})

test('a public game guide opens the correct solo setup without a nickname',async({page})=>{
 await page.goto('./')
 await page.getByRole('link',{name:'Game guides',exact:true}).click()
 await page.getByRole('link',{name:'Color Link',exact:true}).click()
 await page.getByRole('link',{name:'Practice setup',exact:true}).click()
 await expect(page.getByRole('heading',{name:'Practice lobby',exact:true})).toBeVisible()
 await page.getByRole('button',{name:'Start match',exact:true}).click()
 await expect(page.getByRole('dialog',{name:'Color Link',exact:true})).toBeVisible()
})

test('unknown practice and immediate-play links leave the library intact',async({page})=>{
 for(const key of ['practice','play']){
  await page.goto('./?'+key+'=not-a-game')
  await expect(page.getByRole('heading',{name:'Imp Plan',exact:true})).toBeVisible()
  await expect(page.getByRole('heading',{name:'Practice lobby',exact:true})).toHaveCount(0)
 }
})

test('on a phone the Thai Word Tower guide makes play obvious and opens a working table in Thai',async({browser,baseURL})=>{
 const context=await browser.newContext({viewport:{width:320,height:640},hasTouch:true,isMobile:true,locale:'en-US',reducedMotion:'reduce'})
 try{
  const page=await context.newPage()
  await page.goto(baseURL!+'th/games/word-tower/')
  const play=page.getByRole('link',{name:'เล่นเลย',exact:true})
  await expect(play).toBeInViewport({ratio:1})
  expect(await play.evaluate(link=>link.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44)
  await expect(page.getByText('ใช้คำศัพท์ภาษาอังกฤษเท่านั้น',{exact:true})).toBeVisible()
  await expect(page.locator('[data-first-paint]')).toHaveCount(0)
  const cover=page.locator('.game-hero img')
  await expect.poll(()=>cover.evaluate((img:HTMLImageElement)=>img.complete&&img.naturalWidth>0)).toBe(true)
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320)
  await play.tap()
  await expect(page).toHaveURL(/\/th\/season\/1\/\?play=tower$/)
  await expect(page.locator('html')).toHaveAttribute('lang','th')
  await expect(page.getByRole('heading',{name:'หอคำศัพท์',level:1,exact:true})).toBeFocused()
  await expect(page.locator('[data-first-paint]')).toHaveCount(0)
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.getByRole('textbox')).toHaveCount(0)
  const table=page.locator('.room[data-game=tower]')
  const tile=table.locator('[data-tile]').first()
  const id=await tile.getAttribute('data-tile')
  await tile.tap()
  await table.locator('.tower-add').first().tap()
  await expect(table.locator('.tower-column [data-tile="'+id+'"]')).toBeVisible()
  await page.locator('.room-leave').click()
  await expect(page).toHaveURL(/\/th\/season\/1\/$/)
  await page.reload()
  await expect(page.locator('.room[data-game=tower]')).toHaveCount(0)
 }finally{await context.close()}
})
