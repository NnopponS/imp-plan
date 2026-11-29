import {expect,test,type Locator,type Page} from '@playwright/test'
import {mkdir,writeFile} from 'node:fs/promises'
import path from 'node:path'

// Reproduce with production builds, never dev servers:
// BASELINE_DIST=/path/to/baseline/dist FIXED_DIST=/path/to/fixed/dist \
// npx playwright test -c playwright.returning.config.ts --reporter=line
// --grep 'returning (baseline|fixed)' or --grep 'performance (baseline|fixed)'
// runs each half independently (Playwright matches full file/title strings).
// Functional tests accelerate native start/study countdowns only. Performance
// tests use real clocks, cold caches and CDP emulation; no clock installation.
const evidence=process.env.RETURNING_EVIDENCE??'docs/audit/evidence/returning-performance'
const builds=[{name:'baseline',port:Number(process.env.BASELINE_PORT??4783)},
 {name:'fixed',port:Number(process.env.FIXED_PORT??4883)}]
const pilots=[
 {id:'S1-13',game:'blind',title:'Blind Gomoku'},
 {id:'S1-14',game:'morris',title:'Nine Men’s Morris'},
 {id:'S2-04',game:'auction',title:'Time Auction'},
 {id:'S2-16',game:'knight',title:'Knight’s Tour'},
 {id:'S3-28',game:'colorLink',title:'Color Link'},
 {id:'S3-05',game:'memoryPoker',title:'Memory Poker'},
 {id:'S3-20',game:'fence',title:'Loop Fence Puzzle'},
] as const
const sizes=[{width:320,height:568},{width:568,height:320}]
type Pilot=typeof pilots[number]
type Log=Record<string,unknown>
const table=(page:Page,game:string)=>page.locator(`.room[data-playing]:not([inert]) [data-rendered-table="${game}"]`)
const snapshot=(page:Page)=>page.evaluate(()=>({viewport:{width:innerWidth,height:innerHeight,dpr:devicePixelRatio},
 documentWidth:document.documentElement.scrollWidth,reducedMotion:matchMedia('(prefers-reduced-motion: reduce)').matches}))

