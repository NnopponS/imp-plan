import {expect,test} from '@playwright/test'

test('320px practice buys one hidden peek and trades twice each round through valuation',async({browser,baseURL},info)=>{
 test.setTimeout(80_000)
 const context=await browser.newContext({viewport:{width:320,height:720},isMobile:true,hasTouch:true,reducedMotion:'reduce'})
 try{
  const page=await context.newPage()
  await page.clock.install()
  await page.goto(baseURL!+'season/3/')
  const cover=page.locator('[data-preview-game=gemMarket] img[data-arena-art]')
  await cover.scrollIntoViewIfNeeded()
  await expect.poll(()=>cover.evaluate((img:HTMLImageElement)=>img.complete&&img.naturalWidth)).toBeGreaterThan(0)
  await page.getByRole('button',{name:'Practice Gem Black Market',exact:true}).tap()
  await page.getByRole('button',{name:'Start match',exact:true}).tap()
  const dialog=page.getByRole('dialog')
  await expect(dialog.getByRole('heading',{name:'Seal a Piece bid'})).toBeVisible()
  await dialog.getByRole('region',{name:'How to play'}).press('ArrowRight')
  await expect(dialog.getByRole('heading',{name:'Trade in both directions'})).toBeVisible()
  await dialog.getByRole('button',{name:'Enter match',exact:true}).tap()
  await page.clock.runFor(3700)
  const market=page.getByRole('region',{name:'Gem Black Market table'})
  await expect(market).toHaveAttribute('data-gem-stage','auction')
  let peeked=false
  const turns=new Set<string>()
  for(let i=0;i<70;i++){
   const phase=await market.getAttribute('data-gem-stage')
   if(phase==='finished')break
   if(phase==='auction'&&await market.getByRole('button',{name:'Bid 0',exact:true}).count()){
    await market.getByRole('button',{name:'Bid 0',exact:true}).tap()
    await market.getByRole('button',{name:'Seal 0 Pieces',exact:true}).tap()
   }
   if(phase==='briefing'){
    const peek=market.getByRole('button',{name:'Private peek · 1 Piece',exact:true})
    if(!peeked&&await peek.count()){
     await peek.tap()
     await market.getByRole('button',{name:'Buyer 1',exact:true}).tap()
     await market.getByRole('button',{name:'Peek at Buyer 1',exact:true}).tap()
     await expect(market.getByText(/Private peek · Round [1-3] · Buyer 1 was/)).toBeVisible()
     peeked=true
     const orderlySeat=market.locator('.gem-ring li button').first()
     await expect(orderlySeat).toHaveCSS('background-color','rgb(39, 52, 58)')
     await market.screenshot({path:info.outputPath('gem-market-320-private.png')})
    }
    const ready=market.getByRole('button',{name:'Ready to exchange',exact:true})
    if(await ready.count()&&await ready.isEnabled())await ready.tap()
   }
   if(phase==='trade'&&await market.getByRole('heading',{name:'Choose a card to swap'}).count()){
    const target=market.locator('.gem-ring li button:enabled').first()
    await target.tap()
    await market.getByRole('button',{name:/^Swap with Bot/}).tap()
    turns.add((await market.getAttribute('data-gem-round'))+':'+i)
   }
   await page.clock.runFor(phase==='review'?12_500:900)
  }
  expect(peeked).toBe(true)
  expect(turns.size).toBe(6)
  await expect(market).toHaveAttribute('data-gem-stage','finished')
  await expect(market.getByRole('region',{name:'Final standings'}).getByRole('listitem')).toHaveCount(3)
  await expect(market.getByText('All three rounds are complete.')).toBeVisible()
  await expect(page.getByRole('button',{name:'Rematch',exact:true})).toBeVisible()
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320)
  await market.screenshot({path:info.outputPath('gem-market-320-result.png')})
 }finally{await context.close()}
})
