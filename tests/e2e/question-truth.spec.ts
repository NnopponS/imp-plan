import {expect,test,type Page} from '@playwright/test'
import {chooseGame} from '../lobby-controls'
import {startMatch} from './start-match'

const vault=(p:Page)=>p.getByRole('region',{name:'Question and Truth table'})
const control=(p:Page,name:string)=>vault(p).getByRole('button',{name,exact:true})
const rankLabels=['A','2','3','4','5','6','7','8','9','10','J','Q','K']
async function sealLine(p:Page,start:number){
 for(const label of rankLabels.slice(start,start+8))await control(p,'Add '+label+' of Clubs').click()
 await control(p,'Seal my line').click()
}
async function bid(p:Page,amount:number){
 await vault(p).getByRole('spinbutton',{name:'Bid amount'}).fill(String(amount))
 await control(p,'Seal bid').click()
}
async function callTruth(p:Page,start:number){
 await control(p,'Truth').click()
 for(let i=0;i<8;i++)await vault(p).getByLabel('Rank in slot '+(i+1),{exact:true}).selectOption(String(start+i))
 await control(p,'Call Truth').click()
}
const phase=(p:Page,value:string)=>expect(vault(p)).toHaveAttribute('data-qt-phase',value)

test('two connected browser contexts lock privately, trade a truthful clue and a wrong guess, then reveal a complete win',async({browser,baseURL},info)=>{
 test.setTimeout(90_000)
 const desktop=await browser.newContext({viewport:{width:1280,height:900},reducedMotion:'reduce'})
 const mobile=await browser.newContext({viewport:{width:320,height:760},isMobile:true,hasTouch:true,reducedMotion:'reduce'})
 try{
  const host=await desktop.newPage(),guest=await mobile.newPage(),errors:string[]=[]
  for(const page of [host,guest])page.on('pageerror',error=>errors.push(error.message))
  await host.goto(baseURL!)
  await host.getByLabel('Nickname').fill('Ada')
  await host.getByRole('button',{name:'Create party',exact:true}).click()
  const code=(await host.getByTestId('room-code').textContent())!
  await chooseGame(host,'questionTruth')
  await guest.goto(baseURL!+'#/join?room='+code)
  await guest.getByLabel('Nickname').fill('Bram')
  await guest.getByRole('button',{name:'Join party',exact:true}).tap()
  await guest.getByRole('button',{name:'Ready up',exact:true}).tap()
  await startMatch(host)
  await phase(host,'setup');await phase(guest,'setup')
  await sealLine(host,0)
  await expect(vault(guest).getByRole('list',{name:'Rival card slots'}).getByRole('img',{name:'Slot 1: sealed'})).toBeVisible()
  await expect(vault(guest).getByRole('img',{name:'Slot 1: A of Clubs'})).toHaveCount(0)
  await sealLine(guest,1)
  await phase(host,'bid');await phase(guest,'bid')
  await bid(host,3)
  await expect(vault(host)).toContainText('Your bid of 3 is sealed')
  await expect(vault(guest)).not.toContainText('Your bid of 3 is sealed')
  await bid(guest,1)
  await phase(host,'action');await phase(guest,'action')
  await expect(control(guest,'Ask question')).toHaveCount(0)
  const picks=vault(host).getByRole('group',{name:'Pick exactly three slots'})
  for(const n of ['1','2','3'])await picks.getByRole('button',{name:n,exact:true}).click()
  await control(host,'Ask question').click()
  for(const page of [host,guest]){
   await phase(page,'bid')
   await expect(vault(page).getByRole('region',{name:'Evidence ledger'})).toContainText('Sum of slots 1 + 2 + 3')
   await expect(vault(page).getByRole('region',{name:'Evidence ledger'}).locator('.qt-latest strong')).toHaveText('9')
  }
  await bid(host,0);await bid(guest,3);await phase(guest,'action')
  await callTruth(guest,2)
  await phase(host,'bid')
  await expect(vault(host).getByRole('region',{name:'Evidence ledger'})).toContainText('Incorrect')
  await expect(vault(host).getByRole('img',{name:'Slot 1: 2 of Clubs'})).toHaveCount(0)
  await bid(host,2);await bid(guest,0);await phase(host,'action')
  await host.screenshot({path:info.outputPath('desktop-live.png'),fullPage:true})
  await callTruth(host,2)
  for(const page of [host,guest]){
   await phase(page,'finished')
   await expect(vault(page).getByRole('region',{name:'Evidence ledger'})).toContainText('Correct')
   await expect(page.getByRole('region',{name:'Match record'})).toContainText('Ada wins')
   await expect(vault(page).getByRole('list',{name:'Bram’s revealed cards'}).getByRole('img',{name:'Slot 1: 2 of Clubs'})).toBeVisible()
  }
  await guest.screenshot({path:info.outputPath('mobile-result.png'),fullPage:true})
  expect(await guest.evaluate(()=>document.documentElement.scrollWidth)).toBe(320)
  expect(errors).toEqual([])
 }finally{await Promise.all([desktop.close(),mobile.close()])}
})

test('Season 2 art, worked example and accountless mobile solo lead to a clue-only bot victory',async({page,baseURL},info)=>{
 test.setTimeout(90_000)
 await page.setViewportSize({width:320,height:760})
 await page.goto(baseURL!+'season/2/',{waitUntil:'domcontentloaded'})
 const card=page.getByRole('article').filter({has:page.getByRole('heading',{name:'Question & Truth',exact:true})})
 await expect(card.locator('[data-venue="final"]')).toHaveText('Final Match')
 await expect(card.locator('img[data-arena-art]')).toHaveAttribute('src',/seasonal-questionTruth.svg$/)
 await page.getByRole('button',{name:'Practice Question & Truth',exact:true}).click()
 await expect(page.getByLabel('Nickname')).toHaveCount(0)
 await page.getByRole('button',{name:'Start match',exact:true}).click()
 const briefing=page.getByRole('dialog')
 await expect(briefing.locator('.qt-lesson')).toBeVisible()
 await briefing.getByRole('button',{name:'Enter match',exact:true}).click()
 await phase(page,'setup')
 await page.screenshot({path:info.outputPath('mobile-setup.png'),fullPage:true})
 await sealLine(page,0)
 await phase(page,'bid')
 for(let i=0;i<9;i++){
  await expect(vault(page)).toHaveAttribute('data-qt-round',String(i+1))
  await bid(page,0)
  if(i<8)await expect(vault(page)).toHaveAttribute('data-qt-round',String(i+2))
 }
 await phase(page,'finished')
 await expect(vault(page)).toContainText('Bot 1 solved the full sequence.')
 await expect(vault(page).getByRole('region',{name:'Evidence ledger'})).toContainText('Full evidence ledger (9)')
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320)
})
