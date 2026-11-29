import {expect,type Page} from '@playwright/test'
import type {GameActions,ActionResult} from './action-types'
import {pyramidChoices,pyramidFraction,fractionLabel} from '../../src/pyramid'

const region=(p:Page,name:string)=>p.getByRole('region',{name,exact:true})
const result=(accepted:string,nextPhase:string,disallowed='Not exercised in this production sweep; see mapped engine tests'):ActionResult=>({accepted,nextPhase,disallowed})

export const season2Actions:GameActions={
 crookedCops:async p=>{
  const t=region(p,'Crooked Cops table')
  await expect(t.locator('[data-covert], [data-cache]')).toHaveCount(0)
  await t.getByRole('button',{name:'Open private dossier',exact:true}).tap()
  // The shared route phase may still belong to a bot thief while this seat is
  // a patrol officer. Wait for this player's actual legal control.
  const action=t.getByRole('button',{name:/^(Seal stay|Attempt arrest here)$/}).first()
  await expect(action).toBeVisible()
  const phase=(await action.innerText())==='Seal stay'?'route':'patrol'
  await action.tap()
  await p.clock.fastForward(1800)
  await expect(t).not.toHaveAttribute('data-cops-phase',phase!)
  return result('Opened own private dossier and sealed a legal stay/arrest','Advanced from '+phase+' to '+await t.getAttribute('data-cops-phase'),'Covered dossier contains no covert/cache nodes before opening')
 },
 remove:async p=>{
  const discard=p.getByRole('button',{name:/^Discard \d+, card 1/})
  await discard.press('Enter')
  await p.clock.fastForward(1200)
  await p.clock.fastForward(3500)
  await expect(p.getByText('Round 2 / 8',{exact:true})).toBeVisible()
  return result('Discarded first private card using Enter','Round 2 after simultaneous bot submissions')
 },
 unknown:async p=>{
  const t=p.locator('.room[data-playing] [data-unknown-table]')
  const cube=t.locator('[data-unknown-cube="1"]')
  const before=await cube.getAttribute('data-cell')
  await t.locator('[data-roll]:enabled').first().press('Enter')
  await expect(cube).not.toHaveAttribute('data-cell',before!)
  await expect(t.locator('.unknown-observation')).toContainText('rolled')
  return result('Rolled own cube in a legal direction','Visible cube position and observation changed')
 },
 auction:async p=>{
  const input=p.getByRole('spinbutton',{name:'Bid (seconds)',exact:true})
  await input.fill('1')
  await p.getByRole('button',{name:'Lock bid',exact:true}).press('Enter')
  await p.clock.fastForward(1200)
  await p.clock.fastForward(3500)
  await expect(p.getByText('Sealed round 2 / 8',{exact:true})).toBeVisible()
  return result('Locked one second in sealed-bid fan mode','Second auction; first bid resolved')
 },
 halloweenMonster:async p=>{
  const t=region(p,'Halloween Monster battlefield')
  await t.getByRole('button',{name:'Lock alliance',exact:true}).tap()
  await p.clock.fastForward(1800)
  const phase=await t.getAttribute('data-monster-phase')
  expect(phase).not.toBe('alliance')
  for(let i=0;i<5&&await t.getAttribute('data-monster-phase')!=='attack';i++)await p.clock.fastForward(16000)
  await expect(t).toHaveAttribute('data-monster-phase','attack')
  await t.locator('[data-monster-lane]').first().tap()
  const weapon=t.getByRole('group',{name:'Weapon cards'}).getByRole('button',{name:/^Moonblade/})
  if(await weapon.isEnabled())await weapon.tap()
  await t.getByRole('button',{name:'Seal attack',exact:true}).tap()
  await p.clock.fastForward(1300)
  return result('Locked alliance, chose a monster and sealed an attack','Attack accepted; ongoing battlefield phase '+await t.getAttribute('data-monster-phase'))
 },
 sniperHoldem:async p=>{
  const t=region(p,'Sniper Hold’em table')
  const before=await t.getAttribute('data-sniper-step')
  const action=t.getByRole('button',{name:/^(Check|Call [123])$/}).first()
  await expect(action).toBeEnabled()
  await action.press('Enter')
  await p.clock.fastForward(1200)
  await expect(t).not.toHaveAttribute('data-sniper-step',before!)
  return result('Checked/called through the visible action button','Public betting step advanced')
 },
 treasureIsland:async p=>{
  const t=p.locator('.room[data-playing] .island-table')
  await t.getByRole('button',{name:'Raise your bid',exact:true}).tap()
  await t.getByRole('button',{name:'Seal bid',exact:true}).tap()
  await expect(t.locator('.island-kicker').first()).toHaveText('SEALED LOT 2 / 2')
  await t.getByRole('button',{name:'Seal bid',exact:true}).tap()
  await expect(t).toHaveAttribute('data-island-phase','explore')
  const controls=t.getByRole('group',{name:'Rotate and lay selected arrow'})
  await controls.getByRole('button',{name:'North',exact:true}).tap()
  await t.getByRole('button',{name:'Undo arrow',exact:true}).tap()
  await expect(t.getByRole('button',{name:'Seal route',exact:true})).toBeDisabled()
  await controls.getByRole('button',{name:'North',exact:true}).tap()
  await t.getByRole('button',{name:'Seal route',exact:true}).tap()
  await expect(t.locator('.island-notebook')).toContainText('E4')
  return result('Bid on two arrows, laid North from E5 and sealed route','Private E4 dig entry recorded','Empty route cannot be sealed after Undo')
 },
 tripleDice:async p=>{
  const t=region(p,'Triple Dice table'),seal=t.getByRole('button',{name:'Seal three dice',exact:true})
  await expect(seal).toBeDisabled()
  for(const i of [0,1,3])await t.locator(`[data-dice-slot="${i}"]`).tap()
  await t.getByRole('button',{name:/^Low\b/i}).tap()
  await seal.press('Enter')
  await p.clock.fastForward(1000)
  await expect(t.locator('[data-dice-phase]')).toHaveAttribute('data-dice-phase','review')
  await expect(t.getByRole('list',{name:'Round settlement'}).getByRole('listitem')).toHaveCount(2)
  return result('Selected three dice and Low forecast, sealed by keyboard','Two-seat round settlement','Incomplete selection cannot be sealed')
 },
 mancala:async p=>{
  const pits=p.getByRole('group',{name:'Mancala pits'})
  for(let i=0;i<4;i++){
   await pits.locator('button:enabled').first().tap()
   await p.getByRole('button',{name:'Place stone',exact:true}).tap()
   await p.clock.fastForward(900)
  }
  await expect(p.getByText('Sowing round 1 / 12',{exact:true})).toBeVisible()
  await pits.locator('button:enabled').first().press('Enter')
  await expect(p.getByText(/Last stone:.*pit/)).toBeVisible()
  await p.getByRole('button',{name:'Sow selected pit',exact:true}).press('Enter')
  await expect(p.getByText(/Last landing: pit/)).toBeVisible()
  return result('Placed four setup stones and sowed a legal pit','Sowing stage and last-landing feedback')
 },
 wallGo:async p=>{
  const t=region(p,'Wall Go territory board')
  await t.getByRole('button',{name:/^A1\b/}).press('Enter')
  await t.getByRole('button',{name:'East edge A1 to B1',exact:true}).press('Enter')
  await expect(t.locator('[data-wall-go="placed"]').first()).toBeVisible()
  await p.clock.fastForward(1000)
  return result('Stayed at A1 and placed its east wall using keyboard','Placed wall is visible; bot turn follows')
 },
 doubtBet:async p=>{
  const t=region(p,'Doubt and Bet table')
  await t.getByRole('button',{name:'Declare claim',exact:true}).tap()
  await p.clock.fastForward(1000)
  await expect(t).not.toHaveAttribute('data-db-phase','open')
  return result('Declared default valid public claim','Opponent response / phase '+await t.getAttribute('data-db-phase'))
 },
 pyramid:async p=>{
  const t=region(p,'Equation pyramid instrument'),tiles=t.getByRole('group',{name:'Pyramid tiles'}).getByRole('button')
  const values=await tiles.evaluateAll(nodes=>nodes.map(n=>Number(n.getAttribute('data-value'))))
  const target=(await p.locator('[data-target]').textContent())!
  let solution:{order:number[],a:number,b:number,right:boolean}|undefined
  search:for(const [a,b,c] of pyramidChoices)for(const order of [[a,b,c],[a,c,b],[b,a,c],[b,c,a],[c,a,b],[c,b,a]])
   for(let x=0;x<4;x++)for(let y=0;y<4;y++)for(const right of [false,true]){
    const value=pyramidFraction(order.map(i=>values[i]),x,y,right)
    if(value&&fractionLabel(value)===target){solution={order,a:x,b:y,right};break search}
   }
  expect(solution,'Visible puzzle must have a solution').toBeTruthy()
  await expect(p.getByRole('button',{name:'Lock answer',exact:true})).toBeDisabled()
  for(const i of solution!.order)await tiles.nth(i).press('Enter')
  const operators=['Add','Subtract','Multiply','Divide']
  await t.getByRole('radiogroup',{name:'First operator'}).getByRole('radio',{name:operators[solution!.a],exact:true}).tap()
  await t.getByRole('radiogroup',{name:'Second operator'}).getByRole('radio',{name:operators[solution!.b],exact:true}).tap()
  await t.getByRole('radiogroup',{name:'Grouping'}).getByRole('radio',{name:solution!.right?'Group last two tiles':'Group first two tiles',exact:true}).tap()
  await p.getByRole('button',{name:'Lock answer',exact:true}).tap()
  await p.clock.fastForward(3500)
  await expect(p.getByText('Puzzle 2 / 8',{exact:true})).toBeVisible()
  return result('Solved visible first pyramid using exhaustive arithmetic reasoning and normal controls','Puzzle 2; first correct answer scored','Incomplete expression cannot be locked')
 },
 bigSmall:async p=>{
  const t=region(p,'Big Small table')
  const ref=Number(await t.locator('[data-bs-reference]').getAttribute('data-bs-reference'))
  const available=await t.locator('[data-bs-card]').evaluateAll(cards=>cards.map(el=>Number(el.getAttribute('data-bs-card'))))
  const value=available.find(n=>n!==ref)!
  await t.getByRole('button',{name:'Card '+value,exact:true}).press('Enter')
  await t.getByRole('button',{name:value>ref?'Big':'Small',exact:true}).press('Enter')
  await t.getByRole('button',{name:'Seal card',exact:true}).press('Enter')
  await p.clock.fastForward(1000)
  await expect(t).toHaveAttribute('data-bs-phase','reveal')
  await expect(t.locator('[data-bs-revealed]')).toHaveAttribute('data-bs-revealed',String(value))
  return result('Selected own card, called its relationship and sealed','Bot prediction resolved and chosen card revealed')
 },
 bagh:async p=>{
  const cell=p.getByRole('button',{name:'Row 2, column 3, open',exact:true})
  await cell.press('Enter')
  await expect(p.getByRole('button',{name:'Row 2, column 3, goat',exact:true})).toBeVisible()
  await p.clock.fastForward(1000)
  return result('Placed goat at row 2 column 3 using Enter','Goat remains on board and bot tiger responds')
 },
 questionTruth:async p=>{
  const t=region(p,'Question and Truth table')
  await expect(t.getByRole('button',{name:'Seal my line',exact:true})).toBeDisabled()
  for(const label of ['A','2','3','4','5','6','7','8'])await t.getByRole('button',{name:'Add '+label+' of Clubs',exact:true}).tap()
  await t.getByRole('button',{name:'Seal my line',exact:true}).tap()
  await p.clock.fastForward(1000)
  await expect(t).toHaveAttribute('data-qt-phase','bid')
  return result('Selected eight distinct cards and sealed private sequence','Auction bid phase','Cannot seal an incomplete line')
 },
 knight:async p=>{
  const t=p.getByRole('group',{name:'Knight’s Tour board',exact:true})
  const move=t.getByRole('button',{name:/, legal move$/}).first()
  await move.press('Enter')
  await expect(p.getByText(/2 \/ 25 visited/)).toBeVisible()
  await p.getByRole('button',{name:'Undo step',exact:true}).tap()
  await expect(p.getByText(/1 \/ 25 visited/)).toBeVisible()
  await t.getByRole('button',{name:/, legal move$/}).first().press('Enter')
  await expect(p.getByText(/2 \/ 25 visited/)).toBeVisible()
  return result('Keyboard knight L-move, undo, then a second legal move','Visited counter updates and legal destinations change','Only marked legal-move controls used; other destinations not submitted')
 },
 hiddenWell:async p=>{
  const t=region(p,'Hidden Well descent')
  await expect(t.getByRole('button',{name:'Align sigils',exact:true})).toBeDisabled()
  const objects=t.getByRole('group',{name:'Gallery objects'}).getByRole('button')
  for(let i=0;i<4;i++)await objects.nth(i).tap()
  const clues=await t.getByRole('list',{name:'Impressions'}).getByRole('listitem').allTextContents()
  const links=new Map<string,string>()
  for(const clue of clues){const m=clue.match(/(\w+) sits immediately before (\w+)/);if(m)links.set(m[1],m[2])}
  const first=[...links.keys()].find(key=>![...links.values()].includes(key))!
  const route=[first]
  while(links.has(route.at(-1)!))route.push(links.get(route.at(-1)!)!)
  expect(route).toHaveLength(4)
  for(const name of route)await t.getByRole('button',{name:'Choose '+name,exact:true}).tap()
  await t.getByRole('button',{name:'Align sigils',exact:true}).press('Enter')
  await expect(t).toHaveAttribute('data-well-phase','1')
  return result('Inspected visible objects and solved their order using the stated before relations','Gauge chapter unlocked','Incomplete sigil chain cannot be submitted')
 },
}
