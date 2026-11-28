import {expect,test} from 'vitest'
import {sniperApply,sniperBot,sniperCompare,sniperDeck,sniperHand,sniperStart,sniperStepMax,sniperTick,sniperView,type SniperAction,type SniperDeal,type SniperState} from '../src/sniper-holdem'

const hands=[[8,8],[7,3],[9,1]] as const
const community=[7,5,6,4] as const
const sample:SniperDeal=Array.from({length:8},()=>({hands,community}))
const open=()=>sniperStart(['a','b','c'],0,10,100,sample)
const act=(g:SniperState,id:string,a:SniperAction,now=12)=>{
 const next=sniperApply(g,id,a,now)
 expect(next).not.toBeNull()
 return next!
}
const check={kind:'check'} as const
const pass={kind:'pass'} as const
const go=(g:SniperState,action:SniperAction,now=12)=>{
 if(!('actor' in g.phase))throw Error('No actor')
 return act(g,g.seats[g.phase.actor],action,now)
}
const checkThrough=(g:SniperState)=>{while(g.phase.kind==='bet')g=go(g,check);return g}
test('standard 40-card numbered deck, 7 hand classes and six-to-five optimization',()=>{
 const deck=sniperDeck(n=>n-1)
 expect(deck).toHaveLength(40)
 for(let n=1;n<=10;n++)expect(deck.filter(d=>d===n)).toHaveLength(4)
 expect([
  [10,8,5,4,2],[8,8,6,4,3],[8,8,6,6,3],[6,6,6,8,3],[4,5,6,7,8],[4,4,4,8,8],[6,6,6,6,10]
 ].map(cards=>sniperHand(cards).category)).toEqual([0,1,2,3,4,5,6])
 expect(sniperHand([4,5,6,7,8,9])).toMatchObject({category:4,rank:9})
 expect(sniperHand([4,4,4,8,8,1])).toMatchObject({category:5,rank:4})
 expect(sniperHand([3,3,7,7,9,1])).toMatchObject({category:2,rank:7})
 expect(sniperHand([10,2,3,4,5,8])).toMatchObject({category:0,rank:10})
 expect(sniperCompare(sniperHand([4,4,4,8,8]),[5,1],sniperHand([4,4,4,9,9]),[5,2])).toBeLessThan(0)
})
test('two waves, raise reopens earlier check, cap cannot be bypassed, only own pair is visible',()=>{
 let g=open()
 expect(sniperView(g,'a').community).toEqual([7,5])
 expect(sniperView(g,'a').mine?.cards).toEqual([8,8])
 expect(sniperView(g).mine).toBeNull()
 expect(JSON.stringify(sniperView(g,'b'))).not.toMatch(/"deal"|"hands"|"seed"/)
 expect(sniperApply(g,'b',check,12)).toBeNull()
 g=go(g,check)
 g=go(g,{kind:'bet',to:1})
 expect(sniperView(g,'c').legal).toMatchObject({call:1,bet:[2,3]})
 g=go(g,{kind:'bet',to:3})
 expect(sniperView(g,'a').legal).toMatchObject({call:3,bet:null})
 expect(sniperApply(g,'a',{kind:'bet',to:4},12)).toBeNull()
 g=go(go(g,{kind:'call'}),{kind:'call'})
 expect(sniperView(g,'a').community).toEqual(community)
 expect(g.pot).toBe(12)
 expect(g.stacks).toEqual([16,16,16])
 expect(g.phase).toMatchObject({kind:'bet',street:1})
})
test('active opponent declaration demotes matching entire hand and private cards become visible only at showdown',()=>{
 let g=checkThrough(open())
 expect(g.phase).toMatchObject({kind:'snipe',actor:0})
 g=go(g,pass)
 g=go(g,{kind:'snipe',category:4,rank:8})
 expect(sniperView(g,'c').calls).toEqual([{id:'b',category:4,rank:8}])
 expect(sniperView(g,'c').reveal).toBeNull()
 g=go(g,pass)
 expect(sniperView(g).reveal?.rows).toEqual([
  expect.objectContaining({id:'a',hit:true}),
  expect.objectContaining({id:'b',hit:false}),
  expect.objectContaining({id:'c',hit:false})
 ])
 expect(sniperView(g).reveal?.winners).toEqual(['b'])
 expect(g.stacks).toEqual([19,22,19])
})
test('own declarations do not hit self, but both live opponents calling exact matching hands share when all sniped',()=>{
 let g=checkThrough(open())
 g=go(go(go(g,{kind:'snipe',category:4,rank:8}),pass),pass)
 expect(sniperView(g).reveal?.winners).toEqual(['a'])
 const paired:SniperDeal=Array.from({length:8},()=>({hands:[[8,8],[8,1]],community}))
 g=checkThrough(sniperStart(['a','b'],0,10,100,paired))
 g=go(go(g,{kind:'snipe',category:4,rank:8}),{kind:'snipe',category:4,rank:8})
 expect(sniperView(g).reveal).toMatchObject({allHit:true,winners:['a','b']})
 expect(g.stacks).toEqual([20,20])
})
test('short cap can all-in without side pots; a zero matched stack skips second street',()=>{
 let g=open()
 g={...g,stacks:[1,19,37]}
 expect(sniperView(g,'a').legal.bet).toEqual([1,1])
 g=go(go(go(g,{kind:'bet',to:1}),{kind:'call'}),{kind:'call'})
 expect(g.phase.kind).toBe('snipe')
 expect(g.pot).toBe(6)
 expect(sniperView(g,'a').mine?.cards).toHaveLength(2)
})
test('uncontested wins never unveil private or future community cards',()=>{
 let g=go(go(open(),{kind:'bet',to:2}),{kind:'fold'})
 g=go(g,{kind:'fold'})
 const v=sniperView(g)
 expect(v.community).toEqual([7,5])
 expect(v.reveal).toMatchObject({uncontested:true,winners:['a'],pot:5})
 expect(v.reveal?.rows.every(r=>r.cards===null)).toBe(true)
 expect(g.stacks).toEqual([22,19,19])
})
test('clock advances abandoned players, match is deterministic and whole stack plus pot is conserved',()=>{
 expect(sniperStart(['a','b'],32,10,100)).toEqual(sniperStart(['a','b'],32,10,100))
 let g=open()
 expect(sniperApply(g,'a',check,110)).toBeNull()
 for(let step=0;g.phase.kind!=='finished'&&step<160;step++){
  g=sniperTick(g,'deadline' in g.phase?g.phase.deadline:g.phase.nextAt)
  expect(g.stacks.reduce((p,n)=>p+n,g.pot)).toBe(60)
 }
 expect(g.phase.kind).toBe('finished')
 expect(g.round).toBe(8)
})
test('bots choose legal actions from applicable private projections only',()=>{
 let g=open(),now=21
 expect(sniperBot(sniperView(g),'b')).toBeNull()
 for(let turns=0;turns<240&&g.phase.kind!=='finished';turns++){
  if(g.phase.kind==='review'){g=goNext(g,now+=10);continue}
  const actor=g.seats[g.phase.actor]
  const v=sniperView(g,actor),a=sniperBot(v,actor,'hard')
  expect(a).not.toBeNull()
  g=act(g,actor,a!,now+=10)
 }
 expect(g.phase.kind).toBe('finished')
})
function goNext(g:SniperState,now:number){return act(g,'a',{kind:'next'},now)}
test('long deterministic replays at 2 and 8 seats preserve chips, clock bounds, and the action-token limit',()=>{
 for(const size of [2,8])for(const seed of [4,84,400]){
  let g=sniperStart(Array.from({length:size},(_,i)=>String(i)),seed,0,50_000),now=0
  while(g.phase.kind!=='finished'&&g.step<=sniperStepMax){
   if(g.phase.kind==='review'){g=act(g,'0',{kind:'next'},++now);continue}
   const id=g.seats[g.phase.actor]
   const action=sniperBot(sniperView(g,id),id,'hard')
   expect(action,id).not.toBeNull()
   g=act(g,id,action!,++now)
   expect(Math.min(...g.stacks)).toBeGreaterThanOrEqual(0)
   expect(g.stacks.reduce((p,n)=>p+n,g.pot)).toBe(20*size)
  }
  expect(g.step).toBeLessThanOrEqual(sniperStepMax)
  expect(g.phase.kind).toBe('finished')
 }
})
test('after a delayed tick the next actor receives a full fresh turn clock',()=>{
 const g=sniperTick(open(),600)
 expect(g.phase).toMatchObject({kind:'bet',actor:1,deadline:700})
})
test('all eight players can check, call a late opener and re-raise on every street without outrunning the wire stamp',()=>{
 const seats=Array.from({length:8},(_,i)=>String(i))
 const allTrips:SniperDeal=Array.from({length:8},()=>({
  hands:[[1,2],[1,3],[2,3],[2,5],[3,5],[5,6],[6,7],[6,8]],community:[4,4,4,10],
 }))
 let g=sniperStart(seats,0,10,100,allTrips)
 for(let round=1;round<=8;round++){
  for(let street=0;street<2;street++){
   for(let i=0;i<7;i++)g=go(g,check)
   g=go(g,{kind:'bet',to:1})
   for(let i=0;i<6;i++)g=go(g,{kind:'call'})
   g=go(g,{kind:'bet',to:2})
   for(let i=0;i<7;i++)g=go(g,{kind:'call'})
  }
  for(let i=0;i<8;i++)g=go(g,{kind:'snipe',category:3,rank:4})
  expect(g.stacks).toEqual(seats.map(()=>20))
  if(round<8)g=act(g,'0',{kind:'next'})
 }
 expect(g.step).toBe(423)
 expect(g.step).toBeLessThanOrEqual(sniperStepMax)
 expect(g.phase.kind).toBe('finished')
})
