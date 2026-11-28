export const raceRules={min:3,max:12,finish:32,offices:[5,11,17,23],laps:34,setupMs:80_000,marketMs:18_000,turnMs:20_000,officeMs:16_000,tickets:4} as const
export const raceSubjects=['other','leader','trailer'] as const
export const raceTriggers=['one','two','three','jail','escaped','office'] as const
export const raceEffects=['advance','ticket','special'] as const
export const racePublic=['plain','gift','special','freedom'] as const
export const racePerks=['ticket','extra'] as const
type PublicRule=typeof racePublic[number]
export type RaceRule={subject:typeof raceSubjects[number];trigger:typeof raceTriggers[number];effect:typeof raceEffects[number]}
export type RaceFace=number|'jail'|'escape'
type Phase='draft'|'market'|'reply'|'roll'|'office'|'done'
export type RaceAction=
 |{kind:'draft';rule:RaceRule}|{kind:'offer';to:number}|{kind:'skip'}|{kind:'reply';accept:boolean}
 |{kind:'roll';die:'normal'|'special'}|{kind:'release'}|{kind:'gift';to:number}
 |{kind:'office';perk:typeof racePerks[number]}|{kind:'public';rule:PublicRule}
type Rider={pos:number;tickets:number;special:boolean;jailed:boolean;finish:number|null;usedLap:number}
type Offer={from:number;to:number}
type RaceEvent={kind:'roll'|'release'|'office'|'public'|'gift'|'swap';seat:string;detail:string;effects:{seat:string;effect:RaceRule['effect']}[]}
export type Race={
 seats:string[];seed:number;cursor:number;phase:Phase;lap:number;turn:number;step:number;opened:number;deadline:number|null
 rules:(RaceRule|null)[];riders:Rider[];offer:Offer|null;publicRule:PublicRule;officeUsed:boolean;history:RaceEvent[]
 ranks:string[]|null;end:'finish'|'lap-limit'|null
}
export type RaceView={
 seats:string[];phase:Phase;lap:number;step:number;actor:string|null;deadline:number|null;rulesLocked:boolean[]
 riders:Omit<Rider,'usedLap'>[];ownRule:RaceRule|null;ownRuleUsed:boolean;offer:(Offer&{rule?:RaceRule})|null;publicRule:PublicRule;
 officeUsed:boolean;history:RaceEvent[];ranks:string[]|null;end:Race['end'];revealed:(RaceRule|null)[]|null
}
const is=(options:readonly string[],value:unknown)=>typeof value==='string'&&options.includes(value)
const isIndex=(n:number,max:number)=>Number.isInteger(n)&&n>=0&&n<max
const defaultRule:RaceRule={subject:'other',trigger:'escaped',effect:'ticket'}
export function validRaceRule(rule:unknown):rule is RaceRule{
 if(!rule||typeof rule!=='object'||Array.isArray(rule))return false
 const r=rule as Record<string,unknown>
 return Object.keys(r).length===3&&is(raceSubjects,r.subject)&&is(raceTriggers,r.trigger)&&is(raceEffects,r.effect)
}
export const raceSubjectLabels={other:'another racer',leader:'a leading rival',trailer:'a trailing rival'}
export const raceTriggerLabels={one:'rolls 1',two:'rolls 2',three:'rolls 3',jail:'enters jail',escaped:'escapes jail',office:'lands at an office by die'}
export const raceEffectLabels={advance:'advance 2',ticket:'gain 1 escape ticket',special:'bank 1 special die'}
export const racePublicLabels={plain:'Standard race',gift:'Ticket exchange',special:'Special die exchange',freedom:'Freedom bonus'}
export const racePublicRules={
 plain:'No extra public action. Personal rules still apply.',
 gift:'On your turn, give an escape ticket to another racer instead of rolling.',
 special:'If not jailed, spend an escape ticket to roll the special die.',
 freedom:'After escaping jail, advance one extra space, then roll normally.'
}
export const racePieces=(rank:number,seats:number)=>rank<3?3-rank:seats===12&&rank>=9?[-1,-3,-5][rank-9]:0
export const describeRaceRule=(r:RaceRule)=>'If '+raceSubjectLabels[r.subject]+' '+raceTriggerLabels[r.trigger]+', I '+raceEffectLabels[r.effect]+'.'
// The stream is private to the host. A client submits a die choice, never a result.
export function raceFace(seed:number,cursor:number,special:boolean):RaceFace{
 let x=(seed+Math.imul(cursor+1,0x9e3779b9))>>>0
 x=Math.imul(x^(x>>>16),0x85ebca6b)
 x=Math.imul(x^(x>>>13),0xc2b2ae35)
 const face=((x^(x>>>16))>>>0)%6
 return (special?[1,2,2,3,3,3]:[1,2,2,3,'jail','escape'] as const)[face]
}
export function raceStart(seats:readonly string[],seed:number,now:number):Race{
 if(seats.length<raceRules.min||seats.length>raceRules.max||new Set(seats).size!==seats.length)throw new TypeError('Rules Race requires three to twelve distinct seats.')
 return {seats:[...seats],seed,phase:'draft',cursor:0,lap:1,turn:0,step:0,opened:now,deadline:now+raceRules.setupMs,
 rules:seats.map(()=>null),riders:seats.map(()=>({pos:0,tickets:1,special:false,jailed:false,finish:null,usedLap:0})),
 offer:null,publicRule:'plain',officeUsed:false,history:[],ranks:null,end:null}
}
const stage=(s:Race,phase:Exclude<Phase,'done'|'draft'>,now:number,turn=s.turn):Race=>({...s,phase,turn,
 step:s.step+1,opened:now,deadline:now+(phase==='office'?raceRules.officeMs:phase==='roll'?raceRules.turnMs:raceRules.marketMs)})
