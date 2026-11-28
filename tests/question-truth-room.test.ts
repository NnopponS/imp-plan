import {expect,test} from 'vitest'
import {decode,Host,seatRules,type Command} from '../src/room'
import {truthRules,type TruthAction} from '../src/question-truth'
const ace=[0,13,26,39,1,14,27,40], allKings=[12,25,38,51,0,13,26,39]
function table(solo=false){
 let now=1000,requests=0
 const h=new Host('Ada',()=>now,solo)
 const send=(conn:string,c:Command,rev=h.rev)=>h.command(conn,'request-'+(++requests),rev,c)
 expect(send('host',{kind:'config',settings:{...h.settings,game:'questionTruth',capacity:2}})).toBeNull()
 if(!solo){
  expect(h.join('guest','Bram')).not.toBeNull()
  expect(send('guest',{kind:'ready'})).toBeNull()
  expect(h.join('third','Cora')).toBeNull()
 }
 expect(send('host',{kind:'start'})).toBeNull()
 const snap=(conn='host')=>h.snapshot(conn)!
 const get=(conn='host')=>snap(conn).game!.questionTruth!
 const play=(conn:string,action:TruthAction,step=get(conn).step,match=h.match,rev=h.rev)=>send(conn,{kind:'question-truth',match,step,action},rev)
 const tick=(milliseconds=1_000)=>{now+=milliseconds;return h.tick()}
 return {h,send,snap,get,play,tick}
}

test('host serializes deliberate seat views and accepts concurrent valid locks without replay',()=>{
 const {h,get,play,send,snap}=table()
 expect(seatRules(h.settings)).toEqual({min:2,max:2,fixtureSize:2})
 const opening=h.rev
 expect(play('host',{kind:'layout',cards:allKings})).not.toBeNull()
 expect(play('host',{kind:'layout',cards:ace})).toBeNull()
 expect(play('host',{kind:'layout',cards:[0,1,2,3,4,5,6,7]})).not.toBeNull()
 expect(get('guest')).toMatchObject({ownCards:null,ready:[true,false],step:0})
 expect(JSON.stringify(snap('guest'))).not.toContain(JSON.stringify(ace))
 expect(play('guest',{kind:'layout',cards:ace},0,h.match,opening)).toBeNull()
 expect(play('host',{kind:'bid',amount:6},0)).not.toBeNull()
 expect(play('host',{kind:'bid',amount:6},1,'0'.repeat(32))).not.toBeNull()
 expect(play('host',{kind:'bid',amount:11})).not.toBeNull()
 const auction=h.rev
 expect(play('host',{kind:'bid',amount:6})).toBeNull()
 expect(get('guest')).toMatchObject({ownTokens:10,ownBid:null,warning:[false,false],bidLocked:[true,false]})
 expect(play('guest',{kind:'bid',amount:5},1,h.match,auction)).toBeNull()
 expect(get('guest')).toMatchObject({ownTokens:5,ownBid:null,warning:[true,true],bidLocked:[false,false]})
 expect(send('host',{kind:'move',action:1})).not.toBeNull()
 expect(play('guest',{kind:'ask',query:{kind:'faceCount'}})).not.toBeNull()
 expect(play('host',{kind:'guess',ranks:[1,1,1,1,2,2,2,2]})).toBeNull()
 expect(get('guest')).toMatchObject({phase:'finished',winner:h.owner,revealed:[ace,ace]})
 expect(snap('guest').game!.winner).toBe(h.owner)
})

test('the command schema rejects malformed card, clue, guess, and identity payloads',()=>{
 const {h}=table()
 const packet=(action:unknown,extras={})=>JSON.stringify({version:1,type:'command',epoch:h.epoch,match:h.match,seq:1,request:h.epoch,rev:h.rev,command:{kind:'question-truth',match:h.match,step:0,action,...extras}})
 expect(decode(packet({kind:'ask',query:{kind:'tripleSum',slots:[0,1,7]}}))).not.toBeNull()
 for(const invalid of [{kind:'bid',amount:100},{kind:'layout',cards:[...ace.slice(0,7),52]},
  {kind:'ask',query:{kind:'tripleSum',slots:[1,1,7]}},{kind:'ask',query:{kind:'suitPositions',suit:4}},
  {kind:'ask',query:{kind:'extremePositions',order:'median'}},{kind:'guess',ranks:[1,2,3]},
  {kind:'ask',query:{kind:'faceCount',answer:3}}])expect(decode(packet(invalid))).toBeNull()
 expect(decode(packet({kind:'bid',amount:0},{seat:h.owner}))).toBeNull()
})

test('a stale action at the actual deadline fails; clocks advance even if the opponent is disconnected',()=>{
 const {h,get,play,tick}=table()
 expect(play('host',{kind:'layout',cards:ace})).toBeNull()
 h.disconnect('guest')
 expect(tick(truthRules.setupMs)).toBe(true)
 expect(get().phase).toBe('bid')
 expect(play('host',{kind:'bid',amount:1})).toBeNull()
 expect(tick(truthRules.bidMs)).toBe(true)
 expect(get()).toMatchObject({phase:'action',actor:h.owner})
 expect(tick(truthRules.actionMs)).toBe(true)
 expect(get()).toMatchObject({phase:'bid',round:2,history:[{kind:'skip'}]})
 expect(play('host',{kind:'ask',query:{kind:'faceCount'}},2)).not.toBeNull()
})

test('solo actually plays a complete clue-based match without exposing the bot line',()=>{
 const {h,get,play,tick,snap}=table(true)
 expect(snap().seats.map(s=>s.bot)).toEqual([false,true])
 expect(play('host',{kind:'layout',cards:ace})).toBeNull()
 expect(tick()).toBe(true)
 for(let i=0;i<32&&get().phase!=='finished';i++){
  expect(get().phase).toBe('bid')
  expect(get().revealed).toBeNull()
  expect(play('host',{kind:'bid',amount:0})).toBeNull()
  tick(); if(get().phase==='action')tick()
 }
 expect(get()).toMatchObject({phase:'finished',end:'solved',winner:snap().seats[1].id})
 expect(get().history.filter(x=>x.kind==='clue')).toHaveLength(8)
})
