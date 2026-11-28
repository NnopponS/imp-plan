import {expect,test,type Page} from '@playwright/test'
import {chooseGame} from '../lobby-controls'
import {startMatch} from './start-match'
import {piggyLoopbackStun} from './piggy-bank-loopback'

test.use({launchOptions:{args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--renderer-process-limit=2','--allow-loopback-in-peer-connection','--disable-features=WebRtcHideLocalIpsWithMdns']}})
const table=(p:Page)=>p.getByRole('region',{name:'Sniper Hold’em table',exact:true})
const privateCards=(p:Page)=>table(p).getByRole('group',{name:'Your private cards',exact:true})
const community=(p:Page)=>table(p).getByRole('group',{name:'Community cards',exact:true})
const review=(p:Page)=>table(p).getByRole('region',{name:'Showdown ledger',exact:true})
const buttons=(p:Page,name:string|RegExp)=>table(p).getByRole('button',{name,exact:true})
const faced='[data-sniper-card=face]'

async function callStraight(p:Page,rank='8'){
 await table(p).getByLabel('Hand category').selectOption({label:'Straight'})
 await table(p).getByLabel('Main number').selectOption(rank)
 await buttons(p,'Declare snipe').click()
}
test('Season 2 artwork, mobile lesson and practice all lead to a real declaration',async({browser,baseURL},info)=>{
 const ctx=await browser.newContext({viewport:{width:320,height:710},hasTouch:true,isMobile:true,reducedMotion:'reduce'})
 try{
  const page=await ctx.newPage()
  await page.goto(baseURL!+'season/2/')
  const card=page.getByRole('article').filter({has:page.getByRole('heading',{name:'Sniper Hold’em',exact:true})})
  await expect(card.getByText('Prison Match',{exact:true})).toBeVisible()
  const cover=card.locator('img[data-arena-art]')
  await cover.scrollIntoViewIfNeeded()
  await expect.poll(()=>cover.evaluate((e:HTMLImageElement)=>e.complete&&e.naturalWidth>0)).toBe(true)
  await card.screenshot({path:info.outputPath('sniper-cover.png')})
  await card.getByRole('button',{name:'Open Sniper Hold’em',exact:true}).tap()
  const dialog=page.getByRole('dialog',{name:'Sniper Hold’em',exact:true})
  const example=dialog.locator('[data-real-table-preview="sniperHoldem"]')
  await expect(example.locator(faced)).toHaveCount(4)
  await expect(example.locator('[data-sniper-card=covered]')).toHaveCount(2)
  await expect.poll(()=>example.locator(faced).first().evaluate(e=>!!e.closest('[inert]'))).toBe(true)
  await example.screenshot({path:info.outputPath('sniper-preview.png')})
  await dialog.getByRole('button',{name:'Practice Sniper Hold’em',exact:true}).tap()
  await page.getByRole('button',{name:'Start match',exact:true}).tap()
  const lesson=page.getByRole('region',{name:'How to play'})
  await expect(lesson).toHaveAttribute('data-lesson-kind','worked-example')
  await lesson.press('End')
  await expect(lesson.locator('[data-sniper-example]')).toHaveAttribute('data-sniper-example','3')
  await expect(page.getByRole('timer')).toHaveCount(0)
  await page.screenshot({path:info.outputPath('sniper-lesson-mobile.png')})
  await page.getByRole('dialog').getByRole('button',{name:'Enter match',exact:true}).tap()
  await expect(privateCards(page).locator(faced)).toHaveCount(2,{timeout:15_000})
  await expect(community(page).locator(faced)).toHaveCount(2)
  await table(page).screenshot({path:info.outputPath('sniper-first-mobile.png')})
  for(let i=0;i<8;i++){
   await expect.poll(async()=>await buttons(page,'Check').isVisible()||await buttons(page,/^Call [123]$/).isVisible()||await buttons(page,'Declare snipe').isVisible()).toBe(true)
   if(await buttons(page,'Declare snipe').isVisible())break
   const action=await buttons(page,'Check').isVisible()?buttons(page,'Check'):buttons(page,/^Call [123]$/)
   expect((await action.boundingBox())!.height).toBeGreaterThanOrEqual(44)
   await action.tap()
  }
  await expect(community(page).locator(faced)).toHaveCount(4)
  await callStraight(page)
  await expect(table(page).getByRole('region',{name:'Public declarations'}).getByText('8 straight',{exact:true}).first()).toBeVisible()
  await expect(review(page).locator(faced)).toHaveCount(4)
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320)
  await table(page).screenshot({path:info.outputPath('sniper-showdown-mobile.png')})
 }finally{await ctx.close()}
})
test('an invited mobile player and desktop host exchange public turns without exposing private pairs',async({browser,baseURL},info)=>{
 test.setTimeout(145_000)
 const contexts=await Promise.all([
  browser.newContext({viewport:{width:1280,height:850},reducedMotion:'reduce'}),
  browser.newContext({viewport:{width:360,height:780},hasTouch:true,isMobile:true,reducedMotion:'reduce'}),
 ])
 const stun=process.env.REAL_WEBRTC==='1'?await piggyLoopbackStun():null
 try{
  if(stun)for(const c of contexts){
   await c.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort())
   await c.addInitScript(()=>{
    const Native=window.RTCPeerConnection
    window.RTCPeerConnection=class extends Native{
     constructor(...args:ConstructorParameters<typeof Native>){
      super(...args);this.addEventListener('connectionstatechange',()=>document.documentElement.dataset.sniperRtc=this.connectionState)
     }
    }
   })
  }
  const [host,guest]=await Promise.all(contexts.map(c=>c.newPage()))
  await host.goto(baseURL!);await stun?.configure(host)
  await host.getByLabel('Nickname').fill('Ada')
  await host.getByRole('button',{name:'Create party',exact:true}).click()
  const code=(await host.getByTestId('room-code').textContent())!
  await chooseGame(host,'sniperHoldem')
  await guest.goto(baseURL!+'#/join?room='+code);await stun?.configure(guest)
  await guest.getByLabel('Nickname').fill('Bo')
  await guest.getByRole('button',{name:'Join party',exact:true}).tap()
  await guest.getByRole('button',{name:'Ready up',exact:true}).tap()
  if(stun)for(const p of [host,guest])await expect(p.locator('html')).toHaveAttribute('data-sniper-rtc','connected')
  await startMatch(host)
  async function actor(name:string){
   await expect.poll(async()=>await buttons(host,name).isEnabled({timeout:100}).catch(()=>false)||await buttons(guest,name).isEnabled({timeout:100}).catch(()=>false),{timeout:15_000}).toBe(true)
   return await buttons(host,name).isVisible()?host:guest
  }
  const waitStep=(step:number)=>Promise.all([host,guest].map(p=>expect(table(p)).toHaveAttribute('data-sniper-step',String(step),{timeout:12_000})))
  async function play(p:Page,name:string){
   const step=Number(await table(p).getAttribute('data-sniper-step'))+1
   await buttons(p,name).click();await waitStep(step)
  }
  for(let round=1;round<=8;round++){
   for(const p of [host,guest]){
    await expect(table(p)).toHaveAttribute('data-sniper-round',String(round),{timeout:15_000})
    await expect(privateCards(p).locator(faced)).toHaveCount(2)
    await expect(community(p).locator(faced)).toHaveCount(2)
    await expect(table(p).locator(faced)).toHaveCount(4)
    await expect(review(p)).toHaveCount(0)
   }
   const first=await actor('Check')
   await play(first,'Check')
   const second=await actor('Check')
   expect(second).not.toBe(first)
   if(round===1){
    await play(second,'Bet 1')
    await play(first,'Call 1')
   }else await play(second,'Check')
   await play(await actor('Check'),'Check')
   await play(await actor('Check'),'Check')
   await expect(community(host).locator(faced)).toHaveCount(4)
   await expect(community(guest).locator(faced)).toHaveCount(4)
   if(round===1){
    await table(host).screenshot({path:info.outputPath('sniper-declare-desktop.png')})
    const declaring=await actor('Pass'),step=Number(await table(declaring).getAttribute('data-sniper-step'))+1
    await callStraight(declaring);await waitStep(step)
    await expect(table(host).getByRole('region',{name:'Public declarations'}).getByText('8 straight',{exact:true})).toBeVisible()
   }else await play(await actor('Pass'),'Pass')
   await play(await actor('Pass'),'Pass')
   for(const p of [host,guest]){
    await expect(review(p).locator(faced)).toHaveCount(4)
    await expect(privateCards(p)).toHaveCount(0)
   }
   await expect(buttons(guest,'Deal next hand')).toHaveCount(0)
   if(round<8)await buttons(host,'Deal next hand').click()
  }
  for(const p of [host,guest]){
   await expect(table(p)).toHaveAttribute('data-sniper-phase','finished')
   await expect(table(p).getByRole('region',{name:'Final standings'})).toBeVisible()
   await expect(p.getByRole('region',{name:'Match record'})).toBeVisible()
  }
  await table(guest).screenshot({path:info.outputPath('sniper-final-mobile.png')})
 }finally{await Promise.allSettled(contexts.map(c=>c.close()));stun?.close()}
})
