import {expect,test} from '@playwright/test'

for(const {path,width} of [
 {path:'./',width:320},
 {path:'./th/',width:390},
 {path:'./ko/',width:412},
 {path:'./ja/',width:390},
 {path:'./zh/',width:360}
]){
 test(`home separates the art and keeps readable actions at ${width}px (${path})`,async({page})=>{
  await page.setViewportSize({width,height:840})
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto(path)
  const home=page.locator('.illustrated-landing')
  const hero=home.locator('.painted-desk')
  const copy=hero.locator('.front-copy')
  const actions=hero.locator('.front-actions>.front-cta:visible')
  await expect(actions).toHaveCount(5)
  await expect(copy.locator('p:not(.eyebrow)')).toHaveCSS('font-size','16px')
  const [art,heading]=await Promise.all([hero.locator('.codex-scene').boundingBox(),copy.locator('h1').boundingBox()])
  expect(heading!.y).toBeGreaterThanOrEqual(art!.y+art!.height)
  for(const action of await actions.all()){
   await expect(action).toBeVisible()
   const bounds=await action.boundingBox()
   expect(bounds!.height).toBeGreaterThanOrEqual(44)
   expect(bounds!.x).toBeGreaterThanOrEqual(0)
   expect(bounds!.x+bounds!.width).toBeLessThanOrEqual(width+1)
   expect(await action.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true)
  }
  const picks=home.locator('.start-here-picks>button')
  await expect(picks).toHaveCount(4)
  await expect(picks.first().locator('strong')).toHaveCSS('font-size','16px')
  expect((await picks.nth(1).boundingBox())!.y).toBeGreaterThan((await picks.first().boundingBox())!.y)
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width)
  await hero.locator('a[href="#play"]').click()
  await expect(page.locator('#gallery-search')).toBeInViewport()
 })
}

test('desktop keeps four recommendation cards side by side',async({page})=>{
 await page.setViewportSize({width:1440,height:900})
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.goto('./')
 const picks=page.locator('.start-here-picks>button')
 await expect(picks).toHaveCount(4)
 const [first,last]=await Promise.all([picks.first().boundingBox(),picks.last().boundingBox()])
 expect(first!.y).toBe(last!.y)
})
