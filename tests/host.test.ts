import {expect,it} from 'vitest'
import {Host,decode,id,nickname,seatRules,validPublicRoom,type Command} from '../src/room'
import type {Game} from '../src/engine'
import {appearanceCount,appearancePreset,legacyAppearance,lookToOutfit,outfitToLook} from '../src/wardrobe-look'
it('rejects malformed and spoofed messages; processes commands only once at a matching revision',()=>{
 const h=new Host('Host',()=>0)
 const a=h.join('connection','Ann')!
 expect(decode('{"type":"hello","name":"Ann","host":true}')).toBeNull()
 expect(h.command('stranger','a',h.rev,{kind:'start'})).toMatch(/seat/i)
 expect(h.command('connection','a',h.rev,{kind:'start'})).toMatch(/host/i)
 expect(h.command('connection','b',h.rev,{kind:'ready'})).toBeNull()
 const after=h.rev
 expect(h.command('connection','b',after-1,{kind:'ready'})).toBeNull()
 expect(h.rev).toBe(after)
 expect(h.command('connection','c',after-1,{kind:'ready'})).toMatch(/updated/i)
 expect(h.snapshot('connection')?.you).toBe(a.id)
})
it('a valid resume rotates the token and revokes the old connection',()=>{
 const h=new Host('Host',()=>0)
 const a=h.join('1','Ann')!
 expect(h.join('2','Ann','fake-resume-token')).toBeNull()
 expect(h.join('2','Not Ann',a.token)).toBeNull()
 const b=h.join('2','Ann',a.token)!
 expect(b.id).toBe(a.id)
 expect(b.token).not.toBe(a.token)
 expect(h.snapshot('1')).toBeNull()
 expect(h.snapshot('2')?.you).toBe(a.id)
 expect(h.join('3','Ann',a.token)).toBeNull()
})
it('normalizes guest names without allowing control characters',()=>{
 expect(nickname('  Ａnn  ')).toBe('Ann')
 expect(nickname('Ann\u000AHost')).toBeNull()
 expect(nickname('x'.repeat(25))).toBeNull()
})
it('fills 16 simulated human seats, rejects overflow, and finishes a sealed match',()=>{
 let time=1000
 const h=new Host('Host',()=>time)
 const settings={...h.settings,game:'auction' as const}
 expect(h.command('host','config',h.rev,{kind:'config',settings})).toBeNull()
 for(let i=1;i<16;i++){
  expect(h.join(String(i),'Guest '+i)).not.toBeNull()
  expect(h.command(String(i),'ready',h.rev,{kind:'ready'})).toBeNull()
 }
 expect(h.join('overflow','Late')).toBeNull()
 expect(h.command('host','start',h.rev,{kind:'start'})).toBeNull()
 expect(h.snapshot('15')?.game?.seats).toHaveLength(16)
 for(let round=1;round<=8;round++){
  expect(h.command('host','bid'+round,h.rev,{kind:'move',action:1000})).toBeNull()
  expect(h.snapshot('15')?.game?.mine).toBeNull()
  time+=26000;expect(h.tick()).toBe(true)
 }
 expect(h.snapshot('15')?.game?.winner).toBe(h.owner)
})
it('accepts concurrent bids against the same round without accepting a prior round',()=>{
 const h=new Host('Host',()=>1000)
 h.join('guest','Guest')
 h.command('guest','ready',h.rev,{kind:'ready'})
 h.command('host','config',h.rev,{kind:'config',settings:{...h.settings,game:'auction'}})
 h.command('host','start',h.rev,{kind:'start'})
 const simultaneous=h.rev
 expect(h.command('host','a',simultaneous,{kind:'move',action:1000,round:1})).toBeNull()
 expect(h.command('guest','b',simultaneous,{kind:'move',action:2000,round:1})).toBeNull()
 expect(h.command('guest','c',h.rev,{kind:'move',action:2000,round:1})).toMatch(/round/i)
 expect(h.snapshot('guest')?.game?.round).toBe(2)
})

