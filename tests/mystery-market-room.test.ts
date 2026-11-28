import {expect,test} from 'vitest'
import {Host,decode,seatRules,type Command} from '../src/room'
import {marketRounds, type MarketAction} from '../src/mystery-market'

function table(solo=false){
 let now=1000,n=0
 const h=new Host('Keeper',()=>now,solo)
 const send=(who:string,command:Command,rev=h.rev)=>h.command(who,String(++n),rev,command)
 expect(send('host',{kind:'config',settings:{...h.settings,game:'mysteryMarket',capacity:16}})).toBeNull()
 if(!solo){expect(h.join('guest','Guest')).not.toBeNull();expect(send('guest',{kind:'ready'})).toBeNull()}
 expect(send('host',{kind:'start'})).toBeNull()
 const snap=(who='host')=>h.snapshot(who)!
 const state=(who='host')=>snap(who).game!.mysteryMarket!
 const order=(who:string,action:MarketAction={kind:'lock',orders:[0,0,0,0,0]},round=state().round,match=h.match)=>
  send(who,{kind:'market',match,round,action:action.kind==='lock'?{...action,orders:[...action.orders]}:action})
 return {h,send,state,snap,order,deadline:()=>{now=state().deadline!;return h.tick()},advance:(ms:number)=>{now+=ms;return h.tick()}}
}
test('dossier and trade locks keep the other seat snapshot and revision unchanged until clearing',()=>{
 const {h,state,snap,order,send}=table()
 const before=snap('guest'),rev=h.rev
 expect(order('host',{kind:'clue',stock:4})).toBeNull()
 expect(order('host',{kind:'lock',orders:[0,1,0,0,0]})).toBeNull()
 expect(snap('guest')).toEqual(before)
 expect(h.rev).toBe(rev)
 expect(state().mine?.orders).toEqual([0,1,0,0,0])
 expect(state().mine?.cash).toBe(95)
 expect(order('host')).not.toBeNull()
 expect(send('host',{kind:'move',action:1})).not.toBeNull()
 expect(order('guest',{kind:'lock',orders:[2,0,0,0,0]})).toBeNull()
 expect(h.rev).toBe(rev+1)
 expect(state()).toMatchObject({phase:'review',mine:{holdings:[0,1,0,0,0],cash:85},results:null})
 expect(state('guest').mine).toMatchObject({holdings:[2,0,0,0,0],cash:80,clue:null})
 expect(state('guest').history).toEqual(state().history)
 expect(snap().game?.scores).toEqual([0,0])
})
test('seat limits, stale round or match, disconnection and timeout fail closed',()=>{
 const {h,state,order,deadline}=table()
 expect(seatRules({game:'mysteryMarket'})).toEqual({min:2,max:16})
 expect(order('host',undefined,1,'f'.repeat(32))).not.toBeNull()
 expect(order('host',undefined,2)).not.toBeNull()
 expect(order('host')).toBeNull()
 h.disconnect('guest')
 expect(order('guest')).not.toBeNull()
 expect(deadline()).toBe(true)
 expect(state()).toMatchObject({round:1,phase:'review',history:[{net:[0,0,0,0,0]}]})
 expect(deadline()).toBe(true)
 expect(state()).toMatchObject({round:2,phase:'trade'})
 expect(order('host',undefined,1)).not.toBeNull()
})
test('solo starts with one honest bot that clears eight rounds and posts a final ledger',()=>{
 const {h,state,snap,order,advance,deadline}=table(true)
 expect(snap().seats.map(s=>s.bot)).toEqual([false,true])
 for(let i=1;i<=marketRounds;i++){
  expect(state().round).toBe(i)
  expect(advance(700)).toBe(false)
  expect(state().phase).toBe('trade')
  expect(order('host')).toBeNull()
  expect(state().phase).toBe('review')
  expect(deadline()).toBe(true)
 }
 expect(snap().seriesDone).toBe(true)
 expect(state().results).toHaveLength(2)
 expect(state().history.some(s=>s.net.some(Boolean))).toBe(true)
 expect(h.rev).toBeGreaterThan(marketRounds)
})
test('wire accepts five exact bounded quantities and only known clue indices',()=>{
 const {h}=table()
 const command={kind:'market',match:h.match,round:1,action:{kind:'lock',orders:[1,0,2,0,-5]}}
 const packet=(c:unknown)=>JSON.stringify({version:1,type:'command',epoch:h.epoch,match:h.match,seq:1,request:h.epoch,rev:h.rev,command:c})
 expect(decode(packet(command))).not.toBeNull()
 expect(decode(packet({...command,action:{kind:'clue',stock:4}}))).not.toBeNull()
 for(const action of [{kind:'clue',stock:5},{kind:'clue',stock:'1'},{kind:'lock',orders:[6,0,0,0,0]},
  {kind:'lock',orders:[1.5,0,0,0,0]},{kind:'lock',orders:[0,0,0,0,0,0]},{kind:'lock',orders:[0,0,0,0]},
  {kind:'lock',orders:[0,0,0,0,0],price:8},{kind:'lock',orders:[0,0,0,0,0],seat:'host'}]){
  expect(decode(packet({...command,action}))).toBeNull()
 }
 expect(decode(packet({...command,round:9}))).toBeNull()
 expect(decode(packet({...command,match:'wrong'}))).toBeNull()
})
