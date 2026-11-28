import {expect,test} from 'vitest'
import {janggiAct,janggiBot,janggiCards,janggiLegal,janggiStart,janggiTick,janggiView,type JanggiState} from '../src/card-janggi'

const order=[...janggiCards]
const board=(items:[number,0|1,'king'|'guard'][]):JanggiState['board']=>Array.from({length:30},(_,n)=>{
 const item=items.find(i=>i[0]===n)
 return item?{side:item[1],kind:item[2]}:null
})
const start=()=>janggiStart(['A','B'],0,0)
const opened=()=>janggiAct(janggiAct(start(),'B',{type:'seal',cards:order.slice(1)},2)!,'A',{type:'seal',cards:order},3)!
const play=(g:JanggiState)=>{
 const moves=janggiLegal(g.board,g.turn!,g.queues[g.turn!]!.cards[g.queues[g.turn!]!.cursor])
 const move=moves.find(m=>g.turn===0?m.to>=15:m.to<15)??moves[0]
 return janggiAct(g,g.seats[g.turn!],move?{type:'move',...move}:{type:'pass'},g.deadline!-1)!
}

test('frame-reconstruction board and animal geometry distinguish slides, hops and own occupancy',()=>{
 const g=start()
 expect(g.board.map((p,i)=>p?i:null).filter(n=>n!==null)).toEqual([1,2,3,7,22,26,27,28])
 const blocked=board([[12,0,'king'],[6,1,'guard'],[7,0,'guard'],[24,1,'king']])
 const targets=(card:typeof order[number])=>janggiLegal(blocked,0,card).filter(p=>p.from===12).map(p=>p.to).sort((a,b)=>a-b)
 expect(targets('rat')).toEqual([11,13,17])
 expect(targets('monkey')).toEqual([6,8,11,13,16,17,18])
 expect(targets('horse')).toEqual([1,3,5,9,15,19,21,23])
 expect(targets('elephant')).toEqual([4,6,8,16,18,20,24])
 expect(targets('giraffe')).toEqual([2,10,14,22])
})

test('opening seals share the same step and publish only current and spent cards',()=>{
 const first=janggiAct(start(),'A',{type:'seal',cards:order},1)!
 expect(first.step).toBe(0)
 expect(janggiView(first,'A').mine).toEqual(order)
 expect(janggiView(first,'B')).toMatchObject({mine:null,face:[null,null],sealed:[true,false]})
 expect(janggiView(first,'watcher')).not.toHaveProperty('queues')
 expect(janggiAct(first,'B',{type:'seal',cards:order},2)).toBeNull()
 expect(janggiAct(first,'B',{type:'seal',cards:['rat','rat','horse','elephant']},2)).toBeNull()
 const g=opened()
 expect(janggiView(g,'watcher')).toMatchObject({mine:null,face:['rat','horse'],queueSizes:[5,4]})
 expect(janggiAct(g,'B',{type:'move',from:3,to:10},4)).toBeNull()
 expect(janggiAct(g,'A',{type:'pass'},4)).toBeNull()
})

test('second reloads before the starter spends their fifth, then both queues are five',()=>{
 let g=opened()
 for(let i=0;i<8;i++)g=play(g)
 expect(janggiView(g,'A')).toMatchObject({phase:'reload',layout:[null,5],turn:0,face:['giraffe',null]})
 expect(janggiAct(g,'A',{type:'pass'},g.deadline!-1)).toBeNull()
 g=janggiAct(g,'B',{type:'seal',cards:order},g.deadline!-1)!
 expect(janggiView(g,'A')).toMatchObject({phase:'move',face:['giraffe','rat'],queueSizes:[5,5],turn:0})
 g=play(g)
 expect(janggiView(g,'B')).toMatchObject({phase:'reload',layout:[5,null],turn:1})
 g=janggiTick(g,g.deadline!)
 expect(janggiView(g,'B')).toMatchObject({phase:'move',turn:1,queueSizes:[5,5]})
})