it('automatically deals different appearances to all 16 seats and hides private seat fields',()=>{
 const room=new Host('Host',()=>10)
 expect(room.command('host','auction',room.rev,{kind:'config',settings:{...room.settings,game:'auction'}})).toBeNull()
 for(let i=1;i<16;i++)expect(room.join('p'+i,'Player '+i)).not.toBeNull()
 const publicSeats=room.snapshot('p15')!.seats
 const appearances=publicSeats.map(s=>s.appearance)
 expect(new Set(appearances).size).toBe(16)
 expect(appearances.every(n=>Number.isInteger(n)&&n!>=0&&n!<27)).toBe(true)
 expect(room.snapshot('host')!.seats).toEqual(publicSeats)
 for(const seat of publicSeats){expect(seat).not.toHaveProperty('token');expect(seat).not.toHaveProperty('connection')}
})

it('honors explicit presets, avoids their collisions on automatic assignment and never redresses a resumed seat',()=>{
 const room=new Host('Host',()=>10,false,0)
 expect(room.command('host','set-three',room.rev,{kind:'config',settings:{...room.settings,capacity:3}})).toBeNull()
 const manual=room.join('manual','Manual',undefined,0)!
 const fresh=room.join('fresh','Fresh')!
 const appearance=(id:string)=>room.snapshot('host')!.seats.find(seat=>seat.id===id)?.appearance
 expect(appearance(room.owner)).toBe(0)
 expect(appearance(manual.id)).toBe(0)
 const before=appearance(fresh.id)!
 expect(before).not.toBe(0)
 room.disconnect('fresh')
 expect(room.join('resumed','Fresh',fresh.token,(before+1)%27)?.id).toBe(fresh.id)
 expect(appearance(fresh.id)).toBe(before)
 expect(room.command('host','remove',room.rev,{kind:'kick',seat:fresh.id})).toBeNull()
 expect(room.join('try-again','Fresh',fresh.token)).toBeNull()
 expect(room.join('next','Next')).not.toBeNull()
 expect(room.snapshot('host')!.seats.at(-1)?.appearance).not.toBe(before)
})

it('reuses only currently vacant looks even after all 27 presets have been dealt',()=>{
 const room=new Host('Host',()=>10,false,26)
 expect(room.command('host','set-three',room.rev,{kind:'config',settings:{...room.settings,capacity:3}})).toBeNull()
 const persistent=room.join('persistent','Persistent')!
 const issued=new Set<number>(room.snapshot('host')!.seats.map(seat=>seat.appearance!))
 for(let i=0;i<40;i++){
  const fresh=room.join('p'+i,'Guest')!
  const seats=room.snapshot('host')!.seats
  expect(new Set(seats.map(seat=>seat.appearance)).size).toBe(3)
  if(i<25)expect(issued.has(seats.at(-1)!.appearance!)).toBe(false)
  issued.add(seats.at(-1)!.appearance!)
  expect(room.command('host','kick'+i,room.rev,{kind:'kick',seat:fresh.id})).toBeNull()
 }
 expect(issued.size).toBe(27)
 expect(room.snapshot('persistent')!.you).toBe(persistent.id)
 expect(room.command('host','bot',room.rev,{kind:'bot'})).toBeNull()
 expect(new Set(room.snapshot('host')!.seats.map(seat=>seat.appearance)).size).toBe(3)
})

it('accepts the legacy hello and sanitizes only the additive preset field',()=>{
 const hello={version:1,type:'hello',name:'Guest'}
 expect(decode(JSON.stringify(hello))).toEqual(hello)
 for(const appearance of [0,26])expect(decode(JSON.stringify({...hello,appearance}))).toEqual({...hello,appearance})
 for(const appearance of [-1,27,6.25,[],{},'12',null,false]){
  expect(decode(JSON.stringify({...hello,appearance}))).toMatchObject(hello)
  const parsed=decode(JSON.stringify({...hello,appearance}))
  expect(parsed?.type==='hello'?parsed.appearance:NaN).toBeUndefined()
 }
 expect(decode(JSON.stringify({...hello,appearance:4,host:true}))).toBeNull()
})

