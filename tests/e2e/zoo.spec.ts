import {expect,test} from '@playwright/test'

test('320px touch plays Zoo from the gallery through five lots to the standings',async({browser,baseURL},info)=>{
 test.setTimeout(80_000)
 const context=await browser.newContext({viewport:{width:320,height:720},isMobile:true,hasTouch:true,reducedMotion:'reduce'})
 try{
  const page=await context.newPage()
  await page.clock.install()
  await page.goto(baseURL!+'season/1/')
  const cover=page.locator('[data-preview-game=zoo] img[data-arena-art]')
  await cover.scrollIntoViewIfNeeded()
  await expect.poll(()=>cover.evaluate((img:HTMLImageElement)=>img.complete&&img.naturalWidth)).toBeGreaterThan(0)
  await page.getByRole('button',{name:'Practice Zoo',exact:true}).tap()
  await page.getByRole('button',{name:'Start match',exact:true}).tap()
  const dialog=page.getByRole('dialog')
  await expect(dialog.getByRole('heading',{name:'Order your secret trail'})).toBeVisible()
  await dialog.getByRole('region',{name:'How to play'}).press('ArrowRight')
  await expect(dialog.getByRole('heading',{name:'Bid for the lower lot'})).toBeVisible()
  await dialog.getByRole('button',{name:'Enter match',exact:true}).tap()
  await page.clock.runFor(3_700)
  const zoo=page.getByRole('region',{name:'Zoo table'})
  await expect(zoo).toHaveAttribute('data-zoo-phase','goals')
  await zoo.getByRole('button',{name:'Rotate trail',exact:true}).tap()
  await zoo.getByRole('button',{name:'Seal trail',exact:true}).tap()
  await page.clock.runFor(1500)
  let ghostProof=false
  for(let turn=0;turn<13;turn++){
   const phase=await zoo.getAttribute('data-zoo-phase')
   if(phase==='finished')break
   if(phase!=='bid'){await page.clock.runFor(6600);continue}
   const seal=zoo.getByRole('button',{name:'Seal bid',exact:true})
   if(await seal.count()){
    for(let i=0;i<4;i++){
     const target=zoo.locator('.zoo-column-picks button:enabled').first()
     await target.tap()
    }
    await expect(zoo.locator('[data-ghost=true]')).toHaveCount(4)
    if(!ghostProof){
     ghostProof=true
     await zoo.screenshot({path:info.outputPath('zoo-320-private-drops.png')})
    }
    await seal.tap()
   }else if(await zoo.getByRole('button',{name:'Pass (no credits)',exact:true}).count())await zoo.getByRole('button',{name:'Pass (no credits)',exact:true}).tap()
   await page.clock.runFor(8200)
  }
  expect(ghostProof).toBe(true)
  await expect(zoo).toHaveAttribute('data-zoo-phase','finished')
  await expect(zoo.getByRole('list',{name:'Reserve standings'}).getByRole('listitem')).toHaveCount(3)
  expect(await zoo.locator('.zoo-grid>[data-animal]').count()).toBeGreaterThan(0)
  await expect(page.getByRole('button',{name:'Rematch',exact:true})).toBeVisible()
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320)
  await zoo.screenshot({path:info.outputPath('zoo-320-standings.png')})
 }finally{await context.close()}
})