test('expired player loses control of their move; a second expiry makes a bounded fallback',()=>{
 const g=opened(), late=g.deadline!
 expect(janggiAct(g,'A',{type:'move',...janggiLegal(g.board,0,'rat')[0]},late)).toBeNull()
 const penalty=janggiTick(g,late)
 const move=janggiLegal(g.board,0,'rat')[0]
 expect(janggiView(penalty,'B')).toMatchObject({phase:'takeover',turn:0,controller:'B'})
 expect(janggiAct(penalty,'A',{type:'move',...move},late+1)).toBeNull()
 expect(janggiAct(penalty,'B',{type:'move',...move},late+1)?.board[move.to]).toEqual(g.board[move.from])
 expect(janggiTick(penalty,penalty.deadline!).phase).toBe('move')
})

test('a blocked slide stays blocked; only the great piece wins on a home square',()=>{
 const g=opened()
 const immobile={...g,board:board([[27,0,'king'],[2,1,'king']]),queues:[{cards:['horse'],cursor:0},g.queues[1]]} as JanggiState
 expect(janggiAct(immobile,'A',{type:'pass'},g.deadline!-1)).toBeNull()
 const blocked={...g,board:board([[0,0,'king'],[2,1,'king']]),queues:[{cards:['elephant'],cursor:0},g.queues[1]]} as JanggiState
 // All legal destinations for a corner elephant are removed in a separate terminal board below.
 expect(janggiLegal(board([[0,0,'king'],[6,0,'guard'],[12,0,'guard'],[18,0,'guard'],[24,0,'guard'],[2,1,'king']]),0,'elephant').some(m=>m.from===0)).toBe(false)
 expect(janggiLegal(blocked.board,0,'elephant')).toContainEqual({from:0,to:6})
 const noLegal={...g,board:board([[0,0,'king'],[2,1,'king']]),queues:[{cards:['rat'],cursor:0},g.queues[1]]} as JanggiState
 // At 100 plies the same ordinary legal move leads to an explicit fan draw.
 const capped={...noLegal,plies:99}
 expect(janggiAct(capped,'A',{type:'move',from:0,to:1},4)?.result?.reason).toBe('limit')
 const guardArrival={...g,board:board([[7,0,'guard'],[27,0,'king'],[3,1,'king']])}
 expect(janggiAct(guardArrival,'A',{type:'move',from:7,to:2},4)?.result).toBeNull()
 const temple={...guardArrival,board:board([[7,0,'king'],[3,1,'king']])}
 const victory=janggiAct(temple,'A',{type:'move',from:7,to:2},4)!
 expect(victory.result).toMatchObject({winner:'A',reason:'temple'})
 const second=janggiTick(victory,victory.deadline!)
 expect(second).toMatchObject({starter:1,phase:'layout',round:2,score:[1,0]})
 const capture={...g,round:2,score:[1,0],board:board([[7,0,'guard'],[27,0,'king'],[2,1,'king']])} as JanggiState
 expect(janggiAct(capture,'A',{type:'move',from:7,to:2},4)).toMatchObject({result:{reason:'capture',winner:'A'},phase:'finished',winner:'A',score:[2,0]})
})

test('both bot seats finish three complete practice matches using only their filtered projections',()=>{
 for(let seed=0;seed<3;seed++){
  let g=janggiStart(['A','B'],0,seed)
  for(let i=0;i<500&&g.phase!=='finished';i++){
   const seat=g.seats.find(s=>janggiBot(janggiView(g,s),s,seed))
   const action=seat&&janggiBot(janggiView(g,seat),seat,seed)
   g=action&&seat?janggiAct(g,seat,action,g.deadline!-1)!:janggiTick(g,g.deadline!)
   expect(g).toBeTruthy()
  }
  expect(g.phase).toBe('finished')
 }
})