it('matches audited table limits for all choices, rather than falling back to a generic room',()=>{
 const gameRules={
  crookedCops:[6,16],
  rulesRace:[3,12],questionTruth:[2,2],mysteryMarket:[2,16],eitherOr:[4,16],virusGame:[6,16],gemMarket:[3,9],zoo:[3,10],blind:[2,4],morris:[2,4],point:[2,4],equations:[2,4],wallGo:[2,4],wallGo2:[2,3],bagh:[2,2],cardJanggi:[2,2],
  auction:[2,16],remove:[3,16],knight:[2,16],hex:[2,16],rectangles:[2,16],cubes:[2,16],exile:[2,16],
  grass1:[2,12],grass3:[2,16],mancala:[2,8],secret:[3,16],divine:[2,16],codeLock:[2,16],pyramid:[2,16],
  chamberUnlock:[2,16],hiddenWell:[1,16],fragments:[2,8],spot:[2,16],scale:[2,6],fence:[2,16],tower:[2,8],piece:[2,4],memoryPoker:[2,16],montage:[2,16],heavy13:[2,7],colorLink:[2,2],symmetry:[2,16],threeRow:[3,4],tripleDice:[2,8],flags:[2,16],coopPuzzle:[2,16],gradation:[2,16],bigSmall:[2,2],auctionBingo:[2,16],equationHighLow:[2,8],hiddenWord:[3,16],unknown:[2,12],doubtBet:[2,10],sigilDeduction:[3,16],halloweenMonster:[3,16],dicePoker:[2,8],sniperHoldem:[2,8],prisonPuzzle:[1,16],secretVault:[1,16],equationTower:[2,8],hitStay:[2,8],treasureIsland:[2,16],piggyBank:[3,8]
 } as const satisfies Record<Game,readonly [number,number]>
 for(const game of Object.keys(gameRules) as Game[]){
  const [min,max]=gameRules[game]
  expect(seatRules({game})).toMatchObject({min,max})
  const room=new Host('Host')
  expect(room.command('host','configure',room.rev,{kind:'config',settings:{...room.settings,game,capacity:16}})).toBeNull()
  expect(room.settings.capacity).toBe(max)
  if(min>1)expect(room.command('host','not-enough',room.rev,{kind:'start'})).toMatch(/more connected/i)
  for(let i=1;i<max;i++){
   expect(room.join('g'+i,'Guest '+i)).not.toBeNull()
   expect(room.command('g'+i,'ready',room.rev,{kind:'ready'})).toBeNull()
  }
  expect(room.join('blocked','Extra guest')).toBeNull()
  expect(room.command('host','seat-bot',room.rev,{kind:'bot'})).toMatch(/full/i)
  expect(room.command('host','start',room.rev,{kind:'start'})).toBeNull()
  expect(room.snapshot('host')?.game?.seats).toHaveLength(seatRules({game}).fixtureSize??max)
 }
 expect(seatRules({game:'memoryPoker',memoryPokerMode:'episode'})).toMatchObject({min:2,max:2})
 expect(seatRules({game:'auction',auctionMode:'hold'})).toMatchObject({min:2,max:16})
 expect(seatRules({game:'gradation'},true)).toEqual({min:2,max:2})
})

it('leaves a too-large party and disconnected reservations intact until the host removes a seat',()=>{
 const room=new Host('Host')
 expect(room.settings.capacity).toBe(2)
 expect(room.command('host','four-player-league',room.rev,{kind:'config',settings:{...room.settings,capacity:4}})).toBeNull()
 const guests=[1,2,3].map(i=>room.join('g'+i,'Guest '+i)!)
 room.disconnect('g1')
 expect(room.command('host','smaller',room.rev,{kind:'config',settings:{...room.settings,game:'bagh'}})).toMatch(/2 players.*remove/i)
 expect(room.settings.game).toBe('blind')
 expect(room.snapshot('host')!.seats).toHaveLength(4)
 expect(room.join('new','New')).toBeNull()
 expect(room.join('resume','Guest 1',guests[0].token)?.id).toBe(guests[0].id)
 for(const guest of guests.slice(1))expect(room.command('host','kick'+guest.id,room.rev,{kind:'kick',seat:guest.id})).toBeNull()
 expect(room.command('host','bagh',room.rev,{kind:'config',settings:{...room.settings,game:'bagh'}})).toBeNull()
 expect(room.settings.capacity).toBe(2)
 expect(room.join('late','Late')).toBeNull()
})

