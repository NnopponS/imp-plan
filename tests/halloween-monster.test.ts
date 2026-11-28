import {expect,test} from 'vitest'
import {monsterRules,monsterStart,monsterAct,monsterTick,monsterView,monsterBot,type MonsterMatch,type MonsterAction} from '../src/halloween-monster'
const ids=['ash','copper','elm']
const act=(s:MonsterMatch,seat:string,action:MonsterAction,at=1)=>monsterAct(s,seat,action,at)!
const solo=(s:MonsterMatch)=>ids.reduce((old,seat)=>act(old,seat,{kind:'alliance',others:[]}),s)
const party=(s:MonsterMatch)=>ids.reduce((old,seat)=>act(old,seat,{kind:'alliance',others:ids.filter(i=>i!==seat)}),s)
const finish=(s:MonsterMatch)=>monsterTick(s,s.deadline!)

test('an exact mutual alliance locks and gifts require acceptance and conserve a positive balance',()=>{
 let s=monsterStart(ids,4,0)
 expect(monsterAct(s,'ash',{kind:'alliance',others:['ash']},1)).toBeNull()
 s=act(s,'ash',{kind:'alliance',others:['copper','elm']})
 expect(monsterView(s,'copper').alliance).toBeNull()
 s=act(s,'copper',{kind:'alliance',others:['ash','elm']})
 s=act(s,'elm',{kind:'alliance',others:['ash','copper']})
 expect(s.phase).toBe('offers')
 expect(s.teams).toEqual([ids])
 expect(monsterAct(s,'ash',{kind:'offer',to:'copper',points:5},1)).toBeNull()
 s=act(s,'ash',{kind:'offer',to:'elm',points:4})
 expect(monsterView(s,'elm').incoming).toEqual([])
 s=act(s,'copper',{kind:'offer',to:'elm',points:2})
 s=act(s,'elm',{kind:'offer',to:null,points:0})
 expect(s.phase).toBe('accept')
 expect(monsterView(s,'ash').incoming).toEqual([])
 expect(monsterView(s,'elm').incoming).toHaveLength(2)
 expect(monsterAct(s,'copper',{kind:'accept',from:['ash']},1)).toBeNull()
 s=act(s,'elm',{kind:'accept',from:['ash']})
 expect(s.phase).toBe('attack')
 expect(s.points).toEqual([1,5,9])
 expect(s.order).toEqual(['elm','copper','ash'])
 expect(s.points.reduce((a,b)=>a+b)).toBe(15)
})

test('mismatched alliance proposals never force a teammate into a group',()=>{
 let s=monsterStart(ids,8,0)
 s=act(s,'ash',{kind:'alliance',others:['copper','elm']})
 s=act(s,'copper',{kind:'alliance',others:['ash']})
 s=act(s,'elm',{kind:'alliance',others:[]})
 expect(s.phase).toBe('attack')
 expect(s.teams).toEqual([['ash'],['copper'],['elm']])
})

test('final-hit replacement redirects later attacks, loses overkill and awards each arrival once',()=>{
 let s=solo(monsterStart(ids,17,0))
 s={...s,lanes:s.lanes.map((m,i)=>i===0?{id:99,kind:0,hp:1,max:2,loot:false}:m),queue:[{id:100,kind:1,hp:2,max:2,loot:true}]}
 expect(monsterAct(s,'stranger',{kind:'strike',lane:0,weapon:'blade'},1)).toBeNull()
 s=act(s,'ash',{kind:'strike',lane:0,weapon:'blade'})
 const v=monsterView(s,'copper')
 expect(v.mine?.strike).toBeNull();expect(v.finals).toEqual([])
 expect(JSON.stringify(v)).not.toMatch(/"strikes"|"queue"|"attacks"|"proposals"/)
 s=act(s,'copper',{kind:'strike',lane:0,weapon:'blade'})
 s=act(s,'elm',{kind:'strike',lane:0,weapon:'blade'})
 expect(s.phase).toBe('review')
 expect(s.points).toEqual([7,7,5])
 expect(s.blades).toEqual([0,1,0])
 expect(s.finals.map(f=>[f.target.id,f.seat,f.replacement?.id??null])).toEqual([[99,'ash',100],[100,'copper',null]])
 expect(monsterView(s,'elm').mine?.move).toMatchObject({outcome:'empty',damage:0})
 expect(monsterView(s,'ash').mine?.move).toMatchObject({outcome:'finish',damage:1})
 expect(finish(s).order).toEqual(['copper','ash','elm'])
})

test('timeouts default to reusable attacks, finish by six rounds and share equal final alliance averages',()=>{
 let s=party(monsterStart(ids,77,0))
 for(let i=0;i<40&&s.phase!=='done';i++){
  expect(s.deadline).not.toBeNull()
  s=finish(s)
 }
 expect(s.phase).toBe('done')
 expect(s.round).toBeLessThanOrEqual(monsterRules.rounds)
 expect(s.blades.every(n=>n>=1)).toBe(true)
 expect(s.results).toHaveLength(3)
 expect(s.results?.every(r=>r.rank===1&&r.groupSize===3)).toBe(true)
})

test('public-view bounded bots submit only valid, distinct commands at 3, 8 and 16 seats and finish',()=>{
 for(const n of [3,8,16]){
  const seats=Array.from({length:n},(_,i)=>'s'+i)
  let s=monsterStart(seats,n,0),commands=0
  while(s.phase!=='done'&&commands<500){
   if(s.phase==='review'){s=finish(s);commands++;continue}
   const phase=s.phase,round=s.round
   for(const seat of seats){
    const a=monsterBot(monsterView(s,seat),[...seats.slice(1)],'normal')
    if(a){const next=monsterAct(s,seat,a,s.deadline!-1);expect(next).toBeTruthy();s=next!;commands++}
    if(s.phase!==phase||s.round!==round)break
   }
   if(s.phase===phase&&s.round===round)s=finish(s)
  }
  expect(s.phase).toBe('done')
  expect(s.round).toBeLessThanOrEqual(6)
  expect(s.points.every(v=>v>=1)).toBe(true)
 }
})
