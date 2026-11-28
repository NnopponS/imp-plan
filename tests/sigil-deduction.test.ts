import {expect,test} from 'vitest'
import {sigilAdjacent,sigilApply,sigilBot,sigilDeal,sigilRules,sigilStart,sigilTick,sigilView,type SigilAction,type SigilState} from '../src/sigil-deduction'
const fixture=Array.from({length:6},()=>[0,5,11])
const start=(seed=0)=>sigilStart(['a','b','c'],seed,10,100,fixture)
const pass={kind:'pass'} as const
const nomination=(tile:number)=>({kind:'nominate',tile}) as const
const apply=(g:SigilState,id:string,a:SigilAction,now=12)=>{
 const next=sigilApply(g,id,a,now)
 expect(next).not.toBeNull()
 return next!
}
const finishResearch=(g:SigilState)=>apply(apply(apply(g,'a',pass),'b',pass),'c',pass)
test('every deterministic archive has three Echo folios; adjacency does not wrap between rows',()=>{
 expect(sigilDeal(() =>0)).toHaveLength(6)
 expect(sigilDeal(() =>0).every(e=>e.length===3&&new Set(e).size===e.length)).toBe(true)
 expect(sigilStart(['a','b','c'],44,10,100)).toEqual(sigilStart(['a','b','c'],44,10,100))
 expect(sigilAdjacent(0,4)).toBe(true)
 expect(sigilAdjacent(2,3)).toBe(true)
 expect(sigilAdjacent(3,4)).toBe(false)
 expect(sigilAdjacent(4,4)).toBe(false)
})
test('sealed information purchases, clockwise survey, and private observation follow the actual folios after exchange',()=>{
 let g=start()
 const before=sigilView(g,'b')
 g=apply(g,'a',{kind:'inspect',tile:0})
 expect(sigilView(g,'b')).toEqual(before)
 expect(sigilApply(g,'a',pass,12)).toBeNull()
 g=apply(g,'c',{kind:'exchange',first:0,second:8}) // Arrival order differs from priority.
 expect(sigilView(g,'b')).toEqual(before)
 g=apply(g,'b',{kind:'survey',first:0,second:1})
 const a=sigilView(g,'a'),b=sigilView(g,'b')
 expect(a.phase).toBe('nominate')
 expect(a.mine?.notes).toEqual([{tile:8,glyph:'echo'}])
 expect(b.mine?.notes).toEqual([])
 expect(a.surveys).toEqual([{id:'b',tiles:[8,1],echoes:1}])
 expect(a.exchanges).toEqual([{id:'c',first:0,second:8}])
 expect(a.scores.map(s=>s.influence)).toEqual([15,15,14])
 expect(JSON.stringify(b)).not.toMatch(/"deck"|"mapping"|"deal"|"notes":\[\{/)
})
test('bounds and credits are validated before actions; public survey must touch two adjacent distinct slots',()=>{
 const g=start()
 for(const a of [{kind:'inspect',tile:12},{kind:'exchange',first:3,second:3},{kind:'survey',first:3,second:4},{kind:'survey',first:1.5,second:5}] as const)
  expect(sigilApply(g,'a',a,12)).toBeNull()
 expect(sigilApply({...g,influence:[0,16,16]},'a',{kind:'inspect',tile:1},12)).toBeNull()
 expect(sigilApply(g,'ghost',pass,12)).toBeNull()
 expect(sigilApply(g,'a',pass,110)).toBeNull()
 expect(sigilApply(g,'a',nomination(1),12)).toBeNull()
})
test('duplicate nominations score each seat independently and only nominated glyphs are shared',()=>{
 let g=finishResearch(start())
 const before=sigilView(g,'b')
 g=apply(g,'a',nomination(1))
 expect(sigilView(g,'b')).toEqual(before)
 g=apply(g,'b',nomination(1))
 expect(sigilApply(g,'b',nomination(3),12)).toBeNull()
 g=apply(g,'c',nomination(5))
 const v=sigilView(g)
 expect(v.reveal?.tiles).toEqual([{tile:1,glyph:'crest'},{tile:5,glyph:'echo'}])
 expect(v.scores.map(s=>[s.influence,s.suspicion])).toEqual([[18,0],[18,0],[16,1]])
 expect(v.reveal?.seats.map(r=>r.tile)).toEqual([1,1,5])
 expect(v.scores).toHaveLength(3)
})
test('timeouts pass then abstain; six rounds, new boards and rotating priority never remove players',()=>{
 let g=start()
 for(let round=1;round<=6;round++){
  expect(g.round).toBe(round)
  expect(sigilView(g).opener).toBe(g.seats[(round-1)%3])
  if(g.phase.kind!=='research')throw Error('Expected research')
  const deadline=g.phase.deadline
  g=sigilTick(g,deadline+50)
  if(g.phase.kind!=='nominate')throw Error('Expected nominations')
  expect(g.phase.deadline).toBe(deadline+150)
  g=sigilTick(g,g.phase.deadline)
  expect(sigilView(g).reveal?.tiles).toEqual([])
  expect(sigilView(g).scores.every(s=>s.suspicion===round)).toBe(true)
  if(g.phase.kind==='review')g=sigilTick(g,g.phase.nextAt)
 }
 expect(g.phase.kind).toBe('finished')
 expect(sigilView(g).standings.map(s=>s.rank)).toEqual([1,1,1])
})
test('bot can infer an unlabeled safe pair from public aggregate evidence without seeing the deal',()=>{
 let g=start()
 g=apply(g,'a',{kind:'survey',first:1,second:2})
 g=apply(g,'b',{kind:'inspect',tile:5})
 g=apply(g,'c',pass)
 expect(sigilBot(sigilView(g),'b',14,'hard')).toBeNull()
 const next=sigilBot(sigilView(g,'b'),'b',14,'hard')
 expect(next?.kind).toBe('nominate')
 if(next?.kind==='nominate')expect([1,2]).toContain(next.tile)
})
test('supports a complete 16-player table and keeps all 16 ranked after six rounds',()=>{
 const ids=Array.from({length:16},(_,i)=>String(i))
 let g=sigilStart(ids,17,0,90_000)
 for(let n=1;n<=6;n++){
  for(const id of ids)g=apply(g,id,pass)
  for(const [i,id] of ids.entries())g=apply(g,id,nomination(i%sigilRules.tiles))
  if(n<6)g=apply(g,ids[0],{kind:'next'})
 }
 expect(sigilView(g).standings).toHaveLength(16)
 expect(()=>sigilStart(ids.slice(0,2),19,0,90_000)).toThrow()
 expect(()=>sigilStart([...ids,'x'],19,0,90_000)).toThrow()
})
