import {expect,test,type Page} from '@playwright/test'

const table=(p:Page)=>p.getByRole('region',{name:'Crooked Cops table',exact:true})
const press=(p:Page,name:string)=>table(p).getByRole('button',{name,exact:true})
test('320px solo game starts with its curtain closed and completes all phases to the case ledger',async({browser,baseURL},info)=>{
 test.setTimeout(100000)
 const context=await browser.newContext({viewport:{width:320,height:800},hasTouch:true,isMobile:true,reducedMotion:'reduce'})
 try{
  const page=await context.newPage(),errors:string[]=[]
  page.setDefaultTimeout(9000)
  page.on('pageerror',err=>errors.push(err.message))
  await page.clock.install()
  await page.goto(baseURL!+'season/2/')
  await page.getByRole('button',{name:'Practice Crooked Cops',exact:true}).tap()
  await expect(page.getByRole('textbox',{name:'Nickname'})).toHaveCount(0)
  await expect(page.getByRole('button',{name:'Remove Bot 5 from seat 6'})).toBeVisible()
  await page.getByRole('button',{name:'Start match',exact:true}).tap()
  const dialog=page.getByRole('dialog'),lesson=dialog.getByRole('region',{name:'How to play'})
  for(const [i,hint] of [/Open the private dossier/,/takes two connected/,/scans a station/,/seal their votes/].entries()){
   await expect(lesson.getByRole('img',{name:hint})).toBeVisible()
   if(i<3)await lesson.press('ArrowRight')
  }
  await dialog.getByRole('button',{name:'Enter match',exact:true}).tap()
  // Drain the same host count-in on slow CI and fast local browsers.
  await page.clock.runFor(3400)
  await expect(table(page)).toHaveAttribute('data-cops-phase','route')
  await expect(table(page).locator('[data-covert], [data-cache]')).toHaveCount(0)
  await expect(press(page,'Seal stay')).toHaveCount(0)
  await press(page,'Open private dossier').tap()
  await expect(press(page,'Close privacy curtain')).toBeVisible()
  await table(page).screenshot({path:info.outputPath('crooked-cops-mobile-map.png')})
  for(let i=0;i<65;i++){
   const phase=await table(page).getAttribute('data-cops-phase')
   if(phase==='done')break
   if(phase==='route'&&await press(page,'Seal stay').count()){
    const edge=table(page).locator('[data-reachable]').first()
    if(await edge.count()){await edge.tap();await press(page,'Seal route').tap()}
    else await press(page,'Seal stay').tap()
   }
   if(phase==='patrol'&&await press(page,'Attempt arrest here').count()){
    const edge=table(page).locator('[data-reachable]').first()
    if(await edge.count()){await edge.tap();await press(page,'Seal scan').tap()}
    else await press(page,'Attempt arrest here').tap()
   }
   if(phase==='review'){
    if(await press(page,'Share scan publicly').count())await press(page,'Share scan publicly').tap()
    await page.clock.fastForward(5100)
    await page.clock.fastForward(3250)
   }
   if(phase==='vote'&&await press(page,'Seal abstention').count())await press(page,'Seal abstention').tap()
   if(phase!=='review'){
    await page.clock.fastForward(900)
    if(await table(page).getAttribute('data-cops-phase')===phase)await page.clock.fastForward(46_000)
   }
  }
  await expect(table(page)).toHaveAttribute('data-cops-phase','done')
  await expect(table(page).getByRole('list',{name:'Final standings'}).getByRole('listitem')).toHaveCount(6)
  await expect(page.getByRole('region',{name:'Match record'})).toBeVisible()
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320)
  expect(errors).toEqual([])
  await table(page).screenshot({path:info.outputPath('crooked-cops-mobile-result.png')})
 }finally{await context.close()}
})

test('Thai dispatch at phone and desktop widths keeps one private entry, labeled controls and a readable map',async({page,baseURL},info)=>{
 await page.setViewportSize({width:390,height:844})
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.clock.install()
 await page.goto(baseURL!+'th/season/2/')
 await page.getByRole('button',{name:'ฝึก ตำรวจทุจริต',exact:true}).click()
 await page.getByRole('button',{name:'เริ่มแมตช์',exact:true}).click()
 const dialog=page.getByRole('dialog')
 await expect(dialog.getByRole('img',{name:/เปิดแฟ้มลับเพื่อดูบทบาท/})).toBeVisible()
 await dialog.getByRole('button',{name:'เข้าแมตช์',exact:true}).click()
 await page.clock.runFor(3400)
 const board=page.getByRole('region',{name:'โต๊ะเกมตำรวจสองหน้า',exact:true})
 const open=board.getByRole('button',{name:'เปิดแฟ้มลับ',exact:true})
 await expect(open).toHaveCount(1)
 await expect(board.getByRole('heading',{name:'ศูนย์วิทยุตำรวจ'})).toBeVisible()
 await expect(board.locator('[data-cache], [data-covert]')).toHaveCount(0)
 await expect(board.getByRole('timer')).toHaveAccessibleName(/วินาทีที่เหลือ/)
 const visibleText=await board.innerText()
 expect(visibleText).not.toMatch(/City dispatch|Private dossier|Assignment|Hidden routes|Solid lines|Patrol|cache/i)
 const layout=()=>board.evaluate(el=>{const map=el.querySelector('.cc-map')!.getBoundingClientRect(),desk=el.querySelector('.cc-desk')!.getBoundingClientRect();return{mapTop:map.top,mapRight:map.right,deskBottom:desk.bottom,deskLeft:desk.left}})
 let geometry=await layout()
 expect(geometry.deskBottom).toBeLessThanOrEqual(geometry.mapTop)
 await board.screenshot({path:info.outputPath('thai-dispatch-phone.png')})
 await open.focus()
 await page.keyboard.press('Enter')
 const close=board.getByRole('button',{name:'ซ่อนแฟ้มลับ',exact:true})
 await expect(close).toHaveAttribute('aria-expanded','true')
 await close.click()
 await expect(board.locator('[data-cache], [data-covert]')).toHaveCount(0)
 await page.setViewportSize({width:1366,height:900})
 geometry=await layout()
 expect(geometry.mapRight).toBeLessThanOrEqual(geometry.deskLeft)
 await board.screenshot({path:info.outputPath('thai-dispatch-desktop.png')})
})
