import {test,expect} from '@playwright/test'
import {startMatch} from './start-match'

test('chamber turns chosen tile covers into public board marks, not ownership',async({page})=>{
 await page.setViewportSize({width:390,height:844})
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.addInitScript(()=>{
  const random=crypto.getRandomValues.bind(crypto)
  crypto.getRandomValues=array=>{
   if(array instanceof Uint32Array&&array.length===2){array.set([42,0]);return array}
   return random(array)
  }
 })
 await page.goto('./')
 await page.getByLabel('Nickname').fill('Visitor')
 await page.getByRole('button',{name:'Practice Blind Gomoku',exact:true}).click()
 await startMatch(page)
 const tray=page.getByRole('group',{name:'Stone covers'})
 const selected=tray.getByRole('button',{name:'Jade cover',exact:true})
 await selected.click()
 await expect(selected).toHaveAttribute('aria-pressed','true')
 await page.getByRole('button',{name:'Row 8, column 8, open',exact:true}).click()
 const stone=page.getByRole('button',{name:'Row 8, column 8, veiled',exact:true})
 await expect(stone).toHaveAttribute('aria-description','Jade cover. Side hidden.')
 await expect(stone.locator('[data-cover="jade"]')).toBeVisible()
 const board=page.getByLabel('Blind Gomoku board')
 await expect(board.locator('[data-cover]')).toHaveCount(2)
 await expect(board.locator('[data-cover="jade"]')).toHaveCount(1)
 await expect(board.locator('[data-side]')).toHaveCount(0)
 await page.getByText('Chamber artwork',{exact:true}).click()
 const art=page.locator('.chamber-scene img[src$="gomoku-empty-chamber.svg"]')
 await art.scrollIntoViewIfNeeded()
 await expect.poll(()=>art.evaluate((img:HTMLImageElement)=>img.complete&&img.naturalWidth>0)).toBe(true)
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(390)
})
