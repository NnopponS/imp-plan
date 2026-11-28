export const gemKinds=['diamond','gold','silver','bronze'] as const
export type GemKind=typeof gemKinds[number]
export const gemMarketDeck=[
 {kind:'diamond',value:5},{kind:'diamond',value:6},
 {kind:'gold',value:4},{kind:'gold',value:5},
 {kind:'silver',value:2},{kind:'silver',value:3},{kind:'silver',value:4},
 {kind:'bronze',value:1},{kind:'bronze',value:1},{kind:'bronze',value:2},{kind:'bronze',value:2},
 {kind:'bomb',value:-6},{kind:'bomb',value:-4},
] as const
export const gemRules={min:3,max:9,solo:3,rounds:3,pieces:3,bidFlights:3,reviewMs:9000,maxStep:64}
export type GemAction={type:'bid';amount:number}|{type:'inspect'}|{type:'peek';slot:number}|{type:'swap';slot:number}
type Stage='auction'|'briefing'|'trade'|'review'|'finished'
type Index=(limit:number)=>number
type CardId=number
type Receipt={round:number;slot:number;card:CardId}
type Swap={seat:string;slot:number;pass:1|2;automatic:boolean}
type ScoreLine={seat:string;card:CardId;matches:number;sale:number;bonus:number;delta:number;total:number;diamondPiece:number}
type Reveal={round:number;table:readonly CardId[];buyerCounts:Partial<Record<GemKind,number>>;nextLeader:number;lines:readonly ScoreLine[];swaps:readonly Swap[]}
type FinalLine={seat:string;buddy:string;ownScore:number;buddyScore:number;total:number;award:number}
type AuctionReceipt={seat:string;bid:number;priority:boolean}
export type GemMarketState={
 seats:readonly string[];phase:Stage;step:number;round:number;window:number;deadline:number|null;
 base:readonly number[];leader:number;order:readonly number[];turn:number;pass:0|1;
 links:readonly number[];shoes:readonly (readonly CardId[])[];table:readonly CardId[];reserve:readonly CardId[];
 scores:readonly number[];bonus:readonly number[];pieces:readonly number[];knowledge:readonly (readonly (CardId|null)[])[];
 flight:number;eligible:readonly number[];bids:readonly (number|null)[];auctionReceipt:AuctionReceipt|null;
 inspected:readonly boolean[];peeks:readonly (Receipt|null)[];receipts:readonly (Receipt|null)[];swaps:readonly Swap[];
 history:readonly Reveal[];final:readonly FinalLine[]|null;
}
export type GemMarketView={
 seats:GemMarketState['seats'];phase:Stage;step:number;round:number;deadline:number|null;order:readonly string[];
 leader:string|null;turn:string|null;pass:1|2;flight:number;eligible:readonly string[];sealed:number;inspected:number;
 auctionReceipt:AuctionReceipt|null;scores:GemMarketState['scores'];swaps:GemMarketState['swaps'];history:GemMarketState['history'];
 reveal:Reveal|null;final:GemMarketState['final'];
 mine:{card:CardId|null;pieces:number;bonus:number;helps:string;peek:Receipt|null;receipt:Receipt|null;known:readonly (CardId|null)[];
  bid:number|null;canBid:boolean;canInspect:boolean;canPeek:boolean;targets:readonly number[]}|null;
}

