import {expect,test} from 'vitest'
import {decode,Host,seatRules,type Command} from '../src/room'
import {raceRules,type RaceAction} from '../src/rules-race'
const rule={subject:'other',trigger:'two',effect:'advance'} as const
function room(solo=false){
 let now=1000,n=0
 const h=new Host('Ada',()=>now,solo)
 const command=(conn:string,c:Command,rev=h.rev)=>h.command(conn,String(++n),rev,c)
 expect(command('host',{kind:'config',settings:{...h.settings,game:'rulesRace',capacity:3}})).toBeNull()
 if(!solo)for(const name of ['Bee','Cam']){
  expect(h.join(name,name)).not.toBeNull()
  expect(command(name,{kind:'ready'})).toBeNull()
 }
 expect(command('host',{kind:'start'})).toBeNull()
 const get=(conn='host')=>h.snapshot(conn)!.game!.rulesRace!
 const play=(conn:string,action:RaceAction,step=get(conn).step,rev=h.rev)=>command(conn,{kind:'rules-race',match:h.match,step,action},rev)
 const tick=(ms=1000)=>{now+=ms;return h.tick()}
 return {h,get,play,tick}
}

test('three humans can draft concurrently with sealed identities and a replay cannot act twice',()=>{
 const {h,get,play}=room()
 expect(seatRules(h.settings)).toMatchObject({min:3,max:12})
 const initial=h.rev
 expect(play('host',{kind:'draft',rule})).toBeNull()
 expect(get('Bee')).toMatchObject({ownRule:null,rulesLocked:[true,false,false]})
 expect(JSON.stringify(get('Bee'))).not.toContain('advance')
 expect(play('host',{kind:'draft',rule})).not.toBeNull()
 expect(play('Bee',{kind:'draft',rule:{...rule,effect:'ticket'}},0,initial)).toBeNull()
 expect(play('Cam',{kind:'draft',rule:{...rule,effect:'special'}},0,initial)).toBeNull()
 expect(get().phase).toBe('market')
 expect(play('Bee',{kind:'skip'})).not.toBeNull()
 expect(play('host',{kind:'offer',to:1})).toBeNull()
 expect(get('Cam').offer?.rule).toBeUndefined()
 expect(get('Bee').offer?.rule).toEqual(rule)
 expect(play('Bee',{kind:'reply',accept:true},1)).not.toBeNull()
 expect(play('Bee',{kind:'reply',accept:true})).toBeNull()
 expect(get('Bee').ownRule).toEqual(rule)
})

test('room wire rejects forged results, arbitrary block/color fields, and invalid seats',()=>{
 const {h}=room()
 const packet=(action:unknown)=>JSON.stringify({version:1,type:'command',epoch:h.epoch,match:h.match,seq:1,request:h.epoch,rev:h.rev,command:{kind:'rules-race',match:h.match,step:0,action}})
 expect(decode(packet({kind:'draft',rule}))).not.toBeNull()
 for(const action of [{kind:'draft',rule:{...rule,subject:'self'}},{kind:'draft',rule:{...rule,script:'print()'}},{kind:'roll',die:'normal',face:3},{kind:'offer',to:12},{kind:'reply',accept:'yes'}])
  expect(decode(packet(action))).toBeNull()
})

test('solo automatically seats two bots and completes without requiring an opponent action from the player',()=>{
 const {h,get,play,tick}=room(true)
 expect(h.snapshot('host')!.seats.map(s=>s.bot)).toEqual([false,true,true])
 expect(play('host',{kind:'draft',rule})).toBeNull()
 for(let i=0;i<800&&get().phase!=='done';i++){
  const v=get(),rider=v.riders[0]
  if(v.actor===h.owner){
   if(v.phase==='market')expect(play('host',{kind:'skip'})).toBeNull()
   if(v.phase==='roll')expect(play('host',rider.jailed&&rider.tickets?{kind:'release'}:{kind:'roll',die:rider.special&&!rider.jailed?'special':'normal'})).toBeNull()
   if(v.phase==='office')expect(play('host',{kind:'office',perk:'extra'})).toBeNull()
  }else tick()
 }
 expect(get()).toMatchObject({phase:'done',ranks:expect.any(Array)})
 expect(get().lap).toBeLessThanOrEqual(raceRules.laps)
})
