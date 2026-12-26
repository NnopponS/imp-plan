import {openTableSettings} from '../lobby-controls'
import {expect,test} from '@playwright/test'
import {mkdir,writeFile} from 'node:fs/promises'
import path from 'node:path'
import catalog from '../../src/catalog.json' with {type:'json'}
import type {Game} from '../../src/engine'
import {season1Actions} from './season1-actions'
import {season2Actions} from './season2-actions'
import {season3Actions} from './season3-actions'

const actions={...season1Actions,...season2Actions,...season3Actions}
const requested=process.env.AUDIT_IDS?.split(',')
const evidence=process.env.AUDIT_EVIDENCE??'docs/audit/evidence/production'
const sizes=[[320,568],[568,320],[768,1024],[1440,900]] as const
const pilots=new Set(['S1-13','S1-14','S2-04','S2-16','S3-05','S3-20','S3-28'])
const labels:Record<string,string>={morris:'Nine Men’s Morris',knight:'Knight’s Tour',sniperHoldem:'Sniper Hold’em',
 crookedCops:'Crooked Cops',questionTruth:'Question & Truth',hiddenWell:'The Hidden Well',divine:'Divine Test',equations:'Equation Lights'}

for(const entry of catalog.filter(row=>!requested||requested.includes(row.id))){
 test(`${entry.id} ${entry.title}: production controls, timeout, rematch and exit`,async({page,context},info)=>{
  const game=entry.game as Game
  const title=labels[game]??entry.title
  const log:Record<string,unknown>={id:entry.id,game,title:entry.title,build:'production',
   seed:20261129,clock:'Playwright controlled; accelerated ten-minute match cap',
   mode:'accountless local practice',network:'external requests blocked; no room created',
   fullGameWin:'not tested by this sweep; see separately mapped game-specific tests',
   status:'started',screens:[],steps:[],layout:[]}
  const errors:string[]=[]
  const events:unknown[]=[]
  await page.exposeFunction('recordAuditEvent',(event:unknown)=>events.push(event))
  page.on('pageerror',error=>errors.push(error.message))
  page.on('dialog',dialog=>dialog.accept())
  await mkdir(evidence,{recursive:true})
  await context.route('**/*',route=>new URL(route.request().url()).hostname==='127.0.0.1'?route.continue():route.abort())
  await page.clock.install({time:new Date('2026-11-29T02:00:00Z')})
  await page.addInitScript(()=>{
   let seed=20261129
   const random=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296}
   Math.random=random
   Object.defineProperty(crypto,'getRandomValues',{value:<T extends ArrayBufferView>(array:T)=>{
    const bytes=new Uint8Array(array.buffer,array.byteOffset,array.byteLength)
    for(let i=0;i<bytes.length;i++)bytes[i]=Math.floor(random()*256)
    return array
   }})
   const auditEvents:{type:string,label:string,value?:string}[]=[]
   Object.assign(window,{auditEvents})
   for(const type of ['click','change','keydown'])document.addEventListener(type,event=>{
    const el=event.target instanceof Element?event.target.closest('button,a,input,select,summary,[role="radio"],[role="switch"]'):null
    if(!el)return
    if(event instanceof KeyboardEvent&&!['Enter',' ','Escape','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key))return
    const record={type,label:el.getAttribute('aria-label')??(el.textContent??'').trim().slice(0,140),
     value:event instanceof KeyboardEvent?event.key:el instanceof HTMLInputElement||el instanceof HTMLSelectElement?el.value:undefined}
    auditEvents.push(record)
    void (window as unknown as {recordAuditEvent:(event:unknown)=>Promise<void>}).recordAuditEvent(record)
   },true)
  })
  try{
   await page.goto('./',{waitUntil:'domcontentloaded'})
   await page.getByRole('link',{name:'Browse games',exact:true}).click()
   await page.getByRole('searchbox',{name:'Find playable games'}).fill(title)
   const entryButton=page.getByRole('button',{name:'Practice '+title,exact:true})
   await expect(entryButton).toHaveCount(1)
   await entryButton.tap()
   await expect(page.getByRole('heading',{name:'Practice lobby',exact:true})).toBeVisible()
   await expect(page.getByRole('textbox',{name:'Nickname'})).toHaveCount(0)
   await expect(page.locator('.table-goal')).toHaveText(/\S/)
   log.setupText=(await page.getByRole('region',{name:'Current table',exact:true}).innerText()).slice(0,1500)
   log.seats=await page.locator('.room aside').innerText().catch(()=> 'Seat panel unavailable; see setup screenshot and seat-declarations.json')
   await openTableSettings(page)
   await page.getByText('Match limit',{exact:true}).click()
   await page.getByRole('spinbutton',{name:'Minutes',exact:true}).fill('10')
   await page.getByRole('spinbutton',{name:'Seconds',exact:true}).fill('0')
   await page.getByRole('button',{name:'Apply match limit',exact:true}).click()
   await page.getByRole('button',{name:'Start match',exact:true}).tap()
   const briefing=page.getByRole('dialog')
   log.objective=(await briefing.getByRole('region',{name:'How to play',exact:true}).innerText()).slice(0,1200)
   if(pilots.has(entry.id)){
    const file=path.join(evidence,`${entry.id}-setup.png`)
    await page.screenshot({path:file});(log.screens as string[]).push(file)
   }
   const enterIndex=events.length
   await briefing.getByRole('button',{name:'Enter match',exact:true}).tap()
   // Run the countdown ticks in sequence. Jumping straight to the end
   // can leave the old scene mounted on a busy browser.
   await page.clock.runFor(3100)
   const table=page.locator(`.room[data-playing]:not([inert]) [data-rendered-table="${game}"]`)
   await expect(table).toBeVisible({timeout:10000})
   // A synthetic click after a touch must not activate a newly exposed board control.
   expect(events.slice(enterIndex).filter(e=>(e as {label:string}).label!=='Enter match')).toEqual([])
   for(const [width,height] of sizes){
    await page.setViewportSize({width,height})
    const metric=await table.evaluate(node=>({documentWidth:document.documentElement.scrollWidth,
     viewport:innerWidth,tableWidth:Math.round(node.getBoundingClientRect().width),tableScrollWidth:node.scrollWidth}))
    ;(log.layout as unknown[]).push({width,height,...metric})
    expect.soft(metric.documentWidth,entry.id+' horizontal overflow at '+width+'×'+height).toBeLessThanOrEqual(width)
   }
   await page.setViewportSize({width:320,height:568})
   const focus=page.getByRole('button',{name:'Board focus',exact:true})
   await focus.press('Enter')
   await expect(page.getByRole('button',{name:'Exit focus',exact:true})).toHaveAttribute('aria-pressed','true')
   await page.keyboard.press('Escape')
   await expect(focus).toBeFocused()
   const action=actions[game]
   expect(action,'A real game-specific action adapter is required for '+entry.id).toBeTruthy()
   log.action=await action(page)
   await table.scrollIntoViewIfNeeded()
   const first=path.join(evidence,`${entry.id}-action.png`)
   await page.screenshot({path:first});(log.screens as string[]).push(first)
   log.afterAction=(await table.innerText()).slice(0,1800)
   await page.clock.fastForward(601_000)
   await expect(page.getByRole('region',{name:'Match record',exact:true})).toBeVisible()
   log.terminal=(await page.getByRole('region',{name:'Match record',exact:true}).innerText()).slice(0,1800)
   let completedLegs=1
   while(await page.getByRole('button',{name:'Next leg',exact:true}).count()){
    expect(completedLegs).toBeLessThan(16)
    await page.getByRole('button',{name:'Next leg',exact:true}).tap()
    await page.clock.runFor(4000)
    await expect(table).toBeVisible({timeout:10000})
    await page.clock.fastForward(601_000)
    await expect(page.getByRole('region',{name:'Match record',exact:true})).toBeVisible()
    completedLegs++
   }
   log.completedLegs=completedLegs
   const rematch=page.getByRole('button',{name:'Rematch',exact:true})
   await rematch.tap()
   await page.clock.runFor(4000)
   await expect(table).toBeVisible({timeout:10000})
   await expect(page.getByRole('region',{name:'Match record',exact:true})).toHaveCount(0)
   log.rematch='Fresh table visible; prior result removed'
   await page.getByRole('button',{name:'Leave room',exact:true}).click()
   await expect(entryButton).toBeFocused()
   log.exit='Returned to originating catalog control with keyboard focus'
   expect(errors).toEqual([])
   log.status=info.errors.length?'layout-failed':'passed'
  }catch(error){
   log.status='failed';log.failure=String(error)
   const file=path.join(evidence,`${entry.id}-failure.png`)
   await page.screenshot({path:file}).catch(()=>{});(log.screens as string[]).push(file)
   throw error
  }finally{
   log.url=page.url();log.errors=errors
   log.steps=events
   await writeFile(path.join(evidence,`${entry.id}.json`),JSON.stringify(log,null,2)+'\n')
  }
 })
}
