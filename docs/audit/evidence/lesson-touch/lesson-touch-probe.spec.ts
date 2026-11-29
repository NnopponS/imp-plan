import {expect,test,type Page} from '@playwright/test'
import {writeFile} from 'node:fs/promises'
import catalog from '../../../../src/catalog.json' with {type:'json'}

// Diagnostic only. Based on lesson-reader.spec.ts's unchanged first case.
// Run only after that original case has been rechecked, and with no other
// browser batches active. The listeners only observe browser event delivery.
// Screenshots add latency: a passing probe cannot disprove a timing problem.
// Set LESSON_PROBE_SCREENSHOTS=0 for a follow-up with only DOM/event logging.
type ProbeEvent=Record<string,unknown>
type ProbeWindow=Window&{__lessonTouchProbe?:ProbeEvent[]}

async function state(page:Page,label:string){
 return page.evaluate(label=>{
  const dialog=document.querySelector('dialog[open]')
  const current=dialog?.querySelector('.brief-marks [aria-current="step"]')
  const dot=dialog?.querySelector<HTMLButtonElement>('button[aria-label^="Go to lesson page 4:"]')
  const rect=dot?.getBoundingClientRect()
  const hit=rect?document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2):null
  const scroller=dialog?.querySelector('.brief-theater-scroll')
  return {label,at:performance.now(),url:location.href,dialogOpen:!!dialog,
   step:dialog?.querySelector('.brief-page')?.getAttribute('data-step'),
   title:dialog?.querySelector('.brief-live h3')?.textContent,
   current:current?.getAttribute('aria-label'),
   fourth:{label:dot?.getAttribute('aria-label'),current:dot?.getAttribute('aria-current'),
    rect:rect?{x:rect.x,y:rect.y,width:rect.width,height:rect.height}:null,
    centerHit:hit?{tag:hit.tagName,class:hit.getAttribute('class'),
     button:hit.closest('button')?.getAttribute('aria-label')}:null},
   scroll:scroller?{top:scroller.scrollTop,left:scroller.scrollLeft,clientHeight:scroller.clientHeight,scrollHeight:scroller.scrollHeight}:null,
   activeElement:document.activeElement?.getAttribute('aria-label')??document.activeElement?.tagName,
   viewport:{width:innerWidth,height:innerHeight,dpr:devicePixelRatio}}
 },label)
}