const event=(s:Race,entry:RaceEvent):Race=>({...s,history:[...s.history.slice(-17),entry]})
const change=(s:Race,i:number,patch:Partial<Rider>):Race=>({...s,riders:s.riders.map((r,j)=>i===j?{...r,...patch}:r)})
const ticket=(s:Race,i:number)=>change(s,i,{tickets:Math.min(raceRules.tickets,s.riders[i].tickets+1)})
const office=(position:number)=>raceRules.offices.some(n=>n===position)
function progress(s:Race,i:number,amount:number):Race{
 const r=s.riders[i]
 if(r.jailed||r.finish!==null)return s
 const pos=Math.min(raceRules.finish,r.pos+amount)
 const finish=pos===raceRules.finish?Math.max(...s.riders.map(rider=>rider.finish??0))+1:null
 return change(s,i,{pos,finish})
}
function finish(s:Race,end:NonNullable<Race['end']>,now:number):Race{
 const order=s.riders.map((r,i)=>({r,i})).sort((a,b)=>(a.r.finish??100)-(b.r.finish??100)||b.r.pos-a.r.pos||a.i-b.i)
 return {...s,phase:'done',step:s.step+1,opened:now,deadline:null,end,ranks:order.map(({i})=>s.seats[i])}
}
function nextMarket(s:Race,now:number){
 const clean={...s,offer:null}
 return s.turn+1<s.seats.length?stage(clean,'market',now,s.turn+1):stage(clean,'roll',now,0)
}
function nextTurn(s:Race,now:number){
 if(s.riders.every(r=>r.finish!==null))return finish(s,'finish',now)
 for(let offset=1;offset<=s.seats.length;offset++){
  const turn=(s.turn+offset)%s.seats.length
  if(s.riders[turn].finish!==null)continue
  const lap=s.lap+(turn<=s.turn?1:0)
  return lap>raceRules.laps?finish(s,'lap-limit',now):stage({...s,lap,officeUsed:false},'roll',now,turn)
 }
 return finish(s,'finish',now)
}
function settleEffects(original:Race,base:Race,actor:number,events:RaceRule['trigger'][]){
 let next=base
 const effects:RaceEvent['effects']=[]
 const live=original.riders.filter(r=>r.finish===null)
 const position=original.riders[actor].pos
 const best=Math.max(...live.map(r=>r.pos)),last=Math.min(...live.map(r=>r.pos))
 original.rules.forEach((r,i)=>{
  const rider=next.riders[i]
  if(!r||i===actor||rider.finish!==null||rider.usedLap===original.lap||!events.includes(r.trigger)||
     r.subject==='leader'&&position!==best||r.subject==='trailer'&&position!==last||
     r.effect==='advance'&&rider.jailed||r.effect==='ticket'&&rider.tickets>=raceRules.tickets||
     r.effect==='special'&&rider.special)return
  next=r.effect==='advance'?progress(next,i,2):r.effect==='ticket'?ticket(next,i):change(next,i,{special:true})
  next=change(next,i,{usedLap:original.lap})
  effects.push({seat:next.seats[i],effect:r.effect})
 })
 if(events.includes('escaped')&&original.publicRule==='freedom')next=progress(next,actor,1)
 return {next,effects}
}
function release(s:Race,now:number,spend:boolean):Race{
 const i=s.turn
 const base=change(s,i,{jailed:false,...(spend?{tickets:s.riders[i].tickets-1}:{})})
 const {next,effects}=settleEffects(s,base,i,['escaped'])
 const logged=event(next,{kind:'release',seat:s.seats[i],detail:spend?'used an escape ticket':'rolled escape in jail',effects})
 return logged.riders[i].finish===null?stage(logged,'roll',now):nextTurn(logged,now)
}
function doRoll(s:Race,die:'normal'|'special',now:number):Race|null{
 const i=s.turn,rider=s.riders[i],special=die==='special'
 if(special&&(rider.jailed||!rider.special&&(s.publicRule!=='special'||rider.tickets<=0)))return null
 let base={...s,cursor:s.cursor+1}
 if(special)base=change(base,i,rider.special?{special:false}:{tickets:rider.tickets-1})
 const face=raceFace(s.seed,s.cursor,special)
 if(rider.jailed&&face==='escape')return release(base,now,false)
 const triggers:RaceRule['trigger'][]=[]
 let landedOffice=false
 if(typeof face==='number'){
  triggers.push((['one','two','three'] as const)[face-1])
  if(!rider.jailed){
   base=progress(base,i,face)
   landedOffice=office(base.riders[i].pos)
   if(landedOffice)triggers.push('office')
  }
 }else if(face==='jail'&&!rider.jailed){base=change(base,i,{jailed:true});triggers.push('jail')}
 const {next,effects}=settleEffects(s,base,i,triggers)
 const detail=(special?'special die · ':'regular die · ')+face+(rider.jailed?' · still in jail':'')
 const logged=event(next,{kind:'roll',seat:s.seats[i],detail,effects})
 return landedOffice&&!s.officeUsed?stage(logged,'office',now):nextTurn(logged,now)
}
export function raceAct(s:Race,seat:string,a:RaceAction,now:number):Race|null{
 const i=s.seats.indexOf(seat)
 if(i<0||!Number.isFinite(now)||s.deadline===null||now<s.opened||now>=s.deadline)return null
 if(s.phase==='draft'){
  if(a.kind!=='draft'||s.rules[i]||!validRaceRule(a.rule))return null
  const next={...s,rules:s.rules.map((r,j)=>i===j?{...a.rule}:r)}
  return next.rules.every(Boolean)?stage(next,'market',now):next
 }
 if(s.phase==='reply'){
  const pending=s.offer!
  if(a.kind!=='reply'||typeof a.accept!=='boolean'||i!==pending.to)return null
  if(!a.accept)return nextMarket(s,now)
  const rules=s.rules.slice()
  ;[rules[pending.from],rules[i]]=[rules[i],rules[pending.from]]
  return nextMarket(event({...s,rules},{kind:'swap',seat:s.seats[pending.from],detail:'swapped personal rules',effects:[]}),now)
 }
 if(i!==s.turn)return null
 if(s.phase==='market'){
  if(a.kind==='skip')return nextMarket(s,now)
  return a.kind==='offer'&&isIndex(a.to,s.seats.length)&&i!==a.to?stage({...s,offer:{from:i,to:a.to}},'reply',now):null
 }
 if(s.phase==='office'){
  if(a.kind==='public'&&is(racePublic,a.rule))return nextTurn(event({...s,publicRule:a.rule},{kind:'public',seat,detail:racePublicLabels[a.rule],effects:[]}),now)
  if(a.kind==='office'&&is(racePerks,a.perk)){
   const next=event({...s,officeUsed:true},{kind:'office',seat,detail:a.perk==='ticket'?'took an escape ticket':'earned an extra roll',effects:[]})
   return a.perk==='extra'?stage(next,'roll',now):nextTurn(ticket(next,i),now)
  }
  return null
 }
 if(s.phase!=='roll')return null
 if(a.kind==='roll'&&(a.die==='normal'||a.die==='special'))return doRoll(s,a.die,now)
 const r=s.riders[i]
 if(a.kind==='release'&&r.jailed&&r.tickets>0)return release(s,now,true)
 if(a.kind==='gift'&&s.publicRule==='gift'&&isIndex(a.to,s.seats.length)&&a.to!==i&&r.tickets>0&&
   s.riders[a.to].tickets<raceRules.tickets&&s.riders[a.to].finish===null){
  const next=ticket(change(s,i,{tickets:r.tickets-1}),a.to)
  return nextTurn(event(next,{kind:'gift',seat,detail:'passed a ticket to another racer',effects:[{seat:s.seats[a.to],effect:'ticket'}]}),now)
 }
 return null
}
export function raceTick(s:Race,now:number):Race{
 if(s.deadline===null||!Number.isFinite(now)||now<s.deadline)return s
 if(s.phase==='draft')return stage({...s,rules:s.rules.map(r=>r??{...defaultRule})},'market',now)
 if(s.phase==='market'||s.phase==='reply')return nextMarket(s,now)
 if(s.phase==='office')return nextTurn(ticket(s,s.turn),now)
 if(s.phase==='roll')return doRoll(s,'normal',now)!
 return s
}
export function raceView(s:Race,seat?:string):RaceView{
 const i=s.seats.indexOf(seat??'')
 const actor=s.phase==='draft'||s.phase==='done'?null:s.seats[s.phase==='reply'?s.offer!.to:s.turn]
 const offer=s.offer?{...s.offer,...(i===s.offer.to||i===s.offer.from?{rule:s.rules[s.offer.from]!}:{})}:null
 return {seats:s.seats,phase:s.phase,step:s.step,lap:s.lap,deadline:s.deadline,actor,offer,rulesLocked:s.rules.map(Boolean),
  riders:s.riders.map(({usedLap,...r})=>r),ownRule:s.rules[i]??null,ownRuleUsed:s.riders[i]?.usedLap===s.lap,
  publicRule:s.publicRule,officeUsed:s.officeUsed,history:s.history,ranks:s.ranks,end:s.end,revealed:s.phase==='done'?s.rules:null}
}
export function raceBot(v:RaceView,seat:string,seed:number,level:'easy'|'normal'|'hard'):RaceAction|null{
 const i=v.seats.indexOf(seat)
 if(i<0)return null
 if(v.phase==='draft'&&!v.rulesLocked[i]){
  const face=raceFace(seed,i,true)
  return {kind:'draft',rule:level==='easy'?defaultRule:{subject:'other',trigger:i%2?'two':'jail',effect:face===3?'advance':'special'}}
 }
 if(v.actor!==seat)return null
 if(v.phase==='market')return {kind:'skip'}
 if(v.phase==='reply')return {kind:'reply',accept:level==='easy'||v.offer?.rule?.effect==='advance'}
 const r=v.riders[i]
 if(v.phase==='office'){
  if(level!=='easy'&&v.publicRule==='plain'&&r.tickets>=2)return {kind:'public',rule:'special'}
  return {kind:'office',perk:r.tickets===0?'ticket':'extra'}
 }
 if(v.phase==='roll'){
  if(r.jailed&&r.tickets>0)return {kind:'release'}
  const special=!r.jailed&&(r.special||v.publicRule==='special'&&r.tickets>1&&level!=='easy')
  return {kind:'roll',die:special?'special':'normal'}
 }
 return null
}
