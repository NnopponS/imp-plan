import {test,expect,type Locator,type Page} from '@playwright/test'
import {chooseGame} from '../lobby-controls'
import {startMatch} from './start-match'
import {piggyLoopbackStun} from './piggy-bank-loopback'

test.use({launchOptions:{args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--renderer-process-limit=2','--allow-loopback-in-peer-connection','--disable-features=WebRtcHideLocalIpsWithMdns']}})

const table=(page:Page)=>page.getByRole('region',{name:'Card Janggi table'})
const cards=['Rat','Horse','Monkey','Elephant','Giraffe']
const attack=['Giraffe','Horse','Monkey','Rat','Elephant']
const defense=['Rat','Horse','Elephant','Giraffe','Monkey']
const phase=(loc:Locator,value:string)=>expect(loc).toHaveAttribute('data-janggi-phase',value,{timeout:11_000})
async function order(loc:Locator,names:string[],touch=false){
 const n=Number(await loc.locator('[data-janggi-layout]').getAttribute('data-janggi-layout'))
 for(const name of names.slice(0,n)){
  const card=loc.getByRole('button',{name:'Add '+name,exact:true})
  if(touch)await card.tap();else await card.click()
 }
 const lock=loc.getByRole('button',{name:'Seal card order',exact:true})
 if(touch)await lock.tap();else await lock.click()
}
async function play(loc:Locator,touch=false){
 const hit=(cell:Locator)=>touch?cell.tap():cell.click()
 const source=loc.locator('[data-janggi-source=true]').first()
 await expect(source).toBeVisible()
 await hit(source)
 await expect(source).toHaveAttribute('aria-pressed','true')
 const target=loc.locator('[data-janggi-target=true]').first()
 await expect(target).toBeVisible()
 await hit(target)
}

test('320px touch: playable catalog card, readable lesson, private order and real bot reply',async({browser,baseURL},info)=>{
 const ctx=await browser.newContext({viewport:{width:320,height:690},isMobile:true,hasTouch:true,reducedMotion:'reduce'})
 try{
  const page=await ctx.newPage()
  await page.goto(baseURL!+'season/3/')
  const playable=page.getByRole('button',{name:'Practice Card Janggi',exact:true})
  await expect(playable).toBeVisible()
  const cover=page.locator('[data-preview-game=cardJanggi] img[data-arena-art]')
  await cover.scrollIntoViewIfNeeded()
  await expect.poll(()=>cover.evaluate((image:HTMLImageElement)=>image.complete&&image.naturalWidth)).toBeGreaterThan(0)
  await playable.tap()
  await page.getByRole('button',{name:'Start match',exact:true}).tap()
  const brief=page.getByRole('dialog')
  await expect(brief.getByRole('heading',{name:'Two ways to win'})).toBeVisible()
  await brief.getByRole('region',{name:'How to play'}).press('ArrowRight')
  await expect(brief.locator('[data-janggi-lesson="1"]')).toBeVisible()
  await brief.getByRole('button',{name:'Enter match',exact:true}).tap()
  const board=table(page)
  await phase(board,'layout')
  await expect(board.locator('[data-janggi-cell]')).toHaveCount(30)
  await expect(board.locator('[data-janggi-cell="a6"]')).toHaveCSS('background-image',/radial-gradient/)
  await expect(board.locator('[data-janggi-cell="b6"]')).toHaveCSS('background-image',/rgb\(133, 85, 61\)/)
  await expect(board.getByRole('button',{name:'Seal card order',exact:true})).toBeDisabled()
  await board.getByRole('button',{name:'Add Rat',exact:true}).tap()
  await board.getByRole('button',{name:/Remove Rat from slot 1/}).tap()
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320)
  await page.screenshot({path:info.outputPath('card-janggi-320-order.png')})
  await order(board,cards,true)
  await expect(board).toHaveAttribute('data-janggi-control','self')
  await play(board,true)
  await expect(board).toHaveAttribute('data-janggi-control','self')
  await expect(board.locator('[data-janggi-history]')).toContainText('Bot 1')
  const source=board.locator('[data-janggi-source=true]').first()
  await source.tap()
  await board.locator('[data-janggi-grid]').scrollIntoViewIfNeeded()
  await page.screenshot({path:info.outputPath('card-janggi-320-targets.png')})
  await expect(page.getByRole('alert')).toHaveCount(0)
 }finally{await ctx.close()}
})

test('two clients: independent seals, public first cards, board sync, alternating starters and final 2–0',async({browser,baseURL},info)=>{
 const contexts=await Promise.all([browser.newContext({viewport:{width:1280,height:900}}),browser.newContext({viewport:{width:390,height:780},reducedMotion:'reduce'})])
 const stun=process.env.REAL_WEBRTC==='1'?await piggyLoopbackStun():null
 try{
  if(stun)for(const context of contexts){
   await context.route('**/*',route=>new URL(route.request().url()).hostname==='127.0.0.1'?route.continue():route.abort())
   await context.addInitScript(()=>{
    const Native=window.RTCPeerConnection
    window.RTCPeerConnection=class extends Native{
     constructor(...args:ConstructorParameters<typeof Native>){
      super(...args);this.addEventListener('connectionstatechange',()=>document.documentElement.dataset.janggiRtc=this.connectionState)
     }
    }
   })
  }
  const [host,guest]=await Promise.all(contexts.map(c=>c.newPage()))
  await host.goto(baseURL!);await stun?.configure(host);await host.getByLabel('Nickname').fill('Ivory');await host.getByRole('button',{name:'Create party'}).click()
  const invite=await host.getByTestId('room-code').innerText()
  await chooseGame(host,'cardJanggi')
  await guest.goto(baseURL!+'#/join?room='+invite);await stun?.configure(guest);await guest.getByLabel('Nickname').fill('Cedar')
  await guest.getByRole('button',{name:'Join party'}).click()
  const ready=guest.getByRole('button',{name:'Ready up',exact:true})
  await expect(ready).toBeVisible({timeout:14_000})
  await ready.click()
  if(stun)for(const p of [host,guest])await expect(p.locator('html')).toHaveAttribute('data-janggi-rtc','connected')
  await startMatch(host)
  const a=table(host),b=table(guest)
  await phase(a,'layout');await phase(b,'layout')
  const opener=await a.getAttribute('data-janggi-starter')
  const firstSize=Number(await a.locator('[data-janggi-layout]').getAttribute('data-janggi-layout'))
  expect(Number(await b.locator('[data-janggi-layout]').getAttribute('data-janggi-layout'))).toBe(9-firstSize)
  await order(a,attack)
  await expect(a.locator('[data-janggi-rack="0"]')).toHaveAttribute('data-janggi-face','')
  await expect(b.locator('[data-janggi-rack="0"]')).toHaveAttribute('data-janggi-face','')
  await expect(b.locator('[data-janggi-rack="0"]')).toContainText('Sealed')
  await expect(b.locator('[data-janggi-rack="0"]')).not.toContainText('Giraffe')
  await order(b,defense)
  await phase(a,'move');await phase(b,'move')
  await expect(a.locator('[data-janggi-rack="0"]')).toHaveAttribute('data-janggi-face','giraffe')
  await expect(a.locator('[data-janggi-rack="1"]')).toHaveAttribute('data-janggi-face','rat')
  await expect(a.locator('[data-janggi-rack="1"]')).not.toContainText('Elephant')
  const slide=async(board:Locator,from:string,to:string,other:Locator)=>{
   const cell=(which:Locator,square:string)=>which.locator('[data-janggi-cell="'+square+'"]')
   const start=cell(board,from), end=cell(board,to)
   await expect(start).toHaveAttribute('data-janggi-source','true')
   await start.press('Enter')
   await expect(end).toHaveAttribute('data-janggi-target','true')
   await end.press('Enter')
   await expect(cell(other,to)).toHaveAttribute('data-janggi-moved','true')
  }
  const capture=async(starter:string|null,screenshot=false)=>{
   if(starter==='1')await slide(b,'b6','a6',a)
   await slide(a,'c1','c3',b)
   await slide(b,starter==='1'?'a6':'b6',starter==='1'?'b4':'a6',a)
   await slide(a,'c3','b5',b)
   await slide(b,starter==='1'?'b4':'a6',starter==='1'?'a3':'b4',a)
   if(screenshot)await host.screenshot({path:info.outputPath('card-janggi-desktop-play.png')})
   await slide(a,'b5','c6',b)
  }
  await capture(opener,true)
  await phase(b,'review')
  await expect(b).toContainText('Ivory wins the round')
  await expect(b).toContainText('The rival great piece was captured.')
  await phase(a,'layout')
  const secondStarter=opener==='0'?'1':'0'
  await expect(a).toHaveAttribute('data-janggi-starter',secondStarter)
  await Promise.all([order(a,attack),order(b,defense)])
  await phase(b,'move')
  await capture(secondStarter)
  await phase(b,'finished')
  await expect(b).toContainText('Ivory wins the match')
  const scores=b.getByRole('list',{name:'Rounds won'}).getByRole('listitem')
  await expect(scores.nth(0)).toHaveText(/Ivory.*2/)
  await expect(scores.nth(1)).toHaveText(/Cedar.*0/)
  await expect(host.getByRole('button',{name:'Rematch',exact:true})).toBeVisible()
  await a.screenshot({path:info.outputPath('card-janggi-desktop-2-0.png')})
 }finally{await Promise.allSettled(contexts.map(c=>c.close()));stun?.close()}
})