const sequence=(n:number)=>Array.from({length:n},(_,i)=>i)
const fill=<T,>(n:number,v:T)=>Array<T>(n).fill(v)
function overwrite<T>(array:readonly T[],index:number,v:T){const out=[...array];out[index]=v;return out}
function random(seed:number):Index{let x=seed>>>0;return n=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return Math.floor(x/2**32*n)}}
function shuffle(n:number,pick:Index){const xs=sequence(n);for(let i=n-1;i>0;i--){const j=pick(i+1);[xs[i],xs[j]]=[xs[j],xs[i]]}return xs}
const integer=(n:number,min:number,max:number)=>Number.isInteger(n)&&n>=min&&n<=max
const mod=(n:number,m:number)=>((n%m)+m)%m
const bomb=(id:CardId)=>gemMarketDeck[id]?.kind==='bomb'
export function gemStart(seats:readonly string[],window:number,now:number,seed=1,liveIndex?:Index):GemMarketState{
 if(!integer(seats.length,gemRules.min,gemRules.max)||new Set(seats).size!==seats.length)throw new RangeError('Gem Black Market needs 3–9 distinct seats')
 const n=seats.length,pick=liveIndex??random(seed),base=shuffle(n,pick),wheel=shuffle(n,pick)
 const links=sequence(n)
 wheel.forEach((seat,i)=>{links[seat]=wheel[(i+1)%n]})
 const shoes=Array.from({length:gemRules.rounds},()=>shuffle(gemMarketDeck.length,pick))
 return {seats:[...seats],phase:'auction',step:0,round:1,window,deadline:now+window,base,leader:base[0],order:base,turn:0,pass:0,
  links,shoes,table:[],reserve:[],scores:fill(n,0),bonus:fill(n,0),pieces:fill(n,gemRules.pieces),knowledge:[],
  flight:1,eligible:base,bids:fill(n,null),auctionReceipt:null,inspected:fill(n,false),peeks:fill(n,null),receipts:fill(n,null),
  swaps:[],history:[],final:null}
}
function deal(s:GemMarketState,round:number,leader:number,now:number):GemMarketState{
 const n=s.seats.length,deck=s.shoes[round-1],first=s.base.indexOf(leader)
 const order=s.base.map((_,i)=>s.base[(i+first)%n])
 const table=fill(n+4,0)
 order.forEach((seat,i)=>{table[seat]=deck[i]})
 deck.slice(n,n+4).forEach((card,i)=>{table[n+i]=card})
 const knowledge=sequence(n).map(i=>overwrite(fill<CardId|null>(n+4,null),i,table[i]))
 return {...s,phase:'briefing',step:s.step+1,round,deadline:now+s.window,leader,order,turn:0,pass:0,table,reserve:deck.slice(n+4),
  bonus:fill(n,0),knowledge,inspected:fill(n,false),receipts:fill(n,null),swaps:[]}
}
function settleAuction(s:GemMarketState,now:number):GemMarketState{
 const bid=(i:number)=>s.bids[i]??0
 const high=Math.max(...s.eligible.map(bid)),tied=s.eligible.filter(i=>bid(i)===high)
 if(tied.length>1&&s.flight<gemRules.bidFlights){
  return {...s,step:s.step+1,flight:s.flight+1,eligible:tied,bids:fill(s.seats.length,null),deadline:now+s.window}
 }
 const leader=tied[0]
 return deal({...s,pieces:overwrite(s.pieces,leader,s.pieces[leader]-high),auctionReceipt:{seat:s.seats[leader],bid:high,priority:tied.length>1}},1,leader,now)
}
function begin(s:GemMarketState,now:number):GemMarketState{return {...s,phase:'trade',step:s.step+1,turn:0,deadline:now+s.window}}
function activeSeat(s:GemMarketState){return s.order[s.pass?s.seats.length-1-s.turn:s.turn]}
function targets(s:GemMarketState,i:number){
 if(s.phase!=='trade'||activeSeat(s)!==i)return []
 return sequence(s.seats.length+(bomb(s.table[i])?0:4)).filter(j=>j!==i)
}
export function gemSettle(s:GemMarketState):Reveal{
 const n=s.seats.length,buyerCounts:Partial<Record<GemKind,number>>={}
 for(const id of s.table.slice(n,n+3)){
  const kind=gemMarketDeck[id].kind
  if(kind!=='bomb')buyerCounts[kind]=(buyerCounts[kind]??0)+1
 }
 const lines=s.seats.map((seat,i)=>{
  const card=s.table[i],c=gemMarketDeck[card],matches=c.kind==='bomb'?0:buyerCounts[c.kind]??0
  const sale=c.kind==='bomb'?c.value:c.value*matches,bonus=s.bonus[i],delta=sale+bonus
  return {seat,card,matches,sale,bonus,delta,total:s.scores[i]+delta,diamondPiece:c.kind==='diamond'&&matches>0?1:0}
 })
 const nextLeader=[11,12].map(id=>s.table.slice(0,n).indexOf(id)).find(i=>i!==-1)??s.leader
 return {round:s.round,table:s.table,buyerCounts,nextLeader,lines,swaps:s.swaps}
}
export function gemRank(s:GemMarketState):FinalLine[]{
 const rows=s.seats.map((seat,i)=>{
  const b=s.links.indexOf(i),ownScore=s.scores[i],buddyScore=s.scores[b],total=ownScore===0||buddyScore===0?0:ownScore*buddyScore
  return {seat,buddy:s.seats[b],ownScore,buddyScore,total,award:total>=10?2:total>=1?1:0,priority:s.order.indexOf(i)}
 })
 // Round three's earliest reverse-pass move is farthest from its starter in forward order.
 return rows.sort((a,b)=>b.total-a.total||b.ownScore-a.ownScore||b.priority-a.priority).map(({priority:_,...row})=>row)
}
function swap(s:GemMarketState,i:number,slot:number,now:number,automatic=false):GemMarketState{
 const table=overwrite(overwrite(s.table,i,s.table[slot]),slot,s.table[i])
 const n=s.seats.length,qualifies=slot<n&&bomb(s.table[slot])
 const bonus=qualifies?overwrite(s.bonus,slot,s.bonus[slot]+3):s.bonus
 const receipts=overwrite(s.receipts,i,{round:s.round,slot,card:table[i]})
 const knowledge=s.knowledge.map((known,k)=>{
  const after=overwrite(overwrite(known,i,known[slot]),slot,known[i])
  return k===i?overwrite(overwrite(after,slot,table[slot]),i,table[i]):after
 })
 const next={...s,step:s.step+1,table,bonus,receipts,knowledge,swaps:[...s.swaps,{seat:s.seats[i],slot,pass:(s.pass+1) as 1|2,automatic}],deadline:now+s.window}
 if(s.turn<n-1)return {...next,turn:s.turn+1}
 if(s.pass===0)return {...next,pass:1,turn:0}
 const reveal=gemSettle(next)
 const scored={...next,scores:reveal.lines.map(line=>line.total),pieces:s.pieces.map((piece,j)=>piece+reveal.lines[j].diamondPiece),history:[...s.history,reveal]}
 if(s.round===gemRules.rounds)return {...scored,phase:'finished',deadline:null,final:gemRank(scored)}
 return {...scored,phase:'review',deadline:now+gemRules.reviewMs}
}
export function gemAct(s:GemMarketState,seat:string,action:GemAction,now:number):GemMarketState|null{
 const i=s.seats.indexOf(seat),n=s.seats.length
 if(i<0||s.deadline===null||now>=s.deadline)return null
 if(action.type==='bid'){
  if(s.phase!=='auction'||!s.eligible.includes(i)||s.bids[i]!==null||!integer(action.amount,0,s.pieces[i]))return null
  const next={...s,bids:overwrite(s.bids,i,action.amount)}
  return s.eligible.every(j=>next.bids[j]!==null)?settleAuction(next,now):next
 }
 if(action.type==='inspect'){
  if(s.phase!=='briefing'||s.inspected[i])return null
  const next={...s,inspected:overwrite(s.inspected,i,true)}
  return next.inspected.every(Boolean)?begin(next,now):next
 }
 if(action.type==='peek'){
  if(!((s.phase==='briefing'&&!s.inspected[i])||(s.phase==='trade'&&activeSeat(s)===i))||s.peeks[i]||s.pieces[i]<1||!integer(action.slot,n,n+3))return null
  const card=s.table[action.slot]
  return {...s,pieces:overwrite(s.pieces,i,s.pieces[i]-1),peeks:overwrite(s.peeks,i,{round:s.round,slot:action.slot,card}),knowledge:overwrite(s.knowledge,i,overwrite(s.knowledge[i],action.slot,card))}
 }
 if(action.type==='swap'&&targets(s,i).includes(action.slot))return swap(s,i,action.slot,now)
 return null
}
export function gemTick(s:GemMarketState,now:number):GemMarketState|null{
 if(s.deadline===null||now<s.deadline)return null
 if(s.phase==='auction')return settleAuction(s,now)
 if(s.phase==='briefing')return begin(s,now)
 if(s.phase==='trade'){
  const i=activeSeat(s),legal=targets(s,i)
  return swap(s,i,legal[mod(s.step+s.round+i,legal.length)],now,true)
 }
 if(s.phase==='review')return deal(s,s.round+1,s.history[s.history.length-1].nextLeader,now)
 return null
}
export function gemView(s:GemMarketState,seat:string|null):GemMarketView{
 const i=seat===null?-1:s.seats.indexOf(seat)
 const publicCards=s.phase==='review'||s.phase==='finished'
 const look=s.phase==='briefing'||s.phase==='trade'&&activeSeat(s)===i
 return {seats:s.seats,phase:s.phase,step:s.step,round:s.round,deadline:s.deadline,
  order:(s.pass===1?s.order.slice().reverse():s.order).map(j=>s.seats[j]),leader:s.phase==='auction'?null:s.seats[s.leader],
  turn:s.phase==='trade'?s.seats[activeSeat(s)]:null,pass:(s.pass+1) as 1|2,flight:s.flight,eligible:s.phase==='auction'?s.eligible.map(j=>s.seats[j]):[],
  sealed:s.phase==='auction'?s.eligible.filter(j=>s.bids[j]!==null).length:0,inspected:s.phase==='briefing'?s.inspected.filter(Boolean).length:0,
  auctionReceipt:s.auctionReceipt,scores:s.scores,swaps:s.swaps,history:s.history,reveal:publicCards?s.history[s.history.length-1]:null,final:s.final,
  mine:i<0?null:{card:look?s.table[i]:null,pieces:s.pieces[i],bonus:s.bonus[i],helps:s.seats[s.links[i]],peek:s.peeks[i],
   receipt:s.receipts[i],known:(s.knowledge[i]??[]).map((card,j)=>j===i&&!look?null:card),bid:s.phase==='auction'?s.bids[i]:null,
   canBid:s.phase==='auction'&&s.eligible.includes(i)&&s.bids[i]===null,canInspect:s.phase==='briefing'&&!s.inspected[i],
   canPeek:look&&!(s.phase==='briefing'&&s.inspected[i])&&!s.peeks[i]&&s.pieces[i]>0,targets:targets(s,i)}}
}
export function gemBot(v:GemMarketView,seat:string,level:'easy'|'normal'|'hard',seed=0):GemAction|null{
 const m=v.mine,i=v.seats.indexOf(seat),n=v.seats.length
 if(!m||i<0)return null
 const pick=random(seed+827*i+1179*v.step)
 if(m.canBid)return {type:'bid',amount:Math.min(m.pieces,level==='easy'?pick(2):level==='hard'&&v.flight>1?3:1+pick(2))}
 if(m.canPeek&&level!=='easy'&&v.phase==='briefing'&&(v.round>=2||level==='hard'&&i%2===0)){
  return {type:'peek',slot:n+pick(3)}
 }
 if(m.canInspect)return {type:'inspect'}
 if(!m.targets.length||m.card===null)return null
 if(level==='easy')return {type:'swap',slot:m.targets[pick(m.targets.length)]}
 const slot=m.targets.map(j=>{
  const others=m.known.slice(n,n+3);if(j>=n&&j<n+3)others[j-n]=m.card
  const target=m.known[j],card=target===null?null:gemMarketDeck[target]
  const knownBuyers=card?others.filter(id=>id!==null&&gemMarketDeck[id].kind===card.kind).length:0
  const helpful=j<n&&v.seats[j]===m.helps
  const score=card?(card.kind==='bomb'?card.value:card.value*(knownBuyers+(3-others.filter(id=>id!==null).length)*0.24)):1.1
  return {j,score:score+(helpful&&m.card!==null&&!bomb(m.card)?0.8:0)+pick(700)/1000}
 }).sort((a,b)=>b.score-a.score)[0].j
 return {type:'swap',slot}
}
