export const copsMin=6,copsMax=16,copsRounds=12,copsMaxStations=35,copsReviewMs=4800
export type CopsRole='thief'|'officer'|'crooked'
export type CopsPhase='route'|'patrol'|'review'|'vote'|'done'
export type CopsOutcome='escaped'|'captured'|'contained'
export type CopsMap={rows:number;cols:number;edges:[number,number][]}
type Route={kind:'route';path:readonly number[]}
type Patrol={kind:'search';station:number}|{kind:'arrest'}
type Vote={kind:'vote';suspect:string|null}
export type CopsAction=Route|Patrol|Vote|{kind:'report'}
type Order=Route|Patrol|Vote
type Seat={id:string;role:CopsRole;team:number|null;station:number;captures:number;captured:boolean;loot:number}
type Scan={round:number;station:number;found:boolean}
type Report=Scan&{actor:string}
type Arrest={round:number;station:number;actor:string;captured:string|null}
type Trail={round:number;actor:number;stations:readonly number[]}
type Result={id:string;role:CopsRole;rank:number;score:number;exposed:boolean;captured:boolean;credit:number;ballot:number;share:number}
export type CopsState={
 phase:CopsPhase;round:number;step:number;opened:number;deadline:number;window:number
 map:CopsMap;seats:Seat[];teams:number[][];thieves:number[];caches:number[];target:number
 orders:(Order|null)[];trails:Trail[];scans:(Scan|null)[];reports:Report[];arrests:Arrest[]
 bulletin:{round:number;loot:number}|null;outcome:CopsOutcome|null;results:Result[]|null
}
export type CopsView={
 phase:CopsPhase;round:number;step:number;deadline:number|null;map:CopsMap;target:number
 patrols:{id:string;team:number;station:number}[];thieves:{id:string;captured:boolean}[]
 reports:Report[];arrests:Arrest[];bulletin:CopsState['bulletin'];outcome:CopsOutcome|null;results:Result[]|null;exposed:string[]|null
 mine:{role:CopsRole;team:number|null;station:number;captured:boolean;loot:number|null;locked:boolean;crew:{id:string;station:number;captured:boolean}[];
  caches:number[]|null;network:string[];scan:Scan|null;reported:boolean;ballot:string[]}|null
}
const maxClock=Number.MAX_SAFE_INTEGER-1_000_000
const validClock=(n:number)=>Number.isSafeInteger(n)&&n>=0&&n<=maxClock
function random(seed:number){
 let x=(seed>>>0)||0x0ef44912
 return (n:number)=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)%n}
}
function shuffled<T>(items:readonly T[],next:(n:number)=>number){
 const copy=[...items]
 for(let i=copy.length-1;i>0;i--){const j=next(i+1);[copy[i],copy[j]]=[copy[j],copy[i]]}
 return copy
}
export const copsNeighbors=(m:CopsMap,station:number)=>m.edges.flatMap(([i,j])=>i===station?[j]:j===station?[i]:[])
function mapFor(n:number,next:(k:number)=>number):CopsMap{
 const rows=5,cols=n>=12?7:n>=9?6:5,edges:CopsMap['edges']=[]
 for(let r=0;r<rows;r++){
  for(let c=0;c<cols-1;c++)edges.push([r*cols+c,r*cols+c+1])
  if(r<rows-1)for(const c of shuffled(Array.from({length:cols},(_,i)=>i),next).slice(0,2+(n>=9?1:0)).sort((a,b)=>a-b))
   edges.push([r*cols+c,(r+1)*cols+c])
 }
 return {rows,cols,edges}
}
export function copsStart(ids:readonly string[],now:number,window:number,seed:number):CopsState{
 const n=ids.length
 if(n<copsMin||n>copsMax||new Set(ids).size!==n||ids.some(id=>!id.trim()))throw new RangeError('Crooked Cops needs 6–16 different seats.')
 if(!validClock(now)||!Number.isInteger(window)||window<1||window>900_000)throw new RangeError('Invalid Crooked Cops clock.')
 const next=random(seed),map=mapFor(n,next),slots=Array.from({length:map.rows*map.cols},(_,i)=>i)
 const roster=shuffled(ids.map((_,i)=>i),next),nThieves=Math.max(1,Math.round(n/7))
 const thieves=roster.slice(0,nThieves),police=roster.slice(nThieves),teams=Array.from({length:n>=10?3:2},()=>[] as number[])
 police.forEach((i,k)=>teams[k%teams.length].push(i))
 const crooked=shuffled(teams,next).slice(0,nThieves).map(team=>team[next(team.length)])
 const target=Math.ceil(.8*n),light=next(2)
 const caches=shuffled(slots.filter(i=>((Math.floor(i/map.cols)+i%map.cols)&1)===light),next).slice(0,target+3)
 const starts=shuffled(slots.filter(i=>!caches.includes(i)),next)
 const seats=ids.map((id,i):Seat=>({id,role:thieves.includes(i)?'thief':crooked.includes(i)?'crooked':'officer',
  team:thieves.includes(i)?null:teams.findIndex(team=>team.includes(i)),station:starts[i],captures:0,captured:false,loot:0}))
 return {map,seats,teams,thieves,caches,target,phase:'route',round:1,step:1,opened:now,deadline:now+window,window,
  orders:ids.map(()=>null),trails:[],scans:ids.map(()=>null),reports:[],arrests:[],bulletin:null,outcome:null,results:null}
}

