import {expect,test,type Page} from '@playwright/test'
import {chooseGame} from '../lobby-controls'
import {startMatch} from './start-match'
import {piggyLoopbackStun} from './piggy-bank-loopback'

test.use({launchOptions:{args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--renderer-process-limit=2','--allow-loopback-in-peer-connection','--disable-features=WebRtcHideLocalIpsWithMdns']}})

const board=(p:Page)=>p.getByRole('region',{name:'Dice Poker table',exact:true})
const privateDice=(p:Page)=>board(p).getByRole('group',{name:'Your private dice',exact:true})
const faceDice=(p:Page)=>board(p).locator('[data-poker-face]')
const revealed=(p:Page)=>board(p).getByRole('region',{name:'Showdown ledger',exact:true})
const lock=(p:Page)=>board(p).getByRole('button',{name:'Lock hand',exact:true})
const wager=(p:Page)=>board(p).getByRole('button',{name:/^Wager 2 chips$|^Play for your ante$/})
const fold=(p:Page)=>board(p).getByRole('button',{name:'Fold',exact:true})
const next=(p:Page)=>board(p).getByRole('button',{name:'Deal next round',exact:true})

test('season entry, mobile read-only preview and keyboard lesson into solo practice',async({browser,baseURL},info)=>{
 const context=await browser.newContext({viewport:{width:320,height:710},hasTouch:true,isMobile:true,reducedMotion:'reduce'})
 try{
  const page=await context.newPage()
  await page.goto(baseURL!+'season/1/')
  const card=page.getByRole('article').filter({has:page.getByRole('heading',{name:'Dice Poker',exact:true})})
  await expect(card.getByText('Unplayed final slot')).toBeVisible()
  const cover=card.locator('img[data-arena-art]')
  await cover.scrollIntoViewIfNeeded()
  await expect.poll(()=>cover.evaluate((img:HTMLImageElement)=>img.complete&&img.naturalWidth>0)).toBe(true)
  await card.screenshot({path:info.outputPath('dice-poker-card.png')})
  await card.getByRole('button',{name:'Open Dice Poker',exact:true}).tap()
  const dialog=page.getByRole('dialog',{name:'Dice Poker',exact:true})
  const preview=dialog.locator('[data-real-table-preview]')
  await expect(preview.locator('[data-poker-face]')).toHaveCount(5)
  await expect(preview.getByText('Original fan variant · unaired slot')).toBeVisible()
  await expect.poll(()=>preview.locator('[data-poker-face]').first().evaluate(el=>el.closest('[inert]')!==null)).toBe(true)
  await preview.screenshot({path:info.outputPath('dice-poker-preview.png')})
  await dialog.getByRole('button',{name:'Practice Dice Poker',exact:true}).tap()
  await page.getByRole('button',{name:'Start match',exact:true}).tap()
  const lesson=page.getByRole('region',{name:'How to play'})
  await expect(lesson).toHaveAttribute('data-lesson-kind','worked-example')
  await expect(lesson.locator('[data-poker-example]')).toHaveAttribute('data-poker-example','0')
  await lesson.press('ArrowRight')
  await expect(lesson.locator('[data-poker-example]')).toHaveAttribute('data-poker-example','1')
  await lesson.press('End')
  await expect(lesson.locator('[data-poker-example]')).toHaveAttribute('data-poker-example','3')
  await expect(page.getByRole('timer')).toHaveCount(0)
  await expect(page.getByText('Timers start only after you enter.')).toBeVisible()
  await page.screenshot({path:info.outputPath('dice-poker-guide-mobile.png')})
  await page.getByRole('dialog').getByRole('button',{name:'Enter match',exact:true}).tap()
  await expect(privateDice(page).locator('[data-poker-face]')).toHaveCount(5,{timeout:15_000})
  const dice=privateDice(page).getByRole('button')
  const before=await faceDice(page).evaluateAll(elements=>elements.map(el=>el.getAttribute('data-poker-face')))
  await dice.nth(4).tap()
  await expect(dice.nth(4)).toHaveAttribute('aria-pressed','true')
  expect((await dice.nth(4).boundingBox())!.height).toBeGreaterThanOrEqual(44)
  await page.screenshot({path:info.outputPath('dice-poker-draw-mobile.png')})
  await board(page).getByRole('button',{name:'Reroll 1 die',exact:true}).tap()
  await expect(board(page).getByText('Reroll used. Lock these dice.')).toBeVisible()
  await expect(board(page).getByRole('heading',{name:'Lock your hand'})).toBeVisible()
  expect((await faceDice(page).evaluateAll(elements=>elements.map(el=>el.getAttribute('data-poker-face')))).slice(0,4)).toEqual(before.slice(0,4))
  await expect(privateDice(page).getByRole('button')).toHaveCount(0)
  await lock(page).tap()
  await wager(page).tap()
  await expect(revealed(page)).toBeVisible()
  await expect(board(page).getByText('Bot 1',{exact:true})).toBeVisible()
  await expect(next(page)).toBeEnabled()
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320)
 }finally{await context.close()}
})

test('independent host and guest finish a private ten-round party through invite',async({browser,baseURL},info)=>{
 test.setTimeout(145_000)
 const contexts=await Promise.all([
  browser.newContext({viewport:{width:1280,height:850},reducedMotion:'reduce'}),
  browser.newContext({viewport:{width:360,height:780},hasTouch:true,isMobile:true,reducedMotion:'reduce'}),
 ])
 const stun=process.env.REAL_WEBRTC==='1'?await piggyLoopbackStun():null
 try{
  if(stun)for(const context of contexts){
   await context.route('**/*',route=>new URL(route.request().url()).hostname==='127.0.0.1'?route.continue():route.abort())
   await context.addInitScript(()=>{
    const Native=window.RTCPeerConnection
    window.RTCPeerConnection=class extends Native{
     constructor(...args:ConstructorParameters<typeof Native>){
      super(...args);this.addEventListener('connectionstatechange',()=>document.documentElement.dataset.pokerRtc=this.connectionState)
     }
    }
   })
  }
  const [host,guest]=await Promise.all(contexts.map(c=>c.newPage()))
  await host.goto(baseURL!);await stun?.configure(host)
  await host.getByLabel('Nickname').fill('Ada')
  await host.getByRole('button',{name:'Create party'}).click()
  const code=(await host.getByTestId('room-code').textContent())!
  await chooseGame(host,'dicePoker')
  await guest.goto(baseURL!+'#/join?room='+code);await stun?.configure(guest)
  await guest.getByLabel('Nickname').fill('Bo')
  await guest.getByRole('button',{name:'Join party'}).tap()
  await guest.getByRole('button',{name:'Ready up',exact:true}).tap()
  if(stun)for(const p of [host,guest])await expect(p.locator('html')).toHaveAttribute('data-poker-rtc','connected')
  await startMatch(host)
  for(let round=1;round<=10;round++){
   for(const p of [host,guest]){
    await expect(board(p)).toHaveAttribute('data-poker-phase','draw',{timeout:12_000})
    await expect(board(p)).toHaveAttribute('data-poker-round',String(round))
    await expect(faceDice(p)).toHaveCount(5)
    await expect(revealed(p)).toHaveCount(0)
   }
   if(round===1){
    await privateDice(host).getByRole('button').first().click()
    await board(host).getByRole('button',{name:'Reroll 1 die',exact:true}).click()
    await expect(board(host).getByText('Reroll used. Lock these dice.')).toBeVisible()
    await expect(privateDice(guest).getByRole('button')).toHaveCount(5)
    await board(host).screenshot({path:info.outputPath('dice-poker-table-desktop.png')})
   }
   await lock(host).click()
   await lock(guest).tap()
   if(round===1)await wager(host).click();else await fold(host).click()
   await expect(faceDice(guest)).toHaveCount(5)
   await expect(revealed(guest)).toHaveCount(0)
   await fold(guest).tap()
   await expect(revealed(host).locator('[data-poker-face]')).toHaveCount(round===1?5:0)
   await expect(revealed(guest).locator('[data-poker-face]')).toHaveCount(round===1?5:0)
   await expect(next(guest)).toHaveCount(0)
   if(round===1)await revealed(guest).screenshot({path:info.outputPath('dice-poker-showdown-mobile.png')})
   if(round<10)await next(host).click()
  }
  for(const p of [host,guest]){
   await expect(board(p)).toHaveAttribute('data-poker-phase','finished')
   await expect(board(p)).toHaveCSS('background-color','rgb(36, 24, 18)')
   await expect(board(p).getByRole('region',{name:'Final chip standings'})).toBeVisible()
   await expect(p.getByRole('region',{name:'Match record'})).toBeVisible()
  }
  await board(guest).screenshot({path:info.outputPath('dice-poker-final-mobile.png')})
 }finally{await Promise.allSettled(contexts.map(c=>c.close()));stun?.close()}
})
