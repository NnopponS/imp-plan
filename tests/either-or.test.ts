import {expect,test} from 'vitest'
import {eitherStart,eitherApply,eitherTick,eitherView,type EitherAction,type EitherState} from '../src/either-or'
import {countRectangles} from '../src/puzzles'
import {park,parkCells,parkTiles} from '../src/either-or-grass'
import {memoryDuelPack} from '../src/memory-duel'

const seats=['A','B','C','D']
const start=()=>eitherStart(seats,123,1000,10000)
const clock=(s:EitherState)=>eitherTick(s,s.deadline!)
const move=(s:EitherState,i:number,a:EitherAction,at=s.opened+5)=>eitherApply(s,seats[i],a,at)!
function settleChoice(s:EitherState, ballots=[0,0,0,0]){
 for(const [i,pick] of ballots.entries())s=eitherApply(s,seats[i],{kind:'vote',option:pick as 0|1},s.opened+1)??s
 return clock(s)
}
test('sealed decisions stay seat-private and advance in actual episode order',()=>{
 let s=start()
 s=move(s,0,{kind:'vote',option:0})
 expect(eitherView(s,'A',1005).ownVote).toBe(0)
 expect(eitherView(s,'B',1005).ownVote).toBeNull()
 expect(JSON.stringify(eitherView(s,'B',1005))).not.toContain('"votes"')
 expect(eitherApply(s,'A',{kind:'vote',option:1},1010)).toBeNull()
 s=settleChoice(s,[0,1,1,0])
 expect(s.phase).toBe('cubes')
 const q=eitherView(s,'A',s.opened).puzzle!
 const right=q.values.reduce((a,b)=>a+b,0)
 const at=s.opened+5
 s=move(s,2,{kind:'answer',total:right+1},at)
 expect(eitherApply(s,'C',{kind:'answer',total:right},at+19999)).toBeNull()
 expect(eitherView(s,'B',at).cooldown).toBeNull()
 s=move(s,0,{kind:'answer',total:right},at+2)
 s=move(s,1,{kind:'answer',total:right},at+3)
 s=move(s,2,{kind:'answer',total:right},at+20000)
 expect(s.priority).toEqual([0,1,2,3])
 s=clock(s)
 expect(s.choice).toBe(2)
 s=settleChoice(s,[0,0,0,1])
 expect(s.phase).toBe('rectangles')
 expect(s.teams.map(t=>t.members)).toEqual([[0,1,2],[3]])
})
test('rectangle buzzer binds to player, wrong locks the whole team, and score preserves penalties',()=>{
 let s=settleChoice(clock(clock(settleChoice(start()))),[0,0,0,1])
 let q=eitherView(s,'A',s.opened).puzzle!
 const at=s.opened+1
 s=move(s,0,{kind:'buzz'},at)
 expect(eitherApply(s,'B',{kind:'answer',total:0},at+1)).toBeNull()
 s=move(s,0,{kind:'answer',total:-1},at+1)??move(s,0,{kind:'answer',total:0},at+1)
 expect(eitherApply(s,'B',{kind:'buzz'},at+2)).toBeNull()
 for(let z=0;z<2;z++){
  q=eitherView(s,'D',s.opened).puzzle!
  s=move(s,3,{kind:'buzz'},s.opened+4)
  s=move(s,3,{kind:'answer',total:countRectangles(q.values,q.rows,q.cols,q.target)},s.opened+5)
  s=clock(s)
 }
 expect(s.choice).toBe(3)
 s=settleChoice(s,[1,0,0,1])
 expect(s.points).toEqual([0,-2,-2,6])
 expect(s.choice).toBe(4)
})
test('the authored 114-cell park uses real footprints, rejects flips and overlap',()=>{
 expect(park.filter(Boolean)).toHaveLength(114)
 expect(parkTiles.map(t=>t.length)).toEqual([3,4,6,7,9,11,13])
 expect(parkCells(0,4,20,false)).toEqual([])
 expect(parkCells(0,0,20,false)).toHaveLength(3)
 expect(parkCells(0,0,0,false)).toEqual([])
})
test('a full table reaches all ten decisions and a Memory Poker result, never auto-chooses an unseen vote',()=>{
 let s=start();const choices:number[]=[];const phases=new Set<string>()
 for(let i=0;i<240&&s.phase!=='done';i++){
  phases.add(s.phase)
  if(s.phase==='choice'){choices.push(s.choice);s=settleChoice(s,s.choice===10?[1,1,1,1]:[1,1,1,1]);continue}
  if(s.phase==='poker'&&s.duel?.phase==='select'){
   const [one,two]=s.duel.seats.map(id=>seats.indexOf(id))
   const publicView=eitherView(s,'NOT_A_SEAT',s.opened)
   expect(publicView.duel!.cards.every(v=>v===null)).toBe(true)
   s=move(s,one,{kind:'hand',code:memoryDuelPack([1,2])!})
   expect(eitherView(s,seats[two],s.opened).duel!.ownPicks).toBeNull()
   s=move(s,two,{kind:'hand',code:memoryDuelPack([3,4])!},s.opened+500)
  }
  if(s.phase!=='done')s=clock(s)
 }
 expect(choices).toEqual([1,2,3,4,5,6,7,8,9,10])
 expect([...phases]).toEqual(expect.arrayContaining(['cubes','rectangles','draft','markers','grass','poker']))
 expect(s.phase).toBe('done')
 expect(eitherView(s,'A',s.opened).standings.map(r=>r.place)).toEqual([1,2,3,4])
})

