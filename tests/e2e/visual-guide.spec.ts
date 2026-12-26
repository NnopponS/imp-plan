import {expect,test} from '@playwright/test'

test('the picture guide can be recalled without losing a private choice',async({page})=>{
 await page.setViewportSize({width:390,height:844})
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.clock.install()
 await page.goto('./th/season/3/?practice=heavy13')
 const steps=page.locator('[data-quick-guide=heavy13] li')
 await expect(steps).toHaveText(['เลือกเลข','เลือกสี','อย่าให้ถึง 13'])
 await expect(steps.locator('svg')).toHaveCount(3)
 await page.locator('.party-main-actions .primary').click()
 await page.clock.pauseAt(await page.evaluate(()=>Date.now())+250)
 await page.locator('.briefing footer button.primary').click()
 await expect(page.locator('.round-painting img')).toBeVisible()
 await page.clock.runFor(3700)
 await page.clock.resume()
 const choice=page.locator('.h13-number').first()
 await choice.click()
 const toggle=page.locator('.guide-toggle')
 await toggle.click()
 await expect(toggle).toHaveAttribute('aria-expanded','true')
 await expect(steps).toHaveCount(3)
 await expect(page.locator('.visual-guide [data-piece=tower] svg path').first()).toBeVisible()
 await toggle.press('Escape')
 await expect(steps).toHaveCount(0)
 await expect(choice).toHaveAttribute('aria-pressed','true')
})

for(const [game,element,below] of [['zoo','.zoo-goal-form','.zoo-grid'],['treasureIsland','.island-cta','.island-chart']]){
 test(game+' presents the first decision before the map on a phone',async({page})=>{
  await page.setViewportSize({width:390,height:844})
  await page.goto('./?play='+game)
  const button=page.locator(element+' button').first()
  await expect(button).toBeInViewport({ratio:1,timeout:12000})
  expect((await button.boundingBox())!.y).toBeLessThan((await page.locator(below).boundingBox())!.y)
 })
}
