import {expect,test} from 'vitest'
import {Host,decode,seatRules,type Command} from '../src/room'

test('Either Or requires four seats and receives only seat-bound, match/step-bound commands',()=>{
 let now=50_000,i=0
 const host=new Host('Ada',()=>now)
 const send=(conn:string,c:Command)=>host.command(conn,'either-'+ ++i,host.rev,c)
 expect(send('host',{kind:'config',settings:{...host.settings,game:'eitherOr',capacity:4,seconds:12}})).toBeNull()
 expect(seatRules(host.settings)).toEqual({min:4,max:16})
 expect(seatRules(host.settings,true)).toEqual({min:4,max:4})
 expect(send('host',{kind:'start'})).toMatch(/ready seats/)
 for(const conn of ['Bo','Cy','Dee']){
  expect(host.join(conn,conn)).not.toBeNull()
  expect(send(conn,{kind:'ready'})).toBeNull()
 }
 expect(send('host',{kind:'start'})).toBeNull()
 const v=(conn='host')=>host.snapshot(conn)!.game!.eitherOr!
 const wire={kind:'either-or',match:host.match,step:v().step,action:{kind:'vote',option:0}} as const
 expect(send('host',wire)).toBeNull()
 expect(v().ownVote).toBe(0)
 expect(v('Bo').ownVote).toBeNull()
 expect(JSON.stringify(v('Bo'))).not.toMatch(/"seed"|"insurance"|"votes"|"deck"/)
 expect(send('Bo',{...wire,match:'a'.repeat(32)})).toMatch(/closed/)
 expect(send('Bo',{...wire,step:v().step+1})).toMatch(/closed/)
 expect(send('host',{kind:'move',action:1})).not.toBeNull()
 expect(send('host',wire)).not.toBeNull()
 const encode=(command:unknown)=>JSON.stringify({version:1,type:'command',epoch:host.epoch,match:host.match,seq:1,request:host.epoch,rev:host.rev,command})
 expect(decode(encode(wire))).not.toBeNull()
 for(const bad of [{...wire,seat:'Bo'},{...wire,action:{kind:'place',cell:5,rotation:4,trim:0}},{...wire,action:{kind:'vote',option:2}}])expect(decode(encode(bad))).toBeNull()
 host.disconnect('Dee')
 now=v().deadline!
 expect(host.tick()).toBe(true)
 expect(v().phase).toBe('review')
 now=v().deadline!
 expect(host.tick()).toBe(true)
 expect(v().phase).toBe('cubes')
 expect(send('Bo',wire)).toMatch(/closed/)
})
test('practice fills exactly three bot seats and the robots lock actual decisions',()=>{
 let now=0
 const h=new Host('Ada',()=>now,true)
 const send=(c:Command)=>h.command('host',crypto.randomUUID(),h.rev,c)
 expect(send({kind:'config',settings:{...h.settings,game:'eitherOr',capacity:16}})).toBeNull()
 expect(h.snapshot('host')!.seats.filter(t=>t.bot)).toHaveLength(3)
 expect(send({kind:'start'})).toBeNull()
 const phase=()=>h.snapshot('host')!.game!.eitherOr!
 expect(send({kind:'either-or',match:h.match,step:phase().step,action:{kind:'vote',option:0}})).toBeNull()
 now=1300
 expect(h.tick()).toBe(true)
 expect(phase().phase).toBe('review')
})
