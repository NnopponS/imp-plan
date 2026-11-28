import {describe,expect,test} from 'vitest'
import {pokerApply,pokerBot,pokerCompare,pokerRank,pokerStart,pokerTick,pokerView,type PokerAction,type PokerRoll,type PokerState} from '../src/dice-poker'

const a=[2,2,2,6,6] as const,b=[3,3,3,1,1] as const, c=[1,1,2,4,6] as const
const replacement=[6,6,2,2,2] as const
const deal=Array.from({length:10},()=>[a,b,c].map(initial=>({initial,replacement})))
const init=()=>pokerStart(['a','b','c'],27,10,100,deal)
const hard= (g:PokerState,id:string,action:PokerAction,now=12)=>{
 const next=pokerApply(g,id,action,now)
 expect(next).not.toBeNull()
 return next!
}
const locks=(g:PokerState)=>g.seats.reduce((next,id,i)=>g.chips[i]>=0&&g.hands[i].status==='draw'?hard(next,id,{kind:'lock'}):next,g)
const counts=(g:PokerState)=>g.chips.reduce((sum,n)=>sum+n,g.pot)

describe('dice rank',()=>{
 const examples:PokerRoll[]=[[6,4,3,2,1],[3,3,1,5,6],[6,3,3,5,5],[2,2,2,3,5],[4,5,3,2,1],[3,1,3,1,3],[6,2,2,2,2],[4,4,4,4,4]]
 test('all eight classes are in ascending order and input positions do not matter',()=>{
  expect(examples.map(d=>pokerRank(d).category)).toEqual([0,1,2,3,4,5,6,7])
  for(const [i,d] of examples.entries()){
   expect(pokerRank([...d].reverse() as unknown as PokerRoll)).toEqual(pokerRank(d))
   if(i)expect(pokerCompare(d,examples[i-1])).toBeGreaterThan(0)
  }
 })
 test('repeats precede kickers; straights and exact ties are ranked correctly',()=>{
  expect(pokerCompare(a,b)).toBeLessThan(0)
  expect(pokerCompare([5,5,1,1,2],[4,4,3,3,6])).toBeGreaterThan(0)
  expect(pokerCompare([3,3,1,6,4],[3,3,4,5,2])).toBeGreaterThan(0)
  expect(pokerCompare([6,5,4,3,2],[1,2,3,4,5])).toBeGreaterThan(0)
  expect(pokerCompare(a,[6,2,6,2,2])).toBe(0)
 })
})
test('draw can replace only the requested positions once, then each seat must explicitly lock',()=>{
 const g=init()
 expect(g.chips).toEqual([19,19,19])
 expect(g.pot).toBe(3)
 for(const mask of [0,32,-2,1.5,NaN])expect(pokerApply(g,'a',{kind:'reroll',mask},12)).toBeNull()
 expect(pokerApply(g,'nobody',{kind:'lock'},12)).toBeNull()
 const next=hard(g,'a',{kind:'reroll',mask:0b10010})
 expect(next.hands[0].dice).toEqual([2,6,2,6,2])
 expect(pokerView(next,'a').legal).toEqual(['lock'])
 expect(pokerApply(next,'a',{kind:'reroll',mask:2},12)).toBeNull()
 const locked=hard(next,'a',{kind:'lock'})
 expect(pokerApply(locked,'a',{kind:'lock'},12)).toBeNull()
 expect(pokerApply(locked,'a',{kind:'wager'},12)).toBeNull()
})
test('hands and wagers are sealed, only contenders reveal, chips are conserved',()=>{
 const g=locks(init())
 expect(g.phase.kind).toBe('wager')
 const one=hard(g,'a',{kind:'wager'})
 expect(pokerView(g,'b').seats).toEqual(pokerView(one,'b').seats)
 expect(pokerView(one,'b').mine?.dice).toEqual(b)
 expect(pokerView(one).mine).toBeNull()
 expect(pokerView(one,'a').mine?.choice).toBe('wager')
 expect(JSON.stringify(pokerView(one,'b'))).not.toMatch(/replacement|initial|deal|seed|reveal.*rows/)
 const two=hard(one,'c',{kind:'fold'})
 const end=hard(two,'b',{kind:'wager'})
 expect(end.phase.kind).toBe('review')
 expect(end.chips).toEqual([17,24,19])
 expect(counts(end)).toBe(60)
 const reveal=pokerView(end).reveal!
 expect(reveal.rows.find(r=>r.id==='c')?.dice).toBeNull()
 expect(reveal.rows.find(r=>r.id==='b')?.dice).toEqual(b)
 expect(reveal.winners).toEqual(['b'])
})
test('split pots allocate odd chips starting at the rotating opener and exact lead ties stay shared',()=>{
 const starting=pokerStart(['a','b','c'],1,10,100,deal.map(row=>[row[0],row[0],row[2]]))
 let next=locks(starting)
 next=hard(hard(hard(next,'a',{kind:'wager'}),'b',{kind:'wager'}),'c',{kind:'fold'})
 expect(next.chips).toEqual([20,21,19])
 expect(pokerView(next).reveal?.rows.map(r=>r.award)).toEqual([3,4,0])
 next=hard(next,'a',{kind:'next'})
 expect(next.opener).toBe(2)
 expect(counts(next)).toBe(60)
})
test('short stacks may play their ante, and a lone remaining solvent seat finishes early',()=>{
 const starting=init()
 let next=locks({...starting,chips:[0,57,0]})
 expect(pokerView(next,'a').legal).toEqual(['ante','fold'])
 expect(pokerApply(next,'a',{kind:'wager'},12)).toBeNull()
 const ante=hard(next,'a',{kind:'ante'})
 expect(pokerView(ante,'a').mine?.choice).toBe('ante')
 expect(pokerApply(next,'b',{kind:'ante'},12)).toBeNull()
 next=hard(hard(ante,'c',{kind:'ante'}),'b',{kind:'wager'})
 expect(next.phase.kind).toBe('finished')
 expect(next.chips).toEqual([0,60,0])
})
test('deadline locks dice, then folds; all-fold rounds refund antes, tenth finishes, and late intent is rejected',()=>{
 let g=init()
 expect(pokerApply(g,'a',{kind:'lock'},110)).toBeNull()
 for(let i=1;i<=10;i++){
  expect(g.round).toBe(i)
  expect(counts(g)).toBe(60)
  if(g.phase.kind!=='draw')throw Error('Expected draw')
  g=pokerTick(g,g.phase.deadline)
  if(g.phase.kind!=='wager')throw Error('Expected wager')
  g=pokerTick(g,g.phase.deadline)
  expect(g.chips).toEqual([20,20,20]);expect(pokerView(g).reveal?.refunded).toBe(true)
  expect(pokerView(g).reveal?.rows.every(r=>r.dice===null)).toBe(true)
  if(g.phase.kind==='review')g=pokerTick(g,g.phase.nextAt)
 }
 expect(g.phase.kind).toBe('finished')
 expect(pokerView(g).standings).toEqual([{id:'a',chips:20,rank:1},{id:'b',chips:20,rank:1},{id:'c',chips:20,rank:1}])
})
test('deterministic input, supported roster sizes, and projected bot actions only',()=>{
 expect(pokerStart(['bob','ada'],17,0,100)).toEqual(pokerStart(['bob','ada'],17,0,100))
 expect(()=>pokerStart(['a'],17,0,100)).toThrow()
 expect(()=>pokerStart(['a','a'],17,0,100)).toThrow()
 const full=pokerStart('abcdefgh'.split(''),17,0,100)
 expect(full.pot).toBe(8)
 expect(pokerBot(pokerView(full),'a')).toBeNull()
 const empty=pokerStart(['a','b'],4,10,100,Array.from({length:10},()=>[{initial:[5,5,3,4,6],replacement},{initial:b,replacement}]))
 expect(pokerBot(pokerView(empty,'a'),'a','hard')).toEqual({kind:'reroll',mask:2})
})
