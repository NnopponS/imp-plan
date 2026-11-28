import {expect,test} from 'vitest'
import {copsAdvance,copsApply,copsBot,copsStart,copsView,copsRounds,copsNeighbors,type CopsState} from '../src/crooked-cops'
const players=(n:number)=>Array.from({length:n},(_,i)=>'s'+i)
const make=(n=6)=>copsStart(players(n),0,800,13172)
test('seeded graph is connected, starts off cash caches, separates caches and seats at most one corrupt on a team',()=>{
 for(let n=6;n<=16;n++){
  const t=make(n)
  expect(t).toEqual(make(n))
  const reached=new Set([0])
  for(const i of reached)for(const next of copsNeighbors(t.map,i))reached.add(next)
  expect(reached.size).toBe(t.map.rows*t.map.cols)
  expect(t.caches.length).toBeGreaterThan(t.target)
  for(const cache of t.caches)expect(copsNeighbors(t.map,cache).some(i=>t.caches.includes(i))).toBe(false)
  for(const i of t.thieves)expect(t.caches).not.toContain(t.seats[i].station)
  expect(t.teams.every(team=>team.filter(i=>t.seats[i].role==='crooked').length<=1)).toBe(true)
 }
 expect(()=>make(5)).toThrow()
 expect(()=>make(17)).toThrow()
})
test('crew, corrupt and patrol receive distinct projections and other locks do not change them',()=>{
 let t=make(14)
 const [a,b]=t.thieves
 const normal=t.seats.find(s=>s.role==='officer')!, corrupt=t.seats.find(s=>s.role==='crooked')!
 const vantage=[normal.id,corrupt.id,t.seats[b].id,'spectator']
 const before=vantage.map(id=>copsView(t,id))
 expect(before[0].mine).toMatchObject({role:'officer',crew:[],caches:null,network:[]})
 expect(before[1].mine).toMatchObject({role:'crooked',caches:null})
 expect(before[1].mine?.crew).toHaveLength(2)
 expect(before[2].mine?.caches).toEqual(t.caches)
 expect(before[3].mine).toBeNull()
 const origin=t.seats[a].station
 expect(copsApply(t,t.seats[a].id,{kind:'route',path:[-1]},1)).toBeNull()
 expect(copsApply(t,t.seats[a].id,{kind:'route',path:[origin]},1)).toBeNull()
 t=copsApply(t,t.seats[a].id,{kind:'route',path:[]},1)!
 expect(vantage.map(id=>copsView(t,id))).toEqual(before)
 expect(copsApply(t,t.seats[a].id,{kind:'route',path:[]},1)).toBeNull()
 expect(copsView(t,t.seats[a].id).mine?.locked).toBe(true)
 expect(copsApply(t,normal.id,{kind:'route',path:[]},1)).toBeNull()
})
function arrestFixture(role:'officer'|'crooked',stolen=7){
 const t=make(), thief=t.thieves[0], police=t.seats.findIndex(s=>s.role===role)
 const seats=t.seats.map((s,i)=>i===thief?{...s,station:0,loot:stolen}:i===police?{...s,station:0}:s)
 return {thief,police,t:{...t,seats,phase:'patrol' as const}}
}
test('only an honest arrest captures; capture before extraction forfeits the target loot',()=>{
 const {t,thief,police}=arrestFixture('officer')
 const q=copsApply(t,t.seats[police].id,{kind:'arrest'},1)!
 const settled=copsAdvance(q,q.deadline)
 expect(settled.phase).toBe('review')
 expect(settled.outcome).toBe('captured')
 expect(settled.seats[thief].loot).toBe(0)
 expect(copsView(settled,'spectator').arrests).toMatchObject([{station:0,captured:t.seats[thief].id}])
 const crooked=arrestFixture('crooked')
 const u=copsApply(crooked.t,crooked.t.seats[crooked.police].id,{kind:'arrest'},1)!
 expect(copsAdvance(u,u.deadline).outcome).toBe('escaped')
})
test('a scan result is private until its owner shares; reports cannot be forged or repeated',()=>{
 const {t,police,thief}=arrestFixture('officer',0)
 const scenario:CopsState={...t,trails:[{round:0,actor:thief,stations:[0]}]}
 const id=t.seats[police].id
 const q=copsApply(scenario,id,{kind:'search',station:0},1)!
 let u=copsAdvance(q,q.deadline)
 expect(copsView(u,id).mine?.scan).toMatchObject({station:0,found:true})
 expect(copsView(u,'spectator').reports).toEqual([])
 expect(copsApply(u,'unknown',{kind:'report'},u.opened+1)).toBeNull()
 u=copsApply(u,id,{kind:'report'},u.opened+1)!
 expect(copsView(u,'spectator').reports).toMatchObject([{actor:id,station:0,found:true}])
 expect(copsApply(u,id,{kind:'report'},u.opened+1)).toBeNull()
})
test('bounded no-show run and full seeded bot games finish with team ballots and individual results',()=>{
 for(const n of [6,11,16])for(const play of [false,true]){
  let t=make(n)
  for(let i=0;i<100&&!t.results;i++){
   if(play)for(const id of players(n)){
    const phase=t.phase, a=copsBot(copsView(t,id),id,i+23,'normal')
    if(a)t=copsApply(t,id,a,t.opened+1)??t
    if(t.phase!==phase)break
   }
   if(t.results)break
   t=copsAdvance(t,t.deadline)
  }
  expect(t.results).toHaveLength(n)
  expect(t.round).toBeLessThanOrEqual(copsRounds)
  expect(copsView(t,'spectator').results?.every(row=>['thief','crooked','officer'].includes(row.role))).toBe(true)
 }
})

test('precinct ballots are distinct and sealed; a tied lead accuses nobody and a real culprit loses the escrow',()=>{
 const t=make(), thief=t.thieves[0]
 const crook=t.seats.findIndex(s=>s.role==='crooked')
 const team=t.teams.find(p=>p.length>=3)!
 const [a,b,c]=team
 const blank:CopsState={...t,phase:'vote',outcome:'contained',seats:t.seats.map((s,i)=>i===thief?{...s,loot:5}:s),orders:t.orders.slice()}
 const tied=blank.orders.slice()
 tied[a]={kind:'vote',suspect:t.seats[b].id}
 tied[b]={kind:'vote',suspect:t.seats[c].id}
 const shared=copsAdvance({...blank,orders:tied},blank.deadline)
 expect(shared.results?.every(r=>!r.exposed)).toBe(true)
 expect(shared.results?.find(r=>r.role==='thief')?.share).toBe(3)
 expect(shared.results?.find(r=>r.role==='crooked')?.share).toBe(2)
 const investigator=t.teams[t.seats[crook].team!].find(i=>i!==crook)!
 const hidden=copsApply(blank,t.seats[investigator].id,{kind:'vote',suspect:t.seats[crook].id},1)!
 expect(copsView(hidden,t.seats[crook].id)).toEqual(copsView(blank,t.seats[crook].id))
 expect(copsApply(hidden,t.seats[investigator].id,{kind:'vote',suspect:null},2)).toBeNull()
 const out=copsAdvance(hidden,hidden.deadline)
 const result=(i:number)=>out.results?.find(r=>r.id===t.seats[i].id)
 expect(result(crook)).toMatchObject({exposed:true,share:0,score:0})
 expect(result(investigator)).toMatchObject({ballot:2,score:2})
 expect(result(thief)).toMatchObject({share:5,score:5})
})
