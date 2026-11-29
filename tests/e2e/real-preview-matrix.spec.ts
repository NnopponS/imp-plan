import {expect,test} from '@playwright/test'
import catalog from '../../src/catalog.json' with {type:'json'}
import {startMatch} from './start-match'

test.use({launchOptions:{args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--renderer-process-limit=2']}})
const tableObjects:Record<string,string>={
 gemMarket:'.gem-ring',
 zoo:'[data-zoo-grid]',
 virusGame:'.virus-ring',rulesRace:'.rr-emblem svg',chamberUnlock:'.unlock-fragment',hiddenWell:'.well-scene',questionTruth:'.qt-line',mysteryMarket:'.mk-spark',eitherOr:'.either-options',prisonPuzzle:'.prison-glass',secretVault:'.vault-scene',
 sigilDeduction:'.sigil-folio',halloweenMonster:'.monster-lanes',crookedCops:'.cc-map',sniperHoldem:'[data-sniper-card=face]',cardJanggi:'[data-janggi-grid]',dicePoker:'[data-poker-face]',treasureIsland:'[data-island-map]',hitStay:'[data-hit-card=face]',piggyBank:'.piggy-rack .piggy-figure',equationTower:'[data-equation-block="0"]',doubtBet:'.db-card-art',unknown:'[data-unknown-mosaic]',coopPuzzle:'.relay-grid',fragments:'.gallery-scene svg',secret:'[data-pact=secret]',tower:'.tower-game',
 scale:'.scale-stage',grass1:'.grass-grid',montage:'.montage-board',equationHighLow:'.eh-rack',threeRow:'.tr-bench',
 blind:'.chamber-grid',morris:'.morris-surface',hex:'.hex-instrument',remove:'.remove-one',
 auction:'.sealed-dial',tripleDice:'.td-board',mancala:'[data-mancala-bowl]',wallGo:'.wall-go',
 pyramid:'.pyramid-game',bigSmall:'.bs-card-face',bagh:'.bagh-stage',knight:'.knight-board',
 cubes:'.puzzle-visual',rectangles:'.rect-chart',grass3:'.grass-grid',memoryPoker:'.memory-cabinet',
 auctionBingo:'.ab-card',hiddenWord:'.hw-board',heavy13:'.h13-stands',wallGo2:'.wall-go2',gradation:'.grad-board',
 piece:'.piece-workshop',spot:'.spot-game',codeLock:'.code-palette',fence:'.fence-game',symmetry:'.mirror-bench',
 flags:'.fa-atlas',exile:'.rect-chart',divine:'.divine',point:'.board.gomoku',colorLink:'.color-link',equations:'.equation-operators',
}

function paintedObject(el:Element){
 const css=getComputedStyle(el)
 if(!el.isConnected||!css.color||!css.backgroundColor||!el.getClientRects().length)return null
 return [el.localName,css.color,css.backgroundColor,...(el instanceof SVGElement?[el.getAttribute('viewBox')]:[])]
}

for(const season of [1,2,3]){
 const games=catalog.filter(r=>r.season===season&&r.game)
 const batchSize=5
 for(let offset=0;offset<games.length;offset+=batchSize){
  const batch=games.slice(offset,offset+batchSize)
  test('Season '+season+' previews match live table art: '+batch.map(row=>row.title).join(', '),async({page},info)=>{
  test.setTimeout(85_000)
  await page.setViewportSize({width:390,height:844})
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto('./season/'+season+'/')
  for(const [index,row] of batch.entries())await test.step(row.title,async()=>{
   const game=row.game!,object=tableObjects[game]
   expect(object).toBeTruthy()
   const card=page.locator('#practice-gallery-'+game).locator('xpath=ancestor::article')
   await card.locator('.game-cover-hit').click()
   const preview=page.locator('[data-real-table-preview="'+game+'"]')
   const sample=preview.locator('[data-rendered-table="'+game+'"]')
   const piece=sample.locator(object).first()
   await expect(piece).toBeVisible()
   expect(await sample.evaluate(node=>!!node.closest('[inert]'))).toBeTruthy()
   expect(await page.locator('.room[data-playing]:not([inert])').count()).toBe(0)
   let appearance:ReturnType<typeof paintedObject>=null
   await expect.poll(async()=>{
    appearance=await piece.evaluate(paintedObject)
    return appearance!==null
   },{message:game+' preview must expose a painted object'}).toBe(true)
   if(['mancala','codeLock','coopPuzzle'].includes(game))await preview.screenshot({path:info.outputPath(game+'-preview.png')})
   await page.getByRole('dialog').getByRole('button',{name:/^Practice /}).click()
   await startMatch(page)
   const live=page.locator('.room[data-playing]:not([inert]) [data-rendered-table="'+game+'"]').locator(object).first()
   await expect(live).toBeVisible()
   // Host-driven updates can replace an individual object between attaching
   // and sampling it. Compare exact ink once the current object has CSS.
   await expect.poll(()=>live.evaluate(paintedObject),{
    message:game+' must have the same painted object and ink',
   }).toEqual(appearance)
   if(['mancala','codeLock','coopPuzzle'].includes(game))await live.screenshot({path:info.outputPath(game+'-played.png')})
   expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(390)
   if(index<batch.length-1)await page.getByRole('button',{name:'Leave room',exact:true}).click()
  })
  })
 }
}
