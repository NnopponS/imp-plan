import {openTableSettings} from '../lobby-controls'
import {expect,test,type Locator,type Page} from '@playwright/test'

const table=(page:Page)=>page.getByRole('region',{name:'Current table'})
const button=(page:Page,name:string)=>page.getByRole('button',{name,exact:true})
const actions=(page:Page)=>page.getByRole('group',{name:'Match actions'})

async function tapTarget(control:Locator){
 await expect(control).toBeInViewport({ratio:1})
 const box=await control.boundingBox()
 expect(box?.width).toBeGreaterThanOrEqual(44)
 expect(box?.height).toBeGreaterThanOrEqual(44)
}

test('mobile Wall Go lobby makes the whole host and guest readiness journey clear',async({browser,baseURL},testInfo)=>{
 const options={viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce' as const}
 const contexts=await Promise.all([browser.newContext(options),browser.newContext(options)])
 try{
  const [host,guest]=await Promise.all(contexts.map(c=>c.newPage()))
  await host.goto(baseURL!)
  await host.getByLabel('Nickname').fill('Ada')
  await button(host,'Create party').tap()
  // Open the existing picker by contract while it is separately checked by name below.
  await table(host).locator('button.party-choose').tap()
  const picker=host.getByRole('dialog',{name:'Choose a game'})
  await picker.getByRole('searchbox').fill('Wall Go')
  await picker.locator('button[data-game-choice="wallGo"]').tap()
  await expect(table(host).getByRole('heading',{name:'Wall Go',exact:true})).toBeVisible()
  await expect(picker).toHaveCount(0)
  const code=await host.getByTestId('room-code').textContent()
  await guest.goto(baseURL!+'#/join?room='+code)
  await guest.getByLabel('Nickname').fill('Mina')
  await button(guest,'Join party').tap()
  await expect(table(guest).getByRole('heading',{name:'Wall Go',exact:true})).toBeVisible()
  await expect(host.getByRole('region',{name:'Seats'}).getByText('Mina',{exact:true})).toBeVisible()

  for(const [name,page] of [['host',host],['guest',guest]] as const){
   await page.evaluate(()=>{window.scrollTo(0,0);(document.activeElement as HTMLElement)?.blur()})
   await expect.poll(()=>table(page).locator('img[data-arena-art]').evaluate((img:HTMLImageElement)=>img.complete&&img.naturalWidth>0)).toBe(true)
   const path=testInfo.outputPath(name+'-390.png')
   await page.screenshot({path,animations:'disabled'})
   await testInfo.attach(name+'-390',{path,contentType:'image/png'})
   expect((await table(page).locator('.party-cover').boundingBox())!.height).toBeLessThanOrEqual(126)
   expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(390)
   if(name==='host')await tapTarget(table(page).getByRole('button',{name:'Board preview',exact:true}))
   else await expect(table(page).getByRole('button',{name:'Board preview',exact:true})).toHaveCount(0)
   await tapTarget(table(page).getByRole('button',{name:'How to play',exact:true}))
  }
  for(const [width,height] of [[320,640],[640,768]]){
   await host.setViewportSize({width,height})
   const cover=(await table(host).locator('.party-cover').boundingBox())!
   const identity=(await table(host).locator('.party-ident').boundingBox())!
   expect(cover.x+cover.width).toBeLessThanOrEqual(identity.x)
   for(const name of ['Board preview','How to play','Change game','Start match']) await tapTarget(button(host,name))
   expect(await host.evaluate(()=>document.documentElement.scrollWidth)).toBe(width)
  }
  await host.setViewportSize(options.viewport)
  await tapTarget(table(host).getByRole('button',{name:'Change game',exact:true}))
  await expect(table(guest).getByRole('button',{name:'Change game',exact:true})).toHaveCount(0)
  const start=button(host,'Start match')
  const ready=button(guest,'Ready up')
  await tapTarget(start)
  await tapTarget(ready)
  await expect(start).toBeDisabled()
  await expect(actions(host).getByRole('status')).toHaveText('Waiting for 1 player to ready up.')
  await expect(actions(host)).toHaveAccessibleDescription('Waiting for 1 player to ready up.')

  const preview=button(host,'Board preview')
  await preview.tap()
  const sample=host.getByRole('dialog',{name:'Wall Go',exact:true})
  await expect(sample.locator('[data-real-table-preview="wallGo"] [inert]')).toHaveCount(1)
  await host.keyboard.press('Escape')
  await expect(sample).toHaveCount(0)
  await expect(preview).toBeFocused()
  const tutorial=button(guest,'How to play')
  await tutorial.tap()
  await expect(guest.getByRole('dialog',{name:'Wall Go'}).getByRole('region',{name:'How to play'})).toBeVisible()
  await guest.keyboard.press('Escape')
  await expect(tutorial).toBeFocused()

  await ready.tap()
  await expect(actions(guest).getByRole('status')).toHaveText('Ready. Waiting for the host.')
  await expect(start).toBeEnabled()
  await start.tap()
  await button(host,'Enter match').tap()
  const board='Wall Go territory board'
  const hostBoard=host.getByRole('region',{name:board})
  const guestBoard=guest.getByRole('region',{name:board})
  await expect(hostBoard).toBeVisible()
  await expect(guestBoard).toBeVisible()
  await hostBoard.getByRole('button',{name:/^A1\b/}).tap()
  await hostBoard.getByRole('button',{name:'East edge A1 to B1',exact:true}).tap()
  await expect(guestBoard.locator('[data-wall-go="placed"]')).toHaveCount(1)
 }finally{await Promise.allSettled(contexts.map(c=>c.close()))}
})

test('320px keyboard setup and tablet/desktop retain distinct practice controls',async({browser,baseURL})=>{
 const context=await browser.newContext({viewport:{width:320,height:640},reducedMotion:'reduce'})
 try{
  const page=await context.newPage()
  await page.goto(baseURL!+'season/2/')
  await button(page,'Practice Wall Go').press('Enter')
  const change=table(page).getByRole('button',{name:'Change game',exact:true})
  for(const [width,height] of [[320,640],[768,1024],[1440,900]]){
   await page.setViewportSize({width,height})
   for(const name of ['Board preview','How to play','Change game','Start match']) await tapTarget(button(page,name))
   expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width)
  }
  await change.press('Enter')
  await expect(page.getByRole('searchbox',{name:'Find a game',exact:true})).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(change).toBeFocused()
  await expect(actions(page).getByRole('status')).toHaveCount(0)
  await expect(page.getByLabel('Nickname')).toHaveCount(0)
 }finally{await context.close()}
})

