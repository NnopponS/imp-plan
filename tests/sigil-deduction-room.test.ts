import {expect,test} from 'vitest'
import {decode,Host,seatRules,type Command} from '../src/room'
import type {SigilAction} from '../src/sigil-deduction'
function setup(solo=false,limit=0){
 let now=2000,n=0
 const h=new Host('Ada',()=>now,solo)
 const tell=(conn:string,c:Command,request='sigil-'+ ++n)=>h.command(conn,request,h.rev,c)
 expect(tell('host',{kind:'config',settings:{...h.settings,game:'sigilDeduction',capacity:16,seconds:10,matchLimitSeconds:limit}})).toBeNull()
 if(!solo)for(const [id,name] of [['a','Bo'],['b','Cy']]){
  expect(h.join(id,name)).not.toBeNull()
  expect(tell(id,{kind:'ready'})).toBeNull()
 }
 expect(tell('host',{kind:'start'})).toBeNull()
 const snap=(conn='host')=>h.snapshot(conn)!
 const v=(conn='host')=>snap(conn).game!.sigilDeduction!
 const act=(conn:string,action:SigilAction,slot=v().slot,match=h.match,request?:string)=>tell(conn,{kind:'sigil-deduction',action,slot,match},request)
 const tick=(ms:number)=>{now+=ms;return h.tick()}
 return {h,tell,snap,v,act,tick}
}
test('independent seated projections, phase/epoch validation, idempotence and host-only advance',()=>{
 const {h,snap,v,act}=setup()
 expect(seatRules(h.settings)).toEqual({min:3,max:16})
 expect(seatRules(h.settings,true)).toEqual({min:3,max:3})
 const rev=h.rev,before=v('a')
 expect(act('host',{kind:'inspect',tile:3},0,'f'.repeat(32))).not.toBeNull()
 expect(act('host',{kind:'inspect',tile:3},0,h.match,'same')).toBeNull()
 expect(act('host',{kind:'inspect',tile:3},0,h.match,'same')).toBeNull()
 expect(act('host',{kind:'pass'})).not.toBeNull()
 expect(h.rev).toBe(rev)
 expect(v('a')).toEqual(before)
 expect(act('a',{kind:'pass'})).toBeNull()
 expect(act('b',{kind:'survey',first:4,second:5})).toBeNull()
 expect(v('host').mine?.notes).toHaveLength(1)
 expect(v('a').mine?.notes).toEqual([])
 expect(JSON.stringify(snap('a').game!.sigilDeduction)).not.toMatch(/"deal"|"mapping"|"seed"/)
 expect(act('host',{kind:'nominate',tile:2},0)).not.toBeNull()
 for(const p of ['host','a','b'])expect(act(p,{kind:'nominate',tile:2})).toBeNull()
 expect(v('a').reveal?.tiles).toHaveLength(1)
 expect(v()).toMatchObject({phase:'review',canNext:true})
 expect(v('a').canNext).toBe(false)
 expect(act('a',{kind:'next'})).toMatch(/host/i)
 expect(act('host',{kind:'next'})).toBeNull()
 expect(v().round).toBe(2)
 expect(v().reveal).toBeNull()
})
test('strict wire rejects forged glyphs, nonadjacent surveys, bad slot and duplicate exchange',()=>{
 const {h}=setup()
 const cmd={kind:'sigil-deduction',match:h.match,slot:0,action:{kind:'survey',first:1,second:2}}
 const wire=(command:unknown)=>JSON.stringify({version:1,type:'command',epoch:h.epoch,match:h.match,seq:1,request:h.epoch,rev:h.rev,command})
 expect(decode(wire(cmd))).not.toBeNull()
 for(const bad of [{...cmd,slot:18},{...cmd,action:{...cmd.action,second:4}},{...cmd,action:{kind:'exchange',first:1,second:1}},
  {...cmd,action:{kind:'inspect',tile:9,glyph:'echo'}},{...cmd,action:{kind:'nominate',tile:12}}])expect(decode(wire(bad))).toBeNull()
})
test('solo supplies two actual autonomous practice bots, match cap never publishes unrevealed glyphs',()=>{
 const practice=setup(true)
 expect(practice.snap().seats.filter(s=>s.bot)).toHaveLength(2)
 expect(practice.act('host',{kind:'inspect',tile:2})).toBeNull()
 expect(practice.tick(650)).toBe(true)
 expect(practice.v().phase).toBe('nominate')
 expect(practice.act('host',{kind:'nominate',tile:2})).toBeNull()
 expect(practice.tick(650)).toBe(true)
 expect(practice.v().reveal?.seats).toHaveLength(3)
 const limited=setup(false,60)
 expect(limited.tick(60_000)).toBe(true)
 expect(limited.snap().matchClock?.expired).toBe(true)
 expect(limited.v().reveal).toBeNull()
 expect(limited.v().mine).toBeNull()
 expect(limited.v().standings.every(s=>s.influence===16)).toBe(true)
})
