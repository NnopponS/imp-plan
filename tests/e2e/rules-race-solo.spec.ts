import {expect,test} from '@playwright/test'
import {startMatch} from './start-match'
test('Rules Race can be played from the Season 1 shelf through a solo finish',async({page},info)=>{
 test.setTimeout(120_000)
 await page.setViewportSize({width:390,height:800})
 await page.goto('./season/1/',{waitUntil:'domcontentloaded'})
 const card=page.getByRole('article').filter({has:page.getByRole('heading',{name:'Rules Race',exact:true})})
 await expect(card.locator('[data-venue=main]')).toHaveText('Main Match')
 await expect(card.locator('img[data-arena-art]')).toHaveAttribute('src',/seasonal-rulesRace.svg$/)
 await page.getByRole('button',{name:'Practice Rules Race',exact:true}).click()
 await startMatch(page)
 const board=page.getByRole('region',{name:'Rules Race table'})
 await expect(board).toHaveAttribute('data-rr-phase','draft')
 await expect(board.getByRole('combobox',{name:'Person'})).toBeVisible()
 await page.screenshot({path:info.outputPath('mobile-draft.png'),fullPage:true})
 await board.getByRole('button',{name:'Seal my rule',exact:true}).click()
 const action=(name:string)=>board.getByRole('button',{name,exact:true})
 await action('Skip exchange').click()
 await expect(board.getByRole('region',{name:'Race track'})).toBeVisible()
 await expect(board.getByText('YOUR PRIVATE RULE',{exact:true})).toBeVisible()
 await page.screenshot({path:info.outputPath('mobile-race.png'),fullPage:true})
 for(let n=0;n<420;n++){
  if(await board.getAttribute('data-rr-phase')==='done')break
  const step=(await board.getAttribute('data-rr-step'))!
  for(const label of ['Use escape ticket','Roll banked special die','Roll again','Roll regular die']){
   if(await action(label).isVisible()){
    await action(label).click()
    break
   }
  }
  await expect(board).not.toHaveAttribute('data-rr-step',step,{timeout:4000})
 }
 await expect(board).toHaveAttribute('data-rr-phase','done')
 const standings=board.getByRole('region',{name:'Race standings'})
 await expect(standings.getByRole('listitem')).toHaveCount(3)
 await expect(standings).toContainText('3 Pieces')
 await expect(page.getByRole('region',{name:'Match record'})).toBeVisible()
 await page.screenshot({path:info.outputPath('mobile-finish.png'),fullPage:true})
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(390)
})
