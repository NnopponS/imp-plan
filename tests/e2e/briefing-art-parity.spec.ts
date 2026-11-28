import {expect,test} from '@playwright/test'

test('Fragments teaches with its real cabinet, then shutters it before recall',async({browser,baseURL},info)=>{
 const context=await browser.newContext({baseURL,hasTouch:true,isMobile:true,viewport:{width:320,height:640},reducedMotion:'reduce'})
 try{
  const page=await context.newPage()
  await page.goto('./season/1/')
  await page.locator('#practice-gallery-fragments').tap()
  await page.getByRole('button',{name:'Start match',exact:true}).tap()
  const dialog=page.getByRole('dialog'),stage=dialog.locator('.brief-theater-scene')
  await expect(stage.locator('svg[aria-label="Museum shelf exhibit"] .cabinet-artifact')).toHaveCount(9)
  await expect(dialog.getByRole('heading',{name:'Study the exhibit'})).toBeVisible()
  await expect(dialog.getByRole('timer')).toHaveCount(0)
  await expect(dialog.getByRole('button',{name:'Enter match'})).toBeInViewport({ratio:1})
  const footprint=await stage.locator('.cabinet-artifact path').first().getAttribute('d')
  await dialog.screenshot({path:info.outputPath('fragments-cabinet-briefing-320.png')})
  const cdp=await context.newCDPSession(page)
  const box=(await stage.boundingBox())!,x=Math.round(box.x+box.width*.23),y=Math.round(box.y+Math.min(box.height/2,110))
  const drag=async()=>{
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]})
   for(let i=1;i<=5;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+i*17,y:y+i}]})
   await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  }
  await drag()
  await expect(dialog.getByRole('heading',{name:'Recall without peeking'})).toBeVisible()
  await expect(stage.locator('.cabinet-artifact')).toHaveCount(0)
  await expect(stage.locator('.fragments-answers button')).toHaveCount(4)
  await expect(stage.locator('.fragments-answers button:disabled')).toHaveCount(4)
  await drag()
  await expect(dialog.getByRole('heading',{name:'Check the answer'})).toBeVisible()
  await expect(stage.locator('.fragments-answers [data-example-correct]')).toHaveCount(1)
  await expect(stage.locator('.cabinet-artifact')).toHaveCount(0)
  await expect(dialog.getByRole('timer')).toHaveCount(0)
  await dialog.screenshot({path:info.outputPath('fragments-recall-briefing-320.png')})
  await dialog.getByRole('button',{name:'Enter match'}).tap()
  await expect(dialog).toHaveCount(0)
  const table=page.locator('[data-rendered-table="fragments"]')
  await expect(table.locator('.cabinet-artifact')).toHaveCount(9)
  expect(await table.locator('.cabinet-artifact').evaluateAll((artifacts,path)=>artifacts.some(artifact=>Array.from(artifact.querySelectorAll('path')).some(node=>node.getAttribute('d')===path)),footprint)).toBe(true)
  await expect(table.getByLabel('Time remaining')).toBeVisible()
  await table.locator('svg[aria-label="Museum shelf exhibit"]').screenshot({path:info.outputPath('fragments-real-cabinet-320.png')})
 }finally{await context.close()}
})

const boardExamples=[
 {game:'point',season:3,shared:'.point-plate .point-grid-ink'},
 {game:'pyramid',season:2,shared:'.pyramid-stone .stone-incision'},
 {game:'memoryPoker',season:3,shared:'.memory-face .deck-print'},
 {game:'scale',season:1,shared:'.scale-instrument .scale-chamber-art'},
 {game:'spot',season:3,shared:'.spot-tray .spot-picture svg'},
] as const
for(const {game,season,shared} of boardExamples){
 test(game+' teaches with an instrument from the actual match',async({page},info)=>{
  await page.setViewportSize({width:320,height:640})
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto('./season/'+season+'/')
  await page.locator('#practice-gallery-'+game).press('Enter')
  await page.getByRole('button',{name:'Start match',exact:true}).press('Enter')
  const dialog=page.getByRole('dialog'),scene=dialog.locator('.brief-theater-scene')
  await expect(scene.locator(shared).first()).toBeVisible()
  await dialog.screenshot({path:info.outputPath(game+'-briefing-320.png')})
  const guide=dialog.getByRole('region',{name:'How to play'})
  const heading=await guide.getByRole('heading',{level:3}).textContent()
  await guide.press('ArrowRight')
  await expect(guide.getByRole('heading',{level:3})).not.toHaveText(heading!)
  await expect(dialog.getByRole('timer')).toHaveCount(0)
  await expect(dialog.getByRole('button',{name:'Enter match'})).toBeInViewport({ratio:1})
  await dialog.getByRole('button',{name:'Enter match'}).click()
  await expect(page.locator('[data-rendered-table="'+game+'"]').locator(shared).first()).toBeVisible()
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320)
 })
}
