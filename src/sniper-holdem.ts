export const sniperRules={chips:20,ante:1,min:2,max:8,rounds:8,cap:3,reviewMs:18_000} as const
export const sniperCategories=['High card','One pair','Two pair','Three of a kind','Straight','Full house','Four of a kind'] as const
// Last player can open, then the last caller can raise: n + (n − 1) + (n − 1) actions per street.
export const sniperStepMax=sniperRules.rounds*(2*(3*sniperRules.max-2)+sniperRules.max+1)-1
export const sniperSimple=['check','call','fold','pass','next'] as const
export type SniperAction={kind:typeof sniperSimple[number]}|{kind:'bet';to:number}|{kind:'snipe';category:number;rank:number}
type Pair=readonly [number,number]
type Hand={category:number;rank:number;label:string;best:number[]}
export type SniperDeal=readonly {hands:readonly Pair[];community:readonly [number,number,number,number]}[]
type Phase={kind:'bet';street:0|1;actor:number;deadline:number;target:number;raised:boolean;pending:number[];paid:number[]}
 |{kind:'snipe';actor:number;deadline:number;pending:number[]}|{kind:'review';nextAt:number}|{kind:'finished'}
type Call={id:string;category:number;rank:number}
type Move={id:string;kind:'check'|'call'|'fold'|'bet';amount:number;street:number}
type Result={winners:string[];allHit:boolean;uncontested:boolean;pot:number;awards:number[];
 rows:{id:string;folded:boolean;hit:boolean;cards:Pair|null;hand:Hand|null}[]}
export type SniperState={
 seats:string[];stacks:number[];phase:Phase;round:number;step:number;opener:number;pot:number;
 board:number[];contributions:number[];window:number;remaining:number[];deal:SniperDeal;calls:Call[];log:Move[];
 result:Result|null;end:'rounds'|'one-stack'|'clock'|null
}

