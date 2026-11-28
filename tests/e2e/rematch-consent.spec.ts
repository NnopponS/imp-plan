import {expect,test,type Browser,type Page} from '@playwright/test'
import {startMatch} from './start-match'
import {piggyLoopbackStun} from './piggy-bank-loopback'

test.use({launchOptions:{args:['--no-sandbox','--disable-dev-shm-usage','--allow-loopback-in-peer-connection','--disable-features=WebRtcHideLocalIpsWithMdns']}})

const result=(page:Page)=>page.getByRole('region',{name:'Chamber record',exact:true})
const invitation=(page:Page)=>page.getByRole('dialog',{name:'Rematch invitation',exact:true})
const replay=(page:Page)=>page.getByRole('button',{name:'Rematch',exact:true})
const move=(page:Page,r:number,c:number)=>page.getByRole('button',{name:'Row '+r+', column '+c+', open',exact:true})

type FinishedMatch={host:Page,guest:Page,code:string,url:string}
async function withFinishedMatch(browser:Browser,baseURL:string,verify:(match:FinishedMatch)=>Promise<void>){
 const desk=await browser.newContext({viewport:{width:1100,height:800},reducedMotion:'reduce'})
 const phone=await browser.newContext({viewport:{width:320,height:680},isMobile:true,hasTouch:true,reducedMotion:'reduce'})
 const stun=process.env.REAL_WEBRTC==='1'?await piggyLoopbackStun():null
 try{
  if(stun)for(const context of [desk,phone])await context.route('**/*',route=>new URL(route.request().url()).hostname==='127.0.0.1'?route.continue():route.abort())
  const host=await desk.newPage(),guest=await phone.newPage()
  await host.goto(baseURL)
  await stun?.configure(host)
  await host.getByLabel('Nickname').fill('Slate')
  await host.getByRole('button',{name:'Create party',exact:true}).click()
  const code=(await host.getByTestId('room-code').textContent())!
  const url=baseURL+'#/join?room='+code
  await guest.goto(url)
  await stun?.configure(guest)
  await guest.getByLabel('Nickname').fill('Ash')
  await guest.getByRole('button',{name:'Join party',exact:true}).tap()
  await guest.getByRole('button',{name:'Ready up',exact:true}).tap()
  await startMatch(host)
  for(let c=1;c<5;c++){
   await move(host,1,c).click()
   await move(guest,2,c).tap()
  }
  await move(host,1,5).click()
  await expect(result(host)).toBeVisible()
  await expect(result(guest)).toBeVisible()
  await verify({host,guest,code,url})
 }finally{await Promise.allSettled([desk.close(),phone.close()]);stun?.close()}
}

test('declining an online rematch preserves both finished boards',async({browser,baseURL},info)=>{
 test.setTimeout(90_000)
 await withFinishedMatch(browser,baseURL!,async({host,guest})=>{
  await replay(host).click()
  const incoming=invitation(guest)
  await expect(incoming.getByText('Slate',{exact:true})).toBeVisible()
  await expect(host.getByText(/Waiting for consent/i)).toBeVisible()
  await expect(result(host)).toBeVisible()
  await expect(incoming.getByRole('button',{name:'Decline',exact:true})).toBeFocused()
  for(const choice of ['Decline','Accept']){
   const box=await incoming.getByRole('button',{name:choice,exact:true}).boundingBox()
   expect(box?.height??0).toBeGreaterThanOrEqual(44)
  }
  expect(await guest.evaluate(()=>document.documentElement.scrollWidth)).toBe(320)
  await incoming.screenshot({path:info.outputPath('rematch-invitation-320.png')})
  await incoming.getByRole('button',{name:'Decline',exact:true}).tap()
  await expect(incoming).not.toBeVisible()
  await expect(host.getByText('Ash declined the rematch.',{exact:true})).toBeVisible()
  await expect(guest.getByText('Ash declined the rematch.',{exact:true})).toBeVisible()
  await expect(result(host)).toBeVisible()
  await expect(result(guest)).toBeVisible()
  await expect(replay(host)).toHaveCount(0)
  await host.getByRole('button',{name:'Return to lobby',exact:true}).click()
  await expect(guest.getByRole('button',{name:'Ready up',exact:true})).toBeVisible()
 })
})

test('accepting a guest rematch starts a fresh board without leaving the room',async({browser,baseURL})=>{
 test.setTimeout(90_000)
 await withFinishedMatch(browser,baseURL!,async({host,guest,code,url})=>{
  await replay(guest).tap()
  const incoming=invitation(host)
  await expect(incoming.getByText('Ash',{exact:true})).toBeVisible()
  await expect(result(guest)).toBeVisible()
  await expect(guest.getByTestId('room-code')).toHaveText(code)
  await incoming.getByRole('button',{name:'Accept',exact:true}).press('Enter')
  await expect(incoming).not.toBeVisible()
  await expect(result(guest)).not.toBeVisible()
  await expect(guest.getByRole('heading',{name:'Your turn',exact:true})).toBeVisible()
  expect(guest.url()).toBe(url)
  await expect(move(guest,1,1)).toHaveAttribute('aria-disabled','false')
 })
})
