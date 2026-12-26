import {expect,type Locator,type Page} from '@playwright/test'
import {hexLines} from '../../src/puzzles'
import {prisonOrient,type Rotation} from '../../src/prison-puzzle'
import type {GameActions,ActionResult} from './action-types'

// Source-assisted production journeys, not first-time-player observations.
// Inputs use visible controls. DOM reads below are limited to rendered labels,
// piece geometry and status attributes; no host, reducer or hidden game state.
const table=(page:Page,game:string)=>page.locator(`.room[data-playing]:not([inert]) [data-rendered-table="${game}"]`)
const result=(accepted:string,nextPhase:string,disallowed:string):ActionResult=>({accepted,nextPhase,disallowed})
const advance=(page:Page,ms=1000)=>page.clock.runFor(ms)

async function localAction(page:Page,control:Locator){
 for(let attempt=0;attempt<8;attempt++){
  if(await control.count()&&await control.isEnabled())return
  await advance(page)
 }
 await expect(control).toBeEnabled()
}

const actions:GameActions={
 async virusGame(page){
  const t=table(page,'virusGame'),seal=t.getByRole('button',{name:'Seal order',exact:true})
  await expect(seal).toBeDisabled()
  const step=await t.locator('[data-virus-step]').getAttribute('data-virus-step')
  await t.getByRole('group',{name:'Available orders'}).getByRole('button',{name:'Pass',exact:true}).tap()
  await seal.tap()
  await expect.poll(async()=>/Sealed: Pass/.test(await t.innerText())||await t.locator('[data-virus-step]').getAttribute('data-virus-step')!==step).toBe(true)
  return result('Pass order sealed through the private order controls','Sealed receipt or visible council step advanced','Seal order disabled before an order was selected')
 },
 async coopPuzzle(page){
  const t=table(page,'coopPuzzle'),place=t.getByRole('button',{name:'Place tile',exact:true})
  await expect(place).toBeDisabled()
  await t.getByRole('button',{name:'A1, empty',exact:true}).tap()
  await expect(place).toBeEnabled()
  await place.tap()
  await expect(t.getByRole('button',{name:/^Tile 1, \d+ squares, placed$/})).toBeVisible()
  await expect(t.locator('.relay-grid [data-tile]')).not.toHaveCount(0)
  return result('Tile 1 fitted at A1 and marked placed in the tray','Filled squares and relay turn updated','Place tile disabled without an anchor')
 },
 async rulesRace(page){
  const t=table(page,'rulesRace'),seal=t.getByRole('button',{name:'Seal my rule',exact:true})
  await expect(seal).toBeEnabled()
  const rule=await t.locator('.rr-action-row p').innerText()
  await seal.tap()
  await expect(seal).toHaveCount(0)
  await expect(t.getByRole('list',{name:'Racers'}).getByRole('listitem').filter({hasText:'Player'})).toContainText(/Sealed|Space|Jail/)
  await advance(page)
  return result('Default valid private rule sealed: '+rule,'Player roster no longer drafting; table waits or opens the exchange','Sealed rule editor removed, preventing a second submission')
 },
 async fragments(page){
  const t=table(page,'fragments'),recall=t.getByRole('region',{name:'Recall question'})
  await expect(recall).toHaveCount(0)
  const remaining=Number((await t.getByLabel('Time remaining',{exact:true}).innerText()).match(/\d+/)?.[0])
  expect(remaining).toBeGreaterThan(0)
  await page.clock.fastForward(remaining*1000+300)
  await expect(recall).toBeVisible()
  const answer=recall.getByRole('button').first(),label=await answer.innerText()
  await answer.tap()
  await advance(page,3500)
  await expect(t.getByRole('status')).toContainText(/Last answer: correct|Last question: no point/)
  return result('Recall answer accepted from the visible options: '+label,'Next question and last-answer feedback visible; correctness is not assumed','No answer controls are exposed while the exhibit is in study phase')
 },
 async secret(page){
  const t=table(page,'secret'),offer=t.getByRole('button',{name:'Offer contact',exact:true})
  await expect(offer).toBeDisabled()
  const accept=t.getByRole('button',{name:/^Accept .* from Bot/}).first()
  await localAction(page,accept)
  const name=await accept.innerText()
  await accept.tap()
  await expect(t.getByRole('region',{name:'Private notebook'}).getByRole('listitem').first()).toContainText(/Round 1.*Bot.*=/)
  return result('Accepted a bot contact offer: '+name,'A private clue was recorded in the notebook','Offer contact disabled while no contact player was selected')
 },
 async tower(page){
  const t=table(page,'tower'),column=t.getByRole('region',{name:'Word column 1',exact:true})
  const add=t.getByRole('button',{name:'Add to column 1',exact:true})
  await expect(add).toBeDisabled()
  const tile=t.getByRole('region',{name:'Letter tray'}).getByRole('button').first()
  const label=await tile.getAttribute('aria-label')
  await tile.tap()
  await add.tap()
  await expect(t.getByRole('status')).toContainText('1 / 2 edits staged')
  await t.getByRole('button',{name:'Commit turn',exact:true}).tap()
  await expect(column.getByRole('button',{name:label!,exact:true})).toBeVisible()
  await expect(t.getByRole('status')).toContainText('0 / 2 edits staged')
  return result(label+' added to column 1 and committed','Committed tile remains in column; staged edits cleared','Column add button disabled until a tile was selected')
 },
 async zoo(page){
  const t=table(page,'zoo'),seal=t.getByRole('button',{name:'Seal trail',exact:true})
  await expect(seal).toBeEnabled()
  await seal.tap()
  await expect(seal).toHaveCount(0)
  await advance(page,1800)
  await expect(t.locator('[data-zoo-phase]')).toHaveAttribute('data-zoo-phase','bid')
  await expect(t.getByRole('button',{name:'Seal bid',exact:true})).toBeDisabled()
  return result('The default ordered animal trail and public clue were sealed','Auction bid phase opened after all seats sealed trails','A bid cannot be sealed before planning the tile drops')
 },
 async scale(page){
  const t=table(page,'scale'),weigh=t.getByRole('button',{name:'Weigh minerals',exact:true})
  await expect(weigh).toBeDisabled()
  await t.getByRole('button',{name:'Add Brass to Left pan',exact:true}).tap()
  await t.getByRole('button',{name:/^Right pan, 0 of 6 placed$/}).tap()
  await t.getByRole('button',{name:'Add Jade to Right pan',exact:true}).tap()
  await weigh.tap()
  await expect(t.locator('.scale-meter strong')).toHaveText(/^1 \/ \d+ weighings$/)
  await expect(t.getByRole('status')).toContainText(/Left lighter|Balanced|Left heavier/)
  return result('One Brass versus one Jade weighing accepted','First balance reading and weighing history recorded','Weigh disabled while either pan was empty')
 },
 async grass1(page){
  const t=table(page,'grass1')
  const board=t.getByRole('group',{name:'Territory board'}),cells=board.getByRole('button')
  await localAction(page,cells.first())
  const place=t.getByRole('button',{name:'Place tile',exact:true})
  await expect(place).toBeDisabled()
  const labels=await cells.evaluateAll(nodes=>nodes.map(n=>n.getAttribute('aria-label')??''))
  const mine=labels.map((label,i)=>label.endsWith(', Player')?i:-1).filter(i=>i>=0)
  expect(mine.length).toBeGreaterThan(0)
  const width=Math.sqrt(labels.length)
  const distance=(i:number)=>Math.min(...mine.map(j=>Math.abs(i%width-j%width)+Math.abs(Math.floor(i/width)-Math.floor(j/width))))
  const candidates=labels.map((_,i)=>i).filter(i=>!mine.includes(i)).sort((a,b)=>distance(a)-distance(b))
  let selected=-1
  for(const i of candidates.slice(0,50)){
   await cells.nth(i).tap()
   if(await place.isEnabled()){selected=i;break}
  }
  expect(selected,'Visible grid should offer a legal first draft fit').toBeGreaterThanOrEqual(0)
  await place.tap()
  await expect.poll(async()=> (await cells.evaluateAll(nodes=>nodes.filter(n=>(n.getAttribute('aria-label')??'').endsWith(', Player')).length))).toBeGreaterThan(mine.length)
  return result('A legal draft tile committed beside the visible Player territory at '+labels[selected],'Owned-cell count increased and draft advanced','Place tile disabled before choosing an anchor')
 },
 async montage(page){
  const t=table(page,'montage')
  await t.getByRole('button',{name:'Start round 1',exact:true}).tap()
  const buzz=t.getByRole('button',{name:/Buzz: I saw this face/})
  await expect(buzz).toHaveAttribute('aria-disabled','true')
  await advance(page,3500)
  await expect(buzz).toHaveAttribute('aria-disabled','false')
  const portrait=await t.locator('[data-montage-frame] img').getAttribute('alt')
  await buzz.tap()
  await expect(t.locator('.montage-status')).toContainText('buzzed on a new portrait')
  await expect(t.locator('.montage-meta')).toContainText('1 /')
  await expect(buzz).toHaveAttribute('aria-disabled','true')
  return result('An intentionally premature buzz on the first visible portrait registered: '+portrait,'Incorrect-buzz feedback and one team error displayed','Buzz disabled during countdown and again after one buzz on that frame')
 },
 async equationHighLow(page){
  const t=table(page,'equationHighLow'),raise=t.getByRole('button',{name:'Raise to 1',exact:true})
  await localAction(page,raise)
  const self=t.getByRole('list',{name:'Chip stacks'}).getByRole('listitem').filter({hasText:'Player (you)'})
  const before=await self.innerText()
  await raise.tap()
  await expect.poll(()=>self.innerText()).not.toBe(before)
  await expect(self).toContainText(/\d+ in pot/)
  await expect(t.getByRole('group',{name:'Wager actions'}).getByRole('button',{name:'Fold',exact:true})).toBeDisabled()
  return result('Opening wager raised to one using the public action rail','Own stack/pot contribution changed and play passed to the next actor','Wager controls disabled after submission while another player acts')
 },
 async threeRow(page){
  const t=table(page,'threeRow'),legal=t.locator('[data-tr-move="true"]').first()
  await localAction(page,legal)
  const cell=await legal.getAttribute('data-tr-cell')
  const selected=t.locator(`[data-tr-cell="${cell}"]`)
  await selected.tap()
  await expect(selected).toHaveAttribute('data-tr-stone',/[AB]/)
  await expect(selected).toHaveAttribute('aria-disabled','true')
  return result('Seal placed in the first displayed legal empty square','The selected square now contains its Laurel or Thorn mark','Occupied square is marked aria-disabled and cannot be placed again')
 },
 async blind(page){
  const t=table(page,'blind'),cell=t.getByRole('button',{name:'Row 8, column 8, open',exact:true})
  await cell.tap()
  const placed=t.getByRole('button',{name:'Row 8, column 8, veiled',exact:true})
  await expect(placed).toBeVisible()
  await expect(placed).toBeDisabled()
  await advance(page,1200)
  await expect(t).toContainText('2 stones')
  return result('Center stone placed under the default automatic cover','Bot responded, two stones on board','Occupied center intersection disabled for subsequent placement')
 },
 async morris(page){
  const t=table(page,'morris')
  await t.getByRole('button',{name:'Point 1, open',exact:true}).tap()
  await expect(t.getByRole('button',{name:'Point 1, Player',exact:true})).toBeVisible()
  await advance(page,1200)
  await expect(t.getByRole('group',{name:'Player, 1 stone on board'})).toBeVisible()
  await expect(t.getByRole('button',{name:'Point 1, Player',exact:true})).toBeDisabled()
  return result('Player stone accepted at Point 1','Placement counter updated; bot got its turn','Occupied own point disabled during placement phase')
 },
 async hex(page){
  const t=table(page,'hex'),tiles=t.getByRole('group',{name:'Hexagon tiles'}).getByRole('button')
  const values=(await tiles.allTextContents()).map(Number)
  expect(values).toHaveLength(19)
  await expect(tiles.first()).toBeDisabled()
  await page.clock.fastForward(30_500)
  await advance(page,250)
  await expect(t.getByRole('button',{name:/value \d+/})).toHaveCount(0)
  const lock=t.getByRole('button',{name:'Lock answer',exact:true})
  for(const i of [0,1,3])await tiles.nth(i).tap()
  await expect(lock).toBeDisabled()
  await expect(t.getByRole('status')).toContainText('not a straight line')
  await t.getByRole('button',{name:'Clear selection',exact:true}).tap()
  const target=Number(await t.locator('.puzzle-target strong').innerText())
  const line=hexLines().find(indices=>indices.reduce((sum,i)=>sum+values[i],0)===target)
  expect(line,'The visible study values must contain a valid target line').toBeDefined()
  for(const i of line!)await tiles.nth(i).tap()
  await lock.tap()
  await advance(page,3500)
  await expect(t.getByText('1 correct',{exact:true})).toBeVisible()
  return result('Correct three-tile line submitted using only remembered visible values and target','Round 2 opened and the visible score is one correct','Study tiles disabled; a non-straight three-tile selection could not be locked')
 },
 async dicePoker(page){
  const t=table(page,'dicePoker'),reroll=t.getByRole('button',{name:'Reroll selected',exact:true})
  await expect(reroll).toBeDisabled()
  await t.getByRole('group',{name:'Your private dice'}).getByRole('button').first().tap()
  await t.getByRole('button',{name:'Reroll 1 die',exact:true}).tap()
  await expect(t).toContainText('Reroll used. Lock these dice.')
  await expect(t.getByRole('button',{name:/^Reroll/})).toHaveCount(0)
  await t.getByRole('button',{name:'Lock hand',exact:true}).tap()
  // If the bot already locked, locking our hand goes straight to the wager.
  await expect(t.getByRole('heading',{name:/^(Hand locked|Wager or fold)$/})).toBeVisible()
  for(let attempt=0;attempt<8&&await t.locator('[data-poker-phase]').getAttribute('data-poker-phase')==='draw';attempt++)await advance(page)
  await expect(t.locator('[data-poker-phase]')).toHaveAttribute('data-poker-phase','wager')
  return result('One selected die rerolled and the resulting private hand locked','The wager phase opened','Blank reroll disabled and reroll controls removed after the one allowed reroll')
 },
 async prisonPuzzle(page){
  const t=table(page,'prisonPuzzle'),place=t.getByRole('button',{name:'Place piece',exact:true})
  await expect(place).toBeDisabled()
  const frame=t.locator('.stained-window')
  const size=Number(await frame.getAttribute('data-size'))
  const shape=JSON.parse((await t.getByRole('button',{name:'Select piece 1',exact:true}).getAttribute('data-shape'))!) as [number,number][]
  const pins=await t.locator('.prison-glass [data-pin]').evaluateAll(nodes=>nodes.map(n=>({piece:Number(n.getAttribute('data-pin')),cell:Number(n.getAttribute('data-cell'))})))
  const pin=pins.find(p=>p.piece===0)!.cell
  let fit:{anchor:number,rotation:Rotation}|undefined
  for(const rotation of [0,1,2,3] as const){
   const cells=prisonOrient(shape,rotation,false)
   for(let anchor=0;anchor<size*size;anchor++){
    const x=anchor%size,y=Math.floor(anchor/size)
    if(cells.some(([dx,dy])=>x+dx>=size||y+dy>=size))continue
    const occupied=cells.map(([dx,dy])=>(y+dy)*size+x+dx)
    if(occupied.includes(pin)&&!pins.some(p=>p.piece!==0&&occupied.includes(p.cell))){fit={anchor,rotation};break}
   }
   if(fit)break
  }
  expect(fit,'A visible piece/pin fit must be available').toBeDefined()
  for(let turn=0;turn<fit!.rotation;turn++)await t.getByRole('button',{name:'Rotate clockwise',exact:true}).tap()
  await t.locator(`.prison-glass [data-cell="${fit!.anchor}"]`).tap()
  await expect(place).toBeEnabled()
  await place.tap()
  await expect(t.getByRole('button',{name:'Select piece 1, fitted',exact:true})).toBeVisible()
  await expect(t.locator('.prison-glass [data-owner="0"]')).toHaveCount(shape.length)
  return result('Piece 1 fitted over its matching visible pin using rendered piece geometry','Fitted-cell count and Lift piece control visible','Place piece disabled without an aimed valid fit')
 },
 async chamberUnlock(page){
  const t=table(page,'chamberUnlock'),board=t.getByRole('group',{name:'Assembly board',exact:true})
  await expect(board.locator('button:disabled').first()).toBeDisabled()
  const first=board.locator('button:not([disabled])').first()
  for(let turn=0;turn<4&&!await first.count();turn++)await t.getByRole('button',{name:'Rotate right',exact:true}).tap()
  await expect(first).toBeVisible()
  const coordinate=await first.getAttribute('aria-label')
  await first.tap()
  await expect(t.locator('.unlock-piece[data-placed="true"]')).toHaveCount(1)
  await expect(t.getByRole('button',{name:/^Lift /})).toHaveCount(1)
  return result('Selected fragment placed at the first lit legal socket: '+coordinate,'Fragment tray now offers Lift and board shows the fitted fragment','Nonfitting sockets disabled for the selected orientation')
 },
}

export const season1Actions:GameActions=Object.fromEntries(Object.entries(actions).map(([game,action])=>[game,async(page:Page)=>{
 // Freeze between deliberate inputs; advance only the visible timed phases.
 await page.clock.pauseAt(await page.evaluate(()=>Date.now())+100)
 return action(page)
}]))
