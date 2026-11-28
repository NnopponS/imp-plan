import {expect,test,type Page} from '@playwright/test'
import {solvePrisonLayout,type PrisonLayout} from '../../src/prison-puzzle'
import {chooseGame} from '../lobby-controls'
import {startMatch} from './start-match'
import {piggyLoopbackStun as loopbackStun} from './piggy-bank-loopback'
test.use({launchOptions:{args:['--no-sandbox','--disable-dev-shm-usage','--allow-loopback-in-peer-connection','--disable-features=WebRtcHideLocalIpsWithMdns']}})
declare global {interface Window {prisonTestLinks:RTCPeerConnection[]}}
const chamber=(p:Page)=>p.getByRole('region',{name:'Prison Puzzle window'})
async function readLayout(p:Page):Promise<PrisonLayout>{
 const bench=chamber(p)
 const pieces=await bench.locator('[data-shape]').evaluateAll(nodes=>nodes.map(n=>JSON.parse(n.getAttribute('data-shape')!)))
 const pins=await bench.locator('[data-pin]').evaluateAll(nodes=>nodes.map(n=>[Number(n.getAttribute('data-pin')),Number(n.getAttribute('data-cell'))]))
 return {size:Number(await bench.getAttribute('data-size')) as 5,pieces,reflect:await bench.getAttribute('data-reflect')==='true',pins:pins.sort(([a],[b])=>a-b).map(([,cell])=>cell)}
}
async function solve(p:Page,limit=100){
 const board=chamber(p),layout=await readLayout(p)
 for(const placement of solvePrisonLayout(layout)!.slice(0,limit)){
  await board.getByRole('button',{name:new RegExp('^Select piece '+(placement.piece+1)+'(?:,|$)')}).click()
  for(let i=0;i<placement.rotation;i++)await board.getByRole('button',{name:'Rotate clockwise'}).click()
  if(placement.flip)await board.getByRole('button',{name:'Flip piece'}).click()
  await board.locator('[data-cell="'+placement.anchor+'"]').click()
  await board.getByRole('button',{name:'Place piece'}).click()
  await expect(board.getByRole('button',{name:new RegExp('^Select piece '+(placement.piece+1)+', fitted')})).toBeVisible()
 }
}
test('320px solo restores the whole stained window using only visible clues',async({page,baseURL},info)=>{
 test.setTimeout(90_000)
 await page.setViewportSize({width:320,height:820});await page.emulateMedia({reducedMotion:'reduce'})
 await page.goto(baseURL!+'season/1/')
 await page.getByRole('button',{name:'Practice Prison Puzzle',exact:true}).click()
 await startMatch(page)
 const board=chamber(page)
 await expect(board).toHaveAttribute('data-size','5')
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320)
 await board.screenshot({path:info.outputPath('prison-window-320.png'),animations:'disabled'})
 await solve(page)
 await expect(board).toContainText('25 of 25')
 await expect(board).toContainText('1 virtual Piece')
 await expect(page.getByRole('region',{name:'Match record'})).toContainText('Window restored')
 await board.screenshot({path:info.outputPath('prison-restored-320.png'),animations:'disabled'})
})
test('two connected private boards never share placements and publish standings only after both finish',async({browser,baseURL},info)=>{
 test.setTimeout(90_000)
 const stun=process.env.REAL_WEBRTC==='1'?await loopbackStun():null
 const a=await browser.newContext({reducedMotion:'reduce'}),b=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'})
 try{
  if(stun)for(const ctx of [a,b]){
   await ctx.addInitScript(()=>{
    window.prisonTestLinks=[]
    const Native=window.RTCPeerConnection
    window.RTCPeerConnection=class extends Native{constructor(config?:RTCConfiguration){super(config);window.prisonTestLinks.push(this)}}
   })
   await ctx.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort())
  }
  const h=await a.newPage(),g=await b.newPage()
  await h.goto(baseURL!);await stun?.configure(h);await h.getByLabel('Nickname').fill('Copper');await h.getByRole('button',{name:'Create party'}).click()
  const code=(await h.getByTestId('room-code').textContent({timeout:12_000}))!
  await chooseGame(h,'prisonPuzzle')
  await g.goto(baseURL!+'#/join?room='+code);await stun?.configure(g);await g.getByLabel('Nickname').fill('Amber');await g.getByRole('button',{name:'Join party'}).click()
  await g.getByRole('button',{name:'Ready up'}).click()
  if(stun)for(const p of [h,g])await expect.poll(()=>p.evaluate(()=>window.prisonTestLinks.some(pc=>pc.connectionState==='connected'&&pc.sctp?.transport?.state==='connected'))).toBe(true)
  await startMatch(h)
  await expect(chamber(g)).toHaveAttribute('data-size','5')
  expect((await readLayout(h)).pins).not.toEqual((await readLayout(g)).pins)
  await solve(g)
  await expect(chamber(g)).toContainText('Waiting for the other windows')
  await expect(chamber(h)).toContainText('0 of 25')
  await expect(chamber(h).getByRole('group',{name:'Final standings'})).toHaveCount(0)
  await solve(h)
  for(const p of [h,g]){
   await expect(chamber(p).getByRole('group',{name:'Final standings'})).toContainText('Amber')
   await expect(chamber(p)).toContainText('1 virtual Piece')
  }
  await chamber(h).screenshot({path:info.outputPath('prison-party-finished.png'),animations:'disabled'})
 }finally{stun?.close();await Promise.allSettled([a.close(),b.close()])}
})
