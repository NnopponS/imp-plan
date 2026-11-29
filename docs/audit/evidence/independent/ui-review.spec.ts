import {expect,test,type Locator,type Page} from '@playwright/test'
import {mkdir,writeFile} from 'node:fs/promises'

const stage=process.env.QA_STAGE??'after'
const fixed=stage!=='before'
const directory=`docs/audit/evidence/independent/ui-${stage}`
type Log={name:string,stage:string,viewport:string,steps:string[],observations:Record<string,unknown>}

async function keyboardTo(page:Page,target:Locator,log:Log){
 for(let tabs=0;tabs<180;tabs++){
  if(await target.evaluate(el=>el===document.activeElement)){
   log.steps.push(`Keyboard Tab reached ${await target.getAttribute('aria-label')??await target.innerText()} after ${tabs} tabs`)
   return
  }
  await page.keyboard.press('Tab')
 }
 throw new Error('Control was not reachable through ordinary Tab navigation: '+await target.innerText())
}
async function enter(page:Page,title:string,log:Log){
 await page.getByRole('link',{name:'Browse games',exact:true}).tap()
 await page.getByRole('searchbox',{name:'Find playable games'}).fill(title)
 await page.getByRole('button',{name:'Practice '+title,exact:true}).tap()
 await expect(page.getByRole('heading',{name:'Practice lobby',exact:true})).toBeVisible()
 log.steps.push('Homepage → Browse games → search '+title+' → Practice')
}
async function start(page:Page,log:Log){
 await page.getByRole('button',{name:'Start match',exact:true}).tap()
 await page.getByRole('button',{name:'Enter match',exact:true}).tap()
 await page.clock.fastForward(3500)
 log.steps.push('Start match → Enter match → accelerated count-in')
}
async function focusAndLandscape(page:Page,log:Log,slug:string){
 const button=page.getByRole('button',{name:'Board focus',exact:true})
 await keyboardTo(page,button,log)
 await page.keyboard.press('Enter')
 await expect(page.getByRole('button',{name:'Exit focus',exact:true})).toHaveAttribute('aria-pressed','true')
 await page.screenshot({path:`${directory}/${slug}-portrait-focus.png`})
 await page.setViewportSize({width:568,height:320})
 await page.screenshot({path:`${directory}/${slug}-landscape-focus.png`})
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(568)
 await page.keyboard.press('Escape')
 await expect(button).toBeFocused()
 log.steps.push('Keyboard Board focus → landscape 568×320 → Escape restores Board focus')
 await page.setViewportSize({width:320,height:568})
}
async function restartAndLeave(page:Page,title:string,log:Log){
 await page.getByRole('button',{name:'Rematch',exact:true}).tap()
 await page.clock.fastForward(3500)
 await expect(page.getByRole('article',{name:'Result card',exact:true})).toHaveCount(0)
 log.steps.push('Rematch → new active board with no previous result')
 await page.getByRole('button',{name:'Leave room',exact:true}).tap()
 await expect(page.getByRole('button',{name:'Practice '+title,exact:true})).toBeFocused()
 log.steps.push('Leave room → originating catalog Practice control regained focus')
}
async function save(slug:string,log:Log){await writeFile(`${directory}/${slug}.json`,JSON.stringify(log,null,2)+'\n')}
test.beforeEach(async({page,context})=>{
 await mkdir(directory,{recursive:true})
 await context.route('**/*',route=>new URL(route.request().url()).hostname==='127.0.0.1'?route.continue():route.abort())
 await context.grantPermissions(['clipboard-read','clipboard-write'])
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

test('independent keyboard practice replay, first legal move, focus and repeat session',async({page})=>{
 const log:Log={name:'Blind Gomoku practice guidance',stage,viewport:'320×568 portrait; 568×320 landscape',steps:[],observations:{}}
 const browse=page.getByRole('link',{name:'Browse games',exact:true})
 await keyboardTo(page,browse,log);await page.keyboard.press('Enter')
 const search=page.getByRole('searchbox',{name:'Find playable games'})
 await keyboardTo(page,search,log);await page.keyboard.insertText('Blind Gomoku')
 const practice=page.getByRole('button',{name:'Practice Blind Gomoku',exact:true})
 await keyboardTo(page,practice,log);await page.keyboard.press('Enter')
 const help=page.getByRole('button',{name:'How to play',exact:true})
 await keyboardTo(page,help,log);await page.keyboard.press('Enter')
 const dialog=page.getByRole('dialog')
 const footer=await dialog.locator('footer').innerText()
 log.observations.rulesFooter=footer
 await dialog.screenshot({path:`${directory}/blind-rules.png`})
 expect(footer).toContain(fixed?'Back to lobby to start when you’re ready.':'Only the host can start the match.')
 await keyboardTo(page,dialog.getByRole('button',{name:'Back to lobby',exact:true}),log);await page.keyboard.press('Enter')
 await keyboardTo(page,page.getByRole('button',{name:'Start match',exact:true}),log);await page.keyboard.press('Enter')
 await keyboardTo(page,page.getByRole('button',{name:'Enter match',exact:true}),log);await page.keyboard.press('Enter')
 await page.clock.fastForward(3500)
 const playable=page.locator('[data-rendered-table="blind"] button[aria-label$=", open"][tabindex="0"]')
 await expect(playable).toHaveCount(1)
 const label=await playable.getAttribute('aria-label')
 await keyboardTo(page,playable,log);await page.keyboard.press('Enter')
 await expect(page.getByRole('button',{name:label!.replace(', open',', veiled'),exact:true})).toBeVisible()
 log.steps.push('Keyboard Enter placed a legal veiled stone: '+label)
 await focusAndLandscape(page,log,'blind')
 await keyboardTo(page,page.getByRole('button',{name:'Leave room',exact:true}),log);await page.keyboard.press('Enter')
 await expect(practice).toBeFocused()
 await page.keyboard.press('Enter')
 await keyboardTo(page,page.getByRole('button',{name:'Start match',exact:true}),log);await page.keyboard.press('Enter')
 await keyboardTo(page,page.getByRole('button',{name:'Enter match',exact:true}),log);await page.keyboard.press('Enter')
 await page.clock.fastForward(3500)
 await expect(page.locator('[data-rendered-table="blind"] button[aria-label$=", open"]').first()).toBeVisible()
 log.steps.push('Leave → focus restored → keyboard opened a second practice session')
 await save('blind',log)
})

test('independent Color Link reading and touch submission in short landscape',async({page})=>{
 const log:Log={name:'Color Link guidance and first pair',stage,viewport:'320×568 portrait; 568×320 landscape',steps:[],observations:{}}
 await enter(page,'Color Link',log)
 await page.getByRole('button',{name:'Start match',exact:true}).tap()
 const dialog=page.getByRole('dialog')
 log.observations.firstLesson=await dialog.locator('.brief-page-copy').innerText()
 await dialog.getByText('Full rules',{exact:true}).tap()
 log.observations.fullRules=await dialog.locator('.brief-reference').innerText()
 await dialog.screenshot({path:`${directory}/color-rules.png`})
 expect(String(log.observations.firstLesson).includes('six-cell route')).toBe(fixed)
 expect(String(log.observations.fullRules).includes('at least six cells, including both endpoints')).toBe(fixed)
 await dialog.getByRole('button',{name:'Enter match',exact:true}).tap()
 await page.clock.fastForward(3500)
 const board=page.getByRole('region',{name:'Color Link board',exact:true})
 const commit=board.getByRole('button',{name:'Place pair A',exact:true})
 await expect(commit).toBeDisabled()
 await page.setViewportSize({width:568,height:320})
 await board.getByRole('button',{name:'A1 · Open',exact:true}).tap()
 await expect(commit).toBeDisabled()
 await board.getByRole('button',{name:'F1 · Open',exact:true}).tap()
 await expect(commit).toBeEnabled()
 await commit.tap()
 await expect(board.getByRole('button',{name:'A1 · Pair A endpoint',exact:true})).toBeVisible()
 await expect(board.getByRole('button',{name:'Challenge',exact:true})).toBeVisible()
 log.steps.push('Place pair disabled at zero and one endpoints → A1 and F1 → Place pair A → opponent response → Challenge available')
 log.observations.nextPhase=await board.innerText()
 await page.screenshot({path:`${directory}/color-landscape-action.png`})
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(568)
 await page.getByRole('button',{name:'Leave room',exact:true}).tap()
 await expect(page.getByRole('button',{name:'Practice Color Link',exact:true})).toBeFocused()
 await save('color',log)
})

for(const [title,slug,seconds,label] of [
 ['Knight’s Tour','knight',190,'Time expired · tour incomplete'],
 ['Loop Fence Puzzle','fence',250,'Time expired · loop incomplete'],
] as const)test(`independent ${title} native timeout, local share, rematch and exit`,async({page})=>{
 const log:Log={name:title,stage,viewport:'320×568 portrait; 568×320 landscape',steps:[],observations:{}}
 await enter(page,title,log)
 if(slug==='fence'){
  const settings=page.getByRole('region',{name:'Table settings',exact:true})
  log.observations.clockSetup=await settings.innerText()
  expect(String(log.observations.clockSetup).includes('Puzzle clock: 4 minutes')).toBe(fixed)
  if(fixed)expect(String(log.observations.clockSetup)).toContain('Match limit is an optional extra cap.')
  await settings.screenshot({path:`${directory}/fence-clock.png`})
 }
 await start(page,log)
 if(slug==='knight'){
  await page.getByRole('button',{name:/, legal move$/}).first().tap()
  await page.getByRole('button',{name:/, legal move$/}).first().tap()
  await page.getByRole('button',{name:'Undo step',exact:true}).tap()
  log.observations.partialBoard=await page.locator('[data-rendered-table="knight"]').innerText()
  log.steps.push('Two legal knight moves → Undo once; partial best/current path retained')
 }else{
  const board=page.getByRole('region',{name:'Loop Fence board',exact:true})
  const edge=board.locator('button[data-edge="0"]')
  await edge.tap();await expect(edge).toHaveAttribute('data-mark','1')
  log.observations.partialBoard=await board.innerText()
  log.steps.push('Tapped first edge → accepted line, incomplete board')
 }
 await focusAndLandscape(page,log,slug)
 await page.clock.fastForward(seconds*1000)
 const card=page.getByRole('article',{name:'Result card',exact:true})
 await expect(card).toBeVisible()
 log.observations.result=await card.innerText()
 await card.screenshot({path:`${directory}/${slug}-result.png`})
 if(fixed){
  await expect(card.locator('.result-card-headline')).toHaveText(label)
  await expect(card).not.toContainText('Player wins')
 }else await expect(card.locator('.result-card-headline')).not.toHaveText(label)
 await card.getByRole('button',{name:'Share result',exact:true}).tap()
 await expect(card.getByRole('status')).toContainText('copied')
 const shared=await page.evaluate(()=>navigator.clipboard.readText())
 log.observations.localClipboard=shared
 if(fixed){expect(shared).toContain(label);expect(shared).not.toContain('Seat 1 wins')}
 log.steps.push('Native puzzle clock accelerated to expiry → result card → Share result copied to isolated browser clipboard; no message sent')
 await restartAndLeave(page,title,log)
 await save(slug,log)
})

test('independent complete solo Knight tour retains a success result',async({page})=>{
 const log:Log={name:'Completed Knight tour',stage,viewport:'320×568 portrait',steps:[],observations:{}}
 await enter(page,'Knight’s Tour',log)
 await start(page,log)
 const current=page.getByRole('button',{name:/, knight, step 1$/})
 await expect(current).toBeVisible()
 const name=(await current.getAttribute('aria-label'))!
 const match=name.match(/^([A-E])([1-5]),/)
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
  log.steps.push('Tapped visible legal landing '+target)
 }
 const card=page.getByRole('article',{name:'Result card',exact:true})
 await expect(card).toBeVisible()
 await expect(card.locator('.result-card-headline')).toHaveText(fixed?'Tour complete':'Player wins')
 log.observations.route=path
 log.observations.method='A graph search used only the visible starting square and public knight movement rules; all 24 moves used ordinary visible controls. No private route or state was read.'
 log.observations.result=await card.innerText()
 await card.screenshot({path:`${directory}/knight-solved-result.png`})
 await restartAndLeave(page,'Knight’s Tour',log)
 await save('knight-solved',log)
})
