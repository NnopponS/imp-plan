import {expect,test} from '@playwright/test'

test('320px practice plays The Virus Game from private card to final role register',async({browser,baseURL},info)=>{
 test.setTimeout(100_000)
 const ctx=await browser.newContext({viewport:{width:320,height:720},hasTouch:true,isMobile:true,reducedMotion:'reduce'})
 try{
  const page=await ctx.newPage(),errors:string[]=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(baseURL!+'season/1/')
  const cover=page.locator('[data-preview-game="virusGame"] img[data-arena-art]')
  await cover.scrollIntoViewIfNeeded()
  await expect.poll(()=>cover.evaluate((img:HTMLImageElement)=>img.complete&&img.naturalWidth>0)).toBe(true)
  await page.clock.install()
  await page.getByRole('button',{name:'Practice The Virus Game',exact:true}).tap()
  await page.getByRole('button',{name:'Start match',exact:true}).tap()
  const brief=page.getByRole('dialog')
  await expect(brief.getByText('Read your private role',{exact:true})).toBeVisible()
  await brief.getByRole('button',{name:'Enter match',exact:true}).tap()
  await page.clock.runFor(3300)
  const table=page.getByRole('region',{name:'The Virus Game table',exact:true})
  await expect(table).toHaveAttribute('data-virus-phase','setup')
  await expect(table.getByRole('region',{name:'Private role and orders'})).toBeVisible()
  await expect(table.getByRole('list',{name:'Public roster'}).getByRole('listitem')).toHaveCount(6)
  await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  await page.screenshot({path:info.outputPath('virus-opening-mobile.png'),fullPage:true})
  const act=async(name:string)=>{
   await table.getByRole('button',{name,exact:true}).tap()
   await table.getByRole('button',{name:'Seal order',exact:true}).tap()
  }
  await act('Pass')
  await page.clock.runFor(3700)
  await expect(table).toHaveAttribute('data-virus-phase','orders')
  await act('Check my status')
  await page.clock.runFor(3600)
  await expect(table.getByRole('region',{name:'Private role and orders'}).getByText('Status check:',{exact:false})).toBeVisible()
  await page.screenshot({path:info.outputPath('virus-private-check-mobile.png'),fullPage:true})
  for(let i=0;i<30&&await table.getAttribute('data-virus-phase')!=='done';i++){
   const pass=table.getByRole('button',{name:'Pass',exact:true})
   if(await pass.count()&&await pass.isEnabled())await act('Pass')
   await page.clock.fastForward(32_000)
  }
  await expect(table).toHaveAttribute('data-virus-phase','done')
  const result=table.getByRole('region',{name:'Result and Pieces'})
  await expect(result.getByRole('row')).toHaveCount(7)
  await expect(result.getByText(/Citizen · Key/)).toBeVisible()
  await page.screenshot({path:info.outputPath('virus-final-mobile.png'),fullPage:true})
  expect(errors).toEqual([])
 }finally{await ctx.close()}
})