it('does not inherit a small cap into a larger game and caps private puzzle practice at one',()=>{
 const room=new Host('Host')
 expect(room.settings.capacity).toBe(2)
 expect(room.command('host','larger',room.rev,{kind:'config',settings:{...room.settings,game:'heavy13'}})).toBeNull()
 expect(room.settings.capacity).toBe(7)
 expect(room.command('host','lower-explicit',room.rev,{kind:'config',settings:{...room.settings,capacity:2}})).toBeNull()
 expect(room.settings.capacity).toBe(2)
 expect(room.command('host','secret',room.rev,{kind:'config',settings:{...room.settings,game:'secret'}})).toBeNull()
 expect(room.settings.capacity).toBe(16)
 const solo=new Host('Player',()=>0,true)
 expect(solo.settings.capacity).toBe(2)
 expect(solo.command('host','hex',solo.rev,{kind:'config',settings:{...solo.settings,game:'hex'}})).toBeNull()
 expect(seatRules({game:'hex'},true)).toMatchObject({min:1,max:1})
 expect(solo.settings.capacity).toBe(1)
 expect(solo.snapshot('host')!.seats).toHaveLength(1)
 expect(solo.join('remote','Guest')).toBeNull()
 expect(solo.command('host','start',solo.rev,{kind:'start'})).toBeNull()
})

it('keeps legacy appearance IDs readable and only accepts a richer look with wardrobe negotiation',()=>{
 const base={version:1,type:'hello',name:'Ash'}
 expect(decode(JSON.stringify({...base,appearance:17}))).toMatchObject({appearance:17})
 const advanced=550
 expect(decode(JSON.stringify({...base,appearance:advanced}))).toMatchObject({appearance:undefined})
 expect(decode(JSON.stringify({...base,appearance:advanced,wardrobe:2}))).toMatchObject({appearance:advanced,wardrobe:2})
 expect(decode(JSON.stringify({...base,appearance:advanced,wardrobe:3}))).toBeNull()
 const room=new Host('Host',()=>0,false,advanced)
 expect(room.snapshot('host')!.seats[0].appearance).toBe(advanced)
 const guest=room.join('wardrobe','Guest',undefined,540)!
 room.disconnect('wardrobe')
 expect(room.join('return','Guest',guest.token,570)?.id).toBe(guest.id)
 expect(room.snapshot('return')!.seats.find(s=>s.id===guest.id)?.appearance).toBe(540)
})

it('round trips all wardrobe choices to compact unique IDs without changing the legacy presets',()=>{
 expect(appearanceCount).toBe(1620)
 expect(lookToOutfit(17)).toMatchObject({mask:'raven',cloak:'midnight',clasp:'key',dye:'original',extra:'none'})
 const names=new Set()
 for(let n=0;n<appearanceCount;n++){
  const outfit=lookToOutfit(n)
  expect(outfitToLook(outfit)).toBe(n)
  expect(legacyAppearance(n)).toBeGreaterThanOrEqual(0)
  expect(legacyAppearance(n)).toBeLessThan(27)
  names.add(JSON.stringify(outfit))
 }
 expect(names.size).toBe(appearanceCount)
 expect(appearancePreset(appearanceCount)).toBeUndefined()
 expect(appearancePreset(Number.POSITIVE_INFINITY)).toBeUndefined()
})

function rematchTable(guests=1,legacy=false){
 let now=10_000,request=0
 const room=new Host('Host',()=>now)
 const send=(connection:string,command:object,rev=room.rev)=>room.command(connection,'request-'+(++request),rev,command as Parameters<Host['command']>[3])
 expect(send('host',{kind:'config',settings:{...room.settings,game:'scale',matchLimitSeconds:60}})).toBeNull()
 const people=Array.from({length:guests},(_,i)=>{
  const key='guest'+i,name='Guest '+i
  const seat=room.join(key,name,undefined,undefined,!legacy)!
  expect(send(key,{kind:'ready'})).toBeNull()
  return {key,name,...seat}
 })
 expect(send('host',{kind:'start'})).toBeNull()
 const finish=()=>{now+=60_000;expect(room.tick()).toBe(true)}
 const advance=(ms:number)=>{now+=ms}
 const state=(key='host')=>room.snapshot(key)!
 return {room,send,finish,advance,state,people}
}