test('Thai Word Tower setup has clean panel surfaces and separate touch targets',async({page,baseURL},testInfo)=>{
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.setViewportSize({width:447,height:850})
 await page.goto(baseURL!+'th/season/1/')
 await page.locator('#practice-gallery-tower').click()
 const room=page.locator('.room[data-practice-lobby]')
 await expect(room.locator('[data-party-game="tower"] h2')).toHaveText('หอคำศัพท์')
 await expect(room.locator('[data-game-language="en"]')).toHaveText('ใช้คำศัพท์ภาษาอังกฤษเท่านั้น')
 const panels=room.locator(':is(.party-workspace,.table-instruments,.roster)')
 await expect(panels).toHaveCount(3)
 for(const width of [320,447,768,1280]){
  await page.setViewportSize({width,height:850})
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width)
  for(const panel of await panels.all()){
   expect(await panel.evaluate(e=>Object.fromEntries(['::before','::after'].map(p=>[p,getComputedStyle(e,p).content])))).toEqual({'::before':'none','::after':'none'})
   expect(await panel.evaluate(e=>getComputedStyle(e).borderTopWidth)).toBe('1px')
  }
  for(const item of await room.locator('.party-pick-actions button').all()){
   const b=await item.boundingBox()
   expect(b?.width).toBeGreaterThanOrEqual(44)
   expect(b?.height).toBeGreaterThanOrEqual(44)
  }
 }
 await page.setViewportSize({width:447,height:850})
 const preview=room.locator('.party-pick-actions button').first()
 await preview.click()
 await expect(page.getByRole('dialog')).toBeVisible()
 await page.keyboard.press('Escape')
 await expect(preview).toBeFocused()
 await openTableSettings(page)
 const settings=room.locator('.table-instruments')
 await settings.locator('summary').click()
 await expect(settings.locator('details[open]')).toHaveCount(1)
 await settings.locator('summary').click()
 await room.evaluate(el=>el.scrollIntoView({block:'start'}))
 const path=testInfo.outputPath('thai-word-tower-setup.png')
 await page.screenshot({path,animations:'disabled'})
 await testInfo.attach('Thai Word Tower setup',{path,contentType:'image/png'})
 await room.locator('.party-main-actions button.primary').click()
 await expect(page.getByRole('dialog')).toBeVisible()
})
