import {expect,test} from '@playwright/test'

for(const [width,height,columns] of [[320,568,1],[390,844,2],[1440,900,3]]){
 test(`gallery keeps artwork and labelled actions usable at ${width}px`,async({page})=>{
  await page.setViewportSize({width,height})
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto('./season/2/')
  const roomEntry=page.locator('.season-heading').getByRole('link',{name:'Create or join a room',exact:true})
  const localEntry=page.locator('.season-heading').getByRole('button',{name:'Same-device play',exact:true})
  const [roomBox,localBox]=await Promise.all([roomEntry.boundingBox(),localEntry.boundingBox()])
  for(const box of [roomBox,localBox]){
   expect(box!.width).toBeGreaterThanOrEqual(44)
   expect(box!.height).toBeGreaterThanOrEqual(44)
  }
  expect(roomBox!.x+roomBox!.width<=localBox!.x+1||roomBox!.y+roomBox!.height<=localBox!.y+1).toBe(true)
  const cards=page.locator('.featured .card')
  const first=cards.first()
  const art=first.locator('.game-art')
  await expect(art.locator('img[data-arena-art]')).toBeInViewport()
  await expect(first.locator('.game-venue-badge')).toHaveText('Prison Match')
  await expect(first.locator('.game-venue-place')).toBeHidden()
  const objective=first.locator('.game-card-objective')
  await expect(objective).toBeHidden()
  await page.getByRole('button',{name:'Game objectives',exact:true}).click()
  await expect(objective).toHaveCount(1)
  await expect(objective).toBeVisible()
  await expect(objective).not.toHaveText('')
  const [image,card,cover]=await Promise.all([art.boundingBox(),first.boundingBox(),first.locator('.game-cover-hit').boundingBox()])
  expect(image!.width/card!.width).toBeGreaterThan(.95)
  // Every painted part of the cover opens its preview, including the bottom
  // edge on narrow cards. Extra objective/action rows must not move this hit area.
  for(const edge of ['x','y','width','height'] as const)expect(Math.abs(image![edge]-cover![edge])).toBeLessThanOrEqual(1)
  const practice=first.getByRole('button',{name:'Practice Time Auction',exact:true})
  const watch=first.getByRole('button',{name:'Watch Time Auction',exact:true})
  const details=first.getByRole('button',{name:'Details for Time Auction',exact:true})
  await expect(practice).toHaveText('Play')
  await expect(watch).toHaveText('Watch')
  await expect(details).toHaveText('Rules')
  await expect(practice).toBeInViewport({ratio:1})
  for(const action of [practice,watch,details]){
   const box=await action.boundingBox()
   expect(box!.height).toBeGreaterThanOrEqual(44)
   expect(box!.width).toBeGreaterThanOrEqual(44)
  }
  expect(await cards.evaluateAll(nodes=>nodes.filter(node=>Math.abs(node.getBoundingClientRect().top-nodes[0].getBoundingClientRect().top)<1).length)).toBe(columns)
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width)
 })
}

test('Details keeps the full venue breadcrumb, rule instructions and source link',async({page})=>{
 await page.goto('./season/3/')
 const card=page.locator('.featured .card').filter({has:page.getByRole('heading',{name:'Divine Test',exact:true})})
 await expect(card.locator('.game-venue-badge')).toHaveText('Hidden Stage')
 await card.getByRole('button',{name:'Details for Divine Test',exact:true}).click()
 const dialog=page.getByRole('dialog',{name:'Divine Test',exact:true})
 await expect(dialog.getByText('Season 3 · Exile Zone',{exact:true})).toBeVisible()
 await expect(dialog.getByText(/Arrange the symbolic tiles/)).toBeVisible()
 await expect(dialog.getByRole('link',{name:'Show context reference'})).toBeVisible()
})