it('collects one approval per authenticated human and only starts after the final acceptance',()=>{
 const {room,send,finish,state,people:[one,two]}=rematchTable(2)
 const match=room.match
 expect(send(one.key,{kind:'rematch-request',match})).not.toBeNull()
 finish()
 expect(send('host',{kind:'next'})).toMatch(/consent|agree/i)
 expect(room.match).toBe(match)
 expect(send(one.key,{kind:'rematch-request',match},room.rev-1)).not.toBeNull()
 expect(send(one.key,{kind:'rematch-request',match})).toBeNull()
 const invitation=state().rematch!
 expect(invitation).toMatchObject({status:'pending',from:one.id,accepted:1,total:3,yours:false})
 expect(state(one.key).rematch).toMatchObject({status:'pending',yours:true})
 if(invitation.status!=='pending')throw new Error('Missing pending offer')
 const vote={kind:'rematch-vote',match,offer:invitation.offer,answer:'accept'}
 const rev=room.rev
 expect(send('host',vote,rev-1)).not.toBeNull()
 expect(send('unregistered',vote)).not.toBeNull()
 expect(send('host',{...vote,offer:'0'.repeat(32)})).not.toBeNull()
 expect(send('host',{...vote,match:'0'.repeat(32)})).not.toBeNull()
 expect(send('host',{...vote,answer:'cancel'})).toMatch(/Only the requester/)
 expect(send('host',vote,rev)).toBeNull()
 expect(send('host',vote,rev)).not.toBeNull()
 expect(room.match).toBe(match)
 expect(state(two.key).rematch).toMatchObject({status:'pending',accepted:2,total:3,yours:false})
 expect(send(two.key,vote,rev)).toBeNull()
 expect(room.match).not.toBe(match)
 expect(state().game?.done).toBe(false)
 expect(state().rematch).toBeUndefined()
 expect(send(one.key,vote,room.rev)).not.toBeNull()
})

it('keeps the result after a decline and does not let a requester reprompt for that result',()=>{
 const {room,send,finish,state,people:[guest]}=rematchTable()
 finish()
 const match=room.match
 expect(send('host',{kind:'rematch-request',match})).toBeNull()
 const offer=state().rematch
 if(offer?.status!=='pending')throw new Error('Missing pending offer')
 const reply={kind:'rematch-vote',match,offer:offer.offer,answer:'decline'}
 expect(send(guest.key,reply)).toBeNull()
 expect(state().rematch).toMatchObject({status:'closed',reason:'declined',by:guest.id})
 expect(state().game?.done).toBe(true)
 expect(room.match).toBe(match)
 expect(send('host',{kind:'rematch-request',match})).not.toBeNull()
 expect(send(guest.key,{...reply,answer:'accept'})).not.toBeNull()
 expect(send('host',{kind:'lobby'})).toBeNull()
 expect(state().rematch).toBeUndefined()
})

it('closes pending consent when the deadline arrives or an authorized seat changes connection',()=>{
 for(const cause of ['expiry','reconnect','disconnect'] as const){
  const {room,send,finish,state,advance,people:[guest]}=rematchTable()
  finish()
  const match=room.match
  expect(send('host',{kind:'rematch-request',match})).toBeNull()
  const offer=state().rematch
  if(offer?.status!=='pending')throw new Error('Missing pending offer')
  const accept={kind:'rematch-vote',match,offer:offer.offer,answer:'accept'}
  if(cause==='expiry'){
   advance(60_000)
   expect(room.tick()).toBe(true)
  }else if(cause==='reconnect'){
   expect(room.join('resumed',guest.name,guest.token)?.id).toBe(guest.id)
   expect(send('resumed',accept)).not.toBeNull()
  }else room.disconnect(guest.key)
  expect(send(guest.key,accept)).not.toBeNull()
  expect(room.match).toBe(match)
  expect(state().rematch).toMatchObject({status:'closed',reason:cause==='expiry'?'expired':'roster'})
 }
})

it('negotiates rematch support additively and validates vote shape without client-supplied identity',()=>{
 expect(decode(JSON.stringify({version:1,type:'hello',name:'Guest',rematch:1}))).toMatchObject({rematch:1})
 expect(decode(JSON.stringify({version:1,type:'hello',name:'Guest',rematch:2}))).toBeNull()
 const {room,send,finish,state}=rematchTable(1,true)
 finish()
 expect(state().rematch).toEqual({status:'unsupported'})
 expect(send('host',{kind:'rematch-request',match:room.match})).not.toBeNull()
 expect(send('host',{kind:'next'})).not.toBeNull()
 const vote={version:1,type:'command',epoch:room.epoch,match:room.match,seq:1,request:'0'.repeat(32),rev:room.rev,
  command:{kind:'rematch-vote',match:room.match,offer:'1'.repeat(32),answer:'accept'}}
 expect(decode(JSON.stringify(vote))).toMatchObject(vote)
 expect(decode(JSON.stringify({...vote,command:{...vote.command,seat:room.owner}}))).toBeNull()
 expect(decode(JSON.stringify({...vote,command:{...vote.command,offer:'x'}}))).toBeNull()
 expect(decode(JSON.stringify({...vote,command:{...vote.command,answer:'force'}}))).toBeNull()
})

