import {expect,it} from 'vitest'
import {Host,decode,seatRules,type Command} from '../src/room'

it('room masks your sealed action, binds match/step, and carries a dropped connection to deadline',()=>{
 let now=1000,nonce=0
 const host=new Host('Ada',()=>now)
 const send=(conn:string,c:Command,rev=host.rev)=>host.command(conn,'virus-'+ ++nonce,rev,c)
 expect(send('host',{kind:'config',settings:{...host.settings,game:'virusGame',capacity:6,seconds:10}})).toBeNull()
 expect(seatRules(host.settings)).toEqual({min:6,max:16})
 expect(seatRules(host.settings,true)).toEqual({min:6,max:6})
 for(let i=1;i<6;i++){
  expect(host.join('C'+i,'Player '+i)).not.toBeNull()
  expect(send('C'+i,{kind:'ready'})).toBeNull()
 }
 expect(send('host',{kind:'start'})).toBeNull()
 const v=(who='host')=>host.snapshot(who)!.game!.virusGame!
 const command={kind:'virus-act',match:host.match,step:v().step,action:{kind:'pass'}} as const
 const wire=(c:unknown)=>JSON.stringify({version:1,type:'command',epoch:host.epoch,match:host.match,seq:1,request:host.epoch,rev:host.rev,command:c})
 expect(decode(wire(command))).not.toBeNull()
 for(const bad of [{...command,actor:host.owner},{...command,action:{kind:'scan',target:0}},{...command,action:{kind:'eject',target:16}},{...command,action:{kind:'send-cure'}}])expect(decode(wire(bad))).toBeNull()
 expect(send('host',{...command,match:'a'.repeat(32)})).toMatch(/closed/)
 expect(send('host',{kind:'move',action:1})).not.toBeNull()
 const rev=host.rev
 const before=v('C1')
 expect(send('host',command)).toBeNull()
 expect(host.rev).toBe(rev)
 expect(v('C1')).toEqual(before)
 expect(v().mine?.order?.kind).toBe('pass')
 expect(send('host',command)).not.toBeNull()
 host.disconnect('C5')
 now=v().deadline!;expect(host.tick()).toBe(true)
 expect(v().phase).toBe('review')
 expect(v().marked).toBe(1)
 expect(v().board.every(s=>s.revealed===null)).toBe(true)
 expect(send('C1',command)).toMatch(/closed/)
})
it('practice fills exactly five bot seats and completes with a role ledger',()=>{
 let now=500
 const h=new Host('Ada',()=>now,true)
 const send=(c:Command)=>h.command('host',crypto.randomUUID(),h.rev,c)
 expect(send({kind:'config',settings:{...h.settings,game:'virusGame',capacity:16,seconds:10}})).toBeNull()
 expect(h.snapshot('host')!.seats.filter(t=>t.bot)).toHaveLength(5)
 expect(send({kind:'start'})).toBeNull()
 const v=()=>h.snapshot('host')!.game!.virusGame!
 for(let beat=0;beat<42&&v().phase!=='done';beat++){
  const state=v()
  if(!state.mine?.order&&state.mine?.options.some(a=>a.kind==='pass'))expect(send({kind:'virus-act',match:h.match,step:state.step,action:{kind:'pass'}})).toBeNull()
  now+=1200;h.tick()
  if(v().phase!=='done'){now=v().deadline!;h.tick()}
 }
 expect(v().phase).toBe('done')
 expect(v().results).toHaveLength(6)
 expect(h.snapshot('host')!.game!.done).toBe(true)
})

it('an overall room time limit ends an unfinished Virus table without revealing roles or awarding Pieces',()=>{
 let now=1000
 const h=new Host('Ada',()=>now,true)
 const send=(c:Command)=>h.command('host',crypto.randomUUID(),h.rev,c)
 expect(send({kind:'config',settings:{...h.settings,game:'virusGame',matchLimitSeconds:60}})).toBeNull()
 expect(send({kind:'start'})).toBeNull()
 const opening=h.snapshot('host')!
 expect(opening.game?.virusGame?.mine?.role).toBeDefined()
 expect(opening.game?.virusGame?.results).toBeNull()
 const cmd={kind:'virus-act',match:opening.match,step:opening.game!.virusGame!.step,action:{kind:'pass'}} as const
 now=opening.matchClock!.deadline
 expect(h.tick()).toBe(true)
 expect(send(cmd)).toMatch(/time limit/)
 expect(h.snapshot('host')?.game).toMatchObject({virusGame:null,done:true,winner:null,scores:[0,0,0,0,0,0]})
})
