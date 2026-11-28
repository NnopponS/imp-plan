import {readFile} from 'node:fs/promises'
import {expect,test,type Page} from '@playwright/test'
import {chooseGame} from '../lobby-controls'
import {startMatch} from './start-match'

const button=(p:Page,title:string)=>p.getByRole('button',{name:title,exact:true})
const play=(page:Page,cell:string,edge:string)=>page.getByRole('region',{name:'Wall Go territory board'}).getByRole('button',{name:new RegExp('^'+cell+'\\b')}).click()
 .then(()=>button(page,edge).click())

test('finished Wall Go exposes its exact board and shares only anonymous public results',async({browser,baseURL},info)=>{
 const [hostContext,guestContext]=await Promise.all([
  browser.newContext({viewport:{width:1200,height:900},reducedMotion:'reduce'}),
  browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce',permissions:['clipboard-read','clipboard-write']}),
 ])
 try{
  await guestContext.addInitScript(()=>Reflect.defineProperty(navigator,'share',{value:undefined,configurable:true}))
  const [host,guest]=await Promise.all([hostContext.newPage(),guestContext.newPage()])
  await host.goto(baseURL!)
  await host.getByLabel('Nickname').fill('Copper House')
  await button(host,'Create party').click()
  const code=(await host.getByTestId('room-code').textContent())!
  await chooseGame(host,'wallGo')
  await guest.goto(baseURL!+'#/join?room='+code)
  await guest.getByLabel('Nickname').fill('Ochre House')
  await button(guest,'Join party').tap()
  await button(guest,'Ready up').tap()
  await startMatch(host)
  await play(host,'A1','East edge A1 to B1')
  await play(guest,'G7','West edge G7 to F7')
  await play(host,'A1','South edge A1 to A2')
  await expect(host.getByRole('region',{name:'Match record'})).toBeFocused()
  const card=guest.getByRole('article',{name:'Result card'})
  await expect(card).toContainText('Ochre House wins')
  const scores=card.getByRole('list',{name:'Final scores'})
  await expect(scores.getByRole('listitem').filter({hasText:'Copper House'})).toContainText('1 cell')
  await expect(scores.getByRole('listitem').filter({hasText:'Ochre House'})).toContainText('48 cells')
  const picture=card.getByRole('img',{name:/Final Wall Go board/})
  await expect(picture).toHaveAccessibleName(/7 by 7, 3 walls, 2 pieces/)
  const svg=decodeURIComponent((await picture.getAttribute('src'))!.split(',')[1])
  expect(svg.match(/data-wall=/g)).toHaveLength(3)
  expect(svg.match(/data-piece=/g)).toHaveLength(2)
  expect(svg).not.toContain('Copper House')
  expect(await guest.evaluate(()=>document.documentElement.scrollWidth)).toBe(390)
  const contrast=await card.locator('.result-card-headline').evaluate(node=>{
   const relative=(color:string)=>color.match(/[0-9.]+/g)!.slice(0,3).map(Number).map(n=>n/255)
    .map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4).reduce((sum,c,i)=>sum+c*[.2126,.7152,.0722][i],0)
   const values=[relative(getComputedStyle(node).color),relative(getComputedStyle(node.closest('article')!).backgroundColor)].sort((a,b)=>b-a)
   return (values[0]+.05)/(values[1]+.05)
  })
  expect(contrast).toBeGreaterThan(4.5)
  await card.screenshot({path:info.outputPath('wall-go-result-390.png')})
  await expect(card.getByRole('link',{name:'Browse games'})).toHaveAttribute('href','/imp-plan/#play')
  await card.getByRole('button',{name:'Share result',exact:true}).tap()
  const copy=await guest.evaluate(()=>navigator.clipboard.readText())
  expect(copy).toContain('Seat 2 wins')
  expect(copy).toContain('Seat 1: 1 cell')
  expect(copy).toContain('Seat 2: 48 cells')
  expect(copy).toContain('season/2/#play')
  expect(copy).not.toContain(code)
  expect(copy).not.toContain('Copper House')
  expect(copy).not.toContain('Ochre House')
  expect(copy).not.toContain('#/join')
  const download=guest.waitForEvent('download')
  await card.getByRole('button',{name:'Save result image'}).tap()
  const file=await download
  expect(file.suggestedFilename()).toBe('imp-plan-wall-go-result.png')
  await file.saveAs(info.outputPath('wall-go-share.png'))
  const bytes=await readFile((await file.path())!)
  expect(bytes.subarray(0,8).toString('hex')).toBe('89504e470d0a1a0a')
  await guest.evaluate(()=>{
   Reflect.defineProperty(navigator,'share',{value:async (data:ShareData)=>{Reflect.set(window,'resultSharePayload',data)}})
   Reflect.defineProperty(navigator,'canShare',{value:(data:ShareData)=>data.files?.length===1})
  })
  await card.getByRole('button',{name:'Share result',exact:true}).tap()
  const native=await guest.evaluate(()=>{
   const data=Reflect.get(window,'resultSharePayload') as ShareData
   return {title:data.title,url:data.url,text:data.text,file:data.files?.[0]?.name,fileType:data.files?.[0]?.type}
  })
  expect(native).toEqual({title:'Wall Go · Imp Plan',url:expect.stringContaining('/season/2/#play'),
   text:'Wall Go · Imp Plan\nSeat 2 wins\nSeat 1: 1 cell\nSeat 2: 48 cells',file:'imp-plan-wall-go-result.png',fileType:'image/png'})
 }finally{await Promise.allSettled([hostContext.close(),guestContext.close()])}
})

test('puzzle sharing truthfully omits its private board and opens the native share fallback',async({page,baseURL})=>{
 await page.addInitScript(()=>{
  Reflect.defineProperty(navigator,'share',{value:async (data:ShareData)=>{Reflect.set(window,'resultSharePayload',data)}})
  Reflect.defineProperty(navigator,'canShare',{value:()=>false})
 })
 await page.goto(baseURL!)
 await page.getByRole('button',{name:'Practice Count the Rectangles'}).click()
 await startMatch(page)
 for(let n=1;n<=4;n++){
  await expect(page.getByText('Grid '+n+' / 4')).toBeVisible()
  await page.getByLabel('Rectangle count').fill('0')
  await button(page,'Lock answer').click()
 }
 const card=page.getByRole('article',{name:'Result card'})
 await expect(card).toContainText('No public board snapshot for this game.')
 await expect(card.locator('[data-result-board]')).toHaveCount(0)
 await card.getByRole('button',{name:'Share result',exact:true}).click()
 const payload=await page.evaluate(()=>Reflect.get(window,'resultSharePayload') as ShareData)
 expect(payload.url).toContain('/season/')
 expect(payload.url).not.toContain('/join')
 expect(payload.files).toBeUndefined()
 expect(payload.text).toContain('Imp Plan')
})
