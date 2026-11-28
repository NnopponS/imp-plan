import {expect,test} from 'vitest'
import {Host,decode,seatRules,type Command} from '../src/room'
import {sniperStepMax,type SniperAction} from '../src/sniper-holdem'

function setup(solo=false,limit=0){
 let now=2000,n=0
 const h=new Host('Ada',()=>now,solo)
 const tell=(conn:string,c:Command,request='sniper-'+ ++n)=>h.command(conn,request,h.rev,c)
 expect(tell('host',{kind:'config',settings:{...h.settings,game:'sniperHoldem',capacity:8,seconds:10,matchLimitSeconds:limit}})).toBeNull()
 if(!solo){expect(h.join('guest','Bo')).not.toBeNull();expect(tell('guest',{kind:'ready'})).toBeNull()}
 expect(tell('host',{kind:'start'})).toBeNull()
 const snap=(conn='host')=>h.snapshot(conn)!
 const v=(conn='host')=>snap(conn).game!.sniperHoldem!
 const who=()=>v().actor===snap().you?'host':'guest'
 const act=(conn:string,action:SniperAction,step=v().step,match=h.match,request?:string)=>tell(conn,{kind:'sniper-holdem',action,step,match},request)
 const tick=(ms:number)=>{now+=ms;return h.tick()}
 return {h,tell,snap,v,who,act,tick}
}
test('projects both private seats per actor, authenticates step/match, and keeps a folded pair hidden',()=>{
 const {h,tell,snap,v,who,act}=setup()
 expect(seatRules(h.settings)).toEqual({min:2,max:8})
 expect(seatRules(h.settings,true)).toEqual({min:2,max:2})
 const first=who(),second=first==='host'?'guest':'host'
 for(const role of [first,second]){
  expect(v(role).mine?.cards).toHaveLength(2)
  expect(v(role).community).toHaveLength(2)
  expect(JSON.stringify(snap(role)).match(/"cards":/g)).toHaveLength(1)
  expect(JSON.stringify(snap(role))).not.toMatch(/"deal"|"hands"|"seed"/)
 }
 expect(act(second,{kind:'bet',to:2})).not.toBeNull()
 expect(act(first,{kind:'bet',to:2},0,'a'.repeat(32))).not.toBeNull()
 expect(tell(first,{kind:'move',action:0})).not.toBeNull()
 expect(act(first,{kind:'bet',to:2},0,h.match,'exact')).toBeNull()
 expect(act(first,{kind:'bet',to:2},0,h.match,'exact')).toBeNull()
 expect(act(second,{kind:'call'},0)).not.toBeNull()
 expect(act(who(),{kind:'fold'})).toBeNull()
 expect(v().reveal?.rows.every(s=>s.cards===null)).toBe(true)
 expect(v('guest').reveal).toEqual(v().reveal)
 expect(v('guest').legal.next).toBe(false)
 expect(act('guest',{kind:'next'})).toMatch(/host/i)
 expect(act('host',{kind:'next'})).toBeNull()
 expect(v().round).toBe(2)
})
test('the strict multiplayer wire rejects added card data, illegal ranks and excessive raises',()=>{
 const {h}=setup()
 const cmd={kind:'sniper-holdem',match:h.match,step:0,action:{kind:'snipe',category:4,rank:8}}
 const wire=(command:unknown)=>JSON.stringify({version:1,type:'command',epoch:h.epoch,match:h.match,seq:1,request:h.epoch,rev:h.rev,command})
 expect(decode(wire(cmd))).not.toBeNull()
 for(const bad of [{...cmd,seat:h.owner},{...cmd,step:sniperStepMax+1},{...cmd,action:{kind:'snipe',rank:11,category:0}},{...cmd,action:{kind:'snipe',rank:2,category:4}},{...cmd,action:{kind:'bet',to:4}},{...cmd,action:{kind:'bet',to:2,cards:[5,8]}}])expect(decode(wire(bad))).toBeNull()
})
test('a practice bot and human can play to showdown with host clocks',()=>{
 const {snap,v,tick,act}=setup(true)
 const bot=snap().seats.find(s=>s.bot)
 expect(bot).toBeDefined()
 for(let n=0;n<12&&v().phase!=='review';n++){
  if(v().actor===bot!.id)tick(650)
  else if(v().legal.snipe)expect(act('host',{kind:'pass'})).toBeNull()
  else expect(act('host',{kind:v().legal.call?'call':'check'})).toBeNull()
 }
 expect(v().phase).toBe('review')
 expect(v().seats.reduce((p,n)=>p+n.chips,0)).toBe(40)
})
test('the optional match cap never shows existing personal cards or charges unfinished contributions',()=>{
 const {h,v,tick,snap}=setup(false,60)
 h.disconnect('guest')
 expect(tick(60_000)).toBe(true)
 expect(snap().matchClock?.expired).toBe(true)
 expect(snap().game!.done).toBe(true)
 expect(v().mine).toBeNull()
 expect(v().reveal).toBeNull()
 expect(v().seats.every(s=>s.chips===20)).toBe(true)
})
