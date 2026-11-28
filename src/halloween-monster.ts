export const monsterRules={min:3,max:16,rounds:6,allianceMs:30_000,offerMs:15_000,acceptMs:12_000,attackMs:30_000,reviewMs:9_000} as const
export const monsterNames=['Lantern Imp','Gourd Wisp','Marsh Eye','Candle Bat','Bell Sprite','Bramble Mask'] as const
export const weapons=['dagger','blade'] as const
export type Weapon=typeof weapons[number]
type Phase='alliance'|'offers'|'accept'|'attack'|'review'|'done'
export type MonsterCard={id:number;kind:number;hp:number;max:number;loot:boolean}
type Gift={to:string|null;points:number}
type Strike={lane:number;weapon:Weapon}
type Finish={seat:string;lane:number;target:MonsterCard;replacement:MonsterCard|null;points:number;loot:boolean}
type Move={outcome:'empty'|'hit'|'finish';damage:number;lane:number;weapon:Weapon;target:MonsterCard|null}
type Result={seat:string;rank:number;score:number;unpooled:number;groupSize:number}
export type MonsterAction={kind:'alliance';others:string[]}|({kind:'offer'}&Gift)|{kind:'accept';from:string[]}|({kind:'strike'}&Strike)|{kind:'advance'}
export type MonsterMatch={
 seats:readonly string[];phase:Phase;step:number;round:number;deadline:number|null;
 points:readonly number[];blades:readonly number[];lanes:readonly (MonsterCard|null)[];queue:readonly MonsterCard[];
 teams:readonly (readonly string[])[];proposals:readonly (string[]|null)[];offers:readonly (Gift|null)[];accepts:readonly (string[]|null)[];
 strikes:readonly (Strike|null)[];order:readonly string[];finals:readonly Finish[];moves:readonly (Move|null)[];results:Result[]|null;
}

function roller(seed:number){
 let x=seed|0
 return (upper:number)=>{
  x=(x+0x6d2b79f5)|0
  let t=Math.imul(x^(x>>>15),x|1)
  t^=t+Math.imul(t^(t>>>7),t|61)
  return ((t^(t>>>14))>>>0)%upper
 }
}

export function monsterStart(seats:readonly string[],seed:number,now:number):MonsterMatch{
 if(seats.length<monsterRules.min||seats.length>monsterRules.max||new Set(seats).size!==seats.length)throw new Error('Invalid monster seats')
 const pick=roller(seed),cards=Array.from({length:3*seats.length+6},(_,id)=>{
  const hp=2+pick(6)
  return {id,kind:pick(monsterNames.length),hp,max:hp,loot:pick(4)===0}
 })
 const blanks=seats.map(()=>null),n=seats.length>=10?4:3
 return {seats:[...seats],phase:'alliance',step:0,round:1,deadline:now+monsterRules.allianceMs,points:seats.map(()=>5),blades:seats.map(()=>1),
  lanes:cards.slice(0,n),queue:cards.slice(n),teams:[],proposals:blanks,offers:blanks,accepts:blanks,strikes:blanks,order:[],finals:[],moves:blanks,results:null}
}

const set=<T>(values:readonly T[],i:number,value:T)=>values.map((old,j)=>i===j?value:old)
const group=(s:MonsterMatch,seat:string)=>s.teams.find(t=>t.includes(seat))??[]
const noGift={to:null,points:0}
const same=<T>(a:readonly T[],b:readonly T[])=>a.length===b.length&&a.every((x,i)=>x===b[i])
const phase=(s:MonsterMatch,p:Phase,now:number,ms:number):MonsterMatch=>({...s,phase:p,step:s.step+1,deadline:now+ms})
const laneExists=(s:MonsterMatch,l:number)=>Number.isInteger(l)&&l>=0&&l<s.lanes.length&&s.lanes[l]!==null

function openAttack(s:MonsterMatch,now:number){
 const ids=[...s.seats],prior=s.order,points=s.points
 const rank=(seat:string)=>s.seats.indexOf(seat)
 const marker=(s.round-1)%ids.length
 const rotating=(seat:string)=>(rank(seat)-marker+ids.length)%ids.length
 const order=ids.sort((a,b)=>points[rank(b)]-points[rank(a)]||(prior.length?prior.indexOf(b)-prior.indexOf(a):0)||rotating(a)-rotating(b))
 return phase({...s,order},'attack',now,monsterRules.attackMs)
}

function openRound(s:MonsterMatch,now:number){
 const blank=s.seats.map(()=>null)
 const next={...s,offers:blank,accepts:blank,strikes:blank,moves:blank,finals:[]}
 return s.teams.some(t=>t.length>1)?phase(next,'offers',now,monsterRules.offerMs):openAttack(next,now)
}

