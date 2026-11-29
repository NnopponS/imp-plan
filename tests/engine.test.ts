import {describe,it,expect} from 'vitest'
import fc from 'fast-check'
import {start,move,view,timeout,schedule,botAction} from '../src/engine'
import {knightPrintData,knightRecordSvg} from '../src/knight-result-art'
describe('alpha games',()=>{
 it('Blind Gomoku reveals a real line of five and not earlier ownership',()=>{
  let g=start('blind',['a','b'],100,0)
  for(const i of [0,1,2,3]){
   g=move(g,'a',i,0)!
   expect(view(g,'b').board?.[i]).toBe('?')
   g=move(g,'b',15+i,0)!
  }
  g=move(g,'a',4,0)!
  expect(g.winner).toBe('a')
  expect(view(g,'b').board?.[0]).toBe('a')
 })
 it('Morris requires capture after forming a mill',()=>{
  let g=start('morris',['a','b'],100,0)
  for(const [s,i] of [['a',0],['b',3],['a',1],['b',4],['a',2]] as const) g=move(g,s,i,0)!
  expect(g.capture).toBe(true)
  expect(move(g,'a',0,0)).toBeNull()
  g=move(g,'a',3,0)!
  expect(g.board[3]).toBe('')
  expect(g.turn).toBe(1)
 })
 it('sealed bids are private, late bids invalid, ties share the prize',()=>{
  let g=start('auction',['a','b'],10,100)
  g=move(g,'a',4,101)!
  expect(view(g,'b')).not.toHaveProperty('bids')
  expect(view(g,'b').mine).toBeNull()
  expect(move(g,'b',4,110)).toBeNull()
  g=move(g,'b',4,109)!
  expect(view(g,'b').scores).toEqual([0.5,0.5])
  expect(timeout(g,115).round).toBe(2)
 })
 it('schedule gives every pair two legs and balances who starts',()=>{
  fc.assert(fc.property(fc.integer({min:2,max:16}),n=>{
   const ids=Array.from({length:n},(_,i)=>String(i))
   const games=schedule(ids)
   expect(games).toHaveLength(n*(n-1))
   expect(new Set(games.map(x=>x.join(':'))).size).toBe(games.length)
   for(const s of ids) expect(games.filter(x=>x[0]===s)).toHaveLength(n-1)
  }))
 })
})
it('Point Gomoku scores a growing line once per threshold; five is not a knockout',()=>{
 let g=start('point',['a','b'],100,0)
 for(const [i,j] of [[0,13],[1,14],[2,15],[3,16],[4,17],[5,18]]){
  g=move(g,'a',i,0)!
  g=move(g,'b',j,0)!
 }
 expect(view(g,'a').scores).toEqual([8,8])
 expect(g.done).toBe(false)
})
it('each board engine reaches a terminal state in multiple legal bot-driven matches',()=>{
 for(const game of ['blind','morris','point'] as const)for(let first=0;first<6;first++){
  let g=start(game,first%2?['b','a']:['a','b'],100,0)
  for(let i=0;i<1200&&!g.done;i++){
   const seat=g.seats[g.turn],v=view(g,seat)
   const a=i===0?v.legal[first]:botAction(v,seat,g.publicMoves)
   expect(a).not.toBeUndefined()
   const n=move(g,seat,a!,i)
   expect(n).not.toBeNull()
   g=n!
  }
  expect(g.done).toBe(true)
 }
},15000) // Exhaustive bot replays still use the 1200-turn cap above.

it('projects just one completed Knight route and its host-recorded elapsed time',()=>{
 let g=start('knight',['one','two'],180_000,7000,{size:5,seed:69})
 let at=7010
 g=move(g,'two',g.tour[1],at)!
 expect(view(g,'two').knightElapsedMs).toBeUndefined()
 for(const cell of g.tour.slice(1)){
  at+=741
  g=move(g,'one',cell,at)!
 }
 const first=view(g,'one',at+55_000)
 expect(first.knightElapsedMs).toBe(at-7000)
 expect(first.path).toEqual(g.tour)
 const other=view(g,'two',at+55_000)
 expect(other.knightElapsedMs).toBeUndefined()
 expect(other.path).toEqual(g.tour.slice(0,2))
 expect(view(g,'unseated').knightElapsedMs).toBeUndefined()
 const result=knightPrintData(first)!
 expect(result.visited).toBe(25)
 expect(result.complete).toBe(true)
 expect(result.elapsed).toBe('00:17')
 const art=knightRecordSvg(result)
 expect(art.match(/data-visit=/g)).toHaveLength(25)
 expect(art).toContain('data-visit="1" data-cell="'+g.tour[0]+'"')
 expect(art).not.toContain('unseated')
})

