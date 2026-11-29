import {expect,test,type Page} from '@playwright/test'
import {mkdir,writeFile} from 'node:fs/promises'

const stage=process.env.QA_HEADING_STAGE??'after'
const fixed=stage==='after'
const directory=`docs/audit/evidence/independent/heading-${stage}`
type Record={name:string,stage:string,steps:string[],observations:{[key:string]:unknown}}
type LessonInputWindow=Window&{__qaLessonInput?:{phase:string,events:Array<{type:string,phase:string,trusted:boolean,target:string|null,pointerType?:string,x?:number,y?:number}>}}

async function enter(page:Page,title:string,record:Record){
 await page.getByRole('link',{name:'Browse games',exact:true}).tap()
 await page.getByRole('searchbox',{name:'Find playable games'}).fill(title)
 await page.getByRole('button',{name:'Practice '+title,exact:true}).tap()
 await expect(page.getByRole('heading',{name:'Practice lobby',exact:true})).toBeVisible()
 await page.getByRole('button',{name:'Start match',exact:true}).tap()
 await page.getByRole('button',{name:'Enter match',exact:true}).tap()
 await page.clock.fastForward(3500)
 record.steps.push('Homepage → Browse games → title search → Practice → Start match → Enter match; count-in accelerated 3.5 seconds')
}

async function captureAndRestart(page:Page,title:string,game:'knight'|'fence',slug:string,label:string,record:Record){
 const table=page.locator(`[data-rendered-table="${game}"]`)
 const heading=table.locator(':scope > h2')
 const card=table.getByRole('article',{name:'Result card',exact:true})
 await expect(heading).toHaveCount(1)
 await expect(card).toBeVisible()
 await expect(card.locator('.result-card-headline')).toHaveText(label)
 await expect(heading).toHaveText(fixed?label:game==='knight'?'Player wins':'Practice complete')
 if(fixed){
  await expect(table).not.toContainText('Player wins')
  await expect(page.getByRole('heading',{name:'Player wins',exact:true})).toHaveCount(0)
 }
 record.observations.heading=await heading.innerText()
 record.observations.resultCard=await card.innerText()
 record.observations.fullMatchTable=await table.innerText()
 await table.screenshot({path:`${directory}/${slug}-whole-table-portrait.png`})
 await page.setViewportSize({width:568,height:320})
 await expect(heading).toHaveText(fixed?label:game==='knight'?'Player wins':'Practice complete')
 await table.screenshot({path:`${directory}/${slug}-whole-table-landscape.png`})
 record.observations.landscapeDocumentWidth=await page.evaluate(()=>document.documentElement.scrollWidth)
 expect(record.observations.landscapeDocumentWidth).toBeLessThanOrEqual(568)
 await page.setViewportSize({width:320,height:568})
 record.steps.push('Recorded the match h2, result card and complete table in 320×568 portrait and 568×320 landscape')
 await page.getByRole('button',{name:'Rematch',exact:true}).tap()
 await page.clock.fastForward(3500)
 await expect(page.getByRole('article',{name:'Result card',exact:true})).toHaveCount(0)
 if(game==='knight')await expect(page.getByRole('button',{name:/, knight, step 1$/})).toBeVisible()
 else await expect(page.getByRole('region',{name:'Loop Fence board',exact:true}).locator('[data-mark="1"]')).toHaveCount(0)
 await page.getByRole('button',{name:'Leave room',exact:true}).tap()
 await expect(page.getByRole('button',{name:'Practice '+title,exact:true})).toBeFocused()
 record.steps.push('Rematch → fresh active board without previous result → Leave room → originating Practice control focused')
 await writeFile(`${directory}/${slug}.json`,JSON.stringify(record,null,2)+'\n')
}