function finalizeTeams(s:MonsterMatch,now:number){
 const teams:string[][]=[]
 for(const [i,seat] of s.seats.entries()){
  if(teams.some(group=>group.includes(seat)))continue
  const proposal=s.proposals[i]
  teams.push(proposal&&proposal.every(person=>{
   const other=s.proposals[s.seats.indexOf(person)]
   return other!==null&&same(other,proposal)
  })?[...proposal]:[seat])
 }
 return openRound({...s,teams},now)
}

function finishOffers(s:MonsterMatch,now:number){
 const next=phase({...s,offers:s.offers.map(p=>p??noGift)},'accept',now,monsterRules.acceptMs)
 return next.offers.some(g=>g?.to)?next:openAttack(next,now)
}
function inbound(s:MonsterMatch,seat:string){
 return s.offers.flatMap((gift,i)=>gift?.to===seat?[{from:s.seats[i],points:gift.points}]:[])
}
function finishGifts(s:MonsterMatch,now:number){
 const points=[...s.points]
 for(const [i,gift] of s.offers.entries())if(gift?.to){
  const j=s.seats.indexOf(gift.to)
  if(!s.accepts[j]?.includes(s.seats[i]))continue
  points[i]-=gift.points
  points[j]+=gift.points
 }
 return openAttack({...s,points},now)
}

function strikeDefault(s:MonsterMatch):Strike|null{
 const lane=s.lanes.findIndex(m=>m!==null)
 return lane<0?null:{lane,weapon:'dagger'}
}

function settleAttacks(s:MonsterMatch,now:number){
 const queue=[...s.queue],lanes=[...s.lanes],points=[...s.points],blades=[...s.blades]
 const moves:Array<Move|null>=s.seats.map(()=>null),finals:Finish[]=[]
 for(const seat of s.order){
  const i=s.seats.indexOf(seat),strike=s.strikes[i]??strikeDefault(s)
  if(!strike)continue
  const {lane,weapon}=strike,value=weapon==='dagger'?1:3
  if(weapon==='blade')blades[i]--
  const target=lanes[lane]
  if(!target){moves[i]={outcome:'empty',damage:0,lane,weapon,target:null};continue}
  const damage=Math.min(value,target.hp),hp=target.hp-damage
  moves[i]={outcome:hp>0?'hit':'finish',damage,lane,weapon,target:{...target}}
  if(hp>0){lanes[lane]={...target,hp};continue}
  points[i]+=target.max
  if(target.loot)blades[i]++
  const replacement=queue.shift()??null
  lanes[lane]=replacement
  finals.push({seat,lane,target:{...target,hp:0},replacement,points:target.max,loot:target.loot})
 }
 return phase({...s,queue,lanes,points,blades,moves,finals,strikes:s.seats.map(()=>null)},'review',now,monsterRules.reviewMs)
}

function result(s:MonsterMatch):MonsterMatch{
 const data=s.seats.map((seat,i)=>{
  const t=group(s,seat),total=t.reduce((sum,id)=>sum+s.points[s.seats.indexOf(id)],0)
  return {seat,total,groupSize:t.length,unpooled:s.points[i]}
 })
 const compare=(a:typeof data[number],b:typeof data[number])=>b.total*a.groupSize-a.total*b.groupSize
 data.sort(compare)
 const results=data.map(row=>({seat:row.seat,rank:data.findIndex(r=>compare(row,r)===0)+1,score:row.total/row.groupSize,unpooled:row.unpooled,groupSize:row.groupSize}))
 return {...s,phase:'done',step:s.step+1,deadline:null,results}
}

function afterReview(s:MonsterMatch,now:number){
 return s.round>=monsterRules.rounds||s.queue.length===0&&s.lanes.every(l=>l===null)?result(s):openRound({...s,round:s.round+1},now)
}

