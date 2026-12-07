import {chromium,expect,test,type Page} from '@playwright/test'
import {chooseGame} from '../lobby-controls'
import {startMatch} from './start-match'
import {piggyLoopbackStun} from './piggy-bank-loopback'

const table=(p:Page)=>p.getByRole('region',{name:'Mystery Stock Market table',exact:true})
const phase=(p:Page,key:string)=>expect(table(p)).toHaveAttribute('data-market-phase',key)
const quote=(p:Page,code:string)=>table(p).locator('[data-stock-price="'+code+'"]')
const holding=(p:Page,code:string)=>table(p).locator('[data-holding="'+code+'"]')
const act=(p:Page,name:string)=>table(p).getByRole('button',{name,exact:true})
const clear=async(p:Page)=>{await p.clock.fastForward(3850);await p.clock.fastForward(3350)}
const buyClue=async(p:Page)=>{
 await table(p).getByText('Private dossier',{exact:false}).first().click()
 await table(p).getByLabel('Stock',{exact:true}).selectOption('4')
 await act(p,'Buy dossier').click()
 await expect(table(p).getByLabel('Private dossier',{exact:true})).toContainText('PRIVATE DOSSIER · E')
}

test('320px accountless practice reads the worked example and completes all eight rounds',async({browser,baseURL},info)=>{
 test.setTimeout(90000)
 const context=await browser.newContext({viewport:{width:320,height:800},hasTouch:true,isMobile:true,reducedMotion:'reduce'})
 try{
  const page=await context.newPage(),errors:string[]=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.setDefaultTimeout(9_000)
  await page.clock.install()
  await page.goto(baseURL!+'season/3/')
  const practice=page.getByRole('button',{name:'Practice Mystery Stock Market',exact:true})
  await practice.scrollIntoViewIfNeeded()
  const cover=page.locator('[data-preview-game="mysteryMarket"]:visible img[data-arena-art]').first()
  await expect.poll(()=>cover.evaluate((e:HTMLImageElement)=>e.complete&&e.naturalWidth>0)).toBe(true)
  await practice.tap()
  await expect(page.getByRole('textbox',{name:'Nickname'})).toHaveCount(0)
  await expect(page.getByRole('button',{name:'Remove Bot 1 from seat 2'})).toBeVisible()
  await page.getByRole('button',{name:'Start match',exact:true}).tap()
  const dialog=page.getByRole('dialog'),lesson=dialog.getByRole('region',{name:'How to play'})
  const frames=[/Five fictional listings/,/A sealed ticket buys/,/After clearing/,/The final ledger/]
  for(const [i,frame] of frames.entries()){
   await expect(lesson.getByRole('img',{name:frame})).toBeVisible()
   if(i<frames.length-1)await lesson.press('ArrowRight')
  }
  await dialog.getByRole('button',{name:'Enter match',exact:true}).tap()
  await phase(page,'trade')
  await expect(act(page,'Sell one A')).toBeDisabled()
  await table(page).getByText('Market tape',{exact:false}).first().tap()
  await expect(table(page).getByRole('table',{name:'Three-step sample tape'}).getByRole('row')).toHaveCount(4)
  await table(page).getByText('Market tape',{exact:false}).first().tap()
  await buyClue(page)
  await act(page,'Buy one A').tap()
  await expect(table(page).getByText('85 chips',{exact:true})).toBeVisible()
  await table(page).screenshot({path:info.outputPath('market-mobile-trade.png')})
  for(let round=1;round<=8;round++){
   await phase(page,'trade')
   await expect(table(page)).toContainText('ROUND '+round+' OF 8')
   if(round===4)await expect(table(page).getByLabel('Public market signal')).toContainText('Rule families public')
   if(round===7)await expect(table(page).getByLabel('Public market signal')).toContainText('All rules public')
   if(round===2)await act(page,'Sell one A').tap()
   await act(page,round<=2?'Seal ticket':'Seal no trade').tap()
   await page.clock.fastForward(950)
   await phase(page,'review')
   if(round<=2)await expect(holding(page,'A')).toHaveText((round===1?1:0)+' owned')
   await expect(table(page).getByRole('list',{name:'Final standings'})).toHaveCount(0)
   await clear(page)
  }
  await phase(page,'done')
  await expect(table(page).getByRole('list',{name:'Final standings'}).getByRole('listitem')).toHaveCount(2)
  await expect(page.getByRole('region',{name:'Match record'})).toBeVisible()
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320)
  expect(errors).toEqual([])
  await table(page).screenshot({path:info.outputPath('market-mobile-results.png')})
 }finally{await context.close()}
})