it('host count-in sends no puzzle or clock before the actual start and cannot be forced by a guest',()=>{
 let now=1000
 const room=new Host('Host',()=>now)
 const guest=room.join('guest','Guest')!
 const send=(seat:string,command:Command)=>room.command(seat,id(),room.rev,command)
 expect(send('host',{kind:'config',settings:{...room.settings,game:'fence',matchLimitSeconds:60}})).toBeNull()
 expect(send('guest',{kind:'ready'})).toBeNull()
 expect(send('guest',{kind:'start',countIn:true})).not.toBeNull()
 expect(send('host',{kind:'start',countIn:true})).toBeNull()
 for(const seat of ['host','guest'])expect(room.snapshot(seat)).toMatchObject({countIn:{until:4000},game:null,match:''})
 expect(room.snapshot('guest')?.matchClock).toBeUndefined()
 expect(send('guest',{kind:'cancel-count-in'})).not.toBeNull()
 expect(send('host',{kind:'start'})).not.toBeNull()
 expect(room.join('late','Late')).toBeNull()
 now=3999
 expect(room.tick()).toBe(false)
 now=6200
 expect(room.tick()).toBe(true)
 const snap=room.snapshot('host')!
 expect(snap.countIn).toBeUndefined()
 expect(snap.matchClock?.deadline).toBe(66200)
 expect(snap.game?.deadline).toBe(246200)
 expect(snap.game?.seats).toEqual([room.owner,guest.id])
})

it('host can cancel count-in without clearing ready seats and disconnect cancels safely',()=>{
 let now=0
 const room=new Host('Host',()=>now)
 room.join('guest','Guest')
 const send=(seat:string,command:Command)=>room.command(seat,id(),room.rev,command)
 expect(send('guest',{kind:'ready'})).toBeNull()
 expect(send('host',{kind:'start',countIn:true})).toBeNull()
 expect(send('host',{kind:'cancel-count-in'})).toBeNull()
 expect(room.snapshot('guest')).toMatchObject({game:null,seats:[{ready:true},{ready:true}]})
 expect(send('host',{kind:'start',countIn:true})).toBeNull()
 room.disconnect('guest')
 now=5000
 expect(room.tick()).toBe(false)
 expect(room.snapshot('host')).toMatchObject({game:null,match:''})
 expect(room.snapshot('host')?.countIn).toBeUndefined()
})

it('counts in every actual Rectangle round without publishing the next puzzle or consuming either clock',()=>{
 let now=1000
 const room=new Host('Host',()=>now,true)
 const send=(command:Command)=>room.command('host',id(),room.rev,command)
 expect(send({kind:'config',settings:{...room.settings,game:'rectangles',matchLimitSeconds:120}})).toBeNull()
 expect(send({kind:'start',countIn:true})).toBeNull()
 now=4000
 expect(room.tick()).toBe(true)
 const first=room.snapshot('host')!
 expect(first.game?.round).toBe(1)
 const oldRoundTime=first.game!.deadline!-first.hostNow
 now=first.game!.deadline!
 expect(room.tick()).toBe(true)
 const wait=room.snapshot('host')!
 expect(wait.countIn).toMatchObject({round:2})
 expect(wait.game?.round).toBe(1)
 expect(wait.game?.legal).toEqual([])
 expect(send({kind:'move',action:0})).toMatch(/counting in/i)
 expect(send({kind:'cancel-count-in'})).not.toBeNull()
 now+=2000
 expect(room.tick()).toBe(false)
 expect(room.snapshot('host')?.hostNow).toBe(wait.hostNow)
 now+=1000
 expect(room.tick()).toBe(true)
 const second=room.snapshot('host')!
 expect(second.countIn).toBeUndefined()
 expect(second.game?.round).toBe(2)
 expect(second.game!.deadline!-second.hostNow).toBe(oldRoundTime)
 expect(second.matchClock!.deadline-second.hostNow).toBe(wait.matchClock!.deadline-wait.hostNow)
})