function generator(seed:number){
 let n=seed|0
 return (bound:number)=>{
  n=(n+0x6d2b79f5)|0
  let x=Math.imul(n^n>>>15,n|1)
  x^=x+Math.imul(x^x>>>7,x|61)
  return ((x^x>>>14)>>>0)%bound
 }
}
export function sniperDeck(random:(bound:number)=>number){
 const deck=Array.from({length:40},(_,i)=>i%10+1)
 for(let i=deck.length-1;i>0;i--){const j=random(i+1);[deck[i],deck[j]]=[deck[j],deck[i]]}
 return deck
}
export function sniperDeal(seats:number,random:(bound:number)=>number):SniperDeal{
 return Array.from({length:sniperRules.rounds},()=>{
  const deck=sniperDeck(random),base=2*seats
  return {hands:Array.from({length:seats},(_,i)=>[deck[i],deck[seats+i]] as Pair),community:[deck[base],deck[base+1],deck[base+2],deck[base+3]]}
 })
}
function score(cards:readonly number[]):Hand{
 const sorted=[...cards].sort((a,b)=>b-a)
 const counts=Array<number>(11).fill(0)
 sorted.forEach(n=>counts[n]++)
 const ranks=Array.from(new Set(sorted)).sort((a,b)=>counts[b]-counts[a]||b-a)
 const groups=ranks.map(n=>counts[n])
 const straight=groups.length===5&&ranks[0]-ranks[4]===4
 const category=groups[0]===4?6:groups[0]===3&&groups[1]===2?5:straight?4:groups[0]===3?3:groups[0]===2&&groups[1]===2?2:groups[0]===2?1:0
 return {category,rank:ranks[0]??0,label:sniperCategories[category],best:sorted}
}
export function sniperHand(cards:readonly number[]):Hand{
 if(cards.length<6)return score(cards)
 let best=score(cards.slice(1))
 for(let skip=1;skip<cards.length;skip++){
  const next=score(cards.filter((_,i)=>i!==skip))
  if(next.category>best.category||next.category===best.category&&next.rank>best.rank)best=next
 }
 return best
}
export const sniperCompare=(a:Hand,ap:Pair,b:Hand,bp:Pair)=>a.category-b.category||a.rank-b.rank||Math.max(...ap)-Math.max(...bp)||(ap[0]+ap[1])-(bp[0]+bp[1])
export function sniperTarget(category:number,rank:number){
 return Number.isInteger(category)&&category>=0&&category<sniperCategories.length&&Number.isInteger(rank)&&rank<=10&&rank>=(category===0?6:category===4?5:category===2?2:1)
}
const patch=(values:number[],index:number,fn:(old:number)=>number)=>values.map((n,i)=>i===index?fn(n):n)
const order=(g:SniperState,start=g.opener)=>g.seats.map((_,i)=>(start+i)%g.seats.length).filter(i=>g.remaining.includes(i))
const dealAt=(g:SniperState)=>g.deal[g.round-1]
const maxTo=(g:SniperState,paid:number[])=>Math.min(sniperRules.cap,...g.remaining.map(i=>g.stacks[i]+paid[i]))
function enterSnipe(g:SniperState,now:number):SniperState{
 const turn=order(g)
 return {...g,phase:{kind:'snipe',actor:turn[0],deadline:now+g.window,pending:turn.slice(1)}}
}
function openStreet(g:SniperState,street:0|1,now:number):SniperState{
 const board=[...dealAt(g).community.slice(0,street===0?2:4)]
 const next={...g,board}
 const paid=g.seats.map(()=>0)
 if(maxTo(g,paid)===0)return street===0?openStreet(next,1,now):enterSnipe(next,now)
 const turn=order(g)
 return {...next,phase:{kind:'bet',street,actor:turn[0],deadline:now+g.window,target:0,raised:false,pending:turn.slice(1),paid}}
}
function begin(g:SniperState,now:number):SniperState{
 const remaining=g.stacks.flatMap((n,i)=>n>=sniperRules.ante?[i]:[])
 const opener=g.round?(g.opener+1)%g.seats.length:g.opener
 const contributions=g.seats.map((_,i)=>remaining.includes(i)?sniperRules.ante:0)
 return openStreet({...g,opener,remaining,contributions,round:g.round+1,result:null,calls:[],log:[],
  stacks:g.stacks.map((n,i)=>n-contributions[i]),pot:remaining.length*sniperRules.ante},0,now)
}
export function sniperStart(seats:readonly string[],seed:number,now:number,window:number,deal=sniperDeal(seats.length,generator(seed))):SniperState{
 if(seats.length<sniperRules.min||seats.length>sniperRules.max||new Set(seats).size!==seats.length||seats.some(s=>!s))throw new RangeError('Sniper Hold’em requires 2–8 distinct seats.')
 return begin({seats:[...seats],stacks:seats.map(()=>sniperRules.chips),phase:{kind:'finished'},round:0,step:0,opener:(seed>>>0)%seats.length,pot:0,
  window,remaining:[],board:[],contributions:[],deal,calls:[],log:[],result:null,end:null},now)
}
function settle(g:SniperState,now:number,uncontested=false):SniperState{
 const {hands}=dealAt(g)
 const rows=g.seats.map((id,i)=>{
  const live=g.remaining.includes(i)
  const cards=live&&!uncontested?[...hands[i]] as Pair:null
  const hand=cards?sniperHand([...cards,...g.board]):null
  // A declaration is aimed at opponents, not the declaring seat itself.
  const hit=!!hand&&g.calls.some(c=>c.id!==id&&c.category===hand.category&&c.rank===hand.rank)
  return {id,folded:!live,hit,cards,hand}
 })
 const pool=order(g).filter(i=>!rows[i].hit)
 const allHit=!uncontested&&pool.length===0
 const best=uncontested?g.remaining[0]:pool.reduce<number|undefined>((a,b)=>a===undefined||sniperCompare(rows[b].hand!,hands[b],rows[a].hand!,hands[a])>0?b:a,undefined)
 const winners=uncontested?[best!]:allHit?order(g):pool.filter(i=>sniperCompare(rows[i].hand!,hands[i],rows[best!].hand!,hands[best!])===0)
 const awards=g.seats.map(()=>0)
 winners.forEach((i,k)=>{awards[i]=Math.floor(g.pot/winners.length)+Number(k<g.pot%winners.length)})
 const stacks=g.stacks.map((n,i)=>n+awards[i])
 const end=g.round===sniperRules.rounds?'rounds':stacks.filter(n=>n>=sniperRules.ante).length<=1?'one-stack':null
 return {...g,stacks,pot:0,phase:end?{kind:'finished'}:{kind:'review',nextAt:now+sniperRules.reviewMs},end,
  result:{winners:winners.map(i=>g.seats[i]),allHit,uncontested,pot:g.pot,rows,awards}}
}
function legal(g:SniperState,i:number,host=false){
 const p=g.phase,own='actor' in p&&p.actor===i
 const pBet=own&&p.kind==='bet'?p:null
 const due=pBet?pBet.target-pBet.paid[i]:0
 const cap=pBet?maxTo(g,pBet.paid):0
 return {check:!!pBet&&due===0,call:due||null,fold:!!pBet,
  bet:pBet&&!pBet.raised&&cap>pBet.target?[pBet.target+1,cap] as const:null,
  snipe:own&&p.kind==='snipe',next:host&&i>=0&&p.kind==='review'}
}
export function sniperApply(g:SniperState,seat:string,action:SniperAction,now:number):SniperState|null{
 if(!action||typeof action!=='object')return null
 const i=g.seats.indexOf(seat),p=g.phase
 if(i<0||('deadline' in p&&now>=p.deadline)||('nextAt' in p&&now>=p.nextAt))return null
 const stepped={...g,step:g.step+1}
 if(p.kind==='review')return action.kind==='next'?begin(stepped,now):null
 if(!('actor' in p)||p.actor!==i)return null
 if(p.kind==='snipe'){
  if(action.kind!=='pass'&&(action.kind!=='snipe'||!sniperTarget(action.category,action.rank)))return null
  const calls=action.kind==='snipe'?[...g.calls,{id:seat,category:action.category,rank:action.rank}]:g.calls
  const [actor,...pending]=p.pending
  return actor===undefined?settle({...stepped,calls},now):{...stepped,calls,phase:{kind:'snipe',actor,pending,deadline:now+g.window}}
 }
 const l=legal(g,i),{kind}=action
 if(kind==='fold'){
  const remaining=g.remaining.filter(x=>x!==i)
  const next:SniperState={...stepped,remaining,log:[...g.log,{id:seat,kind,amount:0,street:p.street}]}
  if(remaining.length===1)return settle(next,now,true)
  return advanceBet(next,p,p.pending,now)
 }
 if(kind==='check'&&!l.check||kind==='call'&&!l.call||kind==='bet'&&(!l.bet||!Number.isInteger(action.to)||action.to<l.bet[0]||action.to>l.bet[1]))return null
 if(kind!=='check'&&kind!=='call'&&kind!=='bet')return null
 const total=kind==='bet'?action.to:p.target
 const amount=total-p.paid[i]
 const paid=patch(p.paid,i,()=>total)
 const next:SniperState={...stepped,pot:g.pot+amount,stacks:patch(g.stacks,i,n=>n-amount),
  contributions:patch(g.contributions,i,n=>n+amount),log:[...g.log,{id:seat,kind,amount,street:p.street}]}
 const pending=kind==='bet'?order(g,(i+1)%g.seats.length).filter(j=>j!==i&&paid[j]<total):p.pending
 return advanceBet(next,{...p,paid,target:total,raised:p.raised||kind==='bet'&&p.target>0},pending,now)
}
function advanceBet(g:SniperState,p:Extract<Phase,{kind:'bet'}>,pending:number[],now:number){
 const [actor,...rest]=pending
 if(actor!==undefined)return {...g,phase:{...p,actor,pending:rest,deadline:now+g.window}}
 return p.street===0?openStreet(g,1,now):enterSnipe(g,now)
}
export function sniperTick(g:SniperState,now:number):SniperState{
 const p=g.phase
 if('deadline' in p&&now>=p.deadline){
  const next=sniperApply(g,g.seats[p.actor],{kind:p.kind==='snipe'?'pass':p.paid[p.actor]===p.target?'check':'fold'},p.deadline-1)
  if(!next)return g
  const phase=next.phase
  return {...next,phase:'deadline' in phase?{...phase,deadline:now+g.window}:phase.kind==='review'?{...phase,nextAt:now+sniperRules.reviewMs}:phase}
 }
 return p.kind==='review'&&now>=p.nextAt?begin({...g,step:g.step+1},now):g
}
export function sniperClose(g:SniperState):SniperState{
 return {...g,phase:{kind:'finished'},end:'clock',pot:0,stacks:g.result?g.stacks:g.stacks.map((n,i)=>n+g.contributions[i]),calls:g.result?g.calls:[]}
}
export function sniperView(g:SniperState,seat?:string,host=false){
 const i=seat===undefined?-1:g.seats.indexOf(seat),p=g.phase,live=p.kind==='bet'||p.kind==='snipe'
 const cards=live&&g.remaining.includes(i)?[...dealAt(g).hands[i]] as Pair:null
 const mine=cards?{cards,hand:sniperHand([...cards,...g.board])}:null
 const seats=g.seats.map((id,j)=>({id,chips:g.stacks[j],folded:!g.remaining.includes(j),put:g.contributions[j]}))
 const standings=p.kind==='finished'?[...seats].sort((a,b)=>b.chips-a.chips).map(({id,chips},_,all)=>({id,chips,rank:all.findIndex(s=>s.chips===chips)+1})):[]
 return {seats,community:[...g.board],mine,actor:'actor' in p?g.seats[p.actor]:null,deadline:'deadline' in p?p.deadline:null,
  phase:p.kind,street:p.kind==='bet'?p.street:null,legal:legal(g,i,host),pot:g.pot,round:g.round,step:g.step,end:g.end,
  calls:g.calls.map(c=>({...c})),log:g.log.map(a=>({...a})),reveal:g.result&&{...g.result,winners:[...g.result.winners],awards:[...g.result.awards],
   rows:g.result.rows.map(row=>({...row,cards:row.cards?[...row.cards] as Pair:null,hand:row.hand?{...row.hand,best:[...row.hand.best]}:null}))},
  standings,leaders:standings.filter(s=>s.rank===1).map(s=>s.id)}
}
export type SniperView=ReturnType<typeof sniperView>
export function sniperBot(v:SniperView,seat:string,level:'easy'|'normal'|'hard'='normal'):SniperAction|null{
 if(v.actor!==seat||!v.mine)return null
 const {legal,mine}=v
 if(legal.snipe){
  const count=Array<number>(11).fill(4)
  for(const c of [...v.community,...mine.cards])count[c]--
  const targets=new Map<number,{category:number;rank:number;weight:number}>()
  for(let a=1;a<=10;a++)for(let b=a;b<=10;b++){
   const weight=a===b?count[a]*(count[a]-1)/2:count[a]*count[b]
   if(weight<=0)continue
   const h=sniperHand([...v.community,a,b])
   if(!sniperTarget(h.category,h.rank)||v.calls.some(c=>c.category===h.category&&c.rank===h.rank&&c.id!==seat))continue
   if(level!=='easy'&&sniperCompare(h,[a,b],mine.hand,mine.cards)<=0)continue
   const key=h.category*11+h.rank,t=targets.get(key)
   if(t)t.weight+=weight
   else targets.set(key,{category:h.category,rank:h.rank,weight})
  }
  const best=[...targets.values()].sort((a,b)=>b.weight-a.weight||b.category-a.category||b.rank-a.rank)[0]
  return best?{kind:'snipe',category:best.category,rank:best.rank}:{kind:'pass'}
 }
 const strong=mine.hand.category>=2||mine.hand.category===1&&mine.hand.rank>=(level==='easy'?8:level==='hard'?5:6)
 if(legal.bet&&strong)return {kind:'bet',to:level==='hard'?legal.bet[1]:legal.bet[0]}
 if(legal.call)return {kind:legal.call<=1||mine.hand.category>0?'call':'fold'}
 return legal.check?{kind:'check'}:null
}