async function seed(page:Page){
 await page.addInitScript(()=>{
  let value=20261129
  const random=()=>{value^=value<<13;value^=value>>>17;value^=value<<5;return (value>>>0)/4294967296}
  Math.random=random
  Object.defineProperty(crypto,'getRandomValues',{value:<T extends ArrayBufferView>(array:T)=>{
   const bytes=new Uint8Array(array.buffer,array.byteOffset,array.byteLength)
   for(let i=0;i<bytes.length;i++)bytes[i]=Math.floor(random()*256)
   return array
  }})
 })
}
async function catalog(page:Page,url:string,pilot:Pilot){
 await page.goto(url,{waitUntil:'domcontentloaded'})
 await page.getByRole('link',{name:'Browse games',exact:true}).click()
 await page.getByRole('searchbox',{name:'Find playable games'}).fill(pilot.title)
 await page.getByRole('button',{name:'Practice '+pilot.title,exact:true}).tap()
 await expect(page.getByRole('heading',{name:'Practice lobby',exact:true})).toBeVisible()
}
async function start(page:Page,pilot:Pilot,accelerated:boolean){
 await page.getByRole('button',{name:'Start match',exact:true}).press('Enter')
 await page.getByRole('dialog').getByRole('button',{name:'Enter match',exact:true}).press('Enter')
 if(accelerated)await page.clock.fastForward(3500)
 await expect(table(page,pilot.game)).toBeVisible()
}
async function focusCycle(page:Page){
 const enter=page.getByRole('button',{name:'Board focus',exact:true})
 await enter.press('Enter')
 await expect(page.getByRole('button',{name:'Exit focus',exact:true})).toHaveAttribute('aria-pressed','true')
 await page.keyboard.press('Escape')
 await expect(enter).toBeFocused()
 await enter.press('Enter')
 await expect(page.getByRole('button',{name:'Exit focus',exact:true})).toHaveAttribute('aria-pressed','true')
}
async function readyAndInView(control:Locator){
 await expect(control).toBeFocused()
 await expect(control).toBeInViewport({ratio:.8})
}
async function action(page:Page,pilot:Pilot){
 const t=table(page,pilot.game)
 switch(pilot.game){
  case 'blind':{
   const from=t.getByRole('button',{name:'Row 8, column 8, open',exact:true})
   await from.focus();await from.press('ArrowRight')
   const to=t.getByRole('button',{name:'Row 8, column 9, open',exact:true})
   await readyAndInView(to);await to.press('Enter')
   await expect(t.getByRole('button',{name:'Row 8, column 9, veiled',exact:true})).toBeVisible()
   return 'ArrowRight moved R8C8→R8C9; Enter placed a veiled stone.'
  }
  case 'morris':{
   const from=t.getByRole('button',{name:'Point 1, open',exact:true})
   await from.focus();await from.press('ArrowRight')
   const to=t.getByRole('button',{name:'Point 2, open',exact:true})
   await readyAndInView(to);await to.press(' ')
   await expect(t.getByRole('button',{name:'Point 2, Player',exact:true})).toBeVisible()
   return 'ArrowRight moved Point 1→Point 2; Space placed the stone.'
  }
  case 'fence':{
   const from=t.getByRole('button',{name:'Horizontal edge row 1, column 1, empty',exact:true})
   await from.focus();await from.press('ArrowRight')
   const to=t.getByRole('button',{name:'Horizontal edge row 1, column 2, empty',exact:true})
   await readyAndInView(to);await to.press('Enter')
   const line=t.getByRole('button',{name:'Horizontal edge row 1, column 2, line',exact:true})
   await expect(line).toBeVisible()
   await t.getByRole('button',{name:'Cross out',exact:true}).press(' ')
   await line.press(' ')
   const cross=t.getByRole('button',{name:'Horizontal edge row 1, column 2, crossed',exact:true})
   await expect(cross).toBeVisible();await cross.press(' ')
   await expect(to).toBeVisible()
   return 'ArrowRight moved between edges; Enter drew; Space applied Cross out and cleared the cross.'
  }
  case 'knight':{
   const board=t.getByRole('group',{name:'Knight’s Tour board',exact:true})
   await expect(t.getByRole('progressbar',{name:'Tour progress',exact:true})).toHaveAttribute('aria-valuenow','1')
   const a=board.getByRole('button',{name:/^A1,/}),b=board.getByRole('button',{name:/^B1,/})
   await a.focus();await a.press('ArrowRight');await readyAndInView(b)
   const legal=board.getByRole('button',{name:/, legal move$/}).first()
   await legal.press('Enter')
   await expect(t.getByRole('progressbar',{name:'Tour progress',exact:true})).toHaveAttribute('aria-valuenow','2')
   await t.getByRole('button',{name:'Undo step',exact:true}).press(' ')
   await expect(t.getByRole('progressbar',{name:'Tour progress',exact:true})).toHaveAttribute('aria-valuenow','1')
   await board.getByRole('button',{name:/, legal move$/}).first().press('Enter')
   return 'ArrowRight navigated A1→B1; Enter made a legal jump; Space undid it; Enter repeated a jump.'
  }
  case 'colorLink':{
   const a=t.getByRole('button',{name:'A1 · Open',exact:true})
   await a.focus();await a.press('Enter')
   for(let i=0;i<5;i++)await page.keyboard.press('ArrowRight')
   const f=t.getByRole('button',{name:'F1 · Open',exact:true})
   await readyAndInView(f);await f.press(' ')
   await t.getByRole('button',{name:'Place pair A',exact:true}).press('Enter')
   await expect(t.getByRole('button',{name:'A1 · Pair A endpoint',exact:true})).toBeVisible()
   await expect(t.getByRole('button',{name:'F1 · Pair A endpoint',exact:true})).toBeVisible()
   return 'Arrow keys moved A1→F1; Enter/Space selected endpoints; Enter committed pair A.'
  }
  case 'memoryPoker':{
   await expect(t.locator('[data-phase="study"]')).toBeVisible()
   await page.clock.fastForward(25_500)
   const cards=t.getByRole('group',{name:'Card layout',exact:true})
   const one=cards.getByRole('button',{name:'Position 1: face down',exact:true})
   await one.focus();await one.press('ArrowRight')
   await readyAndInView(cards.getByRole('button',{name:'Position 2: face down',exact:true}))
   for(let i=0;i<5;i++){await page.keyboard.press(' ');if(i<4)await page.keyboard.press('ArrowRight')}
   await expect(cards.locator('[aria-pressed="true"]')).toHaveCount(5)
   await t.getByRole('button',{name:'Lock hand',exact:true}).press('Enter')
   await expect(t.locator('[data-phase="reveal"]')).toBeVisible()
   return 'ArrowRight navigated cards; Space selected positions 2–6; Enter locked the five-card hand.'
  }
  case 'auction':{
   await expect(t.getByRole('meter',{name:'Your time bank',exact:true})).toHaveAttribute('aria-valuenow','60')
   const preset=t.getByRole('button',{name:'Set bid to 5 seconds',exact:true})
   await preset.press(' ')
   await expect(t.getByRole('spinbutton',{name:'Bid (seconds)',exact:true})).toHaveValue('5')
   await t.getByRole('button',{name:'Lock bid',exact:true}).press('Enter')
   await expect.poll(async()=>/Your bid is locked: 5 s|Sealed round 2 \/ 8/.test(await t.innerText()),{timeout:8000}).toBe(true)
   return 'Space selected the five-second preset; Enter locked the bid. This is a form, not an arrow-key board.'
  }
 }
}

