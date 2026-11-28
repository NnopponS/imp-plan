export const truthRules={slots:8,setupMs:120_000,bidMs:30_000,actionMs:60_000,startingTokens:10,refill:2,warning:5,rounds:36} as const
export const truthTokenMax=truthRules.startingTokens+(truthRules.rounds-1)*truthRules.refill
export const truthStepMax=truthRules.rounds*2
export const truthSuits=['Clubs','Diamonds','Hearts','Spades'] as const
export const truthSymbols=['♣','♦','♥','♠'] as const
export const truthDeck=Array.from({length:52},(_,index)=>index)
export const truthRank=(card:number)=>card%13+1
export const truthSuit=(card:number)=>Math.floor(card/13)
export const rankLabel=(rank:number)=>({1:'A',11:'J',12:'Q',13:'K'}[rank]??String(rank))
export const truthQueryLabels={
 tripleSum:'Add three slots',suitSum:'Sum by suit',faceSum:'Sum of A, J, Q, K',numberSum:'Sum of 2–10',
 faceCount:'Count A, J, Q, K',numberCount:'Count 2–10',rankCount:'Count a rank',
 suitPositions:'Locate a suit',duplicatePositions:'Locate repeated ranks',consecutivePositions:'Locate consecutive ranks',extremePositions:'Locate extreme ranks'
} as const
export type TruthQuery=
 |{kind:'tripleSum';slots:number[]}
 |{kind:'suitSum'|'suitPositions';suit:number}
 |{kind:'rankCount';rank:number}
 |{kind:'extremePositions';order:'highest'|'lowest'}
 |{kind:'faceSum'|'numberSum'|'faceCount'|'numberCount'|'duplicatePositions'|'consecutivePositions'}
export type TruthAction={kind:'layout';cards:number[]}|{kind:'bid';amount:number}|{kind:'ask';query:TruthQuery}|{kind:'guess';ranks:number[]}
export type TruthResult=number|number[]
export type TruthEntry=
 |{round:number;kind:'tie'}
 |{round:number;kind:'skip';seat:string}
 |{round:number;kind:'clue';seat:string;query:TruthQuery;answer:TruthResult}
 |{round:number;kind:'truth';seat:string;correct:boolean}
type Pair<T>=[T,T]
type Side=0|1
type Phase='setup'|'bid'|'action'|'finished'
export type TruthState=Readonly<{
 seats:Pair<string>;phase:Phase;step:number;round:number;opened:number;deadline:number|null
 layouts:Pair<number[]|null>;fallback:Pair<number[]>;tokens:Pair<number>;bids:Pair<number|null>;actor:Side|null
 winner:string|null;end:'solved'|'round-limit'|null;history:TruthEntry[]
}>
export type TruthView={
 seats:Pair<string>;phase:Phase;step:number;round:number;deadline:number|null;actor:string|null
 ready:Pair<boolean>;bidLocked:Pair<boolean>;warning:Pair<boolean>;winner:string|null;end:TruthState['end'];history:TruthEntry[]
 ownCards:number[]|null;ownBid:number|null;ownTokens:number|null;revealed:TruthState['layouts']|null
}

