export const zooAnimals=['Snake','Parrot','Elephant','Lion','Monkey'] as const
export type ZooAnimal=0|1|2|3|4
export const zooSize=5,zooCells=25,zooCredits=30,zooRounds=5,zooMaxSeats=10
type Lot=0|1
type Habitat=readonly (ZooAnimal|null)[]
type Pattern=readonly ZooAnimal[]
type Goal={pattern:Pattern;greater:readonly [ZooAnimal,ZooAnimal];hint:ZooAnimal|null}
type Bid={lot:Lot;amount:number;order:readonly number[];columns:readonly number[]}
export type ZooAction={type:'goal';order:readonly number[];hint:number}|({type:'bid'}&Bid)|{type:'pass'}
type BidReceipt=Bid|'pass'
type Settlement={round:number;attempt:number;totals:readonly [number,number];lot:Lot|null;drops:readonly number[];reason:'placed'|'total-tie'|'high-tie'|'unfilled-lot'}
type ZooResult={seat:string;goal:Goal;lines:readonly (readonly number[])[];doubled:boolean;score:number}
export type ZooState={
 seats:readonly string[];phase:'goals'|'bid'|'review'|'finished';step:number;round:number;attempt:number;window:number;deadline:number|null;
 board:Habitat;lots:readonly [Pattern,Pattern];bags:readonly [Pattern,Pattern];goals:readonly Goal[];credits:readonly number[];
 bids:readonly (BidReceipt|null)[];winnerSeat:string|null;history:readonly Settlement[];results:readonly ZooResult[]|null;winner:string|null
}
export type ZooView={
 seats:ZooState['seats'];phase:ZooState['phase'];step:number;round:number;attempt:number;deadline:number|null;board:Habitat;lots:ZooState['lots'];
 hints:readonly (ZooAnimal|null)[];locked:number;history:ZooState['history'];latest:Settlement|null;results:ZooState['results'];winner:string|null;
 mine:{goal:Goal;credits:number;bid:BidReceipt|null;won:boolean}|null
}
const animals=[0,1,2,3,4] as const
const normalOrder=[0,1,2,3] as const
const blanks=(n:number)=>Array<null>(n).fill(null)
const integer=(n:number,low:number,high:number)=>Number.isInteger(n)&&n>=low&&n<=high
function permutation(order:readonly number[],n:number){return order.length===n&&new Set(order).size===n&&order.every(i=>integer(i,0,n-1))}
function rng(seed:number){let state=seed>>>0;return (n:number)=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return Math.floor(state/2**32*n)}}
function shuffle<T>(source:readonly T[],pick:(n:number)=>number){
 const values=[...source]
 for(let i=values.length-1;i>0;i--){const j=pick(i+1);[values[i],values[j]]=[values[j],values[i]]}
 return values
}
const openLots=(bags:ZooState['bags'],round:number):ZooState['lots']=>[bags[0].slice((round-1)*4,round*4),bags[1].slice((round-1)*4,round*4)]
export function zooStart(seats:readonly string[],seed:number,now:number,window:number,liveIndex?:(upper:number)=>number):ZooState{
 if(seats.length<3||seats.length>zooMaxSeats||new Set(seats).size!==seats.length||seats.some(s=>!s)||
  !Number.isFinite(now)||!Number.isFinite(window)||window<=0)throw new RangeError('Invalid Zoo table')
 const choose=liveIndex??rng(seed)
 const stock=animals.flatMap(a=>[a,a,a,a]),bags:ZooState['bags']=[shuffle(stock,choose),shuffle(stock,choose)]
 const cards=shuffle(animals.flatMap(a=>[a,a,a,a,a,a]),choose)
 const conditions=shuffle(animals.flatMap(a=>animals.filter(b=>a!==b).map(b=>[a,b] as const)),choose)
 return {seats:[...seats],phase:'goals',step:0,round:1,attempt:1,window,deadline:now+window,board:blanks(zooCells),lots:openLots(bags,1),bags,
  goals:seats.map((_,i)=>({pattern:cards.slice(i*3,i*3+3),greater:conditions[i],hint:null})),
  credits:seats.map(()=>zooCredits),bids:blanks(seats.length),winnerSeat:null,history:[],results:null,winner:null}
}

