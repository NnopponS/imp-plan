import {expect,test} from 'vitest'
import {zooAct,zooBot,zooDrop,zooPattern,zooStart,zooTick,zooView} from '../src/zoo'
const seats=['A','B','C','D'], order=[0,1,2,3] as const
const goal={type:'goal',order:[0,1,2],hint:0} as const
const base=()=>seats.reduce((s,seat)=>zooAct(s,seat,goal,2)!,zooStart(seats,10,0,30_000))
const bid=(lot:0|1,amount:number,columns:readonly number[]=[0,1,2,3])=>({type:'bid',lot,amount,order,columns} as const)

test('the lower total wins; its unique high bidder drops all four in sealed order and all bid credits are spent',()=>{
 const original=base(), a=zooAct(original,'A',bid(0,4),3)!
 expect(zooView(a,'A').mine?.bid).toMatchObject({lot:0,amount:4})
 expect(zooView(a,'B').mine?.bid).toBeNull()
 expect(zooView(a,'B')).not.toHaveProperty('credits')
 expect(zooView(a,'spy')).not.toHaveProperty('goals')
 expect(zooView(a,'spy')).not.toHaveProperty('bags')
 expect(zooAct(a,'A',bid(0,2),3)).toBeNull()
 const b=zooAct(a,'B',bid(0,2),3)!, c=zooAct(b,'C',bid(1,9),3)!
 const result=zooAct(c,'D',bid(1,5),3)!
 expect(result.phase).toBe('review')
 expect(zooView(result,'B').latest).toMatchObject({totals:[6,14],lot:0,drops:[20,21,22,23]})
 expect(zooView(result,'B').latest).not.toHaveProperty('winner')
 expect(zooView(result,'C').mine?.credits).toBe(21)
 expect(zooView(result,'A').mine?.won).toBe(true)
 expect(zooView(result,'B').mine?.won).toBe(false)
 expect(result.board.slice(20,24)).toEqual(original.lots[0])
 expect(original.board.every(tile=>tile===null)).toBe(true)
})
test('equal aggregate or tied top refunds everybody and reopens the same lot only once',()=>{
 for(const bids of [[bid(0,3),bid(1,4),bid(0,2),bid(1,1)],[bid(0,3),bid(0,3),bid(1,4),bid(1,5)]]){
  const settled=seats.reduce((s,seat,i)=>zooAct(s,seat,bids[i],2)!,base())
  expect(settled.phase).toBe('review')
  expect(zooView(settled,'A').mine?.credits).toBe(30)
  expect(zooView(settled,'A').latest?.reason).toMatch(/tie/)
  const rem=zooTick(settled,settled.deadline!)
  expect(rem).toMatchObject({phase:'bid',round:1,attempt:2,lots:base().lots})
  const twice=seats.reduce((s,seat,i)=>zooAct(s,seat,bids[i],s.deadline!-1)!,rem)
  expect(zooTick(twice,twice.deadline!)).toMatchObject({round:2,attempt:1})
 }
})
test('gravity rejects a sixth animal and pattern direction never double-counts a segment',()=>{
 const empty=base().board, drops=zooDrop(empty,[0,1,2,3],order,[2,2,2,2])!
 expect(drops.cells).toEqual([22,17,12,7])
 expect(zooDrop(drops.board,[0,1,2,3],order,[2])).toMatchObject({cells:[2]})
 expect(zooDrop(drops.board,[0,1,2,3],order,[2,2])).toBeNull()
 const mixed=empty.map((_,i)=>({6:0,7:1,8:0,11:0,12:0,13:0,17:1,22:0} as Record<number,0|1>)[i]??null)
 expect(zooPattern(mixed,[0,1,0])).toContainEqual([6,7,8])
 expect(zooPattern(mixed,[0,1,0]).filter(l=>l[0]===6&&l[2]===8)).toHaveLength(1)
 expect(zooPattern(mixed,[0,1,0])).toContainEqual([12,17,22])
})
test('bots finish a full five-round table using only their own view and show ranked goals at the end',()=>{
 let s=zooStart(seats,2468,0,10_000)
 for(let i=0;i<150&&s.phase!=='finished';i++){
  const actions=seats.map((seat,index)=>zooBot(zooView(s,seat),seat,index+1,'hard'))
  const actor=actions.findIndex(Boolean)
  s=actor<0?zooTick(s,s.deadline!):zooAct(s,seats[actor],actions[actor]!,s.deadline!-1)!
 }
 expect(s.phase).toBe('finished')
 const v=zooView(s,'A')
 expect(v.results).toHaveLength(4)
 expect(v.board.filter(tile=>tile!==null).length).toBeGreaterThanOrEqual(4)
 expect(v.results?.every(row=>row.score===row.lines.length*(row.doubled?2:1))).toBe(true)
})

test('a shared four-tile placement can serve multiple different trails; selected objectives remain hidden until scoring',()=>{
 const startGoals=zooStart(seats,3,0,10_000)
 const first=zooAct(startGoals,'A',goal,1)!
 expect(zooView(first,'B').hints).toEqual([null,null,null,null])
 expect(zooView(first,'B').lots).toEqual([[],[]])
 const placed=zooDrop(base().board,[0,1,2,1],order,[0,1,2,3])!
 expect(zooPattern(placed.board,[0,1,2])).toEqual([[20,21,22]])
 expect(zooPattern(placed.board,[1,2,1])).toEqual([[21,22,23]])
})
