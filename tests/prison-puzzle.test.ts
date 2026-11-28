import {expect,test} from 'vitest'
import {makePrisonLayout,solvePrisonLayout,prisonStart,prisonPlay,prisonTick,prisonView,prisonRules,shapeCells,type PrisonPlace,type PrisonSize} from '../src/prison-puzzle'
const IDs=['host','guest']
const openedAt=10_000
const sizes:PrisonSize[]=[5,6,7,8]

test('the solver finds a complete, connected exact cover from only public shapes and pins for every size and reflection mode',()=>{
 for(const size of sizes)for(const reflect of [false,true])for(const seed of [0,1,432,0xabcde,0xffffffff]){
  const layout=makePrisonLayout(size,seed,reflect)
  expect(layout).toEqual(makePrisonLayout(size,seed,reflect))
  expect(layout.pins).toHaveLength(layout.pieces.length)
  expect(Object.keys(layout).sort()).toEqual(['pieces','pins','reflect','size'])
  const solution=solvePrisonLayout(layout)!
  expect(solution).toHaveLength(layout.pieces.length)
  const all=solution.flatMap(p=>shapeCells(layout,p)!)
  expect(new Set(all).size).toBe(size*size)
  for(const p of solution){
   expect(shapeCells(layout,p)).toContain(layout.pins[p.piece])
   if(!reflect)expect(p.flip).toBe(false)
  }
 }
})

test('live placement rejects incorrect pins, overlap, invalid rotation, off-board anchors and forbidden flips',()=>{
 const state=prisonStart(IDs,320,openedAt,{size:5})
 const v=prisonView(state,'host'), layout=v.board!.layout
 const solution=solvePrisonLayout(layout)!
 const p=solution[0]
 expect(prisonPlay(state,'viewer',p,openedAt+1)).toBeNull()
 expect(prisonPlay(state,'host',{...p,rotation:4 as 0},openedAt+1)).toBeNull()
 expect(prisonPlay(state,'host',{...p,anchor:25},openedAt+1)).toBeNull()
 expect(prisonPlay(state,'host',{...p,flip:true},openedAt+1)).toBeNull()
 expect(prisonPlay(state,'host',{...p,anchor:(p.anchor+4)%25},openedAt+1)).toBeNull()
 const moved=prisonPlay(state,'host',p,openedAt+1)!
 expect(prisonPlay(moved,'host',p,openedAt+1)).toBeNull()
 expect(prisonPlay(moved,'host',{kind:'remove',piece:solution[1].piece},openedAt+1)).toBeNull()
 expect(prisonPlay(moved,'host',{kind:'remove',piece:p.piece},openedAt+1)?.boards[0].placements).toEqual([])
})

test('independent seats receive only their own layout and placements; rank complete boards before tied timed coverage',()=>{
 const start=prisonStart(IDs,420,openedAt,{size:6,reflect:true})
 const a=prisonView(start,'host'),b=prisonView(start,'guest')
 expect(a.board!.layout).not.toEqual(b.board!.layout)
 expect(prisonView(start,'stranger').board).toBeNull()
 const solution=solvePrisonLayout(a.board!.layout)!
 const day=solution.reduce((state,p)=>prisonPlay(state,'host',p,openedAt+100)!,start)
 expect(prisonView(day,'host').board!.solvedMs).toBe(100)
 expect(prisonView(day,'guest').board!.placements).toEqual([])
 expect(prisonView(day,'guest').results).toBeNull()
 expect(prisonView(day,'guest')).not.toHaveProperty('boards')
 expect(prisonPlay(day,'host',{kind:'remove',piece:solution[0].piece},openedAt+200)).toBeNull()
 const last=openedAt+prisonRules.durationMs
 expect(prisonTick(day,last-1)).toBe(day)
 const end=prisonTick(day,last)
 expect(prisonView(end,'guest').results).toEqual([{seat:'host',cells:36,solvedMs:100,rank:1},{seat:'guest',cells:0,solvedMs:null,rank:2}])
 expect(prisonPlay(end,'guest',solvePrisonLayout(b.board!.layout)![0],last)).toBeNull()
})

test('shared turns advance on placement, pass, and clock expiry; a full board earns one team Piece',()=>{
 let state=prisonStart(IDs,420,openedAt,{size:5,reflect:true,coop:true})
 const solution=solvePrisonLayout(prisonView(state,'guest').board!.layout)!
 expect(prisonPlay(state,'guest',solution[0],openedAt+1)).toBeNull()
 expect(prisonTick(state,openedAt+prisonRules.turnMs-1)).toBe(state)
 state=prisonTick(state,openedAt+prisonRules.turnMs)
 expect(prisonView(state,'host').actor).toBe('guest')
 state=prisonPlay(state,'guest',{kind:'pass'},openedAt+prisonRules.turnMs+1)!
 expect(prisonView(state,'guest').actor).toBe('host')
 for(const p of solution){
  const actor=prisonView(state,'host').actor!
  state=prisonPlay(state,actor,p,openedAt+prisonRules.turnMs+5)!
 }
 const end=prisonView(state,'host')
 expect(end.reward).toBe(1)
 expect(end.done).toBe(true)
 expect(end.actor).toBeNull()
 expect(prisonView(state,'guest').board?.placements).toEqual(end.board!.placements)
})
