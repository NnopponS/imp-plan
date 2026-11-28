import {expect,test,type Page} from '@playwright/test'
import {channelMarks,wellGlyphs,wellRoutes} from '../../src/hidden-well'
import {startMatch} from './start-match'
const well=(p:Page)=>p.getByRole('region',{name:'Hidden Well descent'})
async function inspect(page:Page){
 const w=well(page),objects=w.getByRole('group',{name:'Gallery objects'}).getByRole('button')
 await expect(objects).toHaveCount(4)
 for(let i=0;i<4;i++){
  const o=objects.nth(i)
  await o.click()
  await expect(o).toHaveAttribute('data-inspected','true')
 }
 return w.getByRole('list',{name:'Impressions'}).getByRole('listitem').allTextContents()
}
test('320px practice follows all twelve object clues, traces the canal, and recovers the virtual key',async({page,baseURL},info)=>{
 test.setTimeout(90_000);await page.setViewportSize({width:320,height:824});await page.emulateMedia({reducedMotion:'reduce'})
 await page.goto(baseURL!+'season/2/')
 await page.getByRole('button',{name:'Practice The Hidden Well',exact:true}).click()
 await startMatch(page)
 const board=well(page)
 await expect(board).toHaveAttribute('data-well-phase','0')
 await expect(board.getByRole('button',{name:'Align sigils'})).toBeDisabled()
 await board.getByRole('button',{name:'Use private hint'}).click()
 await expect(board.getByRole('note',{name:'Private hint'})).toContainText('chain')
 const clues=await inspect(page)
 const successors=new Map<string,string>()
 for(const clue of clues){const m=clue.match(/(\w+) sits immediately before (\w+)/);if(m)successors.set(m[1],m[2])}
 const path=[wellGlyphs.find(g=>![...successors.values()].includes(g))! as string]
 while(successors.has(path.at(-1)!))path.push(successors.get(path.at(-1)!)!)
 expect(path).toHaveLength(4)
 for(const g of path)await board.getByRole('button',{name:'Choose '+g,exact:true}).click()
 await board.screenshot({path:info.outputPath('well-sigils-mobile.png'),animations:'disabled'})
 await board.getByRole('button',{name:'Align sigils'}).click()
 await expect(board).toHaveAttribute('data-well-phase','1')
 const gauge=await inspect(page)
 const sum=Number(gauge.find(c=>c.includes('Level + Flow'))!.match(/= (-?\d+)/)![1])
 const diff=Number(gauge.find(c=>c.includes('Level − Flow'))!.match(/= (-?\d+)/)![1])
 await board.getByRole('spinbutton',{name:'Level'}).fill(String((sum+diff)/2))
 await board.getByRole('spinbutton',{name:'Flow'}).fill(String((sum-diff)/2))
 await board.getByRole('button',{name:'Equalize gauges'}).click()
 await expect(board).toHaveAttribute('data-well-phase','2')
 const tide=await inspect(page)
 const marks=tide.filter(s=>/three channel marks/.test(s)).flatMap(s=>s.split(': ')[1].replace('.','').split(' · ')).map(mark=>channelMarks.indexOf(mark as typeof channelMarks[number]) as 0|1|2)
 const edges=await board.locator('[data-channel-from]').evaluateAll(nodes=>nodes.map(el=>({from:Number(el.getAttribute('data-channel-from')),to:Number(el.getAttribute('data-channel-to')),mark:Number(el.getAttribute('data-channel-mark')) as 0|1|2})))
 const solutions=wellRoutes(edges,marks)
 expect(solutions).toHaveLength(1)
 for(const n of solutions[0].slice(1)){
  await board.locator('[data-well-node="'+n+'"]').click()
  await expect(board.locator('[data-well-node="'+n+'"]')).toHaveAttribute('data-on-path','true')
 }
 await board.screenshot({path:info.outputPath('well-canals-mobile.png'),animations:'disabled'})
 await board.getByRole('button',{name:'Seal canal route'}).click()
 await expect(board).toHaveAttribute('data-well-phase','3')
 await board.getByRole('button',{name:'Recover Atlas Key'}).click()
 await expect(board).toContainText('Atlas Key recovered')
 await expect(page.getByRole('region',{name:'Match record'})).toContainText('Atlas Key recovered')
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320)
 await board.screenshot({path:info.outputPath('well-atlas-key-mobile.png'),animations:'disabled'})
})
