import {expect,type Page,type Locator} from '@playwright/test'
import type {ActionResult,GameActions} from './action-types'
import {solvePiece} from '../piece-solver'
import type {PieceCell} from '../../src/piece'

// Source-assisted control adapters. Only rendered clues, accessible names and
// visible board marks are read; actions use the same controls as a player.
const untested='Not tested by this first-action adapter.'
const result=(accepted:string,nextPhase=untested,disallowed=untested):ActionResult=>({accepted,nextPhase,disallowed})
const region=(page:Page,name:string)=>page.getByRole('region',{name,exact:true})
const button=(within:Page|Locator,name:string)=>within.getByRole('button',{name,exact:true})
const advance=async(page:Page,ms=1200)=>{await page.clock.runFor(ms)}

// Independent arithmetic over the numbered cells visible to the player.
function rectangleCount(values:number[],rows:number,cols:number,target:number){
 let count=0
 for(let top=0;top<rows;top++)for(let bottom=top;bottom<rows;bottom++){
  const strip=Array.from({length:cols},(_,col)=>values.slice(top*cols,(bottom+1)*cols).reduce((sum,n,i)=>sum+(i%cols===col?n:0),0))
  for(let left=0;left<cols;left++){let sum=0;for(let right=left;right<cols;right++){sum+=strip[right];if(sum===target)count++}}
 }
 return count
}
async function rectangles(page:Page,key:'rectangles'|'exile'){
 const table=page.locator(`[data-rendered-table="${key}"]`)
 const cells=table.getByRole('group',{name:'Rectangle grid'}).getByRole('button')
 const values=(await cells.allTextContents()).map(Number)
 const last=(await cells.last().getAttribute('aria-label'))!
 const [rows,cols]=last.match(/Row (\d+), column (\d+)/)!.slice(1).map(Number)
 const target=Number(await table.locator('.puzzle-target strong').innerText())
 const lock=button(table,'Lock answer')
 await expect(lock).toBeDisabled()
 const answer=rectangleCount(values,rows,cols,target)
 await table.getByLabel('Rectangle count',{exact:true}).fill(String(answer))
 await lock.click()
 await advance(page,3500)
 await expect(table.getByText('1 correct',{exact:true}).first()).toBeVisible()
 await expect(table.getByText(new RegExp('Grid 2 /'))).toBeVisible()
 return result(`Submitted ${answer}, counted from the visible ${rows}×${cols} numbered grid; score is 1 correct.`,
  'Grid 2 is visible after the accepted answer.','Lock answer is disabled while the count is empty.')
}