it('counts in the next paired fixture with exactly those playing, not the other room members',()=>{
 let now=10
 const room=new Host('Host',()=>now)
 const send=(seat:string,command:Command)=>room.command(seat,id(),room.rev,command)
 expect(send('host',{kind:'config',settings:{...room.settings,game:'point',capacity:3}})).toBeNull()
 const river=room.join('river','River')!,ash=room.join('ash','Ash')!
 for(const name of ['river','ash'])expect(send(name,{kind:'ready'})).toBeNull()
 expect(send('host',{kind:'start',countIn:true})).toBeNull()
 const opening=room.snapshot('host')!.countIn!
 expect(opening.seats).toHaveLength(2)
 expect(opening.seats!.every(seat=>[room.owner,river.id,ash.id].includes(seat))).toBe(true)
 now+=3000;expect(room.tick()).toBe(true)
 expect(room.snapshot('host')!.game?.seats).toEqual(opening.seats)
 room.game={...room.game!,done:true}
 expect(send('host',{kind:'next'})).toBeNull()
 const next=room.snapshot('host')!.countIn!
 expect(next.label).toBe('Leg')
 expect(next.round).toBe(2)
 expect(next.seats).toHaveLength(2)
 expect(next.seats).not.toEqual(opening.seats)
})

it('does not count in a second time when rematching a game ended by the match limit',()=>{
 let now=1000
 const room=new Host('Player',()=>now,true)
 const send=(command:Command)=>room.command('host',id(),room.rev,command)
 expect(send({kind:'config',settings:{...room.settings,game:'rectangles',matchLimitSeconds:60}})).toBeNull()
 expect(send({kind:'start',countIn:true})).toBeNull()
 now=4000;expect(room.tick()).toBe(true)
 now=49000;expect(room.tick()).toBe(true)
 now=52000;expect(room.tick()).toBe(true)
 now=67000;expect(room.tick()).toBe(true)
 expect(room.snapshot('host')?.matchClock?.expired).toBe(true)
 expect(room.game?.round).toBe(2)
 expect(send({kind:'next'})).toBeNull()
 expect(room.snapshot('host')?.countIn?.round).toBe(1)
 now+=3000;expect(room.tick()).toBe(true)
 const restarted=room.snapshot('host')!
 expect(restarted.countIn).toBeUndefined()
 expect(restarted.game?.round).toBe(1)
 expect(restarted.matchClock!.deadline-restarted.hostNow).toBe(60000)
})

it('updates Unknown circuits and reveals rule seals on the live board without count-ins',()=>{
 let now=1000
 const room=new Host('Host',()=>now)
 const guest=room.join('guest','Guest')!
 const send=(seat:string,command:Command)=>room.command(seat,id(),room.rev,command)
 expect(send('host',{kind:'config',settings:{...room.settings,game:'unknown',matchLimitSeconds:180}})).toBeNull()
 expect(send('guest',{kind:'ready'})).toBeNull()
 expect(send('host',{kind:'start',countIn:true})).toBeNull()
 expect(room.snapshot('host')).toMatchObject({countIn:{round:1},game:null})
 now+=3000;expect(room.tick()).toBe(true)
 const active=()=>room.snapshot('host')!.game!.unknown!
 const clockLimit=room.snapshot('host')!.matchClock!.deadline
 expect(active()).toMatchObject({round:1,turn:room.owner,revealed:[]})
 expect(active()).not.toHaveProperty('laws')
 expect(send('guest',{kind:'unknown-roll',match:room.match,step:active().step,action:'north'})).not.toBeNull()
 expect(send('host',{kind:'unknown-roll',match:room.match,step:active().step,action:'south'})).toBeNull()
 if(active().bonus){
  now=active().deadline;expect(room.tick()).toBe(true)
 }
 const next=room.snapshot('guest')!.game!.unknown!
 expect(next).toMatchObject({round:1,turn:guest.id,allowed:['north']})
 expect(send('guest',{kind:'unknown-roll',match:room.match,step:next.step,action:'north'})).toBeNull()
 if(active().bonus){
  now=active().deadline;expect(room.tick()).toBe(true)
 }
 for(const seat of ['host','guest']){
  const snap=room.snapshot(seat)!
  expect(snap.countIn).toBeUndefined()
  expect(snap.game?.unknown).toMatchObject({round:2,turn:room.owner,revealed:[]})
 }
 // Two more turn timeouts complete the circuit without changing anyone's cube.
 for(const turn of [room.owner,guest.id]){
  expect(active().turn).toBe(turn)
  now=active().deadline;expect(room.tick()).toBe(true)
  expect(room.snapshot('guest')!.countIn).toBeUndefined()
 }
 expect(active().round).toBe(3)
 expect(active().revealed).toHaveLength(1)
 expect(room.snapshot('host')).toMatchObject({hostNow:now,matchClock:{deadline:clockLimit,expired:false}})
 expect(room.snapshot('guest')!.game!.unknown!.revealed).toEqual(active().revealed)
})

