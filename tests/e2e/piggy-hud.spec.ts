import {expect,test} from '@playwright/test'
import {startMatch} from './start-match'

test('Piggy Bank illustrates its exchange phases and keeps the deposit controls intact',async({page})=>{
 await page.setViewportSize({width:320,height:700})
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.clock.install()
 await page.goto('./season/3/?practice=piggyBank&lang=en')
 await startMatch(page)
 const board=page.locator('.room[data-playing]:not([inert]) [data-piggy-phase]')
 await expect(board).toHaveAttribute('data-piggy-phase','deposit')
 const phases=board.locator('[data-piggy-phase-art]')
 await expect(phases).toHaveCount(3)
 await expect(board.locator('[data-piggy-phase-art="deposit"]')).toHaveAttribute('data-current','true')
 await board.getByRole('button',{name:'Add black coin'}).click()
 await board.locator('button.piggy-shelf').first().click()
 await board.getByRole('button',{name:'Pass to Bot 1',exact:true}).click()
 await expect(board).toHaveAttribute('data-piggy-phase','claim')
 await expect(board.locator('[data-piggy-phase-art="claim"]')).toHaveAttribute('data-current','true')
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320)
})
