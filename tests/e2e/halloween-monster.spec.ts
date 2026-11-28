import {test,expect} from '@playwright/test'
import {startMatch} from './start-match'
test('320px practice makes sealed attacks with two bots through a complete monster match',async({page,baseURL},info)=>{
 test.setTimeout(90_000)
 await page.setViewportSize({width:320,height:825});await page.emulateMedia({reducedMotion:'reduce'});await page.clock.install()
 await page.goto(baseURL!+'season/2/')
 await page.getByRole('button',{name:'Practice Halloween Monster',exact:true}).click()
 await startMatch(page)
 const table=page.getByRole('region',{name:'Halloween Monster battlefield'})
 await expect(table).toContainText('Fan rules')
 await expect(table).toHaveAttribute('data-monster-phase','alliance')
 await table.getByRole('button',{name:'Lock alliance'}).click()
 let captured=false
 for(let i=0;i<45;i++){
  const phase=await table.getAttribute('data-monster-phase')
  if(phase==='done')break
  if(phase==='attack'){
   const strike=table.getByRole('button',{name:'Seal attack'})
   if(await strike.count()){
    const lane=table.locator('[data-monster-lane]').first()
    await lane.click()
    const blade=table.getByRole('group',{name:'Weapon cards'}).getByRole('button',{name:/^Moonblade/})
    if(await blade.isEnabled()){await blade.click();await expect(blade).toHaveAttribute('aria-pressed','true')}
    await expect(strike).toBeEnabled()
    if(!captured){await table.screenshot({path:info.outputPath('monster-attack-mobile.png'),animations:'disabled'});captured=true}
    await strike.click()
   }
  }else if(phase==='review')await table.getByRole('button',{name:'Continue match'}).click()
  await page.clock.runFor(1100)
 }
 expect(captured).toBe(true)
 await expect(table).toHaveAttribute('data-monster-phase','done')
 await expect(table.getByRole('group',{name:'Final monster standings'})).toContainText('Bot 2')
 await expect(page.getByRole('region',{name:'Match record'})).toBeVisible()
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320)
 await table.screenshot({path:info.outputPath('monster-results-mobile.png'),animations:'disabled'})
})
