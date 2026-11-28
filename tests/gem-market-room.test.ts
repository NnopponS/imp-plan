import {expect,test} from 'vitest'
import {Host,decode,id,seatRules,type Command} from '../src/room'

test('three-seat practice flows from auction through three settlements and projected standings',()=>{
 let now=1000
 const h=new Host('Tester',()=>now,true)
 const send=(c:Command)=>h.command('host',id(),h.rev,c)
 expect(seatRules({game:'gemMarket'})).toEqual({min:3,max:9})
 expect(seatRules({game:'gemMarket'},true)).toEqual({min:3,max:3})
 expect(send({kind:'config',settings:{...h.settings,game:'gemMarket',seconds:10}})).toBeNull()
 expect(h.snapshot('host')?.seats.filter(s=>s.bot)).toHaveLength(2)
 expect(send({kind:'start'})).toBeNull()
 const v=()=>h.snapshot('host')!.game!.gemMarket!
 const dispatch=(action:Extract<Command,{kind:'gem-market'}>['action'])=>send({kind:'gem-market',step:v().step,match:h.match,action})
 expect(v().phase).toBe('auction')
 expect(send({kind:'gem-market',step:v().step+1,match:h.match,action:{type:'bid',amount:1}})).not.toBeNull()
 expect(dispatch({type:'bid',amount:4})).not.toBeNull()
 expect(dispatch({type:'bid',amount:1})).toBeNull()
 expect(dispatch({type:'bid',amount:1})).not.toBeNull()
 expect(send({kind:'move',action:0})).not.toBeNull()
 let swaps=0
 for(let i=0;i<95&&v().phase!=='finished';i++){
  if(v().mine?.canBid)expect(dispatch({type:'bid',amount:0})).toBeNull()
  if(v().mine?.canInspect)expect(dispatch({type:'inspect'})).toBeNull()
  if(v().mine?.targets.length){expect(dispatch({type:'swap',slot:v().mine!.targets[0]})).toBeNull();swaps++}
  now+=950;h.tick()
 }
 expect(swaps).toBeGreaterThan(0)
 expect(v().phase).toBe('finished')
 expect(v().history.map(r=>r.swaps.length)).toEqual([6,6,6])
 expect(h.snapshot('host')!.game!.winner).toBe(v().final![0].seat)
})

test('only the right connection sees own private briefing card / links, observer sees neither',()=>{
 const h=new Host('Amber',()=>1000)
 const send=(c:Command,connection='host')=>h.command(connection,id(),h.rev,c)
 expect(send({kind:'config',settings:{...h.settings,game:'gemMarket'}})).toBeNull()
 h.join('b','Bronze');h.join('c','Copper')
 for(const cs of ['b','c'])expect(send({kind:'ready'},cs)).toBeNull()
 expect(send({kind:'start'})).toBeNull()
 const live=(cs:string)=>h.snapshot(cs)!.game!.gemMarket!
 const dispatch=(cs:string,action:Extract<Command,{kind:'gem-market'}>['action'])=>send({kind:'gem-market',match:h.match,step:live(cs).step,action},cs)
 expect(dispatch('host',{type:'bid',amount:2})).toBeNull()
 expect(live('b').mine?.bid).toBeNull()
 expect(dispatch('b',{type:'bid',amount:1})).toBeNull()
 expect(dispatch('c',{type:'bid',amount:0})).toBeNull()
 expect(live('b').mine?.card).not.toBe(live('c').mine?.card)
 expect(live('c')).not.toHaveProperty('links')
 expect(live('b').reveal).toBeNull()
 expect(dispatch('b',{type:'peek',slot:3})).toBeNull()
 expect(live('b').mine?.peek).not.toBeNull();expect(live('c').mine?.peek).toBeNull()
 expect(live('c').mine?.known[3]).toBeNull()
 const cmd={kind:'gem-market',match:h.match,step:live('host').step}
 const wire=(action:unknown)=>decode(JSON.stringify({version:1,type:'command',epoch:h.epoch,match:h.match,seq:1,request:id(),rev:h.rev,command:{...cmd,action}}))
 expect(wire({type:'swap',slot:12})).not.toBeNull()
 for(const action of [{type:'swap',slot:13},{type:'peek',slot:4,seat:'b'},{type:'bid',amount:99},{type:'swap',slot:1.5}])expect(wire(action)).toBeNull()
})

test('the advertised 180-second episode-length clock survives host settings',()=>{
 let now=1000
 const h=new Host('Dealer',()=>now,true)
 expect(h.command('host',id(),h.rev,{kind:'config',settings:{...h.settings,game:'gemMarket',seconds:180}})).toBeNull()
 expect(h.settings.seconds).toBe(180)
 now=2000
 expect(h.command('host',id(),h.rev,{kind:'start'})).toBeNull()
 expect(h.snapshot('host')!.game!.gemMarket!.deadline).toBe(182000)
})

test('accepts simultaneous bids from the same auction revision, rejects a previous flight',()=>{
 const h=new Host('Amber',()=>1000)
 const send=(c:Command,connection='host',rev=h.rev)=>h.command(connection,id(),rev,c)
 expect(send({kind:'config',settings:{...h.settings,game:'gemMarket'}})).toBeNull()
 h.join('b','Bronze');h.join('c','Copper')
 for(const cs of ['b','c'])expect(send({kind:'ready'},cs)).toBeNull()
 expect(send({kind:'start'})).toBeNull()
 const snapshot=h.snapshot('host')!,step=snapshot.game!.gemMarket!.step,rev=h.rev
 const place=(amount:number,connection='host')=>send({kind:'gem-market',match:h.match,step,action:{type:'bid',amount}},connection,rev)
 expect(place(2)).toBeNull();expect(h.rev).toBeGreaterThan(rev)
 expect(place(2,'b')).toBeNull();expect(place(0,'c')).toBeNull()
 expect(h.snapshot('host')!.game!.gemMarket!.flight).toBe(2)
 expect(place(3,'b')).toMatch(/phase has ended/)
 expect(h.snapshot('b')!.game!.gemMarket!.mine?.bid).toBeNull()
})
