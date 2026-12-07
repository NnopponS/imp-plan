import {expect,test} from '@playwright/test'

test('Nine Men’s Morris shows every lesson page and the full rules in Thai',async({page},info)=>{
 await page.setViewportSize({width:760,height:820})
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.goto('./th/season/1/')
 await page.locator('#practice-gallery-morris').click()
 await page.getByRole('button',{name:'วิธีเล่น',exact:true}).click()
 const guide=page.getByRole('dialog',{name:'หมากเก้าตัว'})
 const lesson=guide.locator('.brief-page-copy')
 for(const [i,title] of ['วางหมาก','เรียงให้ครบสาม','เลื่อนหรือกระโดด','ปิดทางคู่แข่ง'].entries()){
  await guide.locator('.brief-marks button').nth(i).click()
  await expect(lesson.getByRole('heading',{name:title,exact:true})).toBeVisible()
  await expect(lesson.locator('p')).toHaveAttribute('lang','th')
  await expect(lesson.locator('p')).toHaveText(/\p{Script=Thai}/u)
  await expect(guide.locator('[data-engraved-rule=morris] svg')).toHaveAttribute('aria-label',/\p{Script=Thai}/u)
 }
 await guide.locator('.brief-reference > summary').click()
 await expect(guide.getByText(/แต่ละฝ่ายมีหมาก 9 ตัว ผลัดกันวาง/)).toBeVisible()
 await expect(guide.getByText('Place nine stones each on the marked points.',{exact:false})).toBeHidden()
 await guide.locator('.brief-original summary').click()
 await expect(guide.getByText('Place nine stones each on the marked points.',{exact:false})).toBeVisible()
 await guide.locator('.brief-original summary').click()
 await guide.locator('.brief-reference > summary').click()
 await guide.locator('.brief-marks button').first().click()
 await guide.screenshot({path:info.outputPath('morris-thai-tutorial.png'),animations:'disabled'})
})