it('does not hide the Piggy Bank claim or reveal the bank when an exchange counter increases',()=>{
 let now=1000
 const room=new Host('Host',()=>now)
 const roster=['host','guest','other']
 const send=(seat:string,command:Command)=>room.command(seat,id(),room.rev,command)
 expect(send('host',{kind:'config',settings:{...room.settings,game:'piggyBank'}})).toBeNull()
 const guest=room.join('guest','Guest')!,other=room.join('other','Other')!
 for(const seat of ['guest','other'])expect(send(seat,{kind:'ready'})).toBeNull()
 expect(send('host',{kind:'start',countIn:true})).toBeNull()
 now+=3000;expect(room.tick()).toBe(true)
 const table=(seat='host')=>room.snapshot(seat)!.game!.piggyBank!
 const action=(seat:number,action:Extract<Command,{kind:'piggy-bank'}>['action'])=>send(roster[seat],{kind:'piggy-bank',match:room.match,step:table().step,action})
 expect(room.snapshot('host')!.game!.seats).toEqual([room.owner,guest.id,other.id])
 for(const exchange of [1,2]){
  const actor=table().actor!,receiver=(actor+1)%3
  expect(action(actor,{kind:'pass-bank',black:1,white:0,to:receiver})).toBeNull()
  for(const seat of roster){
   const snap=room.snapshot(seat)!
   expect(snap.countIn).toBeUndefined()
   expect(snap.game!.piggyBank).toMatchObject({exchange,phase:'claim',actor:receiver})
   expect(snap.game!.piggyBank).not.toHaveProperty('banks')
  }
  expect(action(receiver,{kind:'claim',count:2})).toBeNull()
  for(const seat of [actor, (actor+2)%3])expect(action(seat,{kind:'accept'})).toBeNull()
  expect(table()).toMatchObject({exchange,phase:'deposit',actor:receiver})
 }
})

it('continues an entire placement exchange in Nine Men’s Morris without inserting round scenes',()=>{
 let now=1000
 const room=new Host('Host',()=>now)
 const guest=room.join('guest','Guest')!
 const send=(seat:string,command:Command)=>room.command(seat,id(),room.rev,command)
 expect(send('host',{kind:'config',settings:{...room.settings,game:'morris'}})).toBeNull()
 expect(send('guest',{kind:'ready'})).toBeNull()
 expect(send('host',{kind:'start',countIn:true})).toBeNull()
 now+=3000;expect(room.tick()).toBe(true)
 for(const [seat,action] of [['host',0],['guest',3],['host',6],['guest',12]] as const){
  expect(send(seat,{kind:'move',action})).toBeNull()
  expect(room.snapshot('host')!.countIn).toBeUndefined()
  expect(room.snapshot('guest')!.countIn).toBeUndefined()
 }
 expect(room.snapshot('host')!.game).toMatchObject({round:1,turn:room.owner,morris:{placed:[2,2]}})
 expect(room.snapshot('guest')!.game?.seats).toEqual([room.owner,guest.id])
})

it('preserves the speaker’s outfit in chat if their seat is later removed',()=>{
 const h=new Host('One',()=>1000,false,1),g=h.join('guest','Two',undefined,7)!
 expect(h.command('guest',id(),h.rev,{kind:'chat',text:'hello'})).toBeNull()
 expect(h.command('host',id(),h.rev,{kind:'kick',seat:g.id})).toBeNull()
 expect(h.snapshot('host')!.chat).toEqual([{seat:g.id,name:'Two',appearance:7,text:'hello'}])
})

it('requires actual seat identities and bounded chat before displaying a public room',()=>{
 const h=new Host('Host',()=>1000),valid=h.snapshot('host')!
 expect(validPublicRoom(valid)).toBe(true)
 expect(validPublicRoom({...valid,you:id()})).toBe(false)
 expect(validPublicRoom({...valid,seats:[...valid.seats,...valid.seats]})).toBe(false)
 expect(validPublicRoom({...valid,chat:[{name:'Host',seat:valid.host,text:{not:'text'}}]})).toBe(false)
 expect(validPublicRoom({...valid,chat:Array(41).fill({name:'Host',seat:valid.host,text:'a'})})).toBe(false)
})