it('prints each seat’s highest-scoring Knight route after undo without exposing it during play',()=>{
 let g=start('knight',['Player','Rival'],180_000,5000,{size:6,closed:true})
 for(const [i,cell] of g.tour.slice(1,5).entries())g=move(g,'Player',cell,6000+i)!
 g=move(g,'Rival',g.tour[1],6500)!
 g=move(g,'Player',-1,7000)!
 g=move(g,'Player',-1,7100)!
 expect(view(g,'Player').path).toEqual(g.tour.slice(0,3))
 expect(view(g,'Player').knightResultPath).toBeUndefined()
 g=timeout(g,g.deadline)
 const projection=view(g,'Player',g.deadline+999)
 const result=knightPrintData(projection)!
 expect(projection.path).toEqual(g.tour.slice(0,3))
 expect(result.path).toEqual(g.tour.slice(0,5))
 expect(result.complete).toBe(false)
 expect(result.elapsed).toBeNull()
 expect(projection.scores).toEqual([5,2])
 expect(knightPrintData(view(g,'Rival'))?.path).toEqual(g.tour.slice(0,2))
 expect(view(g,'unseated').knightResultPath).toBeUndefined()
 expect(knightPrintData(view(g,'unseated'))).toBeNull()
 expect(knightRecordSvg(result)).not.toMatch(/00:00/)
 expect(knightPrintData({...projection,knightResultPath:[0,0]})).toBeNull()
 expect(knightPrintData({...projection,knightResultPath:[0,1]})).toBeNull()
 const rematch=start('knight',['Player','Rival'],180_000,200_000,{size:6,closed:true})
 expect(knightPrintData(view(timeout(rematch,rematch.deadline),'Player'))?.visited).toBe(1)
})

