import {expect,test} from '@playwright/test'

for(const motion of ['no-preference','reduce'] as const){
 test('hover and keyboard keep the Treasure Island artwork visible with motion '+motion,async({page},info)=>{
  await page.setViewportSize({width:1440,height:900})
  await page.emulateMedia({reducedMotion:motion})
  await page.goto('./season/2/')
  await page.getByRole('searchbox',{name:'Find playable games'}).fill('Treasure Island')
  const cover=page.locator('[data-preview-game="treasureIsland"]')
  const button=page.getByRole('button',{name:'Open Treasure Island',exact:true})
  const art=motion==='reduce'?cover.locator('img[data-arena-art]'):cover.locator('video[data-cover-motion][data-cover-ready="true"]')
  await cover.scrollIntoViewIfNeeded()
  await expect(art).toBeVisible()
  await expect(button).toHaveCSS('background-color','rgba(0, 0, 0, 0)')
  await button.hover()
  await expect(art).toBeVisible()
  await cover.screenshot({path:info.outputPath('treasure-hover.png')})
  await expect(button).toHaveCSS('background-color','rgba(0, 0, 0, 0)')
  await button.focus()
  await button.press('Enter')
  await expect(page.getByRole('dialog',{name:'Treasure Island',exact:true})).toBeVisible()
 })
}