export function monsterAct(s:MonsterMatch,seat:string,action:MonsterAction,now:number):MonsterMatch|null{
 const i=s.seats.indexOf(seat)
 if(i<0||s.deadline===null||now>=s.deadline)return null
 if(s.phase==='alliance'&&action.kind==='alliance'){
  const {others}=action
  if(s.proposals[i]||others.length>2||new Set(others).size!==others.length||others.some(id=>id===seat||!s.seats.includes(id)))return null
  const proposal=s.seats.filter(id=>id===seat||others.includes(id))
  const next={...s,proposals:set(s.proposals,i,proposal)}
  return next.proposals.every(x=>x!==null)?finalizeTeams(next,now):next
 }
 if(s.phase==='offers'&&action.kind==='offer'){
  const {to,points}=action
  if(s.offers[i]||group(s,seat).length<2||!Number.isInteger(points)||points<0||points>=s.points[i]||
   (to===null?points!==0:points<1||to===seat||!group(s,seat).includes(to)))return null
  const next={...s,offers:set(s.offers,i,{to,points})}
  return s.seats.every((id,j)=>group(s,id).length<2||next.offers[j]!==null)?finishOffers(next,now):next
 }
 if(s.phase==='accept'&&action.kind==='accept'){
  const incoming=inbound(s,seat)
  if(s.accepts[i]||incoming.length===0||new Set(action.from).size!==action.from.length||action.from.some(id=>!incoming.some(g=>g.from===id)))return null
  const next={...s,accepts:set(s.accepts,i,[...action.from])}
  return s.seats.every((id,j)=>!inbound(s,id).length||next.accepts[j]!==null)?finishGifts(next,now):next
 }
 if(s.phase==='attack'&&action.kind==='strike'){
  if(s.strikes[i]||!laneExists(s,action.lane)||!weapons.includes(action.weapon)||action.weapon==='blade'&&s.blades[i]<1)return null
  const next={...s,strikes:set(s.strikes,i,{lane:action.lane,weapon:action.weapon})}
  return next.strikes.every(x=>x!==null)?settleAttacks(next,now):next
 }
 return s.phase==='review'&&action.kind==='advance'?afterReview(s,now):null
}

export function monsterTick(s:MonsterMatch,now:number):MonsterMatch{
 if(s.deadline===null||now<s.deadline)return s
 switch(s.phase){
 case 'alliance':return finalizeTeams(s,now)
 case 'offers':return finishOffers(s,now)
 case 'accept':return finishGifts(s,now)
 case 'attack':return settleAttacks(s,now)
 case 'review':return afterReview(s,now)
 default:return s
 }
}

export function monsterView(s:MonsterMatch,seat:string){
 const i=s.seats.indexOf(seat),eligible=i>=0
 const outgoing=s.phase==='offers'||s.phase==='accept'?s.offers[i]??null:null
 const incoming=eligible&&s.phase==='accept'?inbound(s,seat):[]
 const mine=eligible?{id:seat,points:s.points[i],blades:s.blades[i],proposal:s.phase==='alliance'?s.proposals[i]:null,offer:outgoing,
  accepted:s.phase==='accept'?s.accepts[i]:null,strike:s.phase==='attack'?s.strikes[i]:null,move:s.phase==='review'||s.phase==='done'?s.moves[i]:null}:null
 return {phase:s.phase,step:s.step,round:s.round,deadline:s.deadline,roster:s.seats.map((id,j)=>({id,points:s.points[j]})),
  alliance:s.phase==='alliance'?null:eligible?[...group(s,seat)]:null,teams:s.phase==='alliance'?[]:s.teams,incoming,mine,
  order:s.phase==='attack'||s.phase==='review'||s.phase==='done'?s.order:[],lanes:s.lanes,reserveCount:s.queue.length,
  finals:s.phase==='review'||s.phase==='done'?s.finals:[],results:s.results}
}
export type MonsterView=ReturnType<typeof monsterView>

export function monsterBot(v:MonsterView,bots:readonly string[],level:'easy'|'normal'|'hard'='normal'):MonsterAction|null{
 const m=v.mine
 if(!m)return null
 if(v.phase==='alliance'&&!m.proposal){
  const i=bots.indexOf(m.id),start=Math.floor(i/3)*3
  return {kind:'alliance',others:i<0?[]:bots.slice(start,start+3).filter(id=>id!==m.id)}
 }
 if(v.phase==='offers'&&!m.offer&&(v.alliance?.length??0)>1){
  const target=v.roster.filter(s=>s.id!==m.id&&v.alliance?.includes(s.id)).sort((a,b)=>a.points-b.points)[0]
  return {kind:'offer',to:target&&m.points>=target.points+3?target.id:null,points:target&&m.points>=target.points+3?1:0}
 }
 if(v.phase==='accept'&&!m.accepted&&v.incoming.length)return {kind:'accept',from:v.incoming.map(g=>g.from)}
 if(v.phase!=='attack'||m.strike)return null
 const live=v.lanes.flatMap((card,lane)=>card?[{card,lane}]:[])
 const position=v.order.indexOf(m.id)
 if(level==='easy'){
  const next=live[(position+v.round)%live.length]
  return next?{kind:'strike',lane:next.lane,weapon:next.card.hp<=3&&next.card.hp>1&&m.blades?'blade':'dagger'}:null
 }
 const ranked=live.map(({card,lane})=>{
  const weapon:Weapon=m.blades&&card.hp>1&&card.hp<=3?'blade':'dagger'
  const lethal=card.hp<=(weapon==='blade'?3:1)
  return {lane,weapon,score:lethal?10+card.max+(card.loot?2:0)-(weapon==='blade'?(level==='hard'?1.25:1):0):5-card.hp}
 }).sort((a,b)=>b.score-a.score)
 const best=ranked[0]
 return best?{kind:'strike',lane:best.lane,weapon:best.weapon}:null
}