test('two connected browser contexts keep dossiers and orders private and finish the same final ledger',async({browser,baseURL},info)=>{
 test.setTimeout(115000)
 const stun=process.env.REAL_WEBRTC==='1'?await piggyLoopbackStun():null
 const rtc=stun?await chromium.launch({args:['--no-sandbox','--disable-dev-shm-usage','--allow-loopback-in-peer-connection','--disable-features=WebRtcHideLocalIpsWithMdns']}):null
 const chosen=rtc??browser
 const contexts=await Promise.all([
  chosen.newContext({viewport:{width:1280,height:820},reducedMotion:'reduce'}),
  chosen.newContext({viewport:{width:390,height:780},hasTouch:true,isMobile:true,reducedMotion:'reduce'})
 ])
 try{
  if(stun)for(const c of contexts)await c.addInitScript(()=>{
   const Original=window.RTCPeerConnection
   window.RTCPeerConnection=class extends Original{
    constructor(...args:ConstructorParameters<typeof Original>){super(...args);this.addEventListener('connectionstatechange',()=>{
     document.documentElement.dataset.marketRtc=this.connectionState
    })}
   }
  })
  const [host,guest]=await Promise.all(contexts.map(c=>c.newPage()))
  await host.clock.install()
  await host.goto(baseURL!)
  await stun?.configure(host)
  await host.getByLabel('Nickname').fill('Atlas')
  await host.getByRole('button',{name:'Create party'}).click()
  const code=(await host.getByTestId('room-code').textContent())!
  await chooseGame(host,'mysteryMarket')
  await guest.goto(baseURL!+'#/join?room='+code)
  await stun?.configure(guest)
  await guest.getByLabel('Nickname').fill('Clover')
  await guest.getByRole('button',{name:'Join party'}).tap()
  await guest.getByRole('button',{name:'Ready up',exact:true}).tap()
  if(stun)for(const peer of [host,guest])await expect(peer.locator('html')).toHaveAttribute('data-market-rtc','connected')
  await startMatch(host)
  await phase(host,'trade')
  await phase(guest,'trade')
  await buyClue(guest)
  await expect(table(host).getByLabel('Private dossier',{exact:true})).toHaveCount(0)
  await expect(table(host).getByRole('complementary',{name:'Your private portfolio'})).toContainText('100')
  await host.screenshot({path:info.outputPath('market-desktop-trade.png'),fullPage:true})
  for(let round=1;round<=8;round++){
   await phase(host,'trade')
   await phase(guest,'trade')
   if(round===1){await act(guest,'Edit order for Brassworks').tap();await act(guest,'Buy one B').tap()}
   await act(guest,round===1?'Seal ticket':'Seal no trade').tap()
   await expect(table(guest).locator('.mk-status')).toContainText('Ticket sealed.')
   await expect(table(host).locator('.mk-status')).not.toContainText('Ticket sealed.')
   if(round===1){
    await expect(holding(host,'B')).toHaveText('0 owned')
    await act(host,'Buy one A').click()
   }
   await act(host,round===1?'Seal ticket':'Seal no trade').click()
   await phase(guest,'review')
   await phase(host,'review')
   expect(await quote(host,'A').textContent()).toBe(await quote(guest,'A').textContent())
   if(round===1){
    await expect(holding(guest,'B')).toHaveText('1 owned')
    await expect(holding(host,'B')).toHaveText('0 owned')
    expect(await table(host).getByRole('region',{name:'Public clearing ledger'}).locator('[data-stock-price="B"]').textContent()).toMatch(/^10 → /)
   }
   await clear(host)
  }
  for(const peer of [host,guest])await phase(peer,'done')
  const totals=async(p:Page)=>table(p).getByRole('list',{name:'Final standings'}).innerText()
  expect((await totals(host)).replace(' (you)','')).toBe((await totals(guest)).replace(' (you)',''))
  await expect(guest.getByRole('region',{name:'Match record'})).toBeVisible()
  expect(await guest.evaluate(()=>document.documentElement.scrollWidth)).toBe(390)
 }finally{await Promise.allSettled(contexts.map(c=>c.close()));await rtc?.close();stun?.close()}
})