test('sixteen-seat thresholds distinguish a tie from a public majority; Decision 5 intel remains private',()=>{
 const ids=Array.from({length:16},(_,i)=>'P'+i)
 const perform=(choice:number,ones:number)=>{
  let s={...eitherStart(ids,1,1000,10000),choice}
  for(const [i,id] of ids.entries())s=eitherApply(s,id,{kind:'vote',option:i<16-ones?0:1},s.opened+1)!
  return s
 }
 expect(perform(4,8).seal).toBe(false)
 const publicWin=perform(4,7)
 expect(publicWin.seal).toBe(true)
 expect(publicWin.points.filter(p=>p===5)).toHaveLength(7)
 const intel=clock(perform(5,1))
 expect(eitherView(intel,'P15',intel.opened).privateInfo).toHaveLength(3)
 expect(eitherView(intel,'P14',intel.opened).privateInfo).toBeNull()
 expect(eitherView(intel,'',intel.opened).privateInfo).toBeNull()
 expect(perform(9,9).pieces.every(n=>n===1)).toBe(true)
 const pool=perform(9,8)
 expect(pool.pieces.filter(n=>n===0)).toHaveLength(8)
 expect(pool.outCount).toBe(1)
 expect(perform(10,8).run?.mode).toBe('nomination')
 expect(perform(10,9).run?.mode).toBe('staircase')
 expect(clock({...eitherStart(ids,1,1000,10000),choice:10}).run?.mode).toBe('staircase')
})

test('a deterministic candidate climbs and newly displaced seats do not duplicate',()=>{
 const inputs=[...Array.from({length:16},(_,i)=>i),16,17,18]
 const startFrom={...eitherStart(seats,123,1000,10000,()=>0),choice:10}
 let s=settleChoice(startFrom,[1,1,1,1])
 expect(s.phase).toBe('poker')
 expect(s.duel?.deal.board).toEqual(inputs.slice(0,16))
 expect(eitherView(s,'A',s.opened).duel!.cards.every(v=>v===null)).toBe(true)
 expect(eitherView(s,'C',s.opened).duel!.cards).toEqual(inputs.slice(0,16))
 expect(eitherView(s,'C',s.deadline!).duel!.cards.every(v=>v===null)).toBe(true)
 s=clock(s)
 expect(s.duel?.phase).toBe('select')
 // Both pairs share four cards; only the first hand makes a diamond flush.
 s=move(s,2,{kind:'hand',code:memoryDuelPack([14,15])!})
 s=move(s,1,{kind:'hand',code:memoryDuelPack([12,15])!})
 expect(s.duel?.result?.winner).toBe('C')
 s=clock(s)
 expect(s.run?.order).toEqual([0,2,1,3])
 expect(s.run?.pending).toEqual([3,1])
 expect(s.run?.seen).toEqual([2,3,1])
})
