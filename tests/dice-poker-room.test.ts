import {expect,test} from 'vitest'
import {Host,decode,seatRules,type Command} from '../src/room'
import type {PokerAction} from '../src/dice-poker'

function setup(solo=false,limit=0){
 let now=2000,n=0
 const h=new Host('Ada',()=>now,solo)
 const tell=(conn:string,c:Command,request='dice-'+ ++n,rev=h.rev)=>h.command(conn,request,rev,c)
 expect(tell('host',{kind:'config',settings:{...h.settings,game:'dicePoker',capacity:8,seconds:10,matchLimitSeconds:limit}})).toBeNull()
 const guest=solo?null:h.join('guest','Bo')
 if(guest)expect(tell('guest',{kind:'ready'})).toBeNull()
 expect(tell('host',{kind:'start'})).toBeNull()
 const snap=(conn='host')=>h.snapshot(conn)!
 const v=(conn='host')=>snap(conn).game!.dicePoker!
 const act=(conn:string,action:PokerAction,slot=v().slot,match=h.match,request?:string,rev?:number)=>tell(conn,{kind:'dice-poker',action,slot,match},request,rev)
 const tick=(ms:number)=>{now+=ms;return h.tick()}
 return {h,tell,snap,v,act,tick,guest}
}
test('seat limits, isolated projections, secret changes, stale intents, idempotence and host-only advance',()=>{
 const {h,tell,snap,v,act}=setup()
 expect(seatRules(h.settings)).toEqual({min:2,max:8})
 expect(seatRules(h.settings,true)).toEqual({min:2,max:2})
 const startRev=h.rev
 for(const role of ['host','guest']){
  expect(v(role).mine?.dice).toHaveLength(5)
  expect(JSON.stringify(snap(role)).match(/"dice":/g)).toHaveLength(1)
  expect(JSON.stringify(snap(role))).not.toMatch(/"deal"|"replacement"|"seed"/)
 }
 const other=v('guest')
 expect(act('host',{kind:'reroll',mask:4},0,h.match,'exact')).toBeNull()
 expect(act('host',{kind:'reroll',mask:4},0,h.match,'exact')).toBeNull()
 expect(h.rev).toBe(startRev)
 expect(v('guest')).toEqual(other)
 expect(act('host',{kind:'reroll',mask:4})).not.toBeNull()
 expect(act('guest',{kind:'lock'},0,'b'.repeat(32))).not.toBeNull()
 expect(tell('host',{kind:'move',action:2})).not.toBeNull()
 expect(act('host',{kind:'lock'})).toBeNull()
 expect(act('guest',{kind:'lock'},0,h.match,undefined,startRev)).toBeNull()
 expect(h.rev).toBeGreaterThan(startRev)
 expect(act('guest',{kind:'wager'},0)).not.toBeNull()
 const wager=v('guest')
 const wagerRev=h.rev
 expect(act('host',{kind:'wager'})).toBeNull()
 expect(h.rev).toBe(wagerRev)
 expect(v('guest')).toEqual(wager)
 expect(act('guest',{kind:'fold'})).toBeNull()
 expect(v('host').legal).toEqual(['next'])
 expect(v('guest').legal).toEqual([])
 expect(v('guest').reveal).toEqual(v().reveal)
 expect(v().reveal?.rows.filter(r=>r.dice)).toHaveLength(1)
 expect(act('guest',{kind:'next'})).toMatch(/host/i)
 expect(act('host',{kind:'next'})).toBeNull()
 expect(v().round).toBe(2)
})
test('schema accepts only phase-stamped intents, no forged balances, faces, mask or arbitrary wager',()=>{
 const {h}=setup()
 const cmd={kind:'dice-poker',match:h.match,slot:0,action:{kind:'reroll',mask:7}}
 const wire=(command:unknown)=>JSON.stringify({version:1,type:'command',epoch:h.epoch,match:h.match,seq:1,request:h.epoch,rev:h.rev,command})
 expect(decode(wire(cmd))).not.toBeNull()
 for(const bad of [{...cmd,owner:h.owner},{...cmd,slot:30},{...cmd,action:{kind:'reroll',mask:32}},{...cmd,action:{kind:'reroll',mask:7,dice:[6]}},{...cmd,action:{kind:'wager',amount:7}}])expect(decode(wire(bad))).toBeNull()
})
test('practice bot advances live decisions and can only make legal moves',()=>{
 const {snap,v,act,tick}=setup(true)
 const bot=snap().seats.find(s=>s.bot)
 expect(bot).toBeDefined()
 expect(act('host',{kind:'lock'})).toBeNull()
 tick(650);tick(650)
 expect(v().phase).toBe('wager')
 expect(act('host',{kind:'wager'})).toBeNull()
 tick(650)
 expect(v().phase).toBe('review')
 expect(v().seats.reduce((sum,r)=>sum+r.chips,0)).toBe(40)
})
test('clocks handle offline players, and hard match cap never reveals a pending hand',()=>{
 const {v,tick,h,act,snap}=setup(false,60)
 h.disconnect('guest')
 expect(tick(30_000)).toBe(true)
 expect(v().phase).toBe('wager')
 expect(tick(30_000)).toBe(true)
 expect(snap().matchClock?.expired).toBe(true)
 expect(snap().game!.done).toBe(true)
 expect(v().end).toBe('clock')
 expect(v().mine).toBeNull()
 expect(v().reveal).toBeNull()
 expect(v().seats.every(r=>r.chips===20)).toBe(true)
 expect(act('host',{kind:'fold'})).not.toBeNull()
})
test('a full eight-seat party can seal independently and split only its own pot',()=>{
 const h=new Host('First',()=>100)
 const send=(conn:string,request:string,command:Command)=>h.command(conn,request,h.rev,command)
 expect(send('host','setup',{kind:'config',settings:{...h.settings,game:'dicePoker',capacity:8}})).toBeNull()
 const connections=['host',...Array.from({length:7},(_,i)=>'guest-'+i)]
 for(const conn of connections.slice(1)){
  expect(h.join(conn,conn)).not.toBeNull()
  expect(send(conn,'ready',{kind:'ready'})).toBeNull()
 }
 expect(h.join('extra','No room')).toBeNull()
 expect(send('host','start',{kind:'start'})).toBeNull()
 for(const conn of connections)expect(send(conn,'lock',{kind:'dice-poker',match:h.match,slot:0,action:{kind:'lock'}})).toBeNull()
 for(const conn of connections)expect(send(conn,'bet',{kind:'dice-poker',match:h.match,slot:1,action:{kind:conn==='host'?'wager':'fold'}})).toBeNull()
 for(const conn of connections){
  const v=h.snapshot(conn)!.game!.dicePoker!
  expect(v.reveal?.pot).toBe(10)
  expect(v.reveal?.rows.filter(r=>r.dice)).toHaveLength(1)
  expect(v.reveal?.winners).toEqual([h.owner])
  expect(v.seats.reduce((n,s)=>n+s.chips,0)).toBe(160)
 }
})