test.beforeEach(async({page,context})=>{
 await mkdir(directory,{recursive:true})
 await context.route('**/*',route=>new URL(route.request().url()).hostname==='127.0.0.1'?route.continue():route.abort())
 await page.clock.install({time:new Date('2026-11-29T03:00:00Z')})
 await page.addInitScript(()=>{
  let state=20261129
  const random=()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296}
  Math.random=random
  Object.defineProperty(crypto,'getRandomValues',{value:<T extends ArrayBufferView>(a:T)=>{
   const bytes=new Uint8Array(a.buffer,a.byteOffset,a.byteLength)
   for(let i=0;i<bytes.length;i++)bytes[i]=Math.floor(random()*256)
   return a
  }})
 })
 await page.goto('./')
})

test('independent whole-table solo Knight native timeout heading',async({page})=>{
 const record:Record={name:'Incomplete solo Knight full result table',stage,steps:[],observations:{}}
 await enter(page,'Knight’s Tour',record)
 await page.getByRole('button',{name:/, legal move$/}).first().tap()
 await page.getByRole('button',{name:/, legal move$/}).first().tap()
 await page.getByRole('button',{name:'Undo step',exact:true}).tap()
 record.observations.partialBoard=await page.locator('[data-rendered-table="knight"]').innerText()
 record.steps.push('Two visible legal landings → Undo; incomplete current and best paths recorded')
 await page.clock.fastForward(190_000)
 record.steps.push('Accelerated the native three-minute clock to an incomplete result; no optional match cap')
 await captureAndRestart(page,'Knight’s Tour','knight','knight-incomplete','Time expired · tour incomplete',record)
})

test('independent whole-table solo Fence native timeout heading',async({page})=>{
 const record:Record={name:'Incomplete solo Fence full result table',stage,steps:[],observations:{}}
 await enter(page,'Loop Fence Puzzle',record)
 const edge=page.getByRole('region',{name:'Loop Fence board',exact:true}).locator('button[data-edge="0"]')
 await edge.tap();await expect(edge).toHaveAttribute('data-mark','1')
 record.steps.push('Tapped one ordinary edge control; accepted line leaves the loop incomplete')
 await page.clock.fastForward(250_000)
 record.steps.push('Accelerated the native four-minute clock to an incomplete result; no optional match cap')
 await captureAndRestart(page,'Loop Fence Puzzle','fence','fence-incomplete','Time expired · loop incomplete',record)
})

test('independent whole-table completed solo Knight heading',async({page})=>{
 const record:Record={name:'Solved solo Knight full result table',stage,steps:[],observations:{}}
 await enter(page,'Knight’s Tour',record)
 const current=page.getByRole('button',{name:/, knight, step 1$/})
 await expect(current).toBeVisible()
 const name=await current.getAttribute('aria-label')
 const match=name!.match(/^([A-E])([1-5]),/)
 expect(match).not.toBeNull()
 const origin=(Number(match![2])-1)*5+match![1].charCodeAt(0)-65
 const hops=[[1,2],[2,1],[2,-1],[1,-2],[-1,-2],[-2,-1],[-2,1],[-1,2]]
 const adjacent=Array.from({length:25},(_,cell)=>hops.flatMap(([dx,dy])=>{
  const x=cell%5+dx,y=Math.floor(cell/5)+dy
  return x>=0&&x<5&&y>=0&&y<5?[y*5+x]:[]
 }))
 const visited=new Set([origin]),path=[origin]
 function solve(cell:number):boolean{
  if(path.length===25)return true
  const options=adjacent[cell].filter(next=>!visited.has(next)).sort((a,b)=>adjacent[a].filter(n=>!visited.has(n)).length-adjacent[b].filter(n=>!visited.has(n)).length)
  for(const next of options){visited.add(next);path.push(next);if(solve(next))return true;path.pop();visited.delete(next)}
  return false
 }
 expect(solve(origin)).toBe(true)
 for(const cell of path.slice(1)){
  const target=String.fromCharCode(65+cell%5)+(Math.floor(cell/5)+1)
  await page.getByRole('button',{name:target+', legal move',exact:true}).tap()
  record.steps.push('Tapped visible legal landing '+target)
 }
 record.observations.route=path
 record.observations.method='Graph search from only the visible start and public knight movement rules; all 24 moves use ordinary controls. No generated private tour, reducer state or hidden answer is read.'
 await captureAndRestart(page,'Knight’s Tour','knight','knight-solved','Tour complete',record)
})

