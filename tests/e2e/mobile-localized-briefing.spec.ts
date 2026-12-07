import {expect,test} from '@playwright/test'

const coldWidths=[360,390,430,768,1280]
for(const width of coldWidths){
 test(`Thai home and Blind Gomoku briefing fit ${width}px`,async({page},info)=>{
  await page.setViewportSize({width,height:width<600?720:850})
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto('./th/')
  await expect(page.locator('nav.chapter-bookmarks')).toBeVisible()
  const chapters=page.locator('.chapter-bookmarks')
  await expect(chapters.locator('a')).toHaveText(['แผนแรก','ห้องมรณะ','คืนชีพ'])
  const actions=page.locator('.painted-desk .front-actions .front-cta:not(.opening-replay)')
  await expect(actions).toHaveCount(4)
  for(const action of await actions.all()){
   const box=(await action.boundingBox())!
   expect(box.x).toBeGreaterThanOrEqual(0)
   expect(box.x+box.width).toBeLessThanOrEqual(width+.5)
   expect(box.height).toBeGreaterThanOrEqual(44)
   expect(await action.evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1)
  }
  if(width<541){
   const a=(await actions.nth(0).boundingBox())!,b=(await actions.nth(1).boundingBox())!,c=(await actions.nth(2).boundingBox())!,d=(await actions.nth(3).boundingBox())!
   expect(Math.abs(a.y-b.y)).toBeLessThan(1)
   expect(Math.abs(c.y-d.y)).toBeLessThan(1)
   expect(Math.abs(a.width-b.width)).toBeLessThan(1)
   expect(Math.abs(c.width-d.width)).toBeLessThan(1)
   expect(await page.locator('.painted-desk .front-copy > p:not(.eyebrow)').evaluate(el=>el.getBoundingClientRect().bottom)).toBeLessThanOrEqual(a.y)
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width)
  await page.screenshot({path:info.outputPath(`thai-home-${width}.png`)})
  await page.locator('#practice-gallery-blind').click()
  await page.getByRole('button',{name:'เริ่มแมตช์',exact:true}).click()
  const dialog=page.getByRole('dialog'),reader=dialog.locator('.brief-reader')
  await expect(dialog.getByRole('heading',{name:'วางหมาก',exact:true})).toBeVisible()
  await reader.press('ArrowRight')
  await expect(dialog.getByRole('heading',{name:'ซ่อนฝ่ายของหมาก',exact:true})).toBeVisible()
  await reader.press('End')
  await expect(dialog.getByRole('heading',{name:'เรียงหมากห้าตัว',exact:true})).toBeVisible()
  await expect(dialog.getByText('เรียงหมากฝ่ายคุณให้ครบห้าตัวในแนวเดียวกันเพื่อเปิดกระดานและชนะ',{exact:true})).toBeVisible()
  await expect(dialog.getByText('Make five',{exact:true})).toHaveCount(0)
  await expect(dialog.getByRole('button',{name:'เข้าแมตช์',exact:true})).toBeInViewport({ratio:1})
  const board=dialog.locator('.rule-demo-board')
  await expect(board).toBeVisible()
  const boardBox=(await board.boundingBox())!
  expect(boardBox.x).toBeGreaterThanOrEqual(0)
  expect(boardBox.x+boardBox.width).toBeLessThanOrEqual(width+.5)
  if(width<601){
   expect(boardBox.width).toBeGreaterThanOrEqual(220)
   expect((await reader.boundingBox())!.y).toBeLessThan((await dialog.locator('.brief-localized').boundingBox())!.y)
  }
  expect(await dialog.locator('.brief-theater-scroll').evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(2)
  await dialog.screenshot({path:info.outputPath(`thai-blind-briefing-${width}.png`)})
  await dialog.getByRole('button',{name:'เข้าแมตช์',exact:true}).click()
  await expect(dialog).toHaveCount(0)
  await expect(page.locator('.room[data-playing][data-game="blind"]')).toBeVisible()
 })
}