export const season3Actions:GameActions={
 eitherOr:async page=>{
  const table=region(page,'Either Or table'),seal=button(table,'Seal choice')
  await expect(seal).toBeDisabled()
  await table.getByRole('button',{name:/Bonus/}).click()
  await seal.click()
  await advance(page,3200)
  await expect(table).toHaveAttribute('data-either-phase','cubes')
  return result('Selected Bonus and sealed the decision; the cube challenge confirms the decision was committed.','The cube challenge follows the decision.','Seal choice is disabled before choosing a contract.')
 },
 cubes:async page=>{
  const table=region(page,'Cube workbench'),lock=button(table,'Lock answer')
  await expect(lock).toBeDisabled()
  await button(table,'Layers').click()
  let count=0
  const levels=table.getByRole('radiogroup',{name:'Stack levels'}).getByRole('radio')
  for(let i=0;i<await levels.count();i++){
   await levels.nth(i).click()
   count+=await table.getByRole('group',{name:`Layer ${i+1} occupancy`}).getByRole('img',{name:/occupied$/}).count()
  }
  await table.getByLabel('Cube count',{exact:true}).fill(String(count));await lock.click()
  await advance(page,3500)
  await expect(table.getByText('1 correct',{exact:true}).first()).toBeVisible()
  await expect(table.getByText('Stack 2 / 5',{exact:true})).toBeVisible()
  return result(`Counted ${count} occupied cells across the visible layers and submitted; score is 1 correct.`,
   'Stack 2 is visible.','Lock answer is disabled with an empty count.')
 },
 rectangles:page=>rectangles(page,'rectangles'),
 grass3:async page=>{
  const grid=page.getByRole('group',{name:'Territory board'}),place=button(page,'Place tile')
  const owned=grid.getByRole('button',{name:/Player/}),before=await owned.count()
  await button(page,'Ready to draft').click()
  await expect(page.getByText(/Player drafts next/)).toBeVisible()
  const [row,col]=(await owned.first().getAttribute('aria-label'))!.match(/\d+/g)!.map(Number)
  for(const [r,c] of [[row+1,col],[row+1,col-1],[row,col+1],[row-1,col],[row-1,col-1]]){
   const cell=grid.getByRole('button',{name:new RegExp(`^Row ${r}, column ${c}(?:,|$)`)})
   if(await cell.count()){await cell.click();if(await place.isEnabled())break}
  }
  await expect(place).toBeEnabled();await place.click()
  await expect.poll(()=>owned.count()).toBeGreaterThan(before)
  return result('Opened the draft, chose a legal adjacent anchor and committed Place tile; the player owns more plots.',
   'The draft phase was reached from Ready to draft.')
 },
 memoryPoker:async page=>{
  const table=region(page,'Memory Poker table')
  await expect(table).toHaveAttribute('data-phase','study')
  await page.clock.fastForward(26000)
  await expect(table).toHaveAttribute('data-phase','select')
  const lock=button(table,'Lock hand');await expect(lock).toBeDisabled()
  const cards=table.getByRole('group',{name:'Card layout'}).getByRole('button')
  for(let i=0;i<5;i++)await cards.nth(i).click()
  await lock.click()
  await advance(page,1200)
  await expect(table.getByRole('region',{name:'Round 1 hands'})).toBeVisible()
  return result('Selected five face-down positions and locked the hand; revealed hands are visible.',
   'Study advanced to selection, then the first hand reveal.','Lock hand is disabled before five cards are selected.')
 },
 mysteryMarket:async page=>{
  const table=region(page,'Mystery Stock Market table')
  await expect(button(table,'Sell one A')).toBeDisabled()
  await button(table,'Buy one A').click();await button(table,'Seal ticket').click()
  await advance(page,1000)
  await expect(table).toHaveAttribute('data-market-phase','review')
  await expect(table.locator('[data-holding="A"]')).toHaveText('1 owned')
  return result('Bought one A and sealed the ticket; the clearing review shows one A owned.',
   'Trade advanced to review.','Sell one A is disabled before owning any A shares.')
 },
 gemMarket:async page=>{
  const table=region(page,'Gem Black Market table')
  await button(table,'Bid 0').click();await button(table,'Seal 0 Pieces').click()
  await advance(page,1400)
  await expect(table).toHaveAttribute('data-gem-stage','briefing')
  await expect(button(table,'Ready to exchange')).toBeVisible()
  return result('Sealed a zero-Piece auction bid through the bid controls.','Auction advanced to briefing with Ready to exchange available.')
 },
 auctionBingo:async page=>{
  const table=region(page,'Auction Bingo table')
  await expect(button(table,'Seal shape')).toBeDisabled()
  await button(table,'Triangle').click();await button(table,'Seal shape').click()
  await advance(page,900)
  await expect(table).toHaveAttribute('data-bingo-phase','bid')
  await expect(button(table,'Seal bid')).toBeDisabled()
  return result('Chose Triangle and sealed the shape.','The sealed shape advances to the coin bidding phase.',
   'Seal shape is disabled before selection; Seal bid is disabled before selecting a coin.')
 },
 hiddenWord:async page=>{
  const table=region(page,'Hidden Word table')
  const choice=table.getByRole('group',{name:'Private envelope'}).getByRole('button').first()
  const noun=await choice.innerText();await choice.click()
  await advance(page,1200)
  await expect(table).toHaveAttribute('data-word-phase','clue')
  return result(`Selected the visible envelope noun ${noun}; transition to the clue phase confirms the selection was committed.`,
   'Envelope choice advanced to clue phase.')
 },
 hitStay:async page=>{
  const table=region(page,'Hit, Stay table')
  await button(table,'Stay').click();await advance(page,2200)
  await expect(table.getByRole('region',{name:'Revealed hands'})).toBeVisible()
  await expect(table).toHaveAttribute('data-hit-phase','review')
  return result('Committed Stay; the settled hand and both revealed hands are visible.','Turn advanced to hand review.')
 },
 heavy13:async page=>{
  const table=region(page,'Heavy 13 table'),lock=button(table,'Lock pair privately')
  await expect(lock).toBeDisabled()
  await button(table,'Number 6').click();await button(table,'Rainbow, 1 left').click();await lock.click()
  await advance(page,1400)
  const place=button(table,'Place on Green')
  for(let i=0;i<5&&!await place.isEnabled().catch(()=>false);i++)await advance(page,700)
  await expect(place).toBeEnabled();await place.click();await advance(page,1400)
  await expect(table.getByText('Round 2 / 14',{exact:true})).toBeVisible()
  return result('Locked Number 6 with Rainbow and legally placed on Green.','Round 2 is visible after placements.',
   'Lock pair privately is disabled before number and color selection.')
 },
 sigilDeduction:async page=>{
  const table=region(page,'Sigil Deduction table'),seal=button(table,'Seal research')
  await expect(seal).toBeDisabled()
  await table.locator('[data-sigil-tile="0"]').click();await seal.click();await advance(page,1400)
  await expect(table).toHaveAttribute('data-sigil-phase','nominate')
  await expect(table.getByRole('region',{name:'Your private observations'})).toBeVisible()
  return result('Selected the first covered folio and sealed research; a private observation is displayed.',
   'Research advanced to nomination.','Seal research is disabled before a folio selection.')
 },
 piggyBank:async page=>{
  const table=region(page,'Piggy Bank table')
  await expect(button(table,'Pass bank')).toBeDisabled()
  await button(table,'Add black coin').click()
  await table.locator('button.piggy-shelf').first().click()
  await button(table,'Pass to Bot 1').click()
  await expect(table).toHaveAttribute('data-piggy-phase','claim')
  return result('Added one black coin, selected Bot 1’s bank and committed the pass.','Deposit advanced to the recipient claim phase.',
   'Pass bank is disabled before adding a coin and choosing a recipient.')
 },
 wallGo2:async page=>{
  const table=region(page,'Wall Go II territory board')
  const cell=table.getByRole('button',{name:/available draft tile/}).first()
  const coord=(await cell.getAttribute('aria-label'))!.split(' · ')[0]
  await cell.click()
  await expect(table.getByRole('button',{name:new RegExp(`^${coord} · Player square`)})).toBeVisible()
  await expect.poll(async()=>Number(await table.getAttribute('data-step'))).toBeGreaterThan(0)
  return result(`Drafted a square stone at visible available tile ${coord}; it is now labeled Player square.`)
 },
 equationTower:async page=>{
  const table=region(page,'Tower of Equations table')
  const source=table.getByRole('button',{name:/^Lift from stand /}).first()
  const all=await table.getByRole('button',{name:/^Lift from stand /}).all()
  let from=source
  for(const stand of all)if(!(await stand.getAttribute('aria-label'))!.includes('empty')){from=stand;break}
  const name=(await from.getAttribute('data-equation-stand'))!,before=await from.getAttribute('data-blocks')
  await from.click()
  await expect(button(table,'Flip bundle')).toBeDisabled()
  const target=table.getByRole('button',{name:/^Place on stand /}).first()
  await target.click()
  await expect(table.locator(`[data-equation-stand="${name}"]`)).not.toHaveAttribute('data-blocks',before!)
  await expect(table.locator('.et-status')).toContainText('1 /')
  return result(`Lifted the visible top block from stand ${name} and committed it to another stand; the move counter is 1.`,
   untested,'Flip bundle is disabled for a single lifted block.')
 },
 gradation:async page=>{
  const table=page.locator('[data-grad-phase]'),seal=button(table,'Seal my tray')
  await expect(seal).toBeDisabled()
  await button(table,'Fill in ascending order').click();await seal.click();await advance(page,1400)
  await expect(table).toHaveAttribute('data-grad-phase','reveal')
  await expect(table.locator('[data-grad-gate="0"]')).not.toContainText('Sealed')
  return result('Filled the seven-gate tray in ascending order and sealed it; the first gate is revealed.',
   'Arrangement advanced to gate reveal.','Seal my tray is disabled while allocations are incomplete.')
 },
 piece:async page=>{
  const table=region(page,'Piece Puzzle workshop'),grid=table.getByRole('group',{name:'Piece silhouette'})
  const target=await grid.getByRole('button').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('data-target')==='true'))
  const pieces=await table.getByRole('group',{name:'Piece tray'}).getByRole('button').evaluateAll(nodes=>nodes.map(n=>JSON.parse(n.getAttribute('data-shape')!))) as PieceCell[][]
  // The supplied helper solves only this rendered silhouette and rendered tray.
  const fit=solvePiece({target,pieces})?.[0];expect(fit).toBeTruthy()
  const first=table.getByRole('button',{name:/^Piece 1, in tray,/})
  await first.click();for(let n=0;n<fit!.rotation;n++)await button(table,'Rotate clockwise').click()
  await grid.getByRole('button').nth(fit!.anchor).click()
  await expect(table.getByRole('button',{name:/^Piece 1, on board,/})).toBeVisible()
  await expect(grid.locator('button[data-filled="true"]')).not.toHaveCount(0)
  return result('Placed the first piece using a fit calculated only from the visible silhouette and tray; Piece 1 is on board.')
 },
 spot:async page=>{
  const table=region(page,'Spot the Difference')
  await table.getByText('Compare by region (text and keyboard)',{exact:true}).click()
  const rows=await table.locator('.spot-list>div').all()
  let name=''
  for(const row of rows){const [a,b]=await row.locator('span').allTextContents();if(a.slice(8)!==b.slice(9)){name=(await row.locator('strong').innerText());break}}
  expect(name).not.toBe('')
  await button(table,'Mark '+name).click()
  await expect(table.getByRole('status')).toContainText('marked correctly')
  await expect(button(table,'Found '+name)).toBeDisabled()
  return result(`Compared the visible Original/Variation descriptions and marked ${name}; the result confirms a correct mark.`,
   untested,'The found region’s button is disabled, preventing a duplicate mark.')
 },
 codeLock:async page=>{
  const table=page.locator('[data-rendered-table="codeLock"]'),lock=button(table,'Lock answer')
  await expect(lock).toBeDisabled()
  for(let i=0;i<4;i++){await button(table,'Teal '+(i+1)).click();await button(table,`Slot ${i+1}: empty`).click()}
  await lock.click()
  await expect(table.getByRole('status')).toHaveText(/Last try:|You cracked the code/)
  await expect(table.getByText('Your attempts',{exact:true})).toBeVisible()
  return result('Placed four distinct Teal cards and committed the guess; attempt feedback and Your attempts are visible.',
   untested,'Lock answer is disabled until all four slots are populated.')
 },
 fence:async page=>{
  const table=region(page,'Loop Fence board'),edge=table.getByRole('button',{name:'Horizontal edge row 1, column 1, empty',exact:true})
  await edge.click()
  await expect(table.getByRole('button',{name:'Horizontal edge row 1, column 1, line',exact:true})).toBeVisible()
  await expect(table.locator('[data-drawn-edge="0"] .fence-ink-line')).toHaveCount(1)
  return result('Marked the first horizontal edge; its accessible name and drawn line both confirm acceptance. This does not claim the edge is part of the solution.')
 },
 symmetry:async page=>{
  const table=region(page,'Symmetrical Puzzle board'),pieces=table.getByRole('group',{name:'Carved pieces'})
  const first=pieces.getByRole('button',{name:/in tray$/}).first(),name=(await first.getAttribute('aria-label'))!.split(',')[0]
  await first.click()
  const cell=table.getByRole('group',{name:'Placement grid'}).locator('button[aria-disabled="false"]').first()
  await expect(cell).toBeVisible();await cell.click()
  await expect(table.getByLabel(/^1 of [0-9]+ pieces placed$/)).toBeVisible()
  await expect(pieces.getByRole('button',{name:new RegExp('^'+name+', .*on board$')})).toBeVisible()
  return result(`Placed ${name} at an enabled legal anchor; the placed-piece count is 1.`)
 },
 flags:async page=>{
  const table=region(page,'Flags Around the World table')
  await expect(table).toHaveAttribute('data-fa-phase','study')
  const studied=await table.locator('[data-fa-study] img').evaluateAll(images=>images.map(n=>n.getAttribute('src')))
  await page.clock.fastForward(41000)
  await expect(table).toHaveAttribute('data-fa-phase','answer')
  const seal=button(table,'Seal answer');await expect(seal).toBeDisabled()
  const choices=table.locator('[data-fa-option]')
  const sources=await choices.locator('img').evaluateAll(images=>images.map(n=>n.getAttribute('src')))
  const index=sources.findIndex(src=>studied.includes(src));expect(index).toBeGreaterThanOrEqual(0)
  await choices.nth(index).click();await seal.click()
  await expect(table).toHaveAttribute('data-fa-phase','done')
  await expect(table.getByRole('list',{name:'Final scores'})).toContainText('1 point')
  return result('Recalled a flag visible during study and sealed the selected answer; final scores award 1 point.',
   'Study advanced to recall and then results.','Seal answer is disabled with no chosen flag.')
 },
 exile:page=>rectangles(page,'exile'),
 divine:async page=>{
  const grid=region(page,'Magic square grid'),tray=region(page,'Tile tray')
  const tile=tray.getByRole('button',{name:/^Tile .+, value \d+$/}).first()
  const label=(await tile.getAttribute('aria-label'))!.slice(5)
  await tile.click();await grid.getByRole('button',{name:/empty$/}).first().click()
  await expect(grid.getByRole('button',{name:': '+label,exact:false})).toHaveCount(1)
  return result(`Placed the visible tile ${label} in an empty cell; its cell label now identifies that tile.`)
 },
 secretVault:async page=>{
  const table=region(page,'Secret Vault chamber'),unlock=button(table,'Unlock cabinet')
  await expect(unlock).toBeDisabled()
  const lantern=table.getByRole('button',{name:/^Lantern\b/})
  await lantern.click()
  await expect(lantern).toHaveAttribute('data-inspected','true')
  await expect(lantern).toContainText(/\d/)
  return result('Inspected Lantern; the object is marked inspected and reveals its engraved digit.',
   untested,'Unlock cabinet is disabled with no code.')
 },
 point:async page=>{
  const table=page.locator('[data-rendered-table="point"]')
  await table.getByRole('button',{name:'Row 1, column 2, open',exact:true}).click()
  await expect(table.getByRole('button',{name:'Row 1, column 2, Player',exact:true})).toBeVisible()
  return result('Placed a stone at row 1, column 2; the intersection now belongs to Player.')
 },
 cardJanggi:async page=>{
  const table=region(page,'Card Janggi table'),seal=button(table,'Seal card order')
  await expect(seal).toBeDisabled()
  const n=Number(await table.locator('[data-janggi-layout]').getAttribute('data-janggi-layout'))
  for(const name of ['Rat','Horse','Monkey','Elephant','Giraffe'].slice(0,n))await button(table,'Add '+name).click()
  await seal.click();await advance(page,1400)
  await expect(table).toHaveAttribute('data-janggi-phase','move')
  const source=table.locator('[data-janggi-source=true]').first()
  await source.click();await table.locator('[data-janggi-target=true]').first().click()
  await expect(table.locator('[data-janggi-history]')).toContainText('Player')
  return result('Sealed a complete animal-card order and made a marked legal move; history records Player.',
   'Private layout advanced to board play.','Seal card order is disabled with an incomplete order.')
 },
 colorLink:async page=>{
  const table=region(page,'Color Link board'),place=button(table,'Place pair A')
  await expect(place).toBeDisabled()
  await table.getByRole('button',{name:/^A1\b/}).click();await table.getByRole('button',{name:/^B1\b/}).click();await place.click()
  await expect(table.getByRole('button',{name:'A1 · Pair A endpoint',exact:true})).toBeVisible()
  await expect(table.getByRole('button',{name:'B1 · Pair A endpoint',exact:true})).toBeVisible()
  return result('Committed pair A at A1/B1; both cells identify the placed pair endpoints.',
   untested,'Place pair A is disabled before choosing two endpoints.')
 },
 equations:async page=>{
  const table=page.locator('[data-rendered-table="equations"]'),input=table.getByLabel('Secret equation',{exact:true})
  await input.fill('12+13=26');await expect(button(table,'Lock equation')).toBeDisabled()
  await input.fill('12+13=25');await button(table,'Lock equation').click();await advance(page,1000)
  await expect(table.getByLabel('Your guess',{exact:true})).toBeEnabled()
  return result('Locked the valid equation 12+13=25; the guess input is enabled.',
   'Secret setting advanced to guessing.','The invalid equation 12+13=26 keeps Lock equation disabled.')
 },
}
