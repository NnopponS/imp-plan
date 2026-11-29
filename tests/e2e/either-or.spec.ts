import {test,expect,type Page} from '@playwright/test'
import {chooseGame} from '../lobby-controls'
import {startMatch} from './start-match'
import {countRectangles} from '../../src/puzzles'
import {piggyLoopbackStun} from './piggy-bank-loopback'

test.use({launchOptions:{args:['--no-sandbox','--disable-dev-shm-usage','--allow-loopback-in-peer-connection','--disable-features=WebRtcHideLocalIpsWithMdns']}})
const table=(p:Page)=>p.getByRole('region',{name:'Either Or table',exact:true})
const phase=(p:Page,v:string)=>expect(table(p)).toHaveAttribute('data-either-phase',v)
const vote=async (page:Page,name:RegExp)=>{
 await table(page).getByRole('button',{name}).click()
 await table(page).getByRole('button',{name:'Seal choice',exact:true}).click()
}
test('320px practice: ten decisions, real challenges, clock and final register',async({browser,baseURL},info)=>{
 test.setTimeout(115_000)
 const ctx=await browser.newContext({viewport:{width:320,height:720},isMobile:true,hasTouch:true,reducedMotion:'reduce'})
 try{
  const page=await ctx.newPage(),errors:string[]=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(baseURL!+'season/3/')
  await page.clock.install()
  const cover=page.locator('[data-preview-game="eitherOr"] img[data-arena-art]')
  await cover.scrollIntoViewIfNeeded()
  await expect.poll(()=>cover.evaluate((img:HTMLImageElement)=>img.complete&&img.naturalWidth>0)).toBe(true)
  await page.getByRole('button',{name:'Practice Either Or',exact:true}).tap()
  await page.getByRole('button',{name:'Start match',exact:true}).tap()
  const guide=page.getByRole('dialog').getByRole('region',{name:'How to play'})
  await expect(guide.getByText('Decide in private',{exact:true})).toBeVisible()
  await page.getByRole('dialog').getByRole('button',{name:'Enter match',exact:true}).tap()
  await page.clock.runFor(3200)
  await phase(page,'choice')
  await expect(table(page).getByRole('timer')).toBeVisible()
  await expect(table(page).getByRole('button',{name:/Bonus/})).toHaveCSS('background-color','rgb(43, 37, 31)')
  await expect(table(page).getByRole('button',{name:/Insurance/})).toHaveCSS('background-color','rgb(34, 46, 42)')
  await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  await page.screenshot({path:info.outputPath('either-or-choice-mobile.png'),fullPage:true})
  await vote(page,/Bonus/)
  await page.clock.runFor(3100)
  await phase(page,'cubes')
  await table(page).getByRole('button',{name:'Layers',exact:true}).tap()
  let total=0
  for(let i=1;i<=4;i++){
   await table(page).getByRole('radio',{name:'Layer '+i,exact:true}).tap()
   total+=await table(page).getByRole('img',{name:/: occupied$/}).count()
  }
  await table(page).getByRole('textbox',{name:'Your count'}).fill(String(total))
  await table(page).getByRole('button',{name:'Submit count'}).tap()
  await expect(table(page).getByText('Correct. Your priority is 1.')).toBeVisible()
  // The review has its own deadline, starting on the host tick that ends the cubes.
  // Advance the ticking host until that boundary instead of jumping over both stages.
  await page.clock.pauseAt(await page.evaluate(()=>Date.now())+100)
  for(let tick=0;tick<204&&await table(page).getAttribute('data-either-phase')==='cubes';tick++){
   await page.clock.runFor(250)
  }
  await phase(page,'review')
  await page.clock.runFor(2000)
  await phase(page,'choice')
  await page.clock.resume()
  await vote(page,/Solo/)
  await page.clock.runFor(3000)
  await phase(page,'rectangles')

  const seen=new Set<string>()
  const decision=async ()=>{
   const heading=await table(page).locator('.either-head .eyebrow').innerText()
   const n=Number(heading.match(/(\d+)\s*\//)?.[1])
   seen.add(String(n))
   const option=({3:/Safe|Share|Sacrifice/,4:/Personal/,5:/Information/,6:/Defend/,7:/Contain/,8:/Manhole/,9:/Keep/,10:/Staircase/} as Record<number,RegExp>)[n]
   const button=table(page).getByRole('button',{name:option}).first()
   const enabled=await button.isEnabled()
   if(enabled)await vote(page,option)
   await page.clock.fastForward(enabled?1200:26000)
  }
  for(let i=0;i<190;i++){
   const p=await table(page).getAttribute('data-either-phase')
   if(p==='done')break
   const within=table(page)
   if(p==='choice'){await decision();continue}
   if(p==='rectangles'||p==='challenge'){
    const buzz=within.getByRole('button',{name:'Buzz in',exact:true})
    if(await buzz.count()&&await buzz.isEnabled()){await buzz.tap();continue}
    const field=within.getByRole('textbox',{name:'Your count'})
    if(await field.count()&&await field.isEnabled()){
     const cells=await within.getByRole('group',{name:'Rectangle number board'}).getByRole('button').all()
     const vals=await Promise.all(cells.map(async b=>Number(await b.innerText())))
     const [r,c]=(await cells.at(-1)!.getAttribute('aria-label'))!.match(/Row (\d+), column (\d+)/)!.slice(1).map(Number)
     const goal=Number(await within.locator('.either-caption b').innerText())
     await field.fill(String(countRectangles(vals,r,c,goal)))
     await within.getByRole('button',{name:'Submit count'}).tap()
    }
   }
   if(p==='draft'){
    const tile=within.getByRole('button',{name:'Draft tile 4',exact:true})
    if(await tile.isEnabled())await tile.tap()
   }
   if(p==='markers'||p==='grass'){
    const locker=within.getByRole('button',{name:p==='markers'?'Place marker':'Lock placement',exact:true})
    if(await locker.count()){
     const open=within.getByRole('button',{name:/^Park row .*: open$/})
     for(let k=0;k<await open.count();k++){
      await open.nth(k).tap()
      if(await locker.isEnabled()){await locker.tap();break}
     }
    }
    if(p==='grass'&&!seen.has('park')){await page.screenshot({path:info.outputPath('either-or-grass-mobile.png'),fullPage:true});seen.add('park')}
   }
   if(p==='poker'){
    const lock=within.getByRole('button',{name:'Lock poker pair',exact:true})
    if(await lock.count()){
     const grid=within.getByRole('group',{name:'Memory Poker grid'})
     const first=grid.getByRole('button',{name:/^Position A,/})
     if(await first.isEnabled()){
      await first.tap()
      await grid.getByRole('button',{name:/^Position B,/}).tap()
      await lock.tap()
     }
    }
    if(!seen.has('poker')){await page.screenshot({path:info.outputPath('either-or-poker-mobile.png'),fullPage:true});seen.add('poker')}
   }
   const advance=p==='poker'?64_000:p==='rectangles'||p==='challenge'?12_000:p==='markers'||p==='grass'||p==='draft'?3000:2200
   await page.clock.fastForward(advance)
  }
  await phase(page,'done')
  for(const n of ['3','4','5','6','7','8','9','10','park','poker'])expect(seen.has(n),n).toBe(true)
  await expect(table(page).getByRole('row')).toHaveCount(5)
  await expect(table(page).getByText('Living Wing',{exact:true})).toBeVisible()
  await expect(table(page).getByText('Wing assignments are shown',{exact:false})).toHaveCSS('color','rgb(194, 182, 160)')
  await page.screenshot({path:info.outputPath('either-or-final-mobile.png'),fullPage:true})
  expect(errors).toEqual([])
 }finally{await ctx.close()}
})
test('two isolated clients receive only their own Either Or choices over the room wire',async({browser,baseURL},info)=>{
 test.setTimeout(75000)
 const native=process.env.REAL_WEBRTC==='1',stun=native?await piggyLoopbackStun():null
 const ctx=await Promise.all([browser.newContext({viewport:{width:1100,height:800}}),browser.newContext({viewport:{width:390,height:820},isMobile:true,hasTouch:true})])
 try{
  for(const context of ctx)await context.route('**/*',route=>new URL(route.request().url()).hostname==='127.0.0.1'?route.continue():route.abort())
  const [host,guest]=await Promise.all(ctx.map(c=>c.newPage()))
  await host.goto(baseURL!)
  await stun?.configure(host)
  await host.getByLabel('Nickname').fill('Ada')
  await host.getByRole('button',{name:'Create party'}).click()
  const code=await host.getByTestId('room-code').innerText()
  await chooseGame(host,'eitherOr')
  await guest.goto(baseURL!+'#/join?room='+code)
  await stun?.configure(guest)
  await guest.getByLabel('Nickname').fill('Ben')
  await guest.getByRole('button',{name:'Join party'}).click()
  await guest.getByRole('button',{name:'Ready up',exact:true}).click()
  for(let i=0;i<2;i++)await host.getByRole('button',{name:/Add bot/i}).click()
  await startMatch(host)
  await phase(host,'choice')
  await phase(guest,'choice')
  await vote(host,/Bonus/)
  await expect(table(host).getByRole('button',{name:/Bonus/})).toHaveAttribute('aria-pressed','true')
  await expect(table(guest).getByRole('button',{name:/Bonus/})).toHaveAttribute('aria-pressed','false')
  await expect(table(guest).getByRole('button',{name:/Insurance/})).toBeEnabled()
  await host.screenshot({path:info.outputPath('either-or-party-host-sealed.png')})
  await guest.screenshot({path:info.outputPath('either-or-party-guest-unsealed.png')})
  await vote(guest,/Insurance/)
  await phase(host,'review')
  await phase(guest,'review')
  await phase(host,'cubes')
  await phase(guest,'cubes')
  await expect(table(guest).getByRole('img',{name:/Isometric cube stack/})).toBeVisible()
 }finally{await Promise.allSettled(ctx.map(c=>c.close()));stun?.close()}
})
