import {test,expect,type Page} from '@playwright/test'
import {startMatch} from './start-match'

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

test('a refreshed Global guest resumes the same seat and live board only after choosing Resume',async({browser,baseURL})=>{
 const contexts=await Promise.all([0,1].map(()=>browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'})))
 try{
  const [host,guest]=await Promise.all(contexts.map(c=>c.newPage()))
  for(const [page,name] of [[host,'Archivist'],[guest,'Challenger']] as const){
   await page.goto(baseURL!);await page.getByLabel('Nickname').fill(name)
   await page.getByRole('button',{name:'Find players',exact:true}).click()
   await expect(page.getByRole('region',{name:'Seats'})).toBeVisible({timeout:15000})
  }
  const chat=(page:Page)=>page.getByRole('log')
  await guest.getByRole('textbox',{name:'Message',exact:true}).fill('My seat stays')
  await guest.getByRole('button',{name:'Send',exact:true}).click()
  const oldSeat=await chat(guest).locator('[data-own=true]').getAttribute('data-speaker')
  expect(oldSeat).toMatch(/^[a-f0-9]{32}$/)
  await host.getByRole('textbox',{name:'Message',exact:true}).fill('Hidden on this device')
  await host.getByRole('button',{name:'Send',exact:true}).click()
  await expect(chat(guest).getByText('Hidden on this device')).toBeVisible()
  await guest.locator('.chat-mutes summary').click()
  await guest.getByRole('button',{name:'Mute Archivist',exact:true}).click()
  await guest.getByRole('button',{name:'Ready up',exact:true}).click()
  await startMatch(host)
  const board=(page:Page)=>page.getByLabel('Blind Gomoku board',{exact:true})
  await board(host).getByRole('button',{name:'Row 8, column 8, open',exact:true}).click()
  await expect(board(guest).getByRole('button',{name:'Row 8, column 8, veiled',exact:true})).toBeVisible()

  await guest.reload()
  await expect(guest.getByRole('button',{name:'Resume global table',exact:true})).toBeVisible()
  await expect(board(guest)).toHaveCount(0)
  expect(guest.url()).toBe(baseURL)
  await guest.getByRole('button',{name:'Resume global table',exact:true}).click()
  await expect(board(guest).getByRole('button',{name:'Row 8, column 8, veiled',exact:true})).toBeVisible()
  await guest.locator('details.match-chat > summary').click()
  await expect(chat(guest).locator('[data-own=true]')).toHaveAttribute('data-speaker',oldSeat!)
  await expect(chat(guest).getByText('My seat stays')).toBeVisible()
  await expect(chat(guest).getByText('Hidden on this device')).toHaveCount(0)
  await board(guest).getByRole('button',{name:'Row 8, column 9, open',exact:true}).click()
  await expect(board(host).getByRole('button',{name:'Row 8, column 9, veiled',exact:true})).toBeVisible()
  await guest.getByRole('button',{name:'Leave room',exact:true}).click()
  await guest.reload()
  await expect(guest.getByRole('button',{name:'Find players',exact:true})).toBeVisible()
  await expect(guest.getByRole('button',{name:'Resume global table',exact:true})).toHaveCount(0)
 }finally{await Promise.allSettled(contexts.map(c=>c.close()))}
})

test('an ended Global table is forgotten without automatically scanning for a new one',async({browser,baseURL})=>{
 const contexts=await Promise.all([0,1].map(()=>browser.newContext({reducedMotion:'reduce'})))
 try{
  const [host,guest]=await Promise.all(contexts.map(c=>c.newPage()))
  for(const [page,name] of [[host,'Host'],[guest,'Guest']] as const){
   await page.goto(baseURL!);await page.getByLabel('Nickname').fill(name)
   await page.getByRole('button',{name:'Find players',exact:true}).click()
   await expect(page.getByRole('region',{name:'Seats'})).toBeVisible({timeout:15000})
  }
  await guest.reload()
  await expect(guest.getByRole('button',{name:'Resume global table',exact:true})).toBeVisible()
  await host.getByRole('button',{name:'Leave room',exact:true}).click()
  await expect(host.getByRole('button',{name:'Find players',exact:true})).toBeVisible()
  await guest.getByRole('button',{name:'Resume global table',exact:true}).click()
  await expect(guest.getByRole('alert')).toHaveText(/previous global table is no longer available/)
  await expect(guest.getByRole('region',{name:'Seats'})).toHaveCount(0)
  await guest.reload()
  await expect(guest.getByRole('button',{name:'Find players',exact:true})).toBeVisible()
  await expect(guest.getByRole('button',{name:'Resume global table',exact:true})).toHaveCount(0)
 }finally{await Promise.allSettled(contexts.map(c=>c.close()))}
})

test('publishing an existing party preserves its invite and seats; matchmaking skips an empty earlier slot and plays',async({browser,baseURL})=>{
 test.setTimeout(70000)
 const contexts=await Promise.all([0,1,2].map(()=>browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'})))
 try{
  const [earlier,host,guest]=await Promise.all(contexts.map(c=>c.newPage()))
  for(const [p,n] of [[earlier,'Early'],[host,'Ink']] as const){
   await p.goto(baseURL!);await p.getByLabel('Nickname').fill(n)
   await p.getByRole('button',{name:'Create party',exact:true}).click()
   const list=p.getByRole('button',{name:'Make room public',exact:true})
   await expect(list).toBeVisible()
   await list.click()
   await p.getByRole('button',{name:'Keep private',exact:true}).click()
   await expect(list).toBeVisible()
   await list.click();await p.getByRole('button',{name:'List this room?',exact:true}).click()
   await expect(p.getByText('Public · Waiting for players',{exact:true})).toBeVisible()
  }
  const invite=await host.getByTestId('room-code').innerText()
  await earlier.getByRole('button',{name:'Make room private',exact:true}).click()
  await guest.goto(baseURL!);await guest.getByLabel('Nickname').fill('Rune')
  await guest.getByRole('button',{name:'Find players',exact:true}).click()
  await expect(host.getByRole('region',{name:'Seats'}).getByText('Rune',{exact:true})).toBeVisible({timeout:18000})
  await expect(earlier.getByRole('region',{name:'Seats'}).getByText('Rune',{exact:true})).toHaveCount(0)
  await expect(host.getByTestId('room-code')).toHaveText(invite)
  const alias=await guest.evaluate(()=>JSON.parse(sessionStorage.getItem('imp-plan-global-guest-v1')!).code)
  expect(alias).toMatch(/^[A-HJ-NP-Z2-9]{6}$/);expect(alias).not.toBe(invite)
  // A full room releases its public advertisement. Hiding it does not evict its existing guest.
  await expect(host.getByText('Public · Not accepting new players now',{exact:true})).toBeVisible()
  await host.getByRole('button',{name:'Make room private',exact:true}).click()
  await guest.getByRole('button',{name:'Ready up',exact:true}).click();await startMatch(host)
  const board=(p:Page)=>p.getByLabel('Blind Gomoku board',{exact:true})
  await board(host).getByRole('button',{name:'Row 8, column 8, open',exact:true}).click()
  await expect(board(guest).getByRole('button',{name:'Row 8, column 8, veiled',exact:true})).toBeVisible()
  await guest.reload();await guest.getByRole('button',{name:'Resume global table',exact:true}).click()
  await board(guest).getByRole('button',{name:'Row 8, column 9, open',exact:true}).click()
  await expect(board(host).getByRole('button',{name:'Row 8, column 9, veiled',exact:true})).toBeVisible()
 }finally{await Promise.allSettled(contexts.map(c=>c.close()))}
})
