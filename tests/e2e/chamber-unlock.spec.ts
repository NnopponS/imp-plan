import {expect,test,type Page} from '@playwright/test'
import {chamberClueAnswer,chamberFootprint,type ChamberClue} from '../../src/chamber-unlock'
import {selectedGame} from '../lobby-controls'
import {startMatch} from './start-match'

test.use({launchOptions:{args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--renderer-process-limit=2']}})
const gameName='Piece / Secret Chamber Unlock'
const table=(p:Page)=>p.getByRole('region',{name:'Secret Chamber Unlock table',exact:true})
const fit= (target:number[])=>{
 const options=Array.from({length:3},(_,piece)=>Array.from({length:100},(_,i)=>{
  const cell=Math.floor(i/4),turn=i%4,cells=chamberFootprint(piece,cell,turn)
  return {piece,cell,turn,cells}
 }).filter(p=>p.cells.length===5&&p.cells.every(c=>target.includes(c))))
 for(const a of options[0])for(const b of options[1])for(const c of options[2])if(new Set([...a.cells,...b.cells,...c.cells]).size===15)return [a,b,c]
 throw Error('No fit for the visible outline')
}
test('mobile gallery, actual fragment assembly, private number clues and unlock lead to separate Blind Gomoku practice',async({browser,baseURL},info)=>{
 test.setTimeout(75_000)
 const context=await browser.newContext({viewport:{width:320,height:710},hasTouch:true,isMobile:true,reducedMotion:'reduce'})
 try{
  const page=await context.newPage()
  await page.goto(baseURL!+'season/1/')
  const blindEntry=page.getByRole('article').filter({has:page.getByRole('heading',{name:'Blind Gomoku',exact:true})})
  await expect(blindEntry.getByRole('button',{name:'Practice Blind Gomoku',exact:true})).toBeEnabled()
  const card=page.getByRole('article').filter({has:page.getByRole('heading',{name:gameName,exact:true})})
  await expect(card.getByText('Side Challenge',{exact:true})).toBeVisible()
  const cover=card.locator('img[data-arena-art]')
  await cover.scrollIntoViewIfNeeded()
  await expect.poll(()=>cover.evaluate((e:HTMLImageElement)=>e.complete&&e.naturalWidth>0)).toBe(true)
  await card.screenshot({path:info.outputPath('chamber-unlock-cover.png')})
  await card.getByRole('button',{name:'Open '+gameName,exact:true}).tap()
  const dialog=page.getByRole('dialog',{name:gameName,exact:true})
  const example=dialog.locator('[data-real-table-preview="chamberUnlock"]')
  await expect(example.locator('.unlock-fragment')).toHaveCount(3)
  await expect(example.locator('[data-target=true]')).toHaveCount(15)
  await expect(example.locator('[data-fit=true]')).toHaveCount(0)
  await expect.poll(()=>example.locator('.unlock-fragment').first().evaluate(node=>!!node.closest('[inert]'))).toBe(true)
  await example.screenshot({path:info.outputPath('chamber-unlock-preview.png')})
  await dialog.getByRole('button',{name:'Practice '+gameName,exact:true}).tap()
  await page.getByRole('button',{name:'Start match',exact:true}).tap()
  const lesson=page.getByRole('region',{name:'How to play'})
  await expect(lesson).toHaveAttribute('data-lesson-kind','worked-example')
  await lesson.press('ArrowRight');await expect(lesson.locator('[data-unlock-example]')).toHaveAttribute('data-unlock-example','1')
  await lesson.press('End');await expect(lesson.locator('[data-unlock-example]')).toHaveAttribute('data-unlock-example','3')
  await expect(page.getByRole('timer')).toHaveCount(0)
  await lesson.screenshot({path:info.outputPath('chamber-unlock-lesson.png')})
  await page.getByRole('dialog').getByRole('button',{name:'Enter match',exact:true}).tap()
  const stage=table(page)
  await expect(stage).toHaveAttribute('data-unlock-phase','assemble',{timeout:15_000})
  await expect(stage.getByRole('timer',{name:'Chamber time remaining'})).toBeVisible()
  await expect(stage.getByRole('button',{name:'Enter Blind Gomoku practice'})).toHaveCount(0)
  await expect(stage.locator('[data-void]')).toHaveCount(10)
  await expect(stage.locator('[data-void]').first()).toHaveCSS('background-color','rgb(36, 32, 45)')
  await expect(stage.locator('button[data-target=true]:not([data-fit])').first()).toHaveCSS('background-color','rgb(81, 69, 87)')
  await stage.screenshot({path:info.outputPath('chamber-unlock-assembly.png')})
  const target=await stage.locator('[data-target=true]').evaluateAll(cells=>cells.map(cell=>Number((cell as HTMLElement).dataset.cell)))
  const steps=fit(target)
  const names=['Crown','Bridge','Latch']
  for(const {piece,turn,cell} of steps){
   const pieceButton=stage.getByRole('button',{name:'Choose '+names[piece],exact:true})
   await pieceButton.tap()
   await expect(pieceButton).toHaveAttribute('aria-pressed','true')
   const current=Number(await pieceButton.getAttribute('data-turn'))
   for(let t=0;t<(turn+4-current)%4;t++)await stage.getByRole('button',{name:'Rotate right',exact:true}).tap()
   const pin=stage.locator('button[data-cell="'+cell+'"]')
   await expect(pin).toBeEnabled()
   await pin.tap()
   if(piece===0){
    await expect(pin).toHaveCSS('background-color','rgb(195, 154, 97)')
    const lift=stage.getByRole('button',{name:'Lift Crown',exact:true})
    await lift.tap()
    await expect(pin).toBeEnabled()
    await pin.tap()
   }
  }
  await expect(stage).toHaveAttribute('data-unlock-phase','clues')
  const clues=stage.getByRole('list',{name:'Number clue tokens'})
  await expect(clues.locator('[data-unlock-token]')).toHaveCount(4)
  await stage.screenshot({path:info.outputPath('chamber-unlock-tokens.png')})
  const tokens=await clues.locator('[data-unlock-token]').evaluateAll(els=>els.map(el=>{
   const {op,a,b}=(el as HTMLElement).dataset
   return {op,a:Number(a),b:Number(b)}
  })) as ChamberClue[]
  const code=tokens.map(chamberClueAnswer).join('')
  await stage.getByRole('button',{name:'Continue to lock',exact:true}).tap()
  await expect(stage).toHaveAttribute('data-unlock-phase','lock')
  const input=stage.getByLabel('Four-digit code',{exact:true})
  await input.fill(code==='1111'?'9999':'1111')
  await stage.getByRole('button',{name:'Unlock',exact:true}).tap()
  await expect(stage.getByRole('status')).toContainText('Wrong code. Ten seconds removed.')
  const keypad=stage.getByRole('group',{name:'Numeric keypad',exact:true})
  for(const digit of code)await keypad.getByRole('button',{name:digit,exact:true}).tap()
  await expect(input).toHaveValue(code)
  await stage.screenshot({path:info.outputPath('chamber-unlock-lock.png')})
  await stage.getByRole('button',{name:'Unlock',exact:true}).tap()
  await expect(stage).toHaveAttribute('data-unlock-phase','opened')
  await expect(stage.getByRole('timer')).toHaveCount(0)
  await expect(page.getByRole('region',{name:'Match record'})).toBeVisible()
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320)
  await stage.screenshot({path:info.outputPath('chamber-unlock-open.png')})
  await stage.getByRole('button',{name:'Enter Blind Gomoku practice',exact:true}).tap()
  await expect(selectedGame(page,'blind')).toBeVisible()
  await startMatch(page)
  await expect(page.locator('.room[data-game="blind"] .chamber-grid')).toBeVisible({timeout:15_000})
  await page.screenshot({path:info.outputPath('chamber-unlock-to-blind.png')})
 }finally{await context.close()}
})