test('diagnostic: exact Bagh touch sequence and page-four event delivery',async({browser,baseURL},info)=>{
 const ctx=await browser.newContext({baseURL,hasTouch:true,isMobile:true,viewport:{width:390,height:844},reducedMotion:'reduce'})
 const page=await ctx.newPage()
 const states:unknown[]=[],errors:string[]=[]
 let failure:string|undefined
 const screenshots=process.env.LESSON_PROBE_SCREENSHOTS!=='0'
 page.on('pageerror',error=>errors.push(error.message))
 await page.addInitScript(()=>{
  const events:Record<string,unknown>[]=[]
  Object.assign(window,{__lessonTouchProbe:events})
  for(const capture of [true,false])for(const type of ['pointerdown','pointermove','pointerup','pointercancel','gotpointercapture','lostpointercapture','touchstart','touchmove','touchend','touchcancel','click']){
   document.addEventListener(type,event=>{
    const target=event.target instanceof Element?event.target:null
    if(!target?.closest('.brief-page')||events.length>=600)return
    const button=target.closest('button')
    const entry:Record<string,unknown>={at:performance.now(),type,phase:capture?'capture':'bubble',
     trusted:event.isTrusted,defaultPrevented:event.defaultPrevented,target:target.tagName,
     targetClass:target.getAttribute('class'),button:button?.getAttribute('aria-label'),
     onPageDot:!!button?.closest('.brief-marks'),step:target.closest('.brief-page')?.getAttribute('data-step')}
    if(event instanceof PointerEvent)Object.assign(entry,{pointerId:event.pointerId,pointerType:event.pointerType,
     primary:event.isPrimary,x:event.clientX,y:event.clientY,buttonCode:event.button,buttons:event.buttons})
    if(event instanceof MouseEvent)Object.assign(entry,{detail:event.detail,x:event.clientX,y:event.clientY})
    if(event instanceof TouchEvent)entry.touches=Array.from(event.changedTouches).map(t=>({id:t.identifier,x:t.clientX,y:t.clientY}))
    events.push(entry)
   },{capture,passive:true})
  }
 })
 try{
  const season=catalog.find(row=>row.game==='bagh')!.season
  await page.goto('./season/'+season+'/',{waitUntil:'domcontentloaded'})
  await page.locator('#practice-gallery-bagh').click()
  await page.getByRole('button',{name:'Start match',exact:true}).click()
  const dialog=page.getByRole('dialog')
  const region=dialog.getByRole('region',{name:'How to play'})
  const box=await dialog.locator('.brief-page').boundingBox()
  const x=Math.round(box!.x+box!.width*.45),y=Math.round(box!.y+box!.height*.55)
  const cdp=await ctx.newCDPSession(page)
  async function drag(dx:number,dy:number){
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]})
   for(let i=1;i<=5;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+i*dx/5,y:y+i*dy/5}]})
   await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  }
  await expect(dialog.getByRole('heading',{name:'Four corners'})).toBeVisible()
  await expect(region.getByRole('button',{name:/^(Back|Next|Previous)( step)?$/i})).toHaveCount(0)
  await expect(dialog.locator('.brief-cue')).toHaveCSS('opacity','1')
  await expect(dialog.locator('details')).not.toHaveAttribute('open','')
  await expect(dialog.getByRole('list',{name:'Rules'})).toHaveCount(0)
  await drag(95,4)
  await expect(dialog.getByRole('heading',{name:'Place a goat'})).toBeVisible()
  await drag(-95,4)
  await expect(dialog.getByRole('heading',{name:'Four corners'})).toBeVisible()
  await drag(3,-78)
  await expect(dialog.getByRole('heading',{name:'Four corners'})).toBeVisible()
  if(process.env.LESSON_PROBE_SNAPSHOTS!=='0')states.push(await state(page,'before-page-four-tap'))
  if(screenshots)await page.screenshot({path:info.outputPath('before-page-four-tap.png')})
  if(process.env.LESSON_PROBE_SNAPSHOTS!=='0')states.push(await state(page,'immediately-before-page-four-tap'))
  await region.getByRole('button',{name:/^Go to lesson page 4:/}).tap()
  states.push(await state(page,'after-page-four-tap'))
  if(screenshots)await page.screenshot({path:info.outputPath('after-page-four-tap.png')})
  // Retain the original assertion; do not replace the tap or force page state.
  await expect(dialog.getByRole('heading',{name:'Jump to capture'})).toBeVisible()
  await expect(dialog.getByRole('button',{name:'Enter match'})).toBeInViewport({ratio:1})
  if(screenshots)await dialog.screenshot({path:info.outputPath('bagh-mobile.png')})
  await expect(dialog.getByRole('timer')).toHaveCount(0)
  await dialog.locator('summary').tap()
  await expect(dialog.getByText(/A traditional Nepali duel/)).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button',{name:'Start match',exact:true})).toBeFocused()
 }catch(error){
  failure=String(error)
  states.push(await state(page,'at-failure').catch(()=>({label:'at-failure',unavailable:true})))
  if(screenshots)await page.screenshot({path:info.outputPath('failure-before-context-close.png')}).catch(()=>{})
  throw error
 }finally{
  const events=await page.evaluate(()=>(window as ProbeWindow).__lessonTouchProbe??[]).catch(()=>[])
  const report={diagnosticOnly:true,screenshotsEnabled:screenshots,
   timingCaveat:'DOM snapshots and especially screenshots add latency. A passing instrumented run does not disprove the original timing hypothesis.',
   states,events,errors,failure}
  const json=JSON.stringify(report,null,2)+'\n'
  await writeFile(info.outputPath('lesson-touch-events.json'),json)
  await info.attach('lesson-touch-events',{body:Buffer.from(json),contentType:'application/json'})
  await ctx.close()
 }
})
