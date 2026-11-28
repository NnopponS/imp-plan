import {expect,test,type Page} from '@playwright/test'
import {chooseGame} from '../lobby-controls'
import {startMatch} from './start-match'
import {piggyLoopbackStun as loopbackStun} from './piggy-bank-loopback'

test.use({launchOptions:{args:['--no-sandbox','--disable-dev-shm-usage','--allow-loopback-in-peer-connection','--disable-features=WebRtcHideLocalIpsWithMdns']}})

declare global {interface Window {vaultTestConnections:RTCPeerConnection[]}}

const vault=(page:Page)=>page.getByRole('region',{name:'Secret Vault chamber'})
const clueNames=['Lantern','Key','Moth','Shell','Hourglass','Quill']
const sky=['North','East','South','West']
const dials=['Sun','Moon','Star']
async function codeFromClues(page:Page){
 const board=vault(page)
 const marked=new Map<string,number>()
 for(const name of clueNames){
  const button=board.getByRole('button',{name:new RegExp('^'+name+'\\b')})
  if(!(await button.isDisabled()))await button.click()
  await expect(button).toHaveAttribute('data-inspected','true')
  const match=(await button.innerText()).match(/\d/)
  expect(match,name+' has a visible engraved digit').toBeTruthy()
  marked.set(name,Number(match![0]))
 }
 const direction=await board.getByRole('list',{name:'Route order'}).getByRole('listitem').allTextContents()
 const shift=Number((await board.getByText(/add \d/i).innerText()).match(/add (\d)/i)![1])
 expect(direction).toHaveLength(4)
 return direction.map(object=>(marked.get(object.trim())!+shift)%10).join('')
}
async function openVault(page:Page,guess:string){
 const board=vault(page)
 await board.getByRole('textbox',{name:'Four-digit code'}).fill(guess)
 await board.getByRole('button',{name:'Unlock cabinet'}).click()
}
async function alignDials(page:Page){
 const board=vault(page)
 const position=sky.indexOf((await board.getByText(/Compass points to/).innerText()).split(' ').at(-1)!)
 const aim=[position,(position+1)%4,(position+3)%4]
 for(let i=0;i<3;i++){
  const button=board.getByRole('button',{name:new RegExp('^Rotate '+dials[i])})
  for(let j=0;j<4;j++){
   const name=await button.getAttribute('aria-label')
   if(name?.includes(sky[aim[i]]))break
   const current=sky.find(s=>name?.includes(s))!
   await button.click()
   await expect(button).not.toHaveAttribute('aria-label',new RegExp(current))
  }
  await expect(button).toHaveAttribute('aria-label',new RegExp(sky[aim[i]]))
 }
 await board.getByRole('button',{name:'Claim virtual seal'}).click()
}

test('320px solo practice teaches all three steps and finishes from visible clues alone',async({page,baseURL},info)=>{
 await page.setViewportSize({width:320,height:800})
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.goto(baseURL!+'season/3/')
 await page.getByRole('button',{name:'Practice Secret Vault',exact:true}).click()
 await expect(page.getByRole('button',{name:'Start match',exact:true})).toBeEnabled()
 await page.getByRole('button',{name:'Start match',exact:true}).click()
 const briefing=page.getByRole('dialog')
 await expect(briefing).toContainText('Inspect the objects')
 await briefing.getByRole('button',{name:'Enter match',exact:true}).click()
 const board=vault(page)
 await expect(board).toHaveAttribute('data-vault-phase','search')
 await expect(board).toContainText('Fan puzzle')
 await expect(board.getByRole('button',{name:/^Lantern/})).toHaveCSS('background-color','rgb(41, 58, 50)')
 await expect(board.getByRole('button',{name:'Unlock cabinet'})).toBeDisabled()
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320)
 await board.screenshot({path:info.outputPath('solo-cabinet-320.png'),animations:'disabled'})
 const code=await codeFromClues(page)
 await openVault(page,code)
 await expect(board).toHaveAttribute('data-vault-phase','align')
 await expect(board.getByText(/Compass points to/)).toHaveCSS('color','rgb(249, 233, 199)')
 await board.screenshot({path:info.outputPath('solo-dials-320.png'),animations:'disabled'})
 await alignDials(page)
 await expect(board).toHaveAttribute('data-vault-result','escaped')
 await expect(page.getByRole('region',{name:'Match record'})).toContainText('Vault opened')
 await expect(board).toContainText('1 virtual seal')
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320)
 await page.getByRole('region',{name:'Match record'}).screenshot({path:info.outputPath('solo-record-320.png'),animations:'disabled'})
})

