import {describe,expect,it} from 'vitest'
import {gemAct,gemBot,gemMarketDeck,gemSettle,gemStart,gemTick,gemView,gemRank,type GemMarketState} from '../src/gem-market'

const seats=['a','b','c']
const newMatch=()=>gemStart(seats,3000,100,78)
const act=(s:GemMarketState,i:number,action:Parameters<typeof gemAct>[2])=>gemAct(s,s.seats[i],action,101)!
function trade(){
 let s=newMatch()
 for(const [i,amount] of [2,1,0].entries())s=act(s,i,{type:'bid',amount})
 for(let i=0;i<3;i++)s=act(s,i,{type:'inspect'})
 return s
}

describe('Gem Black Market',()=>{
 it('has the exact distinct thirteen physical cards and seals undealt inventory',()=>{
  expect(gemMarketDeck.map(c=>[c.kind,c.value])).toEqual([['diamond',5],['diamond',6],['gold',4],['gold',5],['silver',2],['silver',3],['silver',4],['bronze',1],['bronze',1],['bronze',2],['bronze',2],['bomb',-6],['bomb',-4]])
  const s=trade()
  expect(s.table).toHaveLength(7);expect(s.reserve).toHaveLength(6)
  expect(new Set([...s.table,...s.reserve]).size).toBe(13)
  expect(gemView(s,null)).not.toHaveProperty('reserve')
 })
 it('seals amounts, invites only highest ties back, charges winner only',()=>{
  let s=newMatch()
  s=act(s,0,{type:'bid',amount:2});s=act(s,1,{type:'bid',amount:2});s=act(s,2,{type:'bid',amount:1})
  expect(s.phase).toBe('auction');expect(gemView(s,'c').mine?.canBid).toBe(false)
  expect(gemAct(s,'c',{type:'bid',amount:3},102)).toBeNull()
  expect(gemView(s,'b').mine?.bid).toBeNull()
  s=act(s,0,{type:'bid',amount:3});expect(gemView(s,'b')).not.toHaveProperty('bids')
  s=act(s,1,{type:'bid',amount:2})
  expect(s.leader).toBe(0);expect(s.pieces).toEqual([0,3,3])
  expect(gemView(s,'c').auctionReceipt).toEqual({seat:'a',bid:3,priority:false})
 })
 it('ends an abandoned all-tie auction at bounded lottery priority',()=>{
  let s=newMatch()
  for(let i=0;i<3;i++)s=gemTick(s,s.deadline!)!
  expect(s.phase).toBe('briefing');expect(s.leader).toBe(s.base[0]);expect(s.pieces).toEqual([3,3,3])
  expect(gemView(s,'a').auctionReceipt?.priority).toBe(true)
 })
 it('takes the full forward and reverse path and conserves every card',()=>{
  let s=trade();const indices:number[]=[]
  const ordered=s.order
  for(let k=0;k<6;k++){
   const i=s.order[s.pass?s.seats.length-1-s.turn:s.turn]
   indices.push(i);expect(gemAct(s,seats[(i+1)%3],{type:'swap',slot:i},102)).toBeNull()
   s=act(s,i,{type:'swap',slot:(i+1)%3})
   expect(new Set([...s.table,...s.reserve]).size).toBe(13)
  }
  expect(indices).toEqual([...ordered,...ordered.slice().reverse()])
  expect(s.phase).toBe('review')
  expect(gemView(s,null).reveal?.table).toHaveLength(7)
 })
 it('awards the former holder only when another seat pulls a bomb; cannot dump it into the market',()=>{
  let s:GemMarketState={...trade(),table:[0,11,2,3,4,5,6],reserve:[1,7,8,9,10,12]}
  expect(gemView(s,'a').mine?.card).toBe(0)
  s=act(s,0,{type:'swap',slot:1})
  expect(s.bonus).toEqual([0,3,0]);expect(gemView(s,'c').scores).toEqual([0,0,0]);expect(gemView(s,'b').mine?.bonus).toBe(3)
  expect(gemView(s,'a').mine?.receipt?.card).toBe(11)
  expect(gemView(s,'b').mine?.receipt).toBeNull()
  const bombTurn={...s,order:[0,1,2],turn:0}
  expect(gemAct(bombTurn,'a',{type:'swap',slot:3},102)).toBeNull()
  expect(gemAct(bombTurn,'a',{type:'swap',slot:6},102)).toBeNull()
  expect(act(bombTurn,0,{type:'swap',slot:2}).bonus).toEqual([0,3,0])
 })
 it('paid peek is private, conserved as a dated receipt and once per entire match',()=>{
  let s=trade()
  s=act(s,0,{type:'peek',slot:3})
  expect(s.pieces[0]).toBe(0);expect(gemView(s,'a').mine?.peek).toEqual({round:1,slot:3,card:s.table[3]})
  expect(gemView(s,'b').mine?.peek).toBeNull()
  expect(gemAct(s,'a',{type:'peek',slot:4},102)).toBeNull()
  expect(gemAct(s,'b',{type:'peek',slot:3},102)).toBeNull()
  expect(gemView(s,null).mine).toBeNull()
 })
 it('allows a deduction to follow only its known card through public swaps',()=>{
  const initial=trade(),table=[0,1,2,8,5,6,11],visible=table[3]
  const briefing={...initial,phase:'briefing' as const,inspected:[false,false,false],table,order:[1,2,0],
   knowledge:seats.map((_,i)=>table.map((id,j)=>i===j?id:null))}
  let s=act(briefing,0,{type:'peek',slot:3})
  for(let i=0;i<3;i++)s=act(s,i,{type:'inspect'})
  // A non-bomb actor takes the inspected buyer card while a different seat watches.
  expect(gemView(s,'a').mine?.known[3]).toBe(visible)
  s=act(s,1,{type:'swap',slot:3})
  expect(gemView(s,'a').mine?.known[1]).toBe(visible)
  expect(gemView(s,'a').mine?.known[3]).toBeNull()
  expect(gemView(s,'b').mine?.known[3]).toBe(1)
  expect(gemView(s,'c').mine?.known[1]).toBeNull()
 })
 it('reveals true buyer multiplicity, both bomb charges and priority fallback',()=>{
  const s=trade()
  expect(gemSettle({...s,table:[4,12,0,5,6,1,11]})).toMatchObject({buyerCounts:{silver:2,diamond:1},nextLeader:1,lines:[{sale:4,diamondPiece:0},{sale:-4,diamondPiece:0},{sale:5,diamondPiece:1}]})
  expect(gemSettle({...s,table:[11,12,0,5,6,1,4]}).nextLeader).toBe(0)
  expect(gemSettle({...s,table:[0,1,4,5,6,11,12],leader:2}).nextLeader).toBe(2)
 })
 it('keeps the incoming link hidden, then multiplies signed totals and ranks by rule',()=>{
  const s=trade(), outgoing=s.links[0]
  expect(gemView(s,'a').mine?.helps).toBe(seats[outgoing])
  expect(gemView(s,'a')).not.toHaveProperty('links')
  expect(gemView(s,'b').final).toBeNull()
  const example={...s,links:[1,2,0],scores:[-2,-3,3],order:[0,1,2],pass:1 as const}
  expect(gemView(example,'a').mine?.helps).toBe('b')
  const result=gemRank(example)
  expect(result.find(row=>row.seat==='a')?.buddy).toBe('c')
  expect(result.map(r=>[r.seat,r.buddy,r.total])).toEqual([['b','a',6],['a','c',-6],['c','b',-9]])
  expect(gemRank({...s,links:[1,2,0],scores:[0,2,0],order:[0,1,2],pass:1}).map(r=>r.seat)).toEqual(['b','c','a'])
 })
 it('records exactly the reward thresholds and does not leak the link before valuation',()=>{
  const s=trade()
  const ranks=gemRank({...s,links:[1,2,0],scores:[3,3,4]})
  expect(ranks.map(row=>[row.total,row.award])).toEqual([[12,2],[12,2],[9,1]])
  expect(gemRank({...s,links:[1,2,0],scores:[0,5,-3]}).map(row=>[row.total,row.award])).toEqual([[0,0],[0,0],[-15,0]])
 })
 it.each([3,5,9])('finishes exactly three rounds with %i seats by projections and bounded fallback',n=>{
  const ids=Array.from({length:n},(_,i)=>String(i));let s=gemStart(ids,1000,100,99)
  for(let i=0;i<140&&s.phase!=='finished';i++){
   const actor=ids.find(id=>gemBot(gemView(s,id),id,'hard',90)!==null)
   const prior=s
   s=actor&&i%3?gemAct(s,actor,gemBot(gemView(s,actor),actor,'hard',90)!,s.deadline!-1)!:gemTick(s,s.deadline!)!
   expect(s,prior.phase).toBeTruthy()
  }
  expect(s.phase).toBe('finished');expect(s.history).toHaveLength(3)
  expect(s.history.every(r=>r.swaps.length===n*2)).toBe(true)
  expect(gemView(s,null).final?.map(r=>r.seat).sort()).toEqual(ids)
 })
})