test('independent lesson marks after a pan and without a compatibility click',async({page,context})=>{
 const record:Record={name:'Bagh Chal lesson marks and playable entry',stage,steps:[],observations:{}}
 await page.getByRole('link',{name:'Browse games',exact:true}).tap()
 await page.getByRole('searchbox',{name:'Find playable games'}).fill('Bagh Chal')
 await page.getByRole('button',{name:'Practice Bagh Chal',exact:true}).tap()
 await page.getByRole('button',{name:'Start match',exact:true}).tap()
 const dialog=page.getByRole('dialog')
 const reader=dialog.getByRole('region',{name:'How to play',exact:true})
 const first=dialog.getByRole('button',{name:/^Go to lesson page 1:/})
 const fourth=dialog.getByRole('button',{name:/^Go to lesson page 4:/})
 await expect(dialog.getByRole('heading',{name:'Four corners',exact:true})).toBeVisible()
 await page.evaluate(()=>{
  const capture={phase:'passive-post-pan',events:[] as NonNullable<LessonInputWindow['__qaLessonInput']>['events']}
  ;(window as LessonInputWindow).__qaLessonInput=capture
  const marks=document.querySelector('.brief-marks')!
  for(const type of ['pointerdown','pointerup','pointercancel','click'])marks.addEventListener(type,event=>{
   const target=event.target instanceof Element?event.target.closest('button')?.getAttribute('aria-label')??null:null
   capture.events.push({type,phase:capture.phase,trusted:event.isTrusted,target,
    ...(event instanceof PointerEvent?{pointerType:event.pointerType,x:event.clientX,y:event.clientY}:{})})
  },{capture:true,passive:true})
 })
 const cdp=await context.newCDPSession(page)
 async function drag(x:number,y:number,dx:number,dy:number){
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]})
  for(let i=1;i<=5;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx*i/5,y:y+dy*i/5}]})
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 }
 const scene=await dialog.locator('.brief-theater-scene').boundingBox()
 expect(scene).not.toBeNull()
 const x=Math.round(scene!.x+scene!.width*.45),y=Math.round(scene!.y+scene!.height*.55)
 await drag(x,y,76,3)
 await expect(dialog.getByRole('heading',{name:'Place a goat',exact:true})).toBeVisible()
 await drag(x,y,-76,3)
 await expect(dialog.getByRole('heading',{name:'Four corners',exact:true})).toBeVisible()
 await drag(x,y,2,-60)
 await expect(dialog.getByRole('heading',{name:'Four corners',exact:true})).toBeVisible()
 await fourth.tap()
 if(fixed)await expect(dialog.getByRole('heading',{name:'Jump to capture',exact:true})).toBeVisible()
 else await page.clock.runFor(100)
 record.observations.passivePostPan={
  method:'Trusted touch pan right, pan left, vertical pan, then ordinary page-four tap. Passive event listeners only; no forced click suppression.',
  selected:await reader.locator('.brief-live h3').innerText(),
  events:await page.evaluate(()=>(window as LessonInputWindow).__qaLessonInput!.events.filter(e=>e.phase==='passive-post-pan')),
  interpretation:fixed?'The post-pan tap must select page four.':'The unchanged before build may accept this individual tap; that does not disprove the independently recorded intermittent failure.'
 }
 await dialog.screenshot({path:`${directory}/lesson-passive-post-pan-portrait.png`})
 record.steps.push('Homepage → Browse games → Bagh Chal practice → Start match → swipe right/left → vertical pan → ordinary page-four tap, with only passive event observation')

 await first.press('Enter')
 await expect(dialog.getByRole('heading',{name:'Four corners',exact:true})).toBeVisible()
 await page.evaluate(()=>{
  ;(window as LessonInputWindow).__qaLessonInput!.phase='deliberately-suppressed-click'
  document.querySelector('.brief-marks')!.addEventListener('touchend',event=>event.preventDefault(),{passive:false})
 })
 await dialog.getByRole('button',{name:/^Go to lesson page 3:/}).tap()
 await expect(dialog.getByRole('heading',{name:fixed?'Step along a line':'Four corners',exact:true})).toBeVisible()
 const suppressed=await page.evaluate(()=>(window as LessonInputWindow).__qaLessonInput!.events.filter(e=>e.phase==='deliberately-suppressed-click'))
 expect(suppressed.filter(e=>e.type==='click')).toHaveLength(0)
 expect(suppressed.some(e=>e.type==='pointerdown'&&e.trusted&&e.pointerType==='touch')).toBe(true)
 expect(suppressed.some(e=>e.type==='pointerup'&&e.trusted&&e.pointerType==='touch')).toBe(true)
 record.observations.deliberatelySuppressedClick={
  method:'The test cancels touchend default on the page marks to suppress the compatibility click. Pointer input remains browser-generated. No component state is injected.',
  selected:await reader.locator('.brief-live h3').innerText(),events:suppressed,
  expected:fixed?'Page three selected on the deliberate pointer-up.':'Page three is not selected because the before build requires a click.'
 }
 await dialog.screenshot({path:`${directory}/lesson-suppressed-click-portrait.png`})
 record.steps.push('Keyboard Enter returns to page one → deliberately cancel touchend default → ordinary tap on page three → compare selection with zero click events')

 await first.press('Enter')
 await expect(dialog.getByRole('heading',{name:'Four corners',exact:true})).toBeVisible()
 const second=dialog.getByRole('button',{name:/^Go to lesson page 2:/})
 await second.scrollIntoViewIfNeeded()
 const mark=await second.boundingBox()
 expect(mark).not.toBeNull()
 await drag(mark!.x+mark!.width/2,mark!.y+mark!.height/2,0,-48)
 await expect(dialog.getByRole('heading',{name:'Four corners',exact:true})).toBeVisible()
 await second.scrollIntoViewIfNeeded()
 const cancelMark=await second.boundingBox()
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:cancelMark!.x+cancelMark!.width/2,y:cancelMark!.y+cancelMark!.height/2}]})
 await cdp.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]})
 await expect(dialog.getByRole('heading',{name:'Four corners',exact:true})).toBeVisible()
 await reader.press('End')
 await expect(dialog.getByRole('heading',{name:'Switch sides',exact:true})).toBeVisible()
 await reader.press('Home')
 await expect(dialog.getByRole('heading',{name:'Four corners',exact:true})).toBeVisible()
 record.steps.push('A 48 px vertical drag from a page mark and a cancelled touch leave page one unchanged; keyboard End/Home still selects the last/first page')
 await page.setViewportSize({width:568,height:320})
 await dialog.screenshot({path:`${directory}/lesson-keyboard-home-landscape.png`})
 await page.setViewportSize({width:320,height:568})
 await dialog.getByRole('button',{name:'Enter match',exact:true}).tap()
 await page.clock.fastForward(3500)
 const board=page.getByRole('group',{name:'Bagh Chal board',exact:true})
 const legal=board.locator('[data-bagh-hint="place"]').first()
 await expect(legal).toBeVisible()
 record.observations.firstLegalControl=await legal.getAttribute('aria-label')
 await legal.tap()
 await expect(page.locator('[data-register="goat"] [data-filled="true"]')).toHaveCount(19)
 await page.clock.fastForward(1500)
 await expect(board.locator('[data-bagh-hint="place"]').first()).toBeVisible()
 record.observations.boardAfterBotReply=await page.locator('.bagh-stage').innerText()
 await page.locator('[data-rendered-table="bagh"]').screenshot({path:`${directory}/lesson-first-move-board-portrait.png`})
 await page.getByRole('button',{name:'Leave room',exact:true}).tap()
 await expect(page.getByRole('button',{name:'Practice Bagh Chal',exact:true})).toBeFocused()
 record.steps.push('Enter match → accelerated count-in → one visible legal goat placement → bot reply → legal next placement available → Leave room restores practice-button focus')
 record.observations.scope='This case verifies tutorial input and entry through the next turn. It does not complete a Bagh Chal leg or series.'
 await writeFile(`${directory}/lesson-touch.json`,JSON.stringify(record,null,2)+'\n')
})