for(const build of builds)for(const size of sizes)for(const pilot of pilots){
 test(`returning ${build.name} ${size.width}x${size.height} ${pilot.id} ${pilot.title}`,async({page,context},info)=>{
  const name=`returning-${build.name}-${size.width}x${size.height}-${pilot.id}`
  const log:Log={build:build.name,pilot:pilot.id,title:pilot.title,mode:'offline practice',
   input:'Keyboard board actions with locator-seeded focus; not a complete Tab-only navigation audit',
   restart:'Return to lobby and Start match again, not terminal Rematch',
   clocks:'Native start/study countdowns accelerated; no performance measurements in this case',status:'started'}
  const errors:string[]=[],dialogs:string[]=[]
  page.on('pageerror',error=>errors.push(error.message))
  page.on('dialog',async dialog=>{dialogs.push(dialog.message());await dialog.accept()})
  await mkdir(evidence,{recursive:true})
  await page.setViewportSize(size)
  await context.route('**/*',route=>new URL(route.request().url()).hostname==='127.0.0.1'?route.continue():route.abort())
  await seed(page);await page.clock.install({time:new Date('2026-11-29T03:00:00Z')})
  try{
   await catalog(page,`http://127.0.0.1:${build.port}/imp-plan/`,pilot)
   const cycles:Array<Record<string,unknown>>=[]
   log.cycles=cycles
   for(let iteration=0;iteration<2;iteration++){
    await start(page,pilot,true);await focusCycle(page)
    const outcome=await action(page,pilot)
    const layout=await snapshot(page)
    expect(layout.documentWidth).toBeLessThanOrEqual(size.width)
    expect(layout.reducedMotion).toBe(true)
    const animations=await table(page,pilot.game).evaluate(node=>node.getAnimations({subtree:true}).filter(a=>a.playState==='running').map(a=>({
     duration:String(a.effect?.getTiming().duration),iterations:String(a.effect?.getTiming().iterations)})))
    cycles.push({iteration:iteration+1,outcome,layout,runningAnimations:animations})
    await page.keyboard.press('Escape')
    await expect(page.getByRole('button',{name:'Board focus',exact:true})).toBeFocused()
    if(iteration===0){
     await page.getByRole('button',{name:'Return to lobby',exact:true}).click()
     await expect(page.getByRole('heading',{name:'Practice lobby',exact:true})).toBeVisible()
    }
   }
   log.cycles=cycles
   await page.getByRole('button',{name:'Leave room',exact:true}).click()
   await expect(page.getByRole('button',{name:'Practice '+pilot.title,exact:true})).toBeFocused()
   expect(errors).toEqual([]);log.status=info.errors.length?'failed':'passed'
  }catch(error){
   log.status='failed';log.failure=String(error)
   const file=path.join(evidence,name+'-failure.png')
   if(await page.screenshot({path:file}).then(()=>true,()=>false))log.screenshot=file
   else log.screenshotUnavailable='Page screenshot failed, for example after a renderer crash'
   throw error
  }finally{
   log.url=page.url();log.errors=errors;log.dialogs=dialogs
   await writeFile(path.join(evidence,name+'.json'),JSON.stringify(log,null,2)+'\n')
  }
 })
}