const activeThieves=(s:CopsState)=>s.thieves.filter(i=>!s.seats[i].captured)
const policeIds=(s:CopsState)=>s.seats.flatMap((seat,i)=>seat.role==='thief'?[]:[i])
const sumLoot=(s:CopsState)=>s.seats.reduce((n,p)=>n+p.loot,0)
const orderFrom=(ids:readonly number[],n:number,round:number)=>[...ids].sort((a,b)=>(a-round+1+n)%n-(b-round+1+n)%n)
function stage(s:CopsState,phase:CopsPhase,now:number,ms:number):CopsState{
 return {...s,phase,step:s.step+1,opened:now,deadline:now+ms,orders:s.seats.map(()=>null)}
}
function routes(s:CopsState,now:number):CopsState{
 const caches=new Set(s.caches),seats=s.seats.map(p=>({...p})),trails=s.trails.filter(r=>r.round>=s.round-1)
 for(const i of orderFrom(activeThieves(s),seats.length,s.round)){
  const order=s.orders[i],path=order?.kind==='route'?order.path:[],station=seats[i].station
  for(const dest of path)if(caches.delete(dest))seats[i].loot++
  trails.push({actor:i,round:s.round,stations:[station,...path]})
  seats[i].station=path.at(-1)??station
 }
 return stage({...s,seats,caches:[...caches],trails,scans:s.seats.map(()=>null)},'patrol',now,s.window)
}
function patrol(s:CopsState,now:number):CopsState{
 const seats=s.seats.map(p=>({...p})),scans=[...s.scans],arrests=[...s.arrests]
 const order=orderFrom(policeIds(s),seats.length,s.round)
 for(const i of order){
  const p=s.orders[i]
  if(p?.kind!=='search')continue
  seats[i].station=p.station
  scans[i]={round:s.round,station:p.station,found:s.trails.some(t=>t.round>=s.round-1&&t.stations.includes(p.station))}
 }
 for(const i of order){
  if(s.orders[i]?.kind!=='arrest')continue
  const {station,role,id}=seats[i]
  const j=role==='officer'?s.thieves.find(k=>!seats[k].captured&&seats[k].station===station):undefined
  if(j!==undefined){seats[j].captured=true;seats[j].loot=0;seats[i].captures++}
  arrests.push({round:s.round,station,actor:id,captured:j===undefined?null:seats[j].id})
 }
 const settled={...s,seats,scans,arrests},loot=sumLoot(settled)
 const outcome=!activeThieves(settled).length?'captured':loot>=s.target?'escaped':s.round===copsRounds?'contained':null
 const bulletin=s.round%3===0||outcome?{round:s.round,loot}:s.bulletin
 return stage({...settled,outcome,bulletin},'review',now,copsReviewMs)
}
function accusations(s:CopsState){
 return s.teams.flatMap(team=>{
  const counts=team.map(i=>({i,count:team.filter(j=>{const ballot=s.orders[j];return ballot?.kind==='vote'&&ballot.suspect===s.seats[i].id}).length}))
  const high=Math.max(...counts.map(c=>c.count)),leaders=counts.filter(c=>c.count===high)
  return high>0&&leaders.length===1?[leaders[0].i]:[]
 })
}
function finish(s:CopsState,now:number):CopsState{
 const exposed=accusations(s),crooked=s.seats.flatMap((p,i)=>p.role==='crooked'&&!exposed.includes(i)?[i]:[])
 const survivors=activeThieves(s),loot=sumLoot(s),cut=crooked.length?Math.floor(loot/2):0
 const rows=s.seats.map((p,i)=>{
  const share=p.role==='thief'&&!p.captured?Math.floor((loot-cut)/Math.max(1,survivors.length)):crooked.includes(i)?Math.floor(cut/crooked.length):0
  const credit=p.role==='officer'?2*s.teams[p.team!].reduce((n,j)=>n+s.seats[j].captures,0):0
  const vote=s.orders[i],named=vote?.kind==='vote'?s.seats.find(row=>row.id===vote.suspect):undefined
  const ballot=p.role==='officer'?2*Number(named?.role==='crooked')-2*Number(exposed.includes(i)):0
  return {id:p.id,role:p.role,score:share+credit+ballot,credit,ballot,share,exposed:exposed.includes(i),captured:p.captured}
 }).sort((a,b)=>b.score-a.score)
 let rank=1
 const results=rows.map((row,i)=>{if(i&&row.score!==rows[i-1].score)rank=i+1;return {...row,rank}})
 return {...stage(s,'done',now,0),results}
}
export function copsAdvance(s:CopsState,now:number):CopsState{
 if(s.phase==='done'||!validClock(now)||now<s.deadline)return s
 if(s.phase==='route')return routes(s,now)
 if(s.phase==='patrol')return patrol(s,now)
 if(s.phase==='vote')return finish(s,now)
 return s.outcome?stage(s,'vote',now,s.window):stage({...s,round:s.round+1,scans:s.seats.map(()=>null)},'route',now,s.window)
}
export function copsApply(s:CopsState,id:string,action:CopsAction,now:number):CopsState|null{
 const i=s.seats.findIndex(p=>p.id===id),actor=s.seats[i]
 if(!actor||!validClock(now)||now<s.opened||now>=s.deadline||s.phase==='done')return null
 if(action.kind==='report'){
  const scan=s.scans[i]
  return s.phase==='review'&&scan?.round===s.round&&!s.reports.some(r=>r.actor===id&&r.round===s.round)
   ?{...s,reports:[...s.reports,{...scan,actor:id}]}:null
 }
 if(s.orders[i])return null
 if(s.phase==='route'&&action.kind==='route'&&actor.role==='thief'&&!actor.captured){
  const {path}=action
  if(!Array.isArray(path)||path.length>2||new Set([actor.station,...path]).size!==path.length+1||
   ![...path].every((station,j)=>Number.isInteger(station)&&copsNeighbors(s.map,j?path[j-1]:actor.station).includes(station)))return null
  const next={...s,orders:s.orders.map((p,j)=>i===j?{kind:'route' as const,path:[...path]}:p)}
  return activeThieves(s).every(j=>next.orders[j])?routes(next,now):next
 }
 if(actor.role==='thief')return null
 if(s.phase==='patrol'&&(action.kind==='search'||action.kind==='arrest')){
  if(action.kind==='search'&&(!Number.isInteger(action.station)||action.station!==actor.station&&!copsNeighbors(s.map,actor.station).includes(action.station)))return null
  const next={...s,orders:s.orders.map((p,j)=>i===j?{...action}:p)}
  return policeIds(s).every(j=>next.orders[j])?patrol(next,now):next
 }
 if(s.phase==='vote'&&action.kind==='vote'){
  if(action.suspect!==null&&!s.teams[actor.team!].some(j=>i!==j&&s.seats[j].id===action.suspect))return null
  const next={...s,orders:s.orders.map((p,j)=>i===j?{...action}:p)}
  return policeIds(s).every(j=>next.orders[j])?finish(next,now):next
 }
 return null
}
export function copsView(s:CopsState,id:string):CopsView{
 const i=s.seats.findIndex(p=>p.id===id),own=s.seats[i],privileged=own?.role==='thief'||own?.role==='crooked'
 const crew=privileged?s.thieves.map(j=>s.seats[j]).filter(p=>!p.captured).map(p=>({id:p.id,station:p.station,captured:p.captured})):[]
 return {phase:s.phase,round:s.round,step:s.step,deadline:s.phase==='done'?null:s.deadline,map:{...s.map,edges:s.map.edges.map(([a,b])=>[a,b])},target:s.target,
  patrols:s.seats.filter(p=>p.role!=='thief').map(({id,station,team})=>({id,station,team:team!})),thieves:s.thieves.map(j=>({id:s.seats[j].id,captured:s.seats[j].captured})),
  reports:s.reports.map(p=>({...p})),arrests:s.arrests.map(p=>({...p})),bulletin:s.bulletin?{...s.bulletin}:null,outcome:s.outcome,
  results:s.results?.map(p=>({...p}))??null,exposed:s.results?.filter(p=>p.exposed).map(p=>p.id)??null,
  mine:own?{role:own.role,team:own.team,station:own.station,captured:own.captured,loot:own.role==='thief'?own.loot:null,
   locked:!!s.orders[i],crew,network:privileged?s.seats.filter(p=>p.role==='crooked').map(p=>p.id):[],
   caches:own.role==='thief'&&!own.captured?[...s.caches]:null,scan:s.scans[i]?{...s.scans[i]}:null,
   reported:s.reports.some(r=>r.actor===id&&r.round===s.round),ballot:own.team===null?[]:s.teams[own.team].filter(j=>j!==i).map(j=>s.seats[j].id)}:null}
}
function distance(m:CopsMap,start:number,end:number){
 const seen=new Set([start]),q=[[start,0]]
 for(const [at,d] of q){
  if(at===end)return d
  for(const j of copsNeighbors(m,at))if(!seen.has(j)){seen.add(j);q.push([j,d+1])}
 }
 return 100
}
export function copsBot(v:CopsView,id:string,seed:number,level:'easy'|'normal'|'hard'):CopsAction|null{
 const me=v.mine
 if(!me||me.locked||v.phase==='done')return null
 const next=random(seed^Math.imul(v.step+1,0xc98734b)),neighbors=copsNeighbors(v.map,me.station)
 const closest=(at:number,positions:readonly number[])=>positions.length?Math.min(...positions.map(p=>distance(v.map,at,p))):0
 if(v.phase==='route'&&me.role==='thief'&&!me.captured){
  const routes=[...neighbors.map(a=>[a]),...neighbors.flatMap(a=>copsNeighbors(v.map,a).filter(b=>b!==me.station).map(b=>[a,b]))]
  const police=v.patrols.map(p=>p.station),caches=me.caches??[]
  if(level==='easy')return {kind:'route',path:routes[next(routes.length)]??[]}
  const rank=(a:number[])=>20*a.filter(x=>caches.includes(x)).length+2*closest(a.at(-1)!,police)-3*closest(a.at(-1)!,caches)
  return {kind:'route',path:shuffled(routes,next).sort((a,b)=>rank(b)-rank(a))[0]??[]}
 }
 if(me.role==='thief')return null
 if(v.phase==='patrol'){
  const target=v.reports.findLast(p=>p.found&&p.round>=v.round-2)?.station
  const crew=me.crew.map(r=>r.station)
  if(me.role==='officer'&&(target===me.station&&next(4)!==0||next(level==='easy'?6:4)===0))return {kind:'arrest'}
  const options=shuffled([me.station,...neighbors],next)
  if(me.role==='crooked'&&crew.length)options.sort((a,b)=>closest(b,crew)-closest(a,crew))
  else if(target!==undefined)options.sort((a,b)=>distance(v.map,a,target)-distance(v.map,b,target))
  return {kind:'search',station:options[0]}
 }
 if(v.phase==='review'&&me.role==='officer'&&me.scan?.found&&!me.reported)return {kind:'report'}
 if(v.phase==='vote'){
  const quiet=me.ballot.filter(p=>!v.arrests.some(a=>a.actor===p&&a.captured!==null))
  const names=quiet.filter(p=>me.role!=='crooked'||!me.network.includes(p))
  return {kind:'vote',suspect:names.length&&next(4)!==0?names[next(names.length)]:null}
 }
 return null
}
