export const pokerRules={chips:20,ante:1,wager:2,rounds:10,minSeats:2,maxSeats:8,reviewMs:16_000} as const
export const pokerCategories=['High dice','One pair','Two pair','Three of a kind','Straight','Full house','Four of a kind','Five of a kind'] as const
export const pokerNonRollActions=['lock','wager','ante','fold','next'] as const
export type PokerDie=1|2|3|4|5|6
export type PokerRoll=readonly [PokerDie,PokerDie,PokerDie,PokerDie,PokerDie]
export type PokerAction={kind:'reroll';mask:number}|{kind:typeof pokerNonRollActions[number]}
type Choice='wager'|'ante'|'fold'
type Hand={dice:PokerRoll;status:'draw'|'locked'|'out';rolled:boolean;choice:Choice|null}
type Phase={kind:'draw'|'wager';deadline:number}|{kind:'review';nextAt:number}|{kind:'finished'}
export type PokerDeal=readonly (readonly {initial:PokerRoll;replacement:PokerRoll}[])[]
type Result={winners:string[];pot:number;refunded:boolean;awards:number[]}
export type PokerState={
 seats:string[];hands:Hand[];chips:number[];pot:number;round:number;opener:number;phase:Phase;window:number;result:Result|null;deal:PokerDeal
 end:'limit'|'one-stack'|'clock'|null
}
const pip=(n:number)=>(n+1) as PokerDie
function roll(random:(bound:number)=>number):PokerRoll{
 return [pip(random(6)),pip(random(6)),pip(random(6)),pip(random(6)),pip(random(6))]
}
function seededIndex(seed:number){
 let state=seed|0
 return (bound:number)=>{
  state=(state+0x6d2b79f5)|0
  let word=Math.imul(state^state>>>15,state|1)
  word^=word+Math.imul(word^word>>>7,word|61)
  return ((word^word>>>14)>>>0)%bound
 }
}
export function pokerDeal(seats:number,random:(bound:number)=>number):PokerDeal{
 return Array.from({length:pokerRules.rounds},()=>Array.from({length:seats},()=>({initial:roll(random),replacement:roll(random)})))
}
const emptyRoll:PokerRoll=[1,1,1,1,1]
export function pokerRank(dice:PokerRoll){
 const counts=[0,0,0,0,0,0,0]
 for(const die of dice)counts[die]++
 const groups=([6,5,4,3,2,1] as const).filter(d=>counts[d]).sort((a,b)=>counts[b]-counts[a]||b-a)
 const first=counts[groups[0]],second=counts[groups[1]]??0
 const straight=groups.length===5&&groups[0]-groups[4]===4
 const category=first===5?7:first===4?6:first===3&&second===2?5:straight?4:first===3?3:first===2&&second===2?2:first===2?1:0
 const tiebreak=straight?[groups[0]]:groups
 const value=Array.from({length:5},(_,i)=>tiebreak[i]??0).reduce((a,b)=>a*7+b,category)
 return {category,label:pokerCategories[category],tiebreak,value}
}
export const pokerCompare=(a:PokerRoll,b:PokerRoll)=>pokerRank(a).value-pokerRank(b).value
export const pokerSlot=(g:PokerState)=>(g.round-1)*3+(g.phase.kind==='draw'?0:g.phase.kind==='wager'?1:2)
export const pokerSlotMax=pokerRules.rounds*3-1
function begin(g:PokerState,now:number):PokerState{
 const round=g.round+1
 const opener=g.round?(g.opener+1)%g.seats.length:g.opener
 const hands:Hand[]=g.seats.map((_,i)=>({
  dice:g.chips[i]?g.deal[round-1][i].initial:emptyRoll,status:g.chips[i]?'draw':'out',rolled:false,choice:null,
 }))
 const active=hands.filter(h=>h.status!=='out').length
 return {...g,round,opener,hands,phase:{kind:'draw',deadline:now+g.window},pot:active*pokerRules.ante,result:null,
  chips:g.chips.map(n=>n? n-pokerRules.ante:0)}
}
export function pokerStart(seats:readonly string[],seed:number,now:number,window:number,deal=pokerDeal(seats.length,seededIndex(seed))):PokerState{
 if(seats.length<pokerRules.minSeats||seats.length>pokerRules.maxSeats||seats.some(id=>!id)||new Set(seats).size!==seats.length)throw new RangeError('Dice Poker requires 2–8 distinct seats.')
 return begin({seats:[...seats],hands:[],chips:seats.map(()=>pokerRules.chips),round:0,opener:(seed>>>0)%seats.length,
  phase:{kind:'finished'},pot:0,window,result:null,end:null,deal},now)
}
function toWager(g:PokerState,now:number):PokerState{
 return {...g,phase:{kind:'wager',deadline:now+g.window}}
}
function showdown(g:PokerState,now:number):PokerState{
 const order=g.seats.map((_,i)=>(g.opener+i)%g.seats.length)
 const contenders=order.filter(i=>g.hands[i].choice==='wager'||g.hands[i].choice==='ante')
 const ranks=new Map(contenders.map(i=>[i,pokerRank(g.hands[i].dice).value]))
 const best=Math.max(...ranks.values())
 const winners=contenders.filter(i=>ranks.get(i)===best)
 const spent=g.hands.map(h=>h.choice==='wager'?pokerRules.wager:0)
 const pot=g.pot+spent.reduce<number>((a,b)=>a+b,0)
 const awards=g.chips.map(()=>0)
 if(winners.length){
  const share=Math.floor(pot/winners.length),extra=pot%winners.length
  winners.forEach((i,k)=>{awards[i]=share+Number(k<extra)})
 }else g.hands.forEach((h,i)=>{awards[i]=h.status==='out'?0:pokerRules.ante})
 const chips=g.chips.map((n,i)=>n-spent[i]+awards[i])
 const end=g.round===pokerRules.rounds?'limit':chips.filter(n=>n>=pokerRules.ante).length<=1?'one-stack':null
 return {...g,pot:0,chips,end,phase:end?{kind:'finished'}:{kind:'review',nextAt:now+pokerRules.reviewMs},
  result:{winners:winners.map(i=>g.seats[i]),pot,refunded:!winners.length,awards}}
}
function legal(g:PokerState,i:number):PokerAction['kind'][]{
 if(i<0)return []
 const h=g.hands[i]
 if(g.phase.kind==='review')return ['next'] // Only the room host can send this action.
 if(g.phase.kind==='finished'||h.status==='out')return []
 if(g.phase.kind==='draw'&&h.status==='draw')return h.rolled?['lock']:['reroll','lock']
 if(g.phase.kind==='wager'&&!h.choice)return [g.chips[i]>=pokerRules.wager?'wager':'ante','fold']
 return []
}
function setHand(g:PokerState,i:number,patch:Partial<Hand>){
 return {...g,hands:g.hands.map((hand,ix)=>i===ix?{...hand,...patch}:hand)}
}
export function pokerApply(g:PokerState,seat:string,action:PokerAction,now:number):PokerState|null{
 if(!action||typeof action!=='object')return null
 const i=g.seats.indexOf(seat),p=g.phase
 if(!legal(g,i).includes(action.kind)||('deadline' in p&&now>=p.deadline)||('nextAt' in p&&now>=p.nextAt))return null
 if(action.kind==='next')return begin(g,now)
 if(action.kind==='reroll'){
  if(!Number.isInteger(action.mask)||action.mask<1||action.mask>31)return null
  const replacement=g.deal[g.round-1][i].replacement
  const dice=g.hands[i].dice.map((d,j)=>action.mask&(1<<j)?replacement[j]:d) as unknown as PokerRoll
  return setHand(g,i,{dice,rolled:true})
 }
 if(action.kind==='lock'){
  const next=setHand(g,i,{status:'locked'})
  return next.hands.some(h=>h.status==='draw')?next:toWager(next,now)
 }
 const next=setHand(g,i,{choice:action.kind})
 return next.hands.some(h=>h.status!=='out'&&!h.choice)?next:showdown(next,now)
}
export function pokerTick(g:PokerState,now:number):PokerState{
 const p=g.phase
 if(p.kind==='draw'&&now>=p.deadline)return toWager({...g,hands:g.hands.map(h=>h.status==='draw'?{...h,status:'locked'}:h)},now)
 if(p.kind==='wager'&&now>=p.deadline)return showdown({...g,hands:g.hands.map(h=>h.status==='out'||h.choice?h:{...h,choice:'fold'})},now)
 if(p.kind==='review'&&now>=p.nextAt)return begin(g,now)
 return g
}
export function pokerClose(g:PokerState):PokerState{
 const pending=g.phase.kind==='draw'||g.phase.kind==='wager'
 return {...g,phase:{kind:'finished'},end:'clock',pot:0,result:pending?null:g.result,
  chips:pending?g.chips.map((n,i)=>n+(g.hands[i].status==='out'?0:pokerRules.ante)):g.chips}
}
export function pokerView(g:PokerState,seat?:string,host=false){
 const i=seat===undefined?-1:g.seats.indexOf(seat)
 const h=g.hands[i]
 const live=g.phase.kind==='draw'||g.phase.kind==='wager'
 const mine=live&&h&&h.status!=='out'?{dice:[...h.dice] as PokerRoll,rolled:h.rolled,locked:h.status==='locked',choice:h.choice,rank:pokerRank(h.dice)}:null
 const seats=g.seats.map((id,k)=>({id,chips:g.chips[k],active:g.hands[k].status!=='out'}))
 const reveal=g.result&&{pot:g.result.pot,refunded:g.result.refunded,winners:[...g.result.winners],
  rows:seats.map((s,k)=>{
   const h=g.hands[k],contender=h.choice==='wager'||h.choice==='ante'
   return {...s,award:g.result!.awards[k],choice:h.choice,dice:contender?[...h.dice] as PokerRoll:null,rank:contender?pokerRank(h.dice):null}
  })}
 const standings=g.phase.kind==='finished'?[...seats].sort((a,b)=>b.chips-a.chips).map(({id,chips},_,all)=>({id,chips,rank:all.findIndex(s=>s.chips===chips)+1})):[]
 return {seats,mine,reveal,standings,round:g.round,slot:pokerSlot(g),phase:g.phase.kind,pot:g.pot,
  deadline:'deadline' in g.phase?g.phase.deadline:null,legal:legal(g,i).filter(kind=>kind!=='next'||host),end:g.end,
  leaders:standings.filter(s=>s.rank===1).map(s=>s.id)}
}
export type PokerView=ReturnType<typeof pokerView>
function chooseReroll(dice:PokerRoll,category:number,level:'easy'|'normal'|'hard'){
 if(category===7||category===5||category===4)return 0
 const counts=new Map<PokerDie,number>()
 dice.forEach(d=>counts.set(d,(counts.get(d)??0)+1))
 if(level!=='easy'&&category<2){
  for(const lowest of [2,1]){
   const eligible=dice.map((d,i)=>({d,i})).filter(({d})=>d>=lowest&&d<=lowest+4)
   const distinct=new Set(eligible.map(e=>e.d))
   if(distinct.size===4){
    let keep=0
    for(const d of distinct)keep|=1<<eligible.find(item=>item.d===d)!.i
    return 31^keep
   }
  }
 }
 let mask=0
 const high=Math.max(...dice)
 dice.forEach((d,i)=>{
  if(category===0?d!==high:counts.get(d)===1)mask|=1<<i
 })
 return mask
}
export function pokerBot(v:PokerView,seat:string,level:'easy'|'normal'|'hard'='normal'):PokerAction|null{
 if(!v.seats.some(s=>s.id===seat)||!v.mine)return null
 const {dice,rank}=v.mine
 if(v.legal.includes('reroll')){
  const mask=chooseReroll(dice,rank.category,level)
  if(mask)return {kind:'reroll',mask}
 }
 if(v.legal.includes('lock'))return {kind:'lock'}
 if(v.legal.includes('ante'))return {kind:'ante'}
 if(v.legal.includes('wager')){
  const strong=rank.category>=2||rank.category===1&&(level==='easy'||rank.tiebreak[0]>=(level==='hard'?4:3))
  return {kind:strong?'wager':'fold'}
 }
 return null
}