describe('pilot board and sealed-auction edge cases',()=>{
 it.each([
  ['horizontal',[105,106,107,108],109],
  ['vertical',[7,22,37,52],67],
  ['descending diagonal',[0,16,32,48],64],
  ['ascending diagonal',[60,46,32,18],4],
  ['overline',[105,106,108,109,110],107],
 ] as const)('recognizes a Blind Gomoku %s through the last stone',(_,stones,last)=>{
  const g=start('blind',['a','b'],25_000,0)
  for(const i of stones)g.board[i]='a'
  expect(move(g,'b',last,1)).toBeNull()
  expect(move(g,'a',stones[0],1)).toBeNull()
  const result=move(g,'a',last,1)!
  expect(result).toMatchObject({done:true,winner:'a'})
  expect(move(result,'b',200,2)).toBeNull()
 })
 it('does not connect Blind Gomoku across a row boundary and draws at the declared move cap',()=>{
  const edge=start('blind',['a','b'],25_000,0)
  for(const i of [12,13,14,15])edge.board[i]='a'
  expect(move(edge,'a',16,1)!.done).toBe(false)
  let g=start('blind',['a','b'],25_000,0)
  const sides=[[] as number[],[] as number[]]
  for(let row=0;row<10;row++)for(let col=0;col<10;col++)sides[(row+Math.floor(col/2))%2].push(row*15+col)
  for(let ply=0;ply<100;ply++){
   expect(g.done).toBe(false)
   g=move(g,ply%2?'b':'a',sides[ply%2][Math.floor(ply/2)],ply)!
  }
  expect(g).toMatchObject({done:true,winner:null,plies:100})
 })
 const morris=(a:number[],b:number[])=>{
  const g=start('morris',['a','b'],25_000,0)
  g.placed=[9,9]
  for(const i of a)g.board[i]='a'
  for(const i of b)g.board[i]='b'
  return g
 }
 it('protects a Morris mill while an exposed opposing stone exists, and permits capture when all are in mills',()=>{
  const protectedMill={...morris([0,1,2,9],[3,4,5,6]),capture:true}
  expect(view(protectedMill,'a').legal).toEqual([6])
  expect(move(protectedMill,'a',3,1)).toBeNull()
  expect(move(protectedMill,'b',6,1)).toBeNull()
  const allInMill={...morris([0,1,2,9],[3,4,5]),capture:true}
  expect(view(allInMill,'a').legal).toEqual([3,4,5])
  expect(move(allInMill,'a',3,1)).toMatchObject({done:true,winner:'a',capture:false})
 })
 it('allows only adjacent Morris slides with four stones and any empty destination with three',()=>{
  const four=morris([0,3,6,9],[2,5,8,14])
  expect(move(four,'a',{from:0,to:23},1)).toBeNull()
  expect(move(four,'a',{from:0,to:1},1)).not.toBeNull()
  expect(move(four,'a',{from:2,to:1},1)).toBeNull()
  const three=morris([0,3,6],[2,5,8,14])
  expect(move(three,'a',{from:0,to:23},1)).not.toBeNull()
 })
 it('ends Morris on immobility, the third repeated position, or fifty capture-free slides',()=>{
  const trapped=morris([1,3,9,14,19],[0,2,21,23])
  expect(move(trapped,'a',{from:19,to:22},1)).toMatchObject({done:true,winner:'a'})
  let repeated=morris([0,3,6,9],[2,5,8,14])
  const cycle=[{from:0,to:1},{from:5,to:4},{from:1,to:0},{from:4,to:5}]
  for(let ply=0;ply<9;ply++){
   expect(repeated.done).toBe(false)
   repeated=move(repeated,ply%2?'b':'a',cycle[ply%4],ply)!
  }
  expect(repeated).toMatchObject({done:true,winner:null})
  const quiet={...morris([0,3,6,9],[2,5,8,14]),quiet:49}
  expect(move(quiet,'a',{from:0,to:1},1)).toMatchObject({done:true,winner:null,quiet:50})
 })
 it.each(['easy','normal','hard'] as const)('completes legal Blind Gomoku and Morris matches at %s difficulty',level=>{
  for(const game of ['blind','morris'] as const){
   let g=start(game,['a','b'],25_000,0,{seed:1_713})
   for(let ply=0;ply<1200&&!g.done;ply++){
    const seat=g.seats[g.turn],v=view(g,seat)
    const action=botAction(v,seat,g.publicMoves,83,level)
    expect(action,game+' '+level).not.toBeUndefined()
    const next=move(g,seat,action!,ply)
    expect(next,game+' '+level).not.toBeNull()
    g=next!
   }
   expect(g.done,game+' '+level).toBe(true)
  }
 },15_000)
 it('rejects invalid sealed bids and splits a positive prize exactly at sixteen seats',()=>{
  const seats=Array.from({length:16},(_,i)=>'p'+i)
  let g=start('auction',seats,25_000,0)
  for(const invalid of [-1,0.5,15_001,NaN,Infinity])expect(move(g,seats[0],invalid,1)).toBeNull()
  expect(move(g,'outsider',1,1)).toBeNull()
  for(const seat of seats){
   g=move(g,seat,1,1)!
   if(seat!==seats.at(-1))expect(view(g,seats.at(-1)!).mine).toBeNull()
  }
  expect(view(g,seats[0]).scores).toEqual(Array(16).fill(0.0625))
  expect(g.credits).toEqual(Array(16).fill(59_999))
 })
 it('awards no sealed prize for zero bids and rejects an overwrite before settlement',()=>{
  let g=start('auction',['a','b'],10,0)
  g=move(g,'a',0,1)!
  expect(move(g,'a',1,2)).toBeNull()
  for(let round=1;round<=8;round++)g=timeout(g,g.deadline)
  expect(g).toMatchObject({done:true,winner:null,round:8,credits:[60_000,60_000],scores:[0,0]})
 })
 it.each([
  [[720_720,720_720],[5,8],'b'],
  [[1_441_440,720_720],[1,8],'a'],
  [[720_720,720_720],[5,5],null],
 ] as const)('ranks the last sealed round by score and then remaining time', (scores,credits,winner)=>{
  const g={...start('auction',['a','b'],10,0),round:8,scores:[...scores],credits:[...credits]}
  expect(timeout(g,10)).toMatchObject({done:true,winner})
 })
 it.each(['easy','normal','hard'] as const)('completes sealed auctions at two and sixteen seats using %s bots',level=>{
  for(const count of [2,16]){
   const seats=Array.from({length:count},(_,i)=>'p'+i)
   let g=start('auction',seats,25_000,0)
   for(let round=1;round<=8&&!g.done;round++)for(const seat of seats){
    const v=view(g,seat),a=botAction(v,seat,[],313,level)
    expect(botAction(v,seat,[],313,level)).toBe(a)
    expect(a).not.toBeUndefined()
    const next=move(g,seat,a!,round)
    expect(next).not.toBeNull()
    g=next!
    expect(g.credits.every(n=>Number.isInteger(n)&&n>=0)).toBe(true)
   }
   expect(g.done).toBe(true)
   expect(move(g,seats[0],0,100)).toBeNull()
  }
 })
})
