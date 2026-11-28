import {expect,test} from '@playwright/test'

test('saved production files support two human local moves in a fresh offline season page',async({page,context,baseURL})=>{
 await page.goto(baseURL!+'season/1/')
 await expect(page.getByText('Ready for offline practice.',{exact:true})).toBeVisible({timeout:25000})
 await context.setOffline(true)
 try{
  const replay=await context.newPage()
  const socketAttempts:string[]=[]
  replay.on('websocket',socket=>socketAttempts.push(socket.url()))
  await replay.goto(baseURL!+'season/1/')
  await replay.getByRole('button',{name:'Same-device play',exact:true}).click()
  await replay.getByRole('button',{name:'Start local match',exact:true}).click()
  const reveal=replay.getByRole('button',{name:'Ready, show board',exact:true})
  await expect(replay.getByRole('heading',{name:'Pass to Player 1'})).toBeVisible()
  await reveal.click()
  await replay.getByRole('button',{name:'Point 1, open',exact:true}).click()
  await expect(replay.getByRole('heading',{name:'Pass to Player 2'})).toBeVisible()
  await expect(replay.locator('[data-rendered-table]')).toHaveCount(0)
  await reveal.click()
  await replay.getByRole('button',{name:'Point 2, open',exact:true}).click()
  await expect(replay.getByRole('heading',{name:'Pass to Player 1'})).toBeVisible()
  await reveal.click()
  await expect(replay.getByRole('button',{name:'Point 1, Player 1',exact:true})).toBeVisible()
  await expect(replay.getByRole('button',{name:'Point 2, Player 2',exact:true})).toBeVisible()
  expect(socketAttempts).toEqual([])
 }finally{await context.setOffline(false)}
})
