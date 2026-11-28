/** Numbered seats and counters for a fictional hidden-role board game. */
export const virusRules={min:6,max:16,practice:6,rounds:8,reviewMs:2400} as const
export type VirusRole='saboteur'|'citizen'|'researcher'|'reporter'|'marshal'|'wildcard'
export const virusRoleNames:Record<VirusRole,string>={saboteur:'Saboteur',citizen:'Citizen',researcher:'Researcher',reporter:'Reporter',marshal:'Marshal',wildcard:'Wildcard'}
export type VirusAction={kind:'pass'|'scan'|'assist'}|{kind:'start'|'eject'|'study'|'inspect'|'shield';target:number}
export const virusActionNames:Record<VirusAction['kind'],string>={pass:'Pass',scan:'Check my status',assist:'Volunteer for the workshop',start:'Place opening marker',eject:'Eject seat',study:'Study volunteer',inspect:'Inspect role',shield:'Shield seat'}
export const virusRoleRules:Record<VirusRole,string>={
 saboteur:'You know the other Saboteur, if present. The Saboteurs share one opening marker. You have one shield and one ejection to spend. Win when no other players remain except the hidden Key.',
 citizen:'Volunteer to help the workshop. One Citizen is the hidden Key, unknown even to that player. Citizens win if the workshop finishes or every Saboteur leaves.',
 researcher:'Study a Citizen who volunteers. Matching the hidden Key in two separate rounds restores the archive. You know the other Researcher when there is one.',
 reporter:'Privately learn another seat’s role once each round. The report never reveals the hidden Key. You win with the Citizens.',
 marshal:'You may eject one seat each round. Your independent reward improves when every Saboteur leaves earlier.',
 wildcard:'You earn an independent reward if another role ejects your seat; earlier ejection earns more. Timing out from a marker does not count.',
}
type VirusPhase='setup'|'orders'|'review'|'done'
type VirusOutcome='seal'|'saboteurs-out'|'takeover'|'round-cap'
type Exit={round:number;method:'marker'|'eject'}
type Front={seat:number;direction:1|-1;seen:number[]}
type Lead={seat:string;role:VirusRole;round:number}
export type VirusState={
 seats:string[];roles:VirusRole[];key:number;window:number;phase:VirusPhase;round:number;step:number;opened:number;deadline:number|null
 orders:(VirusAction|null)[];marks:(number|null)[];fronts:Front[];out:(Exit|null)[];used:{shield:boolean;eject:boolean;scan:boolean}[]
 research:number;checked:({round:number;marked:boolean}|null)[];leads:Lead[][];result:VirusOutcome|null
 nextRound:number;report:{heading:string;detail:string}[];initial:number
}
const group=(r:VirusRole)=>r==='saboteur'||r==='researcher'
const isCitizen=(r:VirusRole)=>r==='citizen'||r==='reporter'||r==='researcher'
const filled=<T>(n:number,v:T):T[]=>Array.from({length:n},()=>v)
export function virusRoles(n:number):VirusRole[]{
 if(!Number.isInteger(n)||n<virusRules.min||n>virusRules.max)throw new RangeError('The Virus Game seats 6–16')
 const preset:VirusRole[]=[...filled<VirusRole>(n>=10?2:1,'saboteur'),...filled<VirusRole>(n>=10?2:1,'researcher')]
 if(n>=8)preset.push('reporter')
 preset.push('marshal')
 if(n>=10)preset.push('wildcard')
 return [...preset,...filled<VirusRole>(n-preset.length,'citizen')]
}
export function nextLiveSeat(from:number,dir:1|-1,out:readonly (Exit|null)[]){
 for(let i=1;i<out.length;i++){
  const p=(from+dir*i+out.length)%out.length
  if(!out[p])return p
 }
 return null
}
function shuffle<T>(source:readonly T[],rnd:(n:number)=>number){
 const list=[...source]
 for(let i=list.length-1;i>0;i--){
  const j=rnd(i+1)
  if(!Number.isInteger(j)||j<0||j>i)throw new RangeError('Invalid deal')
  ;[list[i],list[j]]=[list[j],list[i]]
 }
 return list
}
function phase(s:VirusState,phase:VirusPhase,at:number,delay:number|null):VirusState{
 return {...s,phase,step:s.step+1,opened:at,deadline:delay===null?null:at+delay}
}
export function virusStart(seats:string[],now:number,window:number,index:(bound:number)=>number):VirusState{
 const n=seats.length,preset=virusRoles(n)
 if(new Set(seats).size!==n||!Number.isFinite(now)||!Number.isFinite(window)||window<1000)throw new RangeError('Invalid table')
 const roles=shuffle(preset,index),keys=roles.flatMap((r,i)=>r==='citizen'?[i]:[]),key=keys[index(keys.length)]
 const starts=roles.flatMap((r,i)=>r!=='saboteur'?[i]:[])
 const initial=starts[index(starts.length)]
 if(key===undefined||initial===undefined)throw new RangeError('Invalid deal')
 return {seats:shuffle(seats,index),roles,key,window,phase:'setup',round:1,step:0,opened:now,deadline:now+window,orders:filled(n,null),marks:filled(n,null),fronts:[],out:filled(n,null),
  used:Array.from({length:n},()=>({shield:false,eject:false,scan:false})),research:0,checked:filled(n,null),leads:Array.from({length:n},()=>[]),result:null,nextRound:1,report:[],initial}
}
function report(s:VirusState,heading:string,detail:string){
 return [...s.report,{heading,detail}].slice(-4)
}
function settled(s:VirusState,why:VirusOutcome,now:number){
 const summary=why==='seal'?'The workshop restored the archive.':why==='saboteurs-out'?'Every Saboteur was removed.':why==='takeover'?'The Saboteurs control the ring.':'Round eight closed. The Citizens hold the ring.'
 return {...phase(s,'done',now,null),result:why,report:report(s,'Table final',summary)}
}
function verdict(s:VirusState):VirusOutcome|null{
 if(s.roles.every((r,i)=>r!=='saboteur'||s.out[i]!==null))return 'saboteurs-out'
 if(s.research>=2)return 'seal'
 if(s.roles.every((r,i)=>r==='saboteur'||i===s.key||s.out[i]!==null))return 'takeover'
 return null
}
function closeSetup(s:VirusState,now:number):VirusState{
 const selected=s.orders.find(a=>a?.kind==='start')
 const origin=selected&&'target' in selected?selected.target:s.initial
 const marks=s.marks.map((m,i)=>i===origin?s.round:m)
 return {...phase(s,'review',now,virusRules.reviewMs),marks,fronts:[{seat:origin,direction:1,seen:[origin]},{seat:origin,direction:-1,seen:[origin]}],
  orders:filled(s.seats.length,null),report:report(s,'Opening sealed','One marker has been placed. Its seat remains hidden.')}
}
function settleOrders(s:VirusState,now:number){
 const out=[...s.out],marks=[...s.marks],checked=[...s.checked],leads=[...s.leads],used=s.used.map(x=>({...x}))
 const blocks=new Set<number>()
 for(const [i,a] of s.orders.entries()){
  if(a?.kind==='scan'){checked[i]={round:s.round,marked:s.marks[i]!==null};used[i].scan=true}
  if(a?.kind==='inspect')leads[i]=[...leads[i],{seat:s.seats[a.target],role:s.roles[a.target],round:s.round}]
  if(a?.kind==='shield'){
   if(marks[a.target]!==null)blocks.add(a.target)
   marks[a.target]=null
   used[i].shield=true
  }
 }
 for(const [i,a] of s.orders.entries())if(a?.kind==='eject'){
  out[a.target]={round:s.round,method:'eject'}
  marks[a.target]=null
  if(s.roles[i]==='saboteur')used[i].eject=true
 }
 const workshop=!out[s.key]&&s.orders[s.key]?.kind==='assist'&&s.orders.some((a,i)=>a?.kind==='study'&&a.target===s.key&&!out[i])
 const research=s.research+Number(workshop)
 let next:VirusState={...s,out,marks,checked,leads,used,research,orders:filled(s.seats.length,null),report:report(s,'Round '+s.round,
  workshop?(research===2?'Workshop complete.':'Workshop stage 1 of 2 confirmed.'):'Orders resolved. Private findings were delivered only to their owners.')}
 // Resolve ability objectives before retiring timed counters or moving the ring.
 const early=verdict(next)
 if(early)return settled(next,early,now)
 if(s.round>=virusRules.rounds)return settled(next,'round-cap',now)
 const upcoming=s.round+1
 marks[s.key]=null
 for(const [i,r] of marks.entries())if(r!==null&&r+2<=upcoming){
  out[i]={round:upcoming,method:'marker'};marks[i]=null
 }
 const destinations=s.fronts.flatMap(f=>{
  if(blocks.has(f.seat))return []
  const dest=nextLiveSeat(f.seat,f.direction,out)
  return dest===null||f.seen.includes(dest)?[]:[{...f,seat:dest,seen:[...f.seen,dest]}]
 })
 for(const f of destinations)marks[f.seat]??=upcoming
 next={...next,fronts:destinations,nextRound:upcoming}
 const afterTick=verdict(next)
 return afterTick?settled({...next,round:upcoming},afterTick,now):phase(next,'review',now,virusRules.reviewMs)
}
const targetAction=(k:VirusAction['kind'])=>!['pass','scan','assist'].includes(k)
function available(s:VirusState,i:number):VirusAction['kind'][]{
 if(i<0||s.out[i]||s.orders[i]||s.phase!=='setup'&&s.phase!=='orders')return []
 if(s.phase==='setup')return s.roles[i]==='saboteur'?['start','pass']:['pass']
 const role=s.roles[i],used=s.used[i],actions:VirusAction['kind'][]=[]
 if(role==='citizen')actions.push('assist')
 if(role==='researcher')actions.push('study')
 if(role==='reporter')actions.push('inspect')
 if(role==='marshal'||role==='saboteur'&&!used.eject)actions.push('eject')
 if(role==='saboteur'&&!used.shield)actions.push('shield')
 if(!used.scan)actions.push('scan')
 return [...actions,'pass']
}
function eligible(s:VirusState,i:number,kind:VirusAction['kind']){
 if(!targetAction(kind))return []
 return s.seats.flatMap((seat,j)=>s.out[j]||i===j&&kind!=='shield'||kind==='start'&&s.roles[j]==='saboteur'?[]:[{seat,index:j}])
}
export function virusAct(s:VirusState,seat:string,a:VirusAction,now:number):VirusState|null{
 if(s.deadline===null||!Number.isFinite(now)||now<s.opened||now>=s.deadline)return null
 const i=s.seats.indexOf(seat)
 if(!available(s,i).includes(a.kind))return null
 if(targetAction(a.kind)&&(!('target' in a)||!eligible(s,i,a.kind).some(t=>t.index===a.target)))return null
 const orders=s.orders.map((order,j)=>j===i?{...a}:order)
 const next={...s,orders}
 if(next.seats.some((_,j)=>!orders[j]&&!next.out[j]))return next
 return s.phase==='setup'?closeSetup(next,now):settleOrders(next,now)
}
export function virusTick(s:VirusState,now:number):VirusState{
 if(s.deadline===null||!Number.isFinite(now)||now<s.deadline)return s
 if(s.phase==='setup')return closeSetup(s,now)
 if(s.phase==='orders')return settleOrders(s,now)
 if(s.phase==='review')return {...phase(s,'orders',now,s.window),round:s.nextRound}
 return s
}
/** Pieces are just points for this match, not a persistent season or currency. */
export function virusScores(s:VirusState){
 const town=s.result!==null&&s.result!=='takeover'
 return s.roles.map((r,i)=>{
  if(!s.result)return 0
  if(r==='saboteur')return s.result==='takeover'?4:0
  if(r==='marshal')return s.result==='saboteurs-out'?Math.max(0,6-Math.max(2,s.round)):0
  if(r==='wildcard'){
   const e=s.out[i]
   return e?.method==='eject'?[0,3,2,2,1][e.round]??0:0
  }
  return Number(town&&isCitizen(r))+Number((r==='citizen'||r==='reporter')&&!s.out[i])+Number(r==='researcher'&&s.result==='seal')
 })
}
export function virusView(s:VirusState,seat:string){
 const i=s.seats.indexOf(seat),kind=s.roles[i],choices=available(s,i)
 const scores=virusScores(s)
 return {phase:s.phase,round:s.round,step:s.step,deadline:s.deadline,
  board:s.seats.map((id,j)=>({id,number:j+1,exit:s.out[j]?{...s.out[j]}:null,revealed:s.out[j]||s.phase==='done'?s.roles[j]:null})),
  marked:s.marks.filter(m=>m!==null).length,research:s.research,report:s.report.slice(),result:s.result,
  mine:i<0?null:{role:kind,allies:group(kind)?s.seats.filter((_,j)=>i!==j&&s.roles[j]===kind):[],
   number:i+1,check:s.checked[i]?{...s.checked[i]}:null,leads:s.leads[i].map(lead=>({...lead})),used:{...s.used[i]},
   options:choices.map(kind=>({kind,targets:eligible(s,i,kind)})),order:s.orders[i]?{...s.orders[i]}:null},
  results:s.phase==='done'?s.seats.map((seat,j)=>({seat,number:j+1,role:s.roles[j],pieces:scores[j],key:j===s.key})).sort((a,b)=>b.pieces-a.pieces||a.number-b.number):null,
 }
}
export type VirusView=ReturnType<typeof virusView>
/** Bots receive exactly the projection a human occupying their seat would see. */
export function virusBot(v:VirusView,entropy:number):VirusAction|undefined{
 const p=v.mine
 if(!p||!p.options.length)return
 const random=(n:number,salt=0)=>((Math.imul(entropy+salt+Math.imul(v.round,7919),0x85ebca6b)>>>0)%n)
 const target=(k:VirusAction['kind'],exclude:readonly string[]=p.allies)=>{
  const opts=p.options.find(a=>a.kind===k)?.targets.filter(x=>!exclude.includes(x.seat))
  return opts?.[random(opts.length||1,k.length)]
 }
 const allows=(k:VirusAction['kind'])=>p.options.some(a=>a.kind===k)
 if(allows('start')){const t=target('start');if(t)return {kind:'start',target:t.index}}
 if(allows('inspect')){const t=target('inspect',[...p.allies,...p.leads.map(l=>l.seat)])??target('inspect');if(t)return {kind:'inspect',target:t.index}}
 if(allows('study')){const t=target('study');if(t)return {kind:'study',target:t.index}}
 if(allows('assist')&&random(5)>0)return {kind:'assist'}
 if(p.role==='marshal'&&allows('eject')&&v.round>1&&random(4)>0){const t=target('eject');if(t)return {kind:'eject',target:t.index}}
 if(p.role==='saboteur'&&p.check?.marked&&p.check.round===v.round-1&&allows('shield')){
  const self=p.options.find(o=>o.kind==='shield')!.targets.find(o=>o.index===p.number-1)
  if(self)return {kind:'shield',target:self.index}
 }
 if(p.role==='saboteur'&&v.round>=2&&allows('eject')&&random(3)===0){const t=target('eject');if(t)return {kind:'eject',target:t.index}}
 if(v.round>1&&v.marked&&allows('scan')&&random(3)===0)return {kind:'scan'}
 return {kind:'pass'}
}