const int=(value:unknown,min:number,max:number):value is number=>typeof value==='number'&&Number.isInteger(value)&&value>=min&&value<=max
const opposite=(i:Side):Side=>i===0?1:0
const replace=<T>(pair:Pair<T>,i:Side,value:T):Pair<T>=>i===0?[value,pair[1]]:[pair[0],value]
const face=(rank:number)=>rank===1||rank>=11
export function validTruthLayout(cards:unknown):cards is number[]{
 if(!Array.isArray(cards)||cards.length!==truthRules.slots)return false
 const last=[0,0,0,0]
 for(const card of cards){
  if(!int(card,0,51))return false
  const suit=truthSuit(card),rank=truthRank(card)
  if(rank<=last[suit])return false
  last[suit]=rank
 }
 return true
}
export function sortTruthSuits(cards:readonly number[]){
 const groups=truthSuits.map((_,suit)=>cards.filter(card=>truthSuit(card)===suit).sort((a,b)=>a-b))
 return cards.map(card=>groups[truthSuit(card)].shift()!)
}
/** Sample cards without replacement, preserving the random suit order when sorting ranks. */
export function dealTruth(index:(bound:number)=>number){
 const cards=truthDeck.slice()
 for(let i=0;i<truthRules.slots;i++){
  const swap=i+index(cards.length-i)
  if(!int(swap,i,cards.length-1))throw new TypeError('Invalid shuffle index.')
  ;[cards[i],cards[swap]]=[cards[swap],cards[i]]
 }
 return sortTruthSuits(cards.slice(0,truthRules.slots))
}
export function seededTruthIndex(seed:number){
 let state=seed>>>0
 return (n:number)=>{
  state=(state+0x6d2b79f5)>>>0
  let t=Math.imul(state^(state>>>15),state|1)
  t^=t+Math.imul(t^(t>>>7),t|61)
  return ((t^(t>>>14))>>>0)%n
 }
}
export function truthStart(seats:readonly string[],now:number,fallback:Pair<number[]>):TruthState{
 if(seats.length!==2||!seats[0]||!seats[1]||seats[0]===seats[1]||!fallback.every(validTruthLayout))throw new TypeError('Question and Truth needs two distinct seats and valid fallback hands.')
 return {seats:[seats[0],seats[1]],phase:'setup',step:0,round:1,opened:now,deadline:now+truthRules.setupMs,
  layouts:[null,null],fallback:[fallback[0].slice(),fallback[1].slice()],tokens:[truthRules.startingTokens,truthRules.startingTokens],
  bids:[null,null],actor:null,winner:null,end:null,history:[]}
}
function validQuery(query:TruthQuery):boolean{
 switch(query?.kind){
  case 'tripleSum': return Array.isArray(query.slots)&&query.slots.length===3&&new Set(query.slots).size===3&&query.slots.every(n=>int(n,0,7))
  case 'suitPositions':case 'suitSum':return int(query.suit,0,3)
  case 'rankCount':return int(query.rank,1,13)
  case 'extremePositions':return query.order==='highest'||query.order==='lowest'
  case 'faceSum':case 'numberSum':case 'faceCount':case 'numberCount':case 'duplicatePositions':case 'consecutivePositions':return true
  default:return false
 }
}
export function truthAnswer(cards:readonly number[],query:TruthQuery):TruthResult{
 const ranks=cards.map(truthRank)
 const sum=(values:number[])=>values.reduce((acc,n)=>acc+n,0)
 const positions=(filter:(rank:number,index:number)=>boolean)=>ranks.flatMap((rank,index)=>filter(rank,index)?[index+1]:[])
 switch(query.kind){
  case 'tripleSum': return sum(query.slots.map(slot=>ranks[slot]))
  case 'suitSum': return sum(ranks.filter((_,i)=>truthSuit(cards[i])===query.suit))
  case 'faceSum': return sum(ranks.filter(face))
  case 'numberSum': return sum(ranks.filter(rank=>!face(rank)))
  case 'faceCount': return ranks.filter(face).length
  case 'numberCount': return ranks.filter(rank=>!face(rank)).length
  case 'rankCount': return ranks.filter(rank=>rank===query.rank).length
  case 'suitPositions': return positions((_,i)=>truthSuit(cards[i])===query.suit)
  case 'duplicatePositions':return positions((rank,i)=>ranks.some((other,j)=>i!==j&&rank===other))
  case 'consecutivePositions':return positions(rank=>ranks.some(other=>Math.abs(rank-other)===1))
  case 'extremePositions':return positions(rank=>rank===(query.order==='highest'?Math.max(...ranks):Math.min(...ranks)))
 }
}
export function truthQuestion(query:TruthQuery){
 switch(query.kind){
  case 'tripleSum': return 'Sum of slots '+query.slots.map(slot=>slot+1).join(' + ')
  case 'suitSum': return 'Sum of '+truthSuits[query.suit].toLowerCase()
  case 'rankCount':return 'Number of '+rankLabel(query.rank)+' cards'
  case 'suitPositions':return 'Slots containing '+truthSuits[query.suit].toLowerCase()
  case 'extremePositions':return 'Slots containing the '+query.order+' rank'
  default:return truthQueryLabels[query.kind]
 }
}
const openBid=(s:TruthState,now:number):TruthState=>({...s,phase:'bid',step:s.step+1,opened:now,deadline:now+truthRules.bidMs,bids:[null,null],actor:null})
function finish(s:TruthState,now:number,end:NonNullable<TruthState['end']>,winner:string|null):TruthState{
 return {...s,phase:'finished',step:s.step+1,opened:now,deadline:null,actor:null,bids:[null,null],end,winner}
}
function nextAuction(s:TruthState,now:number):TruthState{
 if(s.round>=truthRules.rounds)return finish(s,now,'round-limit',null)
 return openBid({...s,tokens:[s.tokens[0]+truthRules.refill,s.tokens[1]+truthRules.refill],round:s.round+1},now)
}
function settle(s:TruthState,now:number):TruthState{
 const a=s.bids[0]??0,b=s.bids[1]??0
 const spent:TruthState={...s,tokens:[s.tokens[0]-a,s.tokens[1]-b],bids:[null,null]}
 if(a===b)return nextAuction({...spent,history:[...spent.history,{round:s.round,kind:'tie'}]},now)
 return {...spent,phase:'action',step:s.step+1,opened:now,deadline:now+truthRules.actionMs,actor:a>b?0:1}
}
export function truthApply(s:TruthState,seat:string,action:TruthAction,now:number):TruthState|null{
 const i=s.seats.indexOf(seat)
 if((i!==0&&i!==1)||s.deadline===null||!Number.isFinite(now)||now<s.opened||now>=s.deadline)return null
 if(s.phase==='setup'&&action.kind==='layout'&&!s.layouts[i]&&validTruthLayout(action.cards)){
  const next={...s,layouts:replace(s.layouts,i,action.cards.slice())}
  return next.layouts.every(Boolean)?openBid(next,now):next
 }
 if(s.phase==='bid'&&action.kind==='bid'&&s.bids[i]===null&&int(action.amount,0,s.tokens[i])){
  const next={...s,bids:replace(s.bids,i,action.amount)}
  return next.bids.every(bid=>bid!==null)?settle(next,now):next
 }
 if(s.phase!=='action'||i!==s.actor)return null
 const target=s.layouts[opposite(i)]!
 if(action.kind==='ask'&&validQuery(action.query)){
  const query=action.query.kind==='tripleSum'?{...action.query,slots:[...action.query.slots].sort((a,b)=>a-b)}:{...action.query}
  const entry:TruthEntry={round:s.round,kind:'clue',seat,query,answer:truthAnswer(target,query)}
  return nextAuction({...s,history:[...s.history,entry]},now)
 }
 if(action.kind==='guess'&&Array.isArray(action.ranks)&&action.ranks.length===truthRules.slots&&action.ranks.every(rank=>int(rank,1,13))){
  const correct=target.every((card,j)=>truthRank(card)===action.ranks[j])
  const next:TruthState={...s,history:[...s.history,{round:s.round,kind:'truth',seat,correct}]}
  return correct?finish(next,now,'solved',seat):nextAuction(next,now)
 }
 return null
}
export function truthTick(s:TruthState,now:number):TruthState{
 if(s.deadline===null||now<s.deadline)return s
 if(s.phase==='setup')return openBid({...s,layouts:[s.layouts[0]??s.fallback[0],s.layouts[1]??s.fallback[1]]},now)
 if(s.phase==='bid')return settle(s,now)
 if(s.phase==='action')return nextAuction({...s,history:[...s.history,{kind:'skip',round:s.round,seat:s.seats[s.actor!]}]},now)
 return s
}
export function truthView(s:TruthState,seat?:string):TruthView{
 const i=seat===s.seats[0]?0:seat===s.seats[1]?1:null
 // Project explicit fields. Neither the opposing data nor the fallback hand is serialized mid-game.
 return {seats:s.seats,phase:s.phase,step:s.step,round:s.round,deadline:s.deadline,actor:s.actor===null?null:s.seats[s.actor],
  ready:[s.layouts[0]!==null,s.layouts[1]!==null],bidLocked:[s.bids[0]!==null,s.bids[1]!==null],
  warning:[s.tokens[0]<=truthRules.warning,s.tokens[1]<=truthRules.warning],
  winner:s.winner,end:s.end,history:s.history,ownCards:i===null?null:s.layouts[i],ownBid:i===null?null:s.bids[i],
  ownTokens:i===null?null:s.tokens[i],revealed:s.phase==='finished'?s.layouts:null}
}
