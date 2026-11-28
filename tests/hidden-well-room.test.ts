import {expect,test} from 'vitest'
import {Host,decode,seatRules,type Command} from '../src/room'
import {wellRules,type WellAction} from '../src/hidden-well'
function room(n:number,coop=false){
 let time=1_000,nr=0
 const host=new Host('Reader',()=>time)
 const send=(who:string,c:Command,request='well-'+(++nr))=>host.command(who,request,host.rev,c)
 expect(send('host',{kind:'config',settings:{...host.settings,game:'hiddenWell',wellCoop:coop}})).toBeNull()
 for(let i=1;i<n;i++){
  expect(host.join('peer'+i,'Peer '+i)).toBeTruthy();expect(send('peer'+i,{kind:'ready'})).toBeNull()
 }
 expect(send('host',{kind:'start'})).toBeNull()
 const view=(who='host')=>host.snapshot(who)!.game!.hiddenWell!
 const cmd=(who:string,action:WellAction)=>({kind:'hidden-well' as const,match:host.match,step:view(who).step,action})
 return {host,send,view,cmd,setTime:(n:number)=>{time=n}}
}
test('private race snapshots never show peers’ clues, hint, seed or witnesses; 16th seat advances independently',()=>{
 expect(seatRules({game:'hiddenWell'})).toEqual({min:1,max:16})
 expect(seatRules({game:'hiddenWell'},true)).toEqual({min:1,max:1})
 expect(room(1).view().deadline).toBe(1000+wellRules.durationMs)
 const {host,send,view,cmd,setTime}=room(16),seat='peer15'
 const c=cmd(seat,{kind:'inspect',object:2}),rev=host.rev
 expect(send(seat,c,'same')).toBeNull()
 expect(send(seat,c,'same')).toBeNull()
 expect(send(seat,c)).toBeTruthy()
 expect(host.rev).toBe(rev)
 expect(view(seat).objects[2].clue).toBeTruthy()
 expect(view().objects[2].clue).toBeNull()
 expect(send(seat,cmd(seat,{kind:'hint'}))).toBeNull()
 expect(view(seat).hint).toBeTruthy()
 expect(view().hint).toBeNull()
 expect(JSON.stringify(host.snapshot('host')!.game!.hiddenWell)).not.toMatch(/"seed"|"puzzle"|"dives"|"balance"|"marks"|"readers"/)
 setTime(1000+wellRules.durationMs);expect(host.tick()).toBe(true)
 expect(view().results).toHaveLength(16)
})

test('shared turns use auth and strict action schema; an offline active seat still advances',()=>{
 const {host,send,view,cmd,setTime}=room(2,true)
 const c=cmd('host',{kind:'inspect',object:3})
 const wire=(command:unknown)=>JSON.stringify({version:1,type:'command',epoch:host.epoch,match:host.match,seq:1,request:host.epoch,rev:host.rev,command})
 expect(decode(wire(c))).toBeTruthy()
 for(const action of [{kind:'inspect',object:4},{kind:'order',order:[0,0,1,2]},{kind:'balance',level:10,flow:2},{kind:'trace',cell:-1},{kind:'hint',reader:'other'}])expect(decode(wire({...c,action}))).toBeNull()
 expect(send('peer1',c)).toBeTruthy()
 expect(send('host',{...c,match:host.epoch})).toBeTruthy()
 expect(send('host',c)).toBeNull()
 expect(view('peer1').objects[3].clue).toBeTruthy()
 host.disconnect('peer1')
 setTime(1_000+wellRules.turnMs);expect(host.tick()).toBe(true)
 expect(view().actor).toBe(host.owner)
})