test.describe('throttled measurements',()=>{
 const cases=[...Array.from({length:3},(_,i)=>builds.map(build=>({build,sample:i+1,assetsBlocked:false}))).flat(),
  ...builds.map(build=>({build,sample:1,assetsBlocked:true}))]
 for(const {build,assetsBlocked,sample} of cases){
 test(`performance ${build.name} ${assetsBlocked?'blocked-assets':'cold'} sample ${sample}`,async({page,context},info)=>{
  test.setTimeout(120_000)
  const name=`performance-${build.name}-${assetsBlocked?'blocked-assets':'cold'}-${sample}`
  const log:Log={build:build.name,sample,assetsBlocked,status:'started',cache:'disabled; fresh browser context',
   emulation:{cpuSlowdown:4,latencyMs:150,downloadBitsPerSecond:1_600_000,uploadBitsPerSecond:750_000},
   definitions:{homepageReady:'Browse games control visible and enabled; measured from navigation time origin',
    firstLegalMove:'R8C8 accepted as veiled after normal Browse→Practice→Start→Enter→countdown→cell inputs; measured from navigation time origin',
    limitation:'Shared-host headless Chromium emulation, not a physical low-end device or field metric. Timings include automation and native countdown.'}}
  const errors:string[]=[],blocked:string[]=[]
  page.on('pageerror',error=>errors.push(error.message))
  await mkdir(evidence,{recursive:true});await seed(page)
  await context.route('**/*',route=>{
   const request=route.request()
   if(new URL(request.url()).hostname!=='127.0.0.1')return route.abort()
   if(assetsBlocked&&['image','font'].includes(request.resourceType())){blocked.push(request.url());return route.abort()}
   return route.continue()
  })
  const cdp=await context.newCDPSession(page)
  log.browser=await cdp.send('Browser.getVersion')
  await cdp.send('Network.enable')
  await cdp.send('Network.setCacheDisabled',{cacheDisabled:true})
  await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:200_000,uploadThroughput:93_750,connectionType:'cellular3g'})
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:4})
  try{
   await page.goto(`http://127.0.0.1:${build.port}/imp-plan/`,{waitUntil:'domcontentloaded'})
   const browse=page.getByRole('link',{name:'Browse games',exact:true})
   await expect(browse).toBeVisible();await expect(browse).toBeEnabled()
   log.homepageReadyMs=await page.evaluate(()=>performance.now())
   await browse.click()
   await page.getByRole('button',{name:'Practice Blind Gomoku',exact:true}).tap()
   await expect(page.getByRole('heading',{name:'Practice lobby',exact:true})).toBeVisible()
   log.lobbyReadyMs=await page.evaluate(()=>performance.now())
   await start(page,pilots[0],false)
   const cell=table(page,'blind').getByRole('button',{name:'Row 8, column 8, open',exact:true})
   await expect(cell).toBeEnabled()
   log.firstLegalControlReadyMs=await page.evaluate(()=>performance.now())
   await cell.tap()
   await expect(table(page,'blind').getByRole('button',{name:'Row 8, column 8, veiled',exact:true})).toBeVisible()
   log.firstLegalMoveMs=await page.evaluate(()=>performance.now())
   log.performance=await page.evaluate(()=>({navigation:performance.getEntriesByType('navigation').map(entry=>entry.toJSON()),
    paint:performance.getEntriesByType('paint').map(entry=>entry.toJSON()),
    resources:performance.getEntriesByType('resource').map(entry=>entry.toJSON())}))
   log.layout=await snapshot(page)
   if(assetsBlocked){
    const file=path.join(evidence,name+'-move.png');await page.screenshot({path:file});log.screenshot=file
   }
   expect(errors).toEqual([]);log.status=info.errors.length?'failed':'passed'
  }catch(error){
   log.status='failed';log.failure=String(error)
   const file=path.join(evidence,name+'-failure.png')
   if(await page.screenshot({path:file}).then(()=>true,()=>false))log.screenshot=file
   else log.screenshotUnavailable='Page screenshot failed, for example after a renderer crash'
   throw error
  }finally{
   log.url=page.url();log.errors=errors;log.blockedAssets=blocked
   await writeFile(path.join(evidence,name+'.json'),JSON.stringify(log,null,2)+'\n')
   await cdp.detach()
  }
 })
}
})
