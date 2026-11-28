import {expect,it} from 'vitest'
import {virusStart,virusAct,virusTick,virusView,virusBot,virusRoles,nextLiveSeat,virusScores,type VirusState,type VirusAction} from '../src/virus-game'

function setup(roles=virusRoles(12)){
 const seats=roles.map((_,i)=>'P'+i)
 return {...virusStart(seats,1000,12000,()=>0),seats,roles,key:roles.indexOf('citizen')}
}
const now=(s:VirusState)=>s.opened+5
const tick=(s:VirusState)=>virusTick(s,s.deadline!)
function action(s:VirusState,i:number,a:VirusAction){return virusAct(s,s.seats[i],a,now(s))!}
function open(s=setup(),target=11){
 return tick(tick(action(s,0,{kind:'start',target})))
}
const review=(s:VirusState)=>tick(tick(s))

it('deals the observed 12-seat shape; the masked key is unknown, even to its holder',()=>{
 const s=setup()
 expect(virusRoles(12)).toEqual(['saboteur','saboteur','researcher','researcher','reporter','marshal','wildcard','citizen','citizen','citizen','citizen','citizen'])
 const key=virusView(s,s.seats[s.key])
 expect(key.mine?.role).toBe('citizen')
 expect(key.mine?.allies).toEqual([])
 expect(virusView(s,'P0').mine?.allies).toEqual(['P1'])
 expect(virusView(s,'P2').mine?.allies).toEqual(['P3'])
 expect(virusView(s,'spectator').mine).toBeNull()
 const stranger=JSON.stringify(virusView(s,'P4'))
 expect(stranger).not.toMatch(/"key"|"roles"|"orders"|"markers"|"fronts"/)
})
it('wraps the ring and skips retired seats without changing the two-round marker age',()=>{
 let s=open()
 expect(s.round).toBe(1)
 expect(s.marks[11]).toBe(1)
 expect(nextLiveSeat(11,1,s.out)).toBe(0)
 s=action(s,5,{kind:'eject',target:0})
 s=review(s)
 expect(s.round).toBe(2)
 expect(s.marks[1]).toBe(2)
 expect(s.marks[10]).toBe(2)
 expect(s.out[11]).toBeNull()
 s=review(s)
 expect(s.out[11]).toEqual({round:3,method:'marker'})
 expect(s.marks[10]).toBe(2)
})
it('sealed shield on current marker stops either route at the shared origin; no accidental role reveals',()=>{
 let s=open()
 const stranger=virusView(s,'P5')
 s=action(s,0,{kind:'shield',target:11})
 expect(virusView(s,'P5')).toEqual(stranger)
 expect(virusAct(s,'P0',{kind:'pass'},now(s))).toBeNull()
 s=review(s)
 expect(s.marks.every(x=>x===null)).toBe(true)
 expect(s.fronts).toHaveLength(0)
 expect(s.used[0].shield).toBe(true)
})
it('check is private once; reporter sees a role but never the key',()=>{
 let s=open()
 s=action(action(s,11,{kind:'scan'}),4,{kind:'inspect',target:s.key})
 expect(virusView(s,'P11').mine?.check).toBeNull()
 s=review(s)
 expect(virusView(s,'P11').mine?.check).toEqual({round:1,marked:true})
 expect(virusView(s,'P4').mine?.leads).toEqual([{seat:s.seats[s.key],role:'citizen',round:1}])
 expect(virusView(s,'P3').mine?.leads).toEqual([])
 expect(virusAct(s,'P11',{kind:'scan'},now(s))).toBeNull()
})
it('two distinct successful workshops end the match; simultaneous matches gain only one discovery',()=>{
 let s=open(setup(),9)
 const k=s.key
 s=action(action(action(s,k,{kind:'assist'}),2,{kind:'study',target:k}),3,{kind:'study',target:k})
 s=review(s)
 expect(s.research).toBe(1)
 s=action(action(s,k,{kind:'assist'}),2,{kind:'study',target:k})
 s=tick(s)
 expect(s.phase).toBe('done')
 expect(s.result).toBe('seal')
 expect(virusScores(s)[2]).toBe(2)
 expect(virusScores(s)[7]).toBe(2)
})
it('marshal, wildcard, and saboteur settlement share exact deterministic Piece results',()=>{
 let s=open(setup(),10)
 s=action(action(s,0,{kind:'eject',target:6}),5,{kind:'eject',target:0})
 s=review(s)
 s=action(s,5,{kind:'eject',target:1})
 s=tick(s)
 expect(s.result).toBe('saboteurs-out')
 expect(virusScores(s).slice(0,7)).toEqual([0,0,1,1,2,4,3])
 const win={...open(),out:setup().roles.map((role,i)=>role==='saboteur'||i===setup().key?null:{round:1,method:'eject' as const})}
 const done=tick(win)
 expect(done.result).toBe('takeover')
 expect(virusScores(done).slice(0,2)).toEqual([4,4])
})
it('a six-seat training game reliably finishes from fair view-only bot actions',()=>{
 const seats=['A','B','C','D','E','F']
 let s=virusStart(seats,1000,8000,n=>Math.floor(n/2))
 for(let stage=0;stage<45&&s.phase!=='done';stage++){
  if(s.phase==='setup'||s.phase==='orders')for(const seat of seats){
   if(s.phase!=='setup'&&s.phase!=='orders')break
   const a=virusBot(virusView(s,seat),100+stage)
   if(a)s=virusAct(s,seat,a,s.opened+500)??s
  }
  if(s.phase!=='done')s=tick(s)
 }
 expect(s.phase).toBe('done')
 expect(virusView(s,'A').results).toHaveLength(6)
})

it('a sealed check reads the start of the round while shield and ejection precedence stay deterministic',()=>{
 let s=open(setup(),6)
 const k=s.key
 s=action(s,0,{kind:'shield',target:6})
 s=action(s,1,{kind:'eject',target:2})
 s=action(s,2,{kind:'study',target:k})
 s=action(s,k,{kind:'assist'})
 s=action(s,6,{kind:'scan'})
 s=review(s)
 expect(s.out[2]).toEqual({round:1,method:'eject'})
 expect(s.research).toBe(0)
 expect(s.fronts).toHaveLength(0)
 expect(virusView(s,'P6').mine?.check).toEqual({round:1,marked:true})
 expect(virusView(s,'P5').mine?.check).toBeNull()
})

it('everyone passing through the clock cannot lock the table forever',()=>{
 let s=open(setup(),11)
 // Keep one known active opposite seat so neither faction can close early.
 s={...s,fronts:[],marks:s.marks.map(()=>null)}
 for(let i=0;i<18&&s.phase!=='done';i++)s=tick(s)
 expect(s.result).toBe('round-cap')
 expect(s.round).toBe(8)
 expect(virusScores(s)[5]).toBe(0)
})
