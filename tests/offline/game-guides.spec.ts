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
  const link=page.getByRole('link',{name:'Practice Blind Gomoku',exact:true})
  await expect(link).toHaveAttribute('href','../../season/1/?practice=blind&lang=en')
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
   await page.locator('.language-links').getByRole('link',{name:language,exact:true}).click()
   await expect(page).toHaveURL(new URL(locale+'/games/color-link/',baseURL!).href)
   await expect(page.locator('html')).toHaveAttribute('lang',lang)
   await expect(page.getByRole('heading',{level:1,name:heading,exact:true})).toBeVisible()
   await expect(page.locator('a.play')).toHaveAttribute('href','../../../'+locale+'/season/3/?practice=colorLink')
   await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href','https://nnoppons.github.io/imp-plan/'+locale+'/games/color-link/')
   await expect(page.locator('link[rel=alternate][hreflang=en]')).toHaveAttribute('href','https://nnoppons.github.io/imp-plan/games/color-link/')
   await expect(page.locator('.language-note a[hreflang=en]')).toHaveAttribute('href','../../../games/color-link/')
   expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320)
  }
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
 await page.getByRole('link',{name:'Practice Color Link',exact:true}).click()
 await expect(page.getByRole('heading',{name:'Practice lobby',exact:true})).toBeVisible()
 await page.getByRole('button',{name:'Start match',exact:true}).click()
 await expect(page.getByRole('dialog',{name:'Color Link',exact:true})).toBeVisible()
})

test('unknown practice links leave the library intact',async({page})=>{
 await page.goto('./?practice=not-a-game')
 await expect(page.getByRole('heading',{name:'Imp Plan',exact:true})).toBeVisible()
 await expect(page.getByRole('heading',{name:'Practice lobby',exact:true})).toHaveCount(0)
})
