import {expect,test} from 'vitest'
import {raceStart,raceAct,raceTick,raceView,raceFace,racePieces,raceRules,raceBot,validRaceRule,type Race,type RaceAction} from '../src/rules-race'
const seats=['ada','bee','cam']
const boost={subject:'other',trigger:'two',effect:'advance'} as const
const ticket={subject:'other',trigger:'escaped',effect:'ticket'} as const
const safe={subject:'other',trigger:'jail',effect:'special'} as const
const act=(s:Race,seat:string,a:RaceAction,now=s.opened+1)=>raceAct(s,seat,a,now)!
function draft(seed=1){
 let s=raceStart(seats,seed,0)
 for(const [i,rule] of [boost,ticket,safe].entries())s=act(s,seats[i],{kind:'draft',rule})
 return s
}
function race(seed=1){
 let s=draft(seed)
 for(const seat of seats)s=act(s,seat,{kind:'skip'})
 return s
}
const seedFor=(face:ReturnType<typeof raceFace>,cursor=0)=>Array.from({length:500},(_,i)=>i).find(i=>raceFace(i,cursor,false)===face)!

test('typed blocks reject duplicate/extra fields and a private offer is projected only to the recipient and sender',()=>{
 expect(validRaceRule(boost)).toBe(true)
 expect(validRaceRule({...boost,extra:'execute'})).toBe(false)
 expect(validRaceRule({...boost,subject:'self'})).toBe(false)
 let s=draft()
 expect(raceView(s,'bee')).toMatchObject({ownRule:ticket,offer:null})
 expect(JSON.stringify(raceView(s,'bee'))).not.toContain('advance')
 s=act(s,'ada',{kind:'offer',to:1})
 expect(raceView(s,'cam').offer?.rule).toBeUndefined()
 expect(raceView(s,'bee').offer?.rule).toEqual(boost)
 expect(raceAct(s,'cam',{kind:'reply',accept:true},2)).toBeNull()
 s=act(s,'bee',{kind:'reply',accept:true})
 expect(raceView(s,'bee').ownRule).toEqual(boost)
 expect(raceView(s,'ada').ownRule).toEqual(ticket)
 expect(raceView(s,'cam').ownRule).toEqual(safe)
})

test('two-person exchange expires without changing either rule',()=>{
 let s=act(draft(),'ada',{kind:'offer',to:1})
 expect(raceAct(s,'bee',{kind:'reply',accept:true},s.deadline!)).toBeNull()
 s=raceTick(s,s.deadline!)
 expect(raceView(s,'ada').ownRule).toEqual(boost)
 expect(raceView(s,'bee').ownRule).toEqual(ticket)
 expect(s.turn).toBe(1)
})

test('dice-only offices do not open for rule advancement, and public rule revisions are explicit',()=>{
 let s=race(seedFor(2))
 s={...s,turn:1,riders:s.riders.map((r,i)=>i===0?{...r,pos:3}:i===1?{...r,pos:3}:r)}
 s=act(s,'bee',{kind:'roll',die:'normal'})
 expect(s.riders.map(r=>r.pos)).toEqual([5,5,0])
 expect(s.phase).toBe('office')
 expect(raceAct(s,'ada',{kind:'office',perk:'extra'},s.opened+1)).toBeNull()
 s=act(s,'bee',{kind:'public',rule:'gift'})
 expect(s.publicRule).toBe('gift')
 expect(s.turn).toBe(2)
 expect(s.phase).toBe('roll')
 s=act(s,'cam',{kind:'gift',to:0})
 expect(s.riders.map(r=>r.tickets)).toEqual([2,1,0])
 expect(s.turn).toBe(0)
 expect(s.cursor).toBe(1)
})

test('jail preserves position, escape ticket consumes exactly one and enables immediate movement',()=>{
 let s=race(seedFor('jail'))
 s={...s,riders:s.riders.map((r,i)=>i===0?{...r,pos:9}:r)}
 s=act(s,'ada',{kind:'roll',die:'normal'})
 expect(s.riders[0]).toMatchObject({pos:9,jailed:true})
 expect(s.riders[2].special).toBe(true)
 s={...s,turn:0}
 expect(raceAct(s,'ada',{kind:'roll',die:'special'},s.opened+1)).toBeNull()
 s=act(s,'ada',{kind:'release'})
 expect(s.riders[0]).toMatchObject({pos:9,jailed:false,tickets:0})
 expect(s.riders[1].tickets).toBe(2)
 expect(s.turn).toBe(0)
 expect(s.cursor).toBe(1)
})

test('personal rules settle in seat order once per lap, never synthesize more events, and ranking is bounded',()=>{
 let s=race(seedFor(2))
 s={...s,turn:1,rules:[boost,ticket,boost],riders:s.riders.map((r,i)=>i===1?r:{...r,pos:raceRules.finish-1})}
 s=act(s,'bee',{kind:'roll',die:'normal'})
 expect(s.riders.map(r=>r.finish)).toEqual([1,null,2])
 expect(s.history.at(-1)?.effects.map(e=>e.seat)).toEqual(['ada','cam'])
 expect(s.phase).toBe('roll')
 s={...s,lap:raceRules.laps,cursor:0,riders:s.riders.map((r,i)=>i===1?{...r,pos:raceRules.finish-4}:r)}
 s=act(s,'bee',{kind:'roll',die:'normal'})
 expect(s.phase).toBe('done')
 expect(raceView(s,'bee').ranks).toEqual(['ada','cam','bee'])
})

test('seeded bot completes a race through the same legal projected commands or timed defaults',()=>{
 let s=raceStart(seats,814,0)
 for(let i=0;i<900&&s.phase!=='done';i++){
  const seat=s.phase==='draft'?s.seats.find((_,idx)=>s.rules[idx]===null)??'':s.phase==='reply'?s.seats[s.offer!.to]:s.seats[s.turn]
  const action=raceBot(raceView(s,seat),seat,123,'normal')
  s=(action?raceAct(s,seat,action,s.opened+1):null)??raceTick(s,s.deadline!)
 }
 expect(s.phase).toBe('done')
 expect(raceView(s,'ada').ranks).toHaveLength(3)
})

test('podium and full-table adjustments are fictional and do not alter race position',()=>{
 expect(Array.from({length:12},(_,n)=>racePieces(n,12))).toEqual([3,2,1,0,0,0,0,0,0,-1,-3,-5])
 expect(Array.from({length:6},(_,n)=>racePieces(n,6))).toEqual([3,2,1,0,0,0])
})
