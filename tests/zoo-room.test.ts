import {expect,test} from 'vitest'
import {Host,decode,type Command} from '../src/room'

test('joins two genuine practice bots, seals only filtered goals, and expires into play/results',()=>{
 let now=1000
 const h=new Host('Player',()=>now,true)
 const send=(c:Command)=>h.command('host',crypto.randomUUID(),h.rev,c)
 expect(send({kind:'config',settings:{...h.settings,game:'zoo',seconds:10}})).toBeNull()
 expect(h.snapshot('host')?.seats.filter(s=>s.bot)).toHaveLength(2)
 expect(send({kind:'start'})).toBeNull()
 const current=h.snapshot('host')!, z=current.game!.zoo!
 expect(z.lots).toEqual([[],[]])
 expect(z.mine?.credits).toBe(30)
 const selection={kind:'zoo',match:current.match,step:z.step,action:{type:'goal',order:[0,1,2],hint:1}} as const
 expect(send({...selection,match:h.epoch,action:{...selection.action,order:[0,1,2]}})).not.toBeNull()
 expect(send({...selection,action:{...selection.action,order:[0,1,2]}})).toBeNull()
 now=2000; expect(h.tick()).toBe(true)
 now=3000; expect(h.tick()).toBe(true)
 const played=h.snapshot('host')!.game!.zoo!
 expect(played.phase).toBe('bid')
 expect(played.lots.map(l=>l.length)).toEqual([4,4])
 expect(played).not.toHaveProperty('bags')
 expect(played).not.toHaveProperty('credits')
})

test('wire validates compact orders and refuses invalid or oversized coordinates',()=>{
 const h=new Host('Host',()=>0)
 const wire=(action:unknown)=>decode(JSON.stringify({version:1,type:'command',epoch:h.epoch,match:h.epoch,seq:1,request:h.epoch,rev:0,command:{kind:'zoo',match:h.epoch,step:1,action}}))
 const bid={type:'bid',lot:0,amount:12,order:[0,1,2,3],columns:[0,0,1,2]}
 expect(wire(bid)).not.toBeNull()
 expect(wire({...bid,columns:[0,0,1,5]})).toBeNull()
 expect(wire({...bid,amount:31})).toBeNull()
 expect(wire({...bid,columns:[0,0,1,2,3]})).toBeNull()
 expect(wire({...bid,seat:'someone else'})).toBeNull()
})
