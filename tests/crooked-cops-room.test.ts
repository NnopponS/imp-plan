import {expect,test} from 'vitest'
import {Host,decode,seatRules,type Command} from '../src/room'
import type {CopsAction} from '../src/crooked-cops'

function table(solo=false){
 let seq=0,now=100
 const host=new Host('Keeper',()=>now,solo)
 const send=(who:string,command:Command,rev=host.rev)=>host.command(who,String(++seq),rev,command)
 expect(send('host',{kind:'config',settings:{...host.settings,game:'crookedCops',capacity:16}})).toBeNull()
 const players=['host']
 if(!solo)for(let i=1;i<6;i++){
  const connection='connection'+i
  expect(host.join(connection,'Guest '+i)).not.toBeNull()
  players.push(connection)
  expect(send(connection,{kind:'ready'})).toBeNull()
 }
 expect(send('host',{kind:'start'})).toBeNull()
 const state=(who='host')=>host.snapshot(who)!.game!.crookedCops!
 const lock=(who:string,action:CopsAction,step=state(who).step,match=host.match)=>send(who,{kind:'cops',match,step,
  action:action.kind==='route'?{kind:'route',path:[...action.path]}:action})
 return {host,state,players,lock,send,at:(t:number)=>{now=t;return host.tick()},advance:(ms:number)=>{now+=ms;return host.tick()}}
}

test('host keeps sealed patrol orders out of rivals and revisions; public phase updates once',()=>{
 const {host,state,players,lock}=table()
 expect(seatRules({game:'crookedCops'})).toEqual({min:6,max:16})
 const thief=players.find(p=>state(p).mine?.role==='thief')!
 expect(lock(thief,{kind:'route',path:[]},800)).not.toBeNull()
 expect(lock(thief,{kind:'route',path:[]})).toBeNull()
 expect(state().phase).toBe('patrol')
 const cops=players.filter(p=>p!==thief),rev=host.rev,prior=host.snapshot(thief)
 for(const p of cops.slice(0,-1))expect(lock(p,{kind:'arrest'})).toBeNull()
 expect(host.snapshot(thief)).toEqual(prior)
 expect(host.rev).toBe(rev)
 expect(lock(cops.at(-1)!,{kind:'arrest'})).toBeNull()
 expect(host.rev).toBe(rev+1)
 expect(state().phase).toBe('review')
})

test('practice starts five bots and can resolve complete timed games with a silent human',()=>{
 const {host,state,at,advance}=table(true)
 expect(host.snapshot('host')!.seats.filter(s=>s.bot)).toHaveLength(5)
 for(let i=0;i<100&&state().phase!=='done';i++){
  advance(750)
  const d=state().deadline
  if(d!==null)at(d)
 }
 expect(state().results).toHaveLength(6)
 expect(host.snapshot('host')!.seriesDone).toBe(true)
})

test('strict wire, connection, step and match validation reject spoofing without mutation',()=>{
 const {host,players,lock,state}=table()
 const actor=players.find(p=>state(p).mine?.role==='thief')!
 const command={kind:'cops',match:host.match,step:1,action:{kind:'route',path:[1,2]}}
 const wire=(c:unknown)=>JSON.stringify({version:1,type:'command',epoch:host.epoch,match:host.match,seq:1,request:host.epoch,rev:host.rev,command:c})
 expect(decode(wire(command))).not.toBeNull()
 for(const c of [
  {...command,step:0},{...command,match:'invalid'},{...command,action:{kind:'route',path:[1,2,3]}},
  {...command,action:{kind:'search',station:35}},{...command,action:{kind:'vote',suspect:1}},
  {...command,action:{kind:'report',found:true}},{...command,action:{kind:'arrest',station:1}},
 ])expect(decode(wire(c))).toBeNull()
 expect(lock(actor,{kind:'route',path:[]},1,'0'.repeat(32))).not.toBeNull()
 expect(state(actor).mine?.locked).toBe(false)
})