/** Simulate packing one public lot. Partial calls are used for draft previews. */
export function zooDrop(board:Habitat,lot:Pattern,order:readonly number[],columns:readonly number[]){
 if(columns.length>lot.length||order.length<columns.length)return null
 const next=[...board],cells:number[]=[],used=new Set<number>()
 for(let i=0;i<columns.length;i++){
  const col=columns[i],tile=order[i]
  if(!integer(col,0,4)||!integer(tile,0,lot.length-1)||used.has(tile))return null
  let cell=20+col
  while(cell>=0&&next[cell]!==null)cell-=5
  if(cell<0)return null
  next[cell]=lot[tile];cells.push(cell);used.add(tile)
 }
 return {board:next,cells}
}

const directions=[[0,1],[1,0],[1,1],[1,-1]] as const
const segments=Array.from({length:zooCells},(_,i)=>directions.flatMap(([dy,dx])=>{
 const row=Math.floor(i/5),col=i%5
 return integer(row+dy*2,0,4)&&integer(col+dx*2,0,4)?[[i,i+dy*5+dx,i+dy*10+dx*2]]:[]
})).flat()
export function zooPattern(board:Habitat,pattern:Pattern){
 return segments.filter(line=>line.every((cell,i)=>board[cell]===pattern[i])||line.every((cell,i)=>board[cell]===pattern[2-i]))
}
function scored(board:Habitat,goal:Goal){
 const lines=zooPattern(board,goal.pattern), [more,less]=goal.greater
 const doubled=board.filter(a=>a===more).length>board.filter(a=>a===less).length
 return {lines,doubled,score:lines.length*(doubled?2:1)}
}
const openBid=(s:ZooState,now:number):ZooState=>({...s,phase:'bid',step:s.step+1,bids:blanks(s.seats.length),deadline:now+s.window,winnerSeat:null})
function resolve(s:ZooState,now:number):ZooState{
 const totals:[number,number]=[0,0]
 for(const bid of s.bids)if(bid&&bid!=='pass')totals[bid.lot]+=bid.amount
 const lot:Lot=totals[0]<totals[1]?0:1
 const candidates=s.bids.flatMap((bid,i)=>bid&&bid!=='pass'&&bid.lot===lot?[{bid,i}]:[]).sort((a,b)=>b.bid.amount-a.bid.amount)
 const reason=totals[0]===totals[1]?'total-tie':!candidates.length?'unfilled-lot':candidates[0].bid.amount===candidates[1]?.bid.amount?'high-tie':'placed'
 const best=reason==='placed'?candidates[0]:null
 const placement=best?zooDrop(s.board,s.lots[lot],best.bid.order,best.bid.columns):null
 const history:ZooState['history']=[...s.history,{round:s.round,attempt:s.attempt,totals,lot:best?lot:null,drops:placement?.cells??[],reason}]
 return {...s,phase:'review',step:s.step+1,deadline:now+2800,board:placement?.board??s.board,history,winnerSeat:best?s.seats[best.i]:null,
  credits:best?s.credits.map((n,i)=>{const bid=s.bids[i];return bid&&bid!=='pass'?n-bid.amount:n}):s.credits}
}

