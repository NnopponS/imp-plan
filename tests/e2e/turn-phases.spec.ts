import {expect,test,type Page} from '@playwright/test'
import {startMatch} from './start-match'

test.use({viewport:{width:390,height:820},isMobile:true,hasTouch:true,contextOptions:{reducedMotion:'reduce'}})

const roster=(page:Page)=>page.getByRole('region',{name:'At this table',exact:true})

test('practice Grass trade is neutral, then the real draft turn is announced',async({page,baseURL})=>{
 await page.goto(baseURL!+'season/3/')
 await page.clock.install()
 await page.getByRole('button',{name:'Practice Lay the Grass',exact:true}).tap()
 await startMatch(page)
 const field=page.locator('[data-grass-phase]')
 await expect(field).toHaveAttribute('data-grass-phase','trade')
 await expect(roster(page).getByRole('status')).toBeEmpty()
 await expect(roster(page).locator('[data-turn-seat]')).toHaveCount(0)
 await page.getByRole('button',{name:'Ready to draft',exact:true}).tap()
 await page.clock.runFor(850)
 await expect(field).toHaveAttribute('data-grass-phase','draft')
 await expect(roster(page).locator('[data-featured-seat][data-turn-seat]')).toHaveCount(1)
 await expect(roster(page).getByRole('status')).toHaveText(/.+ to move\.$/)
})

test('practice Piggy claim has an actor but the following doubt is neutral',async({page,baseURL})=>{
 await page.goto(baseURL!+'season/3/')
 await page.clock.install()
 await page.getByRole('button',{name:'Practice Piggy Bank',exact:true}).tap()
 await startMatch(page)
 const board=page.getByRole('region',{name:'Piggy Bank table',exact:true})
 await board.getByRole('button',{name:'Add black coin',exact:true}).tap()
 await board.locator('button.piggy-shelf').first().tap()
 await page.clock.pauseAt(await page.evaluate(()=>Date.now()+500))
 await board.getByRole('button',{name:'Pass to Bot 1',exact:true}).tap()
 await expect(board).toHaveAttribute('data-piggy-phase','claim')
 await expect(roster(page).getByRole('status')).toHaveText('Bot 1 to move.')
 await page.clock.runFor(1400)
 await expect(board).toHaveAttribute('data-piggy-phase','doubt')
 await expect(roster(page).getByRole('status')).toBeEmpty()
 await expect(roster(page).locator('[data-turn-seat]')).toHaveCount(0)
 await expect(board.getByRole('button',{name:'Doubt claim',exact:true})).toBeEnabled()
})