test('independent host and guest investigate the same safe, keep their hints private and register one team prize',async({browser,baseURL},info)=>{
 test.setTimeout(90_000)
 const stun=process.env.REAL_WEBRTC==='1'?await loopbackStun():null
 const hctx=await browser.newContext({reducedMotion:'reduce'}),gctx=await browser.newContext({reducedMotion:'reduce',viewport:{width:390,height:844}})
 try{
  if(stun)for(const context of [hctx,gctx]){
   await context.addInitScript(()=>{
    window.vaultTestConnections=[]
    const Native=window.RTCPeerConnection
    window.RTCPeerConnection=class extends Native{
     constructor(config?:RTCConfiguration){super(config);window.vaultTestConnections.push(this)}
    }
   })
   await context.route('**/*',route=>new URL(route.request().url()).hostname==='127.0.0.1'?route.continue():route.abort())
  }
  const h=await hctx.newPage(),g=await gctx.newPage()
  await h.goto(baseURL!);await stun?.configure(h);await h.getByLabel('Nickname').fill('Keeper');await h.getByRole('button',{name:'Create party'}).click()
  await expect(h.getByTestId('room-code')).toBeVisible({timeout:14_000})
  await chooseGame(h,'secretVault')
  const code=await h.getByTestId('room-code').textContent()
  await g.goto(baseURL!+'#/join?room='+code);await stun?.configure(g);await g.getByLabel('Nickname').fill('Cartographer');await g.getByRole('button',{name:'Join party'}).click()
  await expect(g.getByRole('button',{name:'Ready up'})).toBeVisible({timeout:14_000})
  await g.getByRole('button',{name:'Ready up'}).click()
  if(stun)for(const page of [h,g])await expect.poll(()=>page.evaluate(()=>window.vaultTestConnections.some(pc=>pc.connectionState==='connected'&&pc.sctp?.transport?.state==='connected'))).toBe(true)
  await startMatch(h)
  const guest=vault(g),host=vault(h)
  await expect(guest).toHaveAttribute('data-vault-phase','search')
  await g.getByRole('button',{name:'Read private hint'}).click()
  await expect(guest.getByRole('note',{name:'Your private hint'})).toContainText('leading zero')
  await expect(host.getByRole('note',{name:'Your private hint'})).toHaveCount(0)
  await expect(host.getByRole('button',{name:'Read private hint'})).toBeDisabled()
  await expect(h.getByRole('group',{name:'Teammates'})).toContainText('Cartographer')
  const answer=await codeFromClues(g)
  await expect(host.locator('[data-inspected="true"]')).toHaveCount(6)
  await openVault(h,answer==='0000'?'9999':'0000')
  await expect(guest).toContainText('4 of 5 code attempts')
  await openVault(g,answer)
  await expect(host).toHaveAttribute('data-vault-phase','align')
  await expect(guest.getByRole('note',{name:'Your private hint'})).toHaveCount(0)
  await host.getByRole('button',{name:'Claim virtual seal'}).click()
  await expect(guest).toContainText('The dials do not align yet.')
  await host.getByRole('button',{name:'Read private hint'}).click()
  await expect(host.getByRole('note',{name:'Your private hint'})).toContainText('Clockwise order')
  await expect(guest.getByRole('note',{name:'Your private hint'})).toHaveCount(0)
  await host.screenshot({path:info.outputPath('party-dials-desktop.png'),animations:'disabled'})
  await alignDials(g)
  for(const page of [h,g]){
   await expect(vault(page)).toHaveAttribute('data-vault-result','escaped')
   await expect(vault(page)).toContainText('1 virtual seal')
   await expect(page.getByRole('region',{name:'Match record'})).toContainText('Vault opened')
  }
 }finally{stun?.close();await Promise.allSettled([hctx.close(),gctx.close()])}
})
