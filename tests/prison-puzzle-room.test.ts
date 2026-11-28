import {expect,test} from 'vitest'
import {Host,decode,seatRules,type Command} from '../src/room'
import {prisonRules,solvePrisonLayout,type PrisonAction} from '../src/prison-puzzle'
function fixture(count=2,coop=false){
 let now=1000,i=0
 const host=new Host('Pane',()=>now)
 const send=(who:string,c:Command,request='packet-'+(++i))=>host.command(who,request,host.rev,c)
 expect(send('host',{kind:'config',settings:{...host.settings,game:'prisonPuzzle',prisonSize:6,prisonReflect:true,prisonCoop:coop}})).toBeNull()
 for(let j=1;j<count;j++){
  expect(host.join('seat'+j,'Glass '+j)).toBeTruthy()
  expect(send('seat'+j,{kind:'ready'})).toBeNull()
 }
 expect(send('host',{kind:'start'})).toBeNull()
 const vi=(seat='host')=>host.snapshot(seat)!.game!.prisonPuzzle!
 const message=(seat:string,action:PrisonAction)=>({kind:'prison-tile' as const,match:host.match,step:vi(seat).board!.step,action})
 return {host,vi,send,message,setNow:(n:number)=>{now=n}}
}
test('1–16 humans; host and guest 16 keep independent layouts and see ranked score only after time',()=>{
 expect(seatRules({game:'prisonPuzzle'})).toEqual({min:1,max:16})
 expect(seatRules({game:'prisonPuzzle'},true)).toEqual({min:1,max:1})
 expect(fixture(1).vi().board!.layout.size).toBe(6)
 const {host,vi,send,message,setNow}=fixture(16),guest='seat15'
 const layouts=['host',...Array.from({length:15},(_,i)=>'seat'+(i+1))].map(seat=>JSON.stringify(vi(seat).board!.layout))
 expect(new Set(layouts).size).toBe(16)
 const p=solvePrisonLayout(vi(guest).board!.layout)![0]
 const c=message(guest,p)
 expect(send(guest,c,'same')).toBeNull()
 expect(send(guest,c,'same')).toBeNull()
 expect(send(guest,c)).toBeTruthy()
 expect(vi().board!.placements).toEqual([])
 expect(vi().results).toBeNull()
 const wire=JSON.stringify(host.snapshot('host'))
 expect(wire).not.toMatch(/"solution"|"witness"|"seed"|"boards"/)
 setNow(1000+prisonRules.durationMs);expect(host.tick()).toBe(true)
 expect(vi().results?.[0]).toMatchObject({seat:host.snapshot(guest)!.you,cells:vi(guest).board!.layout.pieces[p.piece].length,rank:1})
})
test('typed commands carry no impersonation or witness, and shared clock advances an offline seat',()=>{
 const {host,vi,send,message,setNow}=fixture(2,true)
 const p=solvePrisonLayout(vi().board!.layout)![0],c=message('host',p)
 const raw=(command:unknown)=>JSON.stringify({version:1,type:'command',epoch:host.epoch,match:host.match,seq:1,request:host.epoch,rev:host.rev,command})
 expect(decode(raw(c))).toBeTruthy()
 for(const bad of [{...c,seat:'dummy'},{...c,action:{...p,anchor:64}},{...c,action:{...p,rotation:-1}},{...c,action:{...p,witness:[p]}}])expect(decode(raw(bad))).toBeNull()
 expect(send('seat1',c)).toBeTruthy()
 expect(send('host',c)).toBeNull()
 expect(vi('seat1').board?.placements).toEqual(vi().board?.placements)
 const other=host.snapshot('seat1')!.you
 expect(vi().actor).toBe(other)
 host.disconnect('seat1')
 expect(send('seat1',c)).toBeTruthy()
 setNow(1000+prisonRules.turnMs);expect(host.tick()).toBe(true)
 expect(vi().actor).toBe(host.owner)
})
