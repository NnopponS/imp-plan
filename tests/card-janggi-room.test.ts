import {expect,test} from 'vitest'
import {decode,Host,type Command} from '../src/room'
import {janggiCards} from '../src/card-janggi'

test('both clients can seal from the same snapshot while the host hides their future cards',()=>{
 let now=1
 const h=new Host('Host',()=>now)
 const guest=h.join('guest','Guest')!
 const send=(id:string,c:Command,rev=h.rev)=>h.command(id,crypto.randomUUID(),rev,c)
 expect(send('host',{kind:'config',settings:{...h.settings,game:'cardJanggi',capacity:16}})).toBeNull()
 expect(h.settings.capacity).toBe(2)
 expect(h.join('extra','Extra')).toBeNull()
 expect(send('guest',{kind:'ready'})).toBeNull()
 expect(send('host',{kind:'start'})).toBeNull()
 const s=h.snapshot('host')!, v=s.game!.cardJanggi!
 const hostSide=v.seats.indexOf(h.owner),guestSide=v.seats.indexOf(guest.id)
 const base={kind:'card-janggi',match:s.match,step:v.step} as const
 const hostCards=janggiCards.slice(0,v.layout[hostSide]!)
 const guestCards=[...janggiCards].reverse().slice(0,v.layout[guestSide]!)
 expect(send('host',{...base,match:h.epoch,action:{type:'seal',cards:hostCards}})).not.toBeNull()
 expect(send('host',{...base,action:{type:'seal',cards:hostCards}})).toBeNull()
 expect(h.snapshot('guest')?.game?.cardJanggi).toMatchObject({mine:null,face:[null,null],step:v.step})
 expect(h.snapshot('guest')?.game?.cardJanggi).not.toHaveProperty('queues')
 expect(send('guest',{...base,action:{type:'seal',cards:guestCards}},s.rev)).toBeNull()
 expect(h.snapshot('guest')?.game?.cardJanggi).toMatchObject({phase:'move',mine:guestCards})
 expect(send('host',{...base,action:{type:'resign'}})).not.toBeNull()
 now=h.snapshot('host')!.game!.cardJanggi!.deadline!
 expect(h.tick()).toBe(true)
 expect(h.snapshot('host')?.game?.cardJanggi).toMatchObject({phase:'takeover'})
})

test('malformed coordinates, extra fields and impossible card identities are rejected on the wire',()=>{
 const h=new Host('Host',()=>0)
 const wire=(action:unknown)=>decode(JSON.stringify({version:1,type:'command',epoch:h.epoch,match:h.epoch,seq:1,request:h.epoch,rev:0,command:{kind:'card-janggi',match:h.epoch,step:0,action}}))
 expect(wire({type:'move',from:0,to:29})).not.toBeNull()
 expect(wire({type:'move',from:0,to:30})).toBeNull()
 expect(wire({type:'move',from:2,to:13,side:1})).toBeNull()
 expect(wire({type:'seal',cards:['rat','horse','monkey','zebra']})).toBeNull()
 expect(wire({type:'seal',cards:Array(6).fill('rat')})).toBeNull()
})

test('solo room assigns one bot and lets it seal, reveal, and make a real move',()=>{
 let now=100
 const h=new Host('Host',()=>now,true)
 const send=(c:Command)=>h.command('host',crypto.randomUUID(),h.rev,c)
 expect(send({kind:'config',settings:{...h.settings,game:'cardJanggi'}})).toBeNull()
 expect(h.snapshot('host')?.seats.filter(s=>s.bot)).toHaveLength(1)
 expect(send({kind:'start'})).toBeNull()
 const s=h.snapshot('host')!,v=s.game!.cardJanggi!
 const side=v.seats.indexOf(h.owner), bot=v.seats[1-side]
 expect(send({kind:'card-janggi',match:s.match,step:v.step,action:{type:'seal',cards:janggiCards.slice(0,v.layout[side]!)}})).toBeNull()
 now+=700
 expect(h.tick()).toBe(true)
 const after=h.snapshot('host')!.game!.cardJanggi!
 expect(after.phase).toBe('move')
 if(after.controller===h.owner)expect(send({kind:'card-janggi',match:s.match,step:after.step,action:{type:'move',...after.moves[0]}})).toBeNull()
 now+=700
 expect(h.tick()).toBe(true)
 const played=h.snapshot('host')!.game!.cardJanggi!
 expect(played.last?.side).toBe(v.seats.indexOf(bot))
 expect(played.last?.move).not.toBeNull()
})
