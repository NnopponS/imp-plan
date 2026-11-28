import {expect,test} from 'vitest'
import {marketStart,marketApply,marketAdvance,marketView,marketBot,marketCashAfter,marketCandidates,marketPrice,marketRules,marketRounds} from '../src/mystery-market'

const seats=['a','b']
const initial=()=>marketStart(seats,0,1000,98236)
const order=(a=0,b=0,c=0,d=0,e=0)=>({kind:'lock',orders:[a,b,c,d,e]} as const)
test('lists five opening-10 fictional stocks with reproducible three-transition sample tape and valid hypotheses',()=>{
 const a=initial(),b=initial(),v=marketView(a,'a')
 expect(a).toEqual(b)
 expect(v.prices).toEqual([10,10,10,10,10])
 expect(v.sample).toHaveLength(3)
 expect(v.mine).toMatchObject({cash:100,holdings:[0,0,0,0,0],orders:null,clue:null})
 expect(v.indicator).toBeGreaterThanOrEqual(-1)
 for(let i=0;i<5;i++)expect(marketCandidates(v,i)).toContain(a.rules[i])
 expect(JSON.stringify(v)).not.toMatch(/"rules"|"indicators"|"seed"|"portfolios"/)
 expect(marketView(a,'spectator').mine).toBeNull()
 expect(()=>marketStart(['a'],0,1000,0)).toThrow()
 expect(()=>marketStart(['a','a'],0,1000,0)).toThrow()
 expect(()=>marketStart(Array.from({length:17},(_,i)=>String(i)),0,1000,1)).toThrow()
 expect(marketStart(Array.from({length:16},(_,i)=>String(i)),0,1000,1).seats).toHaveLength(16)
})
test('buying a dossier charges only its seat, reveals the actual rule, rejects repeats and changes affordability',()=>{
 const s=initial(), before=marketView(s,'b')
 const next=marketApply(s,'a',{kind:'clue',stock:1},10)!
 expect(marketView(next,'a').mine).toMatchObject({cash:95,clue:{stock:1,rule:s.rules[1]}})
 expect(marketView(next,'b')).toEqual(before)
 expect(marketApply(next,'a',{kind:'clue',stock:0},11)).toBeNull()
 expect(marketApply(next,'a',order(5,5),11)).toBeNull()
 expect(marketApply(next,'b',order(5,5),11)).not.toBeNull()
})
test('locks atomically at opening prices and clears identically regardless of seat submission order',()=>{
 const s=initial()
 const p=marketApply(s,'a',order(0,1,0,2,1),10)!
 expect(marketView(p,'b')).toEqual(marketView(s,'b'))
 expect(marketView(p,'a').mine).toMatchObject({cash:100,orders:[0,1,0,2,1]})
 expect(marketApply(p,'a',order(),20)).toBeNull()
 expect(marketApply(p,'b',order(-1),20)).toBeNull()
 expect(marketApply(p,'b',order(6),20)).toBeNull()
 expect(marketApply(p,'b',{kind:'lock',orders:[1,0,0,1]},20)).toBeNull()
 expect(marketApply(p,'b',order(1.5),20)).toBeNull()
 expect(marketApply(p,'b',order(),1000)).toBeNull()
 const settled=marketApply(p,'b',order(5,0,1),25)!
 const rev=marketApply(marketApply(s,'b',order(5,0,1),10)!,'a',order(0,1,0,2,1),25)!
 expect(settled).toEqual(rev)
 const guest=marketView(settled,'b')
 expect(guest).toMatchObject({phase:'review',mine:{cash:40,holdings:[5,0,1,0,0]}})
 expect(guest.history[0]).toMatchObject({net:[5,1,1,2,1],open:[10,10,10,10,10]})
 expect(guest.results).toBeNull()
 expect(marketCashAfter({cash:0,holdings:[4,0,0,0,0]},[7,1,1,1,1],[-4,5,0,0,0])).toBe(23)
})
test('expires to no-trade, bounds each price, stages disclosure and marks final holdings at the last close',()=>{
 const a=initial()
 let s=marketApply(a,'a',order(1),11)!
 for(let i=1;i<=marketRounds;i++){
  const v=marketView(s,'a')
  expect(v.round).toBe(i)
  expect(v.disclosures.filter(x=>x.family)).toHaveLength(i>=4?5:0)
  expect(v.disclosures.filter(x=>x.rule)).toHaveLength(i>=7?5:0)
  if(i>=7)expect(marketApply(s,'a',{kind:'clue',stock:0},s.opened+1)).toBeNull()
  s=marketAdvance(s,s.deadline!)
  expect(s.history).toHaveLength(i)
  expect(s.history.at(-1)!.net[0]).toBe(i===1?1:0)
  const reviewed=marketView(s,'a')
  expect(reviewed.disclosures.filter(x=>x.rule)).toHaveLength(i>=7?5:0)
  expect(reviewed.indicator).toBe(v.indicator)
  for(let j=0;j<5;j++)expect(marketCandidates(reviewed,j)).toContain(s.rules[j])
  s=marketAdvance(s,s.deadline!)
 }
 expect(s.phase).toBe('done')
 expect(marketView(s,'a').results?.find(r=>r.seat==='a')?.worth).toBe(90+s.prices[0])
 expect(marketView(s,'b').results?.find(r=>r.seat==='b')).not.toHaveProperty('holdings')
 const tick={round:7,indicator:0,previousIndicator:0,net:80,seatCount:16}
 expect(marketPrice('build',29,tick)).toBe(30)
 expect(marketPrice('crowd-inverse',1,tick)).toBe(1)
 expect(marketPrice('crowd',10,{...tick,net:16})).toBe(11)
 expect(marketPrice('crowd',10,{...tick,net:-16})).toBe(9)
 expect(Object.keys(marketRules)).toHaveLength(10)
})

test('honest bots use only projected information and submit legal trades across seeded 2–16 seat markets',()=>{
 for(const [n,seed] of [[2,0],[4,79],[16,321]]){
  const roster=Array.from({length:n},(_,i)=>'seat'+i)
  let s=marketStart(roster,0,1000,seed)
  let nonzero=false
  for(let round=1;round<=marketRounds;round++){
   for(const [i,id] of roster.entries()){
    const action=marketBot(marketView(s,id),seed^i,['easy','normal','hard'][i%3] as 'easy'|'normal'|'hard')!
    if(action.kind==='lock'&&action.orders.some(Boolean))nonzero=true
    const next=marketApply(s,id,action,s.opened+1)
    expect(next).not.toBeNull()
    s=next!
   }
   expect(s.phase).toBe('review')
   s=marketAdvance(s,s.deadline!)
  }
  expect(nonzero).toBe(true)
  expect(s.results?.slice().sort((a,b)=>b.worth-a.worth)).toEqual(s.results)
 }
})
