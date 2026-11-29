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
  await expect(link).toHaveAttribute('href','../../season/1/?practice=blind')
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320)
  const sitemap=await (await request.get(baseURL!+'sitemap.xml')).text()
  expect(sitemap.match(/<loc>/g)).toHaveLength(69)
  expect(sitemap).toContain('/games/color-link/')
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
