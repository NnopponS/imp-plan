import {expect,test,type Locator} from '@playwright/test'

// Measure the rendered result, not merely class names or the overall page width.
async function contrast(locator:Locator){
 return locator.evaluate(el=>{
  const lum=(color:string)=>{
   const rgb=(color.match(/[\d.]+/g)??[]).slice(0,3).map(Number).map(n=>{const c=n/255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4})
   return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722
  }
  let node:Element|null=el
  while(node && ['transparent','rgba(0, 0, 0, 0)'].includes(getComputedStyle(node).backgroundColor))node=node.parentElement
  if(!node)throw Error('Reading surface has no explicit background')
  const a=lum(getComputedStyle(el).color),b=lum(getComputedStyle(node).backgroundColor)
  return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)
 })
}
for(const width of [320,390,768,1280]){
 test('Mystery Market: visible prices do not intersect the active order at '+width+'px',async({page},info)=>{
  await page.setViewportSize({width,height:840})
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto('./th/season/3/?play=mysteryMarket')
  const table=page.locator('.mk-board:visible').last()
  await expect(table).toHaveAttribute('data-market-phase','trade')
  await expect(table.locator('.mk-stepper')).toHaveCount(1)
  const last=table.locator('.mk-stock').last()
  await last.getByRole('button',{name:'แก้คำสั่งหุ้น Echo Press'}).click()
  await last.getByRole('button',{name:'ซื้อหุ้น E เพิ่มหนึ่งหุ้น'}).click()
  await expect(last.locator('.mk-stepper output')).toHaveText('+1')
  await expect(table.locator('.mk-stock[data-editing]')).toHaveCount(1)
  const prices=await table.locator('.mk-stock').evaluateAll(nodes=>nodes.map(node=>{
   const price=node.querySelector('[data-stock-price]')!.getBoundingClientRect()
   const name=node.querySelector('.mk-listed')!.getBoundingClientRect()
   const trade=node.querySelector('.mk-trade')!.getBoundingClientRect()
   const overlaps=(other:DOMRect)=>Math.min(price.right,other.right)-Math.max(price.left,other.left)>1 && Math.min(price.bottom,other.bottom)-Math.max(price.top,other.top)>1
   return {width:price.width,overlaps:overlaps(name)||overlaps(trade)}
  }))
  expect(prices).toHaveLength(5)
  expect(prices.every(x=>x.width>10&&!x.overlaps)).toBe(true)
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width)
  await expect(table.getByRole('button',{name:'ยืนยันคำสั่ง',exact:true})).toBeEnabled()
  if(width===390)await table.locator('.mk-quotes').screenshot({path:info.outputPath('market-trade-th-390.png')})
 })
}

for(const [id,season] of [['rectangles','1'],['chamberUnlock','1'],['mysteryMarket','3']] as const){
 test('Thai illustrated rule text is readable on the '+id+' table',async({page},info)=>{
  await page.setViewportSize({width:390,height:844})
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto('./th/season/'+season+'/?play='+id)
  if(id==='rectangles'){
   await expect(page.getByText(/มีสี่เหลี่ยมกี่รูปที่รวมได้/)).toBeVisible()
   await expect(page.getByRole('button',{name:'ล้างที่ทำเครื่องหมาย'})).toHaveCount(0)
   await page.locator('.rect-puzzle button').first().click()
   await expect(page.getByRole('button',{name:'ล้างที่ทำเครื่องหมาย'})).toBeVisible()
   await page.getByRole('button',{name:'ล้างที่ทำเครื่องหมาย'}).click()
   await page.getByLabel('จำนวนสี่เหลี่ยม').fill('1')
   await expect(page.locator('.puzzle-lock button[type=submit]')).toBeEnabled()
  }
  await page.getByRole('button',{name:'วิธีเล่น',exact:true}).click()
  const d=page.getByRole('dialog')
  await expect(d.locator('.brief-page-copy h3')).toBeVisible()
  await d.locator('.brief-reference > summary').click()
  for(const locator of [d.locator('.brief-localized p').first(),d.locator('.brief-page-copy p'),d.locator('.brief-reference p').first()]){
   expect(await contrast(locator)).toBeGreaterThanOrEqual(4.5)
   expect(await locator.evaluate(el=>parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(16)
  }
  expect(await d.locator('.brief-page-copy h3').evaluate(el=>parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThan(21)
  if(id==='chamberUnlock')await d.screenshot({path:info.outputPath('chamber-rules-th-390.png')})
 })
}
