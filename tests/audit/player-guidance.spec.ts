import {expect,test} from '@playwright/test'
import {mkdir} from 'node:fs/promises'

const stage=process.env.AUDIT_STAGE??'after'
const evidence='docs/audit/evidence/guidance'
test.beforeEach(async({page})=>{
 await mkdir(evidence,{recursive:true})
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.clock.install({time:new Date('2026-11-29T02:00:00Z')})
 await page.goto('./')
})

test('practice rules explain the next step to the player who can start',async({page})=>{
 await page.getByRole('button',{name:'Practice Blind Gomoku',exact:true}).click()
 await page.getByRole('button',{name:'How to play',exact:true}).click()
 const dialog=page.getByRole('dialog')
 await dialog.screenshot({path:`${evidence}/practice-rules-${stage}.png`})
 await expect(dialog.locator('footer')).toContainText('Back to lobby to start when you’re ready.')
 await expect(dialog).not.toContainText('Only the host can start')
 await dialog.getByRole('button',{name:'Back to lobby',exact:true}).press('Enter')
 await page.getByRole('button',{name:'Start match',exact:true}).press('Enter')
 await page.getByRole('button',{name:'Enter match',exact:true}).press('Enter')
 await page.clock.fastForward(3500)
 await page.getByRole('button',{name:'Row 8, column 8, open',exact:true}).press('Enter')
 await expect(page.getByRole('button',{name:'Row 8, column 8, veiled',exact:true})).toBeVisible()
})

test('Color Link states the six-cell minimum before endpoint placement',async({page})=>{
 await page.getByRole('button',{name:'Practice Color Link',exact:true}).click()
 await page.getByRole('button',{name:'Start match',exact:true}).click()
 const dialog=page.getByRole('dialog')
 await dialog.getByText('Full rules',{exact:true}).click()
 await dialog.screenshot({path:`${evidence}/color-link-rules-${stage}.png`})
 await expect(dialog.locator('.brief-reference')).toContainText('at least six cells, including both endpoints')
 await expect(dialog.locator('.brief-page-copy')).toContainText('six-cell route')
 await dialog.getByRole('button',{name:'Enter match',exact:true}).tap()
 await page.clock.fastForward(3500)
 const board=page.getByRole('region',{name:'Color Link board'})
 await expect(board.getByRole('button',{name:'Place pair A',exact:true})).toBeDisabled()
 await board.getByRole('button',{name:'A1 · Open',exact:true}).tap()
 await board.getByRole('button',{name:'F1 · Open',exact:true}).tap()
 await board.getByRole('button',{name:'Place pair A',exact:true}).tap()
 await expect(board.getByRole('button',{name:'A1 · Pair A endpoint',exact:true})).toBeVisible()
})

test('Loop Fence distinguishes its fixed puzzle clock from the optional match cap',async({page})=>{
 await page.getByRole('button',{name:'Practice Loop Fence Puzzle',exact:true}).click()
 const settings=page.getByRole('region',{name:'Table settings',exact:true})
 await settings.screenshot({path:`${evidence}/fence-clock-${stage}.png`})
 await expect(settings).toContainText('Puzzle clock: 4 minutes')
 await expect(settings).toContainText('Match limit is an optional extra cap.')
 await page.getByRole('button',{name:'Start match',exact:true}).tap()
 await page.getByRole('button',{name:'Enter match',exact:true}).tap()
 await page.clock.fastForward(3500)
 const board=page.getByRole('region',{name:'Loop Fence board',exact:true})
 await expect(board.getByRole('timer',{name:'Time remaining',exact:true})).toContainText(/3:5[0-9]|4:00/)
 await board.locator('button[data-edge="0"]').press('Enter')
 await expect(board.locator('button[data-edge="0"]')).toHaveAttribute('data-mark','1')
})

for(const [name,seconds,label] of [['Knight’s Tour',190,'Time expired · tour incomplete'],['Loop Fence Puzzle',250,'Time expired · loop incomplete']] as const){
 test(name+' does not call an incomplete solo timeout a win',async({page})=>{
  await page.getByRole('button',{name:'Practice '+name,exact:true}).click()
  await page.getByRole('button',{name:'Start match',exact:true}).click()
  await page.getByRole('button',{name:'Enter match',exact:true}).click()
  await page.clock.fastForward(3500)
  if(name==='Knight’s Tour')await page.getByRole('button',{name:/, legal move$/}).first().press('Enter')
  else await page.getByRole('region',{name:'Loop Fence board'}).locator('button[data-edge="0"]').tap()
  await page.clock.fastForward(seconds*1000)
  const card=page.getByRole('article',{name:'Result card',exact:true})
  await expect(card).toBeVisible()
  const table=page.locator('[data-rendered-table="'+(name==='Knight’s Tour'?'knight':'fence')+'"]')
  await expect(table.getByRole('heading',{level:2})).toHaveText(label)
  await expect(table).not.toContainText('Player wins')
  await card.screenshot({path:`${evidence}/${name==='Knight’s Tour'?'knight':'fence'}-result-${stage}.png`})
  await expect(card.locator('.result-card-headline')).toHaveText(label)
  await expect(card).not.toContainText('Player wins')
  await page.getByRole('button',{name:'Rematch',exact:true}).tap()
  await page.clock.fastForward(3500)
  await expect(card).toHaveCount(0)
  await page.getByRole('button',{name:'Leave room',exact:true}).tap()
  await expect(page.getByRole('button',{name:'Practice '+name,exact:true})).toBeFocused()
 })
}