export function zooAct(s:ZooState,seat:string,a:ZooAction,now:number):ZooState|null{
 const i=s.seats.indexOf(seat)
 if(i<0||!Number.isFinite(now)||s.deadline===null||now>=s.deadline)return null
 if(s.phase==='goals'&&a.type==='goal'&&s.goals[i].hint===null&&permutation(a.order,3)&&integer(a.hint,0,2)){
  const old=s.goals[i],goals=s.goals.map((goal,index)=>index!==i?goal:{...old,pattern:a.order.map(pos=>old.pattern[pos]),hint:old.pattern[a.hint]})
  const next={...s,goals}
  return goals.every(g=>g.hint!==null)?openBid(next,now):next
 }
 if(s.phase!=='bid'||s.bids[i]!==null)return null
 let result:BidReceipt
 if(a.type==='pass'){
  if(s.credits[i]>0)return null
  result='pass'
 }else if(a.type==='bid'&&integer(a.lot,0,1)&&integer(a.amount,1,s.credits[i])&&a.columns.length===4&&permutation(a.order,4)&&zooDrop(s.board,s.lots[a.lot],a.order,a.columns)){
  result={lot:a.lot,amount:a.amount,order:[...a.order],columns:[...a.columns]}
 }else return null
 const next={...s,bids:s.bids.map((bid,index)=>index===i?result:bid)}
 return next.bids.every(bid=>bid!==null)?resolve(next,now):next
}
export function zooTick(s:ZooState,now:number):ZooState{
 if(!Number.isFinite(now)||s.deadline===null||now<s.deadline)return s
 if(s.phase==='goals')return openBid({...s,goals:s.goals.map(g=>g.hint===null?{...g,hint:g.pattern[0]}:g)},now)
 if(s.phase==='bid')return resolve({...s,bids:s.bids.map(b=>b??'pass')},now)
 if(s.phase!=='review')return s
 const latest=s.history.at(-1)!
 if(latest.reason!=='placed'&&s.attempt===1&&s.credits.some(n=>n>0))return openBid({...s,attempt:2},now)
 if(s.round<zooRounds&&s.credits.some(n=>n>0))return openBid({...s,round:s.round+1,attempt:1,lots:openLots(s.bags,s.round+1)},now)
 const results=s.seats.map((seat,i)=>({seat,goal:s.goals[i],...scored(s.board,s.goals[i])})).sort((a,b)=>b.score-a.score)
 return {...s,phase:'finished',deadline:null,step:s.step+1,results,winner:results[0].score>results[1].score?results[0].seat:null}
}
export function zooView(s:ZooState,seat:string):ZooView{
 const {seats,phase,step,round,attempt,deadline,board,lots,history,results,winner}=s,i=seats.indexOf(seat)
 return {seats,phase,step,round,attempt,deadline,board,lots:phase==='goals'?[[],[]]:lots,history,results,winner,
  hints:s.goals.map(g=>phase==='goals'?null:g.hint),locked:phase==='goals'?s.goals.filter(g=>g.hint!==null).length:s.bids.filter(Boolean).length,
  latest:history.at(-1)??null,mine:i<0?null:{goal:s.goals[i],credits:s.credits[i],bid:s.bids[i],won:s.winnerSeat===seat}}
}

export function zooBot(v:ZooView,seat:string,seed:number,level:'easy'|'normal'|'hard'):ZooAction|null{
 const me=v.mine,i=v.seats.indexOf(seat)
 if(!me||i<0)return null
 const pick=rng(seed^Math.imul(v.step+13,0x9e3779b9)^Math.imul(i+7,0x165667b1))
 if(v.phase==='goals')return me.goal.hint===null?{type:'goal',order:shuffle([0,1,2],pick),hint:pick(3)}:null
 if(v.phase!=='bid'||me.bid)return null
 if(!me.credits)return {type:'pass'}
 let best:{lot:Lot;columns:number[];order:number[];weight:number}|null=null
 const lot=(i+v.round+v.attempt)%2 as Lot
 for(let trial=0;trial<(level==='hard'?80:level==='normal'?32:8);trial++){
  const order=shuffle(normalOrder,pick), columns=Array.from({length:4},()=>pick(5)), candidate=zooDrop(v.board,v.lots[lot],order,columns)
  if(!candidate)continue
  const score=scored(candidate.board,me.goal)
  const weight=(level==='easy'?0:score.score*40+score.lines.length*8+Number(score.doubled)*3)+pick(100)/100
  if(!best||weight>best.weight)best={lot,columns,order,weight}
 }
 if(!best){
  let board=v.board,slots:number[]=[]
  for(let j=0;j<4;j++){
   const column=Array.from({length:5},(_,c)=>c).find(c=>board[c]===null)
   if(column===undefined)return null
   board=zooDrop(board,[v.lots[lot][j]],[0],[column])!.board;slots.push(column)
  }
  best={lot,columns:slots,order:[...normalOrder],weight:0}
 }
 const amount=Math.min(me.credits,1+(i+v.round*i+v.attempt*3)%7+(level==='hard'&&best.weight>40?1:0))
 return {type:'bid',lot:best.lot,amount,columns:best.columns,order:best.order}
}
