import {expect,test} from 'vitest'
import {chamberApply,chamberClueAnswer,chamberFootprint,chamberPieces,chamberRules,chamberShape,chamberStart,chamberTick,chamberView,chamberOutlines,type ChamberAction,type ChamberState} from '../src/chamber-unlock'

function solutions(target:readonly number[]){
 const allowed=chamberPieces.map(():Array<{piece:number;cell:number;turn:number;cells:number[]}>=>[])
 for(let piece=0;piece<3;piece++)for(let turn=0;turn<4;turn++)for(let cell=0;cell<25;cell++){
  const cells=chamberFootprint(piece,cell,turn)
  if(cells.length===5&&cells.every(n=>target.includes(n)))allowed[piece].push({piece,cell,turn,cells})
 }
 const found:ChamberAction[][]=[]
 for(const a of allowed[0])for(const b of allowed[1])for(const c of allowed[2]){
  const covered=new Set([...a.cells,...b.cells,...c.cells])
  if(covered.size===15)found.push([a,b,c].map(({piece,cell,turn})=>({kind:'place',piece,cell,turn})))
 }
 return found
}
function act(g:ChamberState,seat:string,action:ChamberAction,now=100){
 const next=chamberApply(g,seat,action,now)
 expect(next).not.toBeNull()
 return next!
}
const solve=(g:ChamberState,seat:string,now=100)=>solutions(g.target)[0].reduce((state,action)=>act(state,seat,action,now),g)
const clueCode=(g:ChamberState,seat:string)=>chamberView(g,seat).mine!.clues!.map(chamberClueAnswer).join('')
test('all authored outlines have exactly one rotation-only packing, with no wrapping or mirrored inputs',()=>{
 expect(chamberOutlines).toHaveLength(5)
 for(const outline of chamberOutlines){
  expect(new Set(outline).size).toBe(15)
  expect(solutions(outline)).toHaveLength(1)
 }
 expect(chamberFootprint(1,4,0)).toEqual([])
 expect(chamberFootprint(0,15,4)).toEqual([])
 expect(chamberFootprint(0,3,-1)).toEqual([])
 expect(chamberFootprint(4,23,1)).toEqual([])
 expect(chamberFootprint(0,12,0)).not.toEqual(chamberFootprint(0,12,1))
})
test('an exact cover opens only its own four clues, before the lock; duplicate placements and ungated attempts are rejected',()=>{
 const start=chamberStart(['Ada','Bo'],0,10)
 expect(chamberView(start,'Ada').mine?.clues).toBeNull()
 expect(chamberView(start,'nobody').mine).toBeNull()
 expect(chamberApply(start,'Ada',{kind:'guess',code:'1234'},100)).toBeNull()
 const s=solutions(start.target)[0]
 const first=act(start,'Ada',s[0])
 expect(chamberApply(first,'Ada',s[0],100)).toBeNull()
 expect(chamberApply(first,'Ada',{kind:'place',piece:2,cell:24,turn:3},100)).toBeNull()
 expect(act(first,'Ada',{kind:'lift',piece:0}).boards[0].placements[0]).toBeNull()
 const fitted=solve(start,'Ada')
 expect(chamberView(fitted,'Ada').mine?.phase).toBe('clues')
 expect(chamberView(fitted,'Ada').mine?.clues).toHaveLength(4)
 expect(chamberView(fitted,'Bo').mine).toEqual(chamberView(start,'Bo').mine)
 expect(chamberApply(fitted,'Ada',{kind:'guess',code:clueCode(fitted,'Ada')},100)).toBeNull()
 const lock=act(fitted,'Ada',{kind:'read'})
 expect(chamberView(lock,'Ada').mine?.phase).toBe('lock')
 expect(JSON.stringify(chamberView(lock,'Ada'))).not.toMatch(/"code"|"seed"|"boards"/)
 expect(chamberApply(lock,'Ada',{kind:'guess',code:'000A'},100)).toBeNull()
 const result=act(lock,'Ada',{kind:'guess',code:clueCode(lock,'Ada')})
 expect(chamberView(result,'Ada').mine?.phase).toBe('opened')
 expect(chamberView(result,'Ada').done).toBe(false)
 expect(chamberApply(result,'Ada',{kind:'guess',code:clueCode(lock,'Ada')},101)).toBeNull()
})
test('the four printed tokens fully determine one code including supported leading zeros',()=>{
 let zeroSeen=false
 for(let seed=0;seed<60;seed++){
  const solved=act(solve(chamberStart(['Ada'],seed,10),'Ada'),'Ada',{kind:'read'})
  const code=clueCode(solved,'Ada')
  expect(code).toMatch(/^\d{4}$/)
  zeroSeen||=code.startsWith('0')
  expect(chamberView(act(solved,'Ada',{kind:'guess',code}),'Ada').mine?.phase).toBe('opened')
 }
 expect(zeroSeen).toBe(true)
})
test('wrong guesses use at most five attempts and remove ten seconds; a zero-clock penalty times out immediately',()=>{
 let g=act(solve(chamberStart(['Ada'],0,10),'Ada'),'Ada',{kind:'read'})
 const wrong=clueCode(g,'Ada')==='9999'?'0000':'9999'
 const initial=chamberView(g,'Ada').mine!.deadline!
 for(let i=1;i<=5;i++){
  g=act(g,'Ada',{kind:'guess',code:wrong})
  expect(chamberView(g,'Ada').mine?.wrong).toBe(i)
  if(i<5)expect(chamberView(g,'Ada').mine?.deadline).toBe(initial-i*chamberRules.wrongMs)
 }
 expect(chamberView(g,'Ada').mine?.reason).toBe('attempts')
 expect(chamberView(g,'Ada').done).toBe(true)
 const last=act(solve(chamberStart(['Ada'],0,10),'Ada'),'Ada',{kind:'read'})
 expect(chamberView(act(last,'Ada',{kind:'guess',code:wrong},initial-1),'Ada').mine?.reason).toBe('time')
 expect(chamberTick(last,initial).boards[0].phase).toBe('closed')
})
test('sixteen independent boards end with adjusted speed ranking and closed seats never win',()=>{
 const seats=Array.from({length:16},(_,i)=>String(i))
 let g=chamberStart(seats,18,100)
 for(const id of ['0','1'])g=act(solve(g,id),id,{kind:'read'})
 const a=clueCode(g,'0')
 g=act(g,'0',{kind:'guess',code:a==='9999'?'0000':'9999'},200)
 g=act(g,'0',{kind:'guess',code:a},300)
 g=act(g,'1',{kind:'guess',code:clueCode(g,'1')},400)
 g=chamberTick(g,100+chamberRules.window)
 expect(chamberView(g).standings.map(r=>r.id).slice(0,2)).toEqual(['1','0'])
 expect(chamberView(g).standings.find(r=>r.id==='0')?.adjustedMs).toBe(10_200)
 expect(chamberView(g).standings.filter(r=>r.rank!==null)).toHaveLength(2)
 expect(chamberView(g).done).toBe(true)
 expect(()=>chamberStart([...seats,'extra'],0,10)).toThrow()
})

test('the increment button rotates a fragment clockwise on screen',()=>{
 expect(chamberShape(0,1)).toEqual([[1,0],[0,1],[1,1],[2,1],[0,2]])
 expect(chamberShape(0,4)).toEqual([])
})
