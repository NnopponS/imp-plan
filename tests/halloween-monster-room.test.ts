import {expect,test} from 'vitest'
import {Host,decode,seatRules,type Command} from '../src/room'
import {monsterRules,type MonsterAction} from '../src/halloween-monster'
function house(n=3,solo=false){
 let clock=0,r=0
 const host=new Host('Hazel',()=>clock,solo)
 const call=(who:string,c:Command,req='cmd'+(++r))=>host.command(who,req,host.rev,c)
 expect(call('host',{kind:'config',settings:{...host.settings,game:'halloweenMonster'}})).toBeNull()
 if(!solo)for(let j=1;j<n;j++){
  expect(host.join('guest'+j,'Guest '+j)).toBeTruthy();expect(call('guest'+j,{kind:'ready'})).toBeNull()
 }
 expect(call('host',{kind:'start'})).toBeNull()
 const view=(who='host')=>host.snapshot(who)!.game!.halloweenMonster!
 const cmd=(who:string,action:MonsterAction)=>({kind:'monster-table' as const,match:host.match,step:view(who).step,action})
 return {host,call,view,cmd,setClock:(t:number)=>{clock=t}}
}

test('3–16 seats with 4 lanes at seat 16; frozen-phase commands and privacy are host-enforced',()=>{
 expect(seatRules({game:'halloweenMonster'})).toEqual({min:3,max:16})
 expect(seatRules({game:'halloweenMonster'},true)).toEqual({min:3,max:3})
 const {host,call,view,cmd}=house(16),guest='guest15'
 expect(view().lanes).toHaveLength(4)
 const secret=cmd(guest,{kind:'alliance',others:[]}),rev=host.rev
 const wire=(command:unknown)=>JSON.stringify({version:1,type:'command',epoch:host.epoch,match:host.match,seq:1,request:host.epoch,rev:host.rev,command})
 expect(decode(wire(secret))).toBeTruthy()
 expect(decode(wire({...secret,action:{kind:'strike',lane:4,weapon:'blade'}}))).toBeNull()
 expect(decode(wire({...secret,action:{kind:'alliance',others:[host.owner,host.owner]}}))).toBeNull()
 expect(call(guest,secret,'same')).toBeNull()
 expect(call(guest,secret,'same')).toBeNull()
 expect(call(guest,secret)).toBeTruthy()
 expect(host.rev).toBe(rev)
 expect(view().mine?.proposal).toBeNull()
 expect(JSON.stringify(view())).not.toMatch(/"queue"|"strikes"|"proposals"|"moves"/)
 for(const who of ['host',...Array.from({length:14},(_,i)=>'guest'+(i+1))])expect(call(who,cmd(who,{kind:'alliance',others:[]}))).toBeNull()
 expect(view().phase).toBe('attack')
 expect(call(guest,secret)).toBeTruthy()
 const pick=cmd(guest,{kind:'strike',lane:0,weapon:'blade'})
 expect(call(guest,pick)).toBeNull()
 expect(view().mine?.strike).toBeNull()
 expect(view(guest).mine?.strike).toEqual({lane:0,weapon:'blade'})
})

test('two bounded practice bots progress with the human through every round',()=>{
 const {host,call,view,cmd,setClock}=house(3,true)
 expect(host.snapshot('host')!.seats.filter(s=>s.bot)).toHaveLength(2)
 let now=0
 expect(call('host',cmd('host',{kind:'alliance',others:[]}))).toBeNull()
 for(let i=0;i<200&&view().phase!=='done';i++){
  now+=1000;setClock(now);host.tick()
  const v=view()
  if(v.phase==='attack'&&!v.mine?.strike){
   const lane=v.lanes.findIndex(m=>m!==null)
   expect(call('host',cmd('host',{kind:'strike',lane,weapon:v.mine?.blades?'blade':'dagger'}))).toBeNull()
  }else if(v.phase==='review')expect(call('host',cmd('host',{kind:'advance'}))).toBeNull()
 }
 expect(view().phase).toBe('done')
 expect(view().results).toHaveLength(3)
 expect(view().round).toBeLessThanOrEqual(monsterRules.rounds)
})
