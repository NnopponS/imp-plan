import {expect,test} from '@playwright/test'
import {hexLines} from '../../src/puzzles'
import {symmetryStart} from '../../src/symmetry'
import {tableRadio,openTableSettings} from '../lobby-controls'
import {startMatch} from './start-match'

test.setTimeout(90_000)
test.use({viewport:{width:390,height:844},hasTouch:true,contextOptions:{reducedMotion:'reduce'}})

test('Hexagon reaches eight correct answers using only the two visible study boards',async({page})=>{
 await page.clock.install()
 await page.goto('./season/1/')
 await page.getByRole('button',{name:'Practice Hexagon'}).tap()
 await startMatch(page)
 const tiles=page.getByRole('group',{name:'Hexagon tiles'}).getByRole('button')
 const target=page.locator('.puzzle-target strong')
 const lock=page.getByRole('button',{name:'Lock answer',exact:true})
 let numbers:number[]=[]
 for(let round=1;round<=8;round++){
  if(round===1||round===5){
   await expect(tiles.first()).toHaveAccessibleName(/value \d+/)
   numbers=(await tiles.allTextContents()).map(Number)
   expect(numbers).toHaveLength(19)
   await page.clock.fastForward(30_500)
  }
  await expect(tiles.first()).not.toHaveAccessibleName(/value \d+/)
  await expect(lock).toBeDisabled()
  const value=Number(await target.innerText())
  const line=hexLines().find(indices=>indices.reduce((sum,i)=>sum+numbers[i],0)===value)
  expect(line).toBeDefined()
  for(const i of line!)await tiles.nth(i).tap()
  await lock.tap()
  await expect(page.getByRole('list',{name:'Score record'})).toContainText(round+' correct')
 }
 await expect(page.getByRole('region',{name:'Match record'})).toContainText('8 correct')
})

test('Symmetrical Puzzle accepts a complete diagonal layout through touch controls',async({page})=>{
 // Reproduce the test fixture separately. The player snapshot never contains the solution.
 await page.addInitScript(()=>{
  const fill=crypto.getRandomValues.bind(crypto)
  crypto.getRandomValues=array=>{
   if(array instanceof Uint32Array&&array.length===2){array[0]=37;array[1]=17;return array}
   return fill(array)
  }
 })
 const layout=symmetryStart(37,0,'diagonal')
 await page.goto('./season/3/')
 await page.getByRole('button',{name:'Practice Symmetrical Puzzle'}).tap()
 await openTableSettings(page)
 await tableRadio(page,'Mirror axis','Diagonal').click()
 await startMatch(page)
 const board=page.getByRole('region',{name:'Symmetrical Puzzle board',exact:true})
 const pieces=board.getByRole('group',{name:'Carved pieces'}).getByRole('button')
 await expect(pieces).toHaveCount(layout.solution.length)
 for(const [i,fit] of layout.solution.entries()){
  await pieces.nth(i).tap()
  for(let n=0;n<fit.rotation;n++)await board.getByRole('button',{name:'Turn',exact:true}).tap()
  await board.locator('button[data-spot="'+fit.anchor+'"]').tap()
  if(i+1<layout.solution.length)await expect(pieces.nth(i)).toHaveAccessibleName(/on board/)
 }
 const result=page.getByRole('region',{name:'Match record'})
 await expect(result).toBeVisible()
 await expect(result).not.toContainText('Time expired')
 await result.getByRole('button',{name:'Rematch'}).tap()
 await expect(pieces.first()).toHaveAccessibleName(/in tray/)
})
