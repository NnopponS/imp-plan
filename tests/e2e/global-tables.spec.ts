import {test,expect} from '@playwright/test'

test('strangers find one another, not a private room; chat uses their own seats and looks',async({browser,baseURL})=>{
 const contexts=await Promise.all([0,1,2].map(()=>browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'})))
 try{
  const [priv,host,guest]=await Promise.all(contexts.map(c=>c.newPage()))
  for(const [page,name] of [[priv,'Private'],[host,'Aurora'],[guest,'Ember']] as const){
   await page.goto(baseURL!)
   await page.getByLabel('Nickname').fill(name)
   await page.getByRole('button',{name:name==='Private'?'Create party':'Find players',exact:true}).click()
   await expect(page.getByRole('region',{name:'Seats'})).toBeVisible({timeout:15000})
   if(page===host)await expect(page.getByText(/You’re hosting/)).toBeVisible()
  }
  const hostSeats=host.getByRole('region',{name:'Seats'})
  await expect(hostSeats.getByText('Ember',{exact:true})).toBeVisible()
  await expect(priv.getByRole('region',{name:'Seats'}).getByText('Ember',{exact:true})).toHaveCount(0)
  await expect(guest.getByTestId('room-code')).toHaveCount(0)
  for(const [page,msg] of [[host,'My opening move'],[guest,'I am ready']] as const){
   await page.getByRole('textbox',{name:'Message',exact:true}).fill(msg)
   await page.getByRole('button',{name:'Send',exact:true}).click()
   await expect(host.getByRole('log').getByText(msg,{exact:true})).toBeVisible()
   await expect(guest.getByRole('log').getByText(msg,{exact:true})).toBeVisible()
  }
  for(const [own,page,other] of [['Aurora',host,'Ember'],['Ember',guest,'Aurora']] as const){
   const mine=page.locator('.table-chat-line[data-own=true]'), theirs=page.locator('.table-chat-line[data-own=false]')
   await expect(mine.locator('strong')).toHaveText(own)
   await expect(theirs.locator('strong')).toHaveText(other)
   const portraits=page.locator('.table-chat-line [data-player-look]')
   await expect(portraits).toHaveCount(2)
   expect(new Set(await portraits.evaluateAll(els=>els.map(e=>e.getAttribute('data-player-look')))).size).toBe(2)
  }
  await guest.locator('.chat-mutes summary').click()
  await guest.getByRole('button',{name:'Mute Aurora',exact:true}).click()
  await expect(guest.getByRole('log').getByText('My opening move')).toHaveCount(0)
  await expect(host.getByRole('log').getByText('My opening move')).toBeVisible()
  await guest.getByRole('button',{name:'Unmute Aurora',exact:true}).click()
  await expect(guest.getByRole('log').getByText('My opening move')).toBeVisible()
  await guest.getByRole('button',{name:'Ready up',exact:true}).click()
  await expect(host.getByRole('button',{name:'Start match',exact:true})).toBeEnabled()
  await guest.getByRole('button',{name:'Leave room'}).click()
  await expect(guest.getByRole('heading',{name:'Party room'})).toHaveCount(0)
 }finally{await Promise.allSettled(contexts.map(c=>c.close()))}
})

test('a third player can host a fresh table when the first table is full',async({browser,baseURL})=>{
 const contexts=await Promise.all([1,2,3].map(()=>browser.newContext({reducedMotion:'reduce'})))
 try{
  for(const [i,c] of contexts.entries()){
   const page=await c.newPage()
   await page.goto(baseURL!);await page.getByLabel('Nickname').fill(['First','Second','Third'][i])
   await page.getByRole('button',{name:'Find players',exact:true}).click()
   await expect(page.getByRole('region',{name:'Seats'})).toBeVisible({timeout:15000})
   if(i===2){
    await expect(page.getByText(/You’re hosting/)).toBeVisible()
    await expect(page.getByRole('region',{name:'Seats'}).getByText('First',{exact:true})).toHaveCount(0)
   }
  }
 }finally{await Promise.allSettled(contexts.map(c=>c.close()))}
})
