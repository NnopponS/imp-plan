import {countRectangles,puzzle} from './puzzles'
import {memoryDuelAction,memoryDuelDeal,memoryDuelPack,memoryDuelRedeal,memoryDuelStart,memoryDuelTick,memoryDuelView,type MemoryDuelState} from './memory-duel'
import {choiceInfo,grassPrompts} from './either-or-choices'
import {park,parkCells,parkContact,parkValues,validParkCells,type ParkMarker} from './either-or-grass'

type Vote=0|1
export type EitherAction={kind:'vote';option:Vote}|{kind:'answer';total:number}|{kind:'buzz'}|{kind:'tile';index:number}
 |{kind:'mark';cell:number;negative:boolean}|{kind:'place';cell:number;rotation:number;trim:number}|{kind:'pass'}
 |{kind:'nominate';seat:number}|{kind:'hand';code:number}
type Phase='choice'|'cubes'|'rectangles'|'challenge'|'draft'|'markers'|'grass'|'nominate'|'poker'|'review'|'done'
type Next='cubes'|'rectangles'|'challenge'|'draft'|'markers'|'grass'|'poker'|'done'|number
type Team={members:number[];solved:number;rep:number;won:boolean}
type Buzzer={actor:number;deadline:number}
type DuelRun={order:number[];seen:number[];pending:number[];candidate:number|null;attempted:number[];mode:'nomination'|'staircase';played:number;ties:number}
const options=[0,1] as const
const random=(seed:number)=>{let n=seed>>>0;return (size:number)=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return Math.floor(n/2**32*size)}}
type Quiz=ReturnType<typeof puzzle>

export type EitherState={
 seats:string[];seed:number;deckIndex?: (bound:number)=>number;window:number;step:number;phase:Phase;choice:number;opened:number;deadline:number|null
 votes:(Vote|null)[];insurance:(Vote|null)[];intel:boolean[];points:number[];pieces:number[];priority:number[];seal:boolean
 solved:number[];cooldowns:number[];quiz:Quiz|null;quizNumber:number;attempted:number[];teams:Team[];challengers:number[];buzzer:Buzzer|null
 tiles:(number|null)[];parkBoard:(number|null)[];markers:ParkMarker[];placed:number[];attack:boolean[];partners:boolean[];tree:boolean[]
 turnOrder:number[];turnIndex:number;outCount:number;run:DuelRun|null;duel:MemoryDuelState|null;next:Next|null
 history:{title:string;detail:string}[];continueAt:number|null
}
const full=(s:EitherState)=>s.seats.map((_,i)=>i)
const majority=(s:EitherState)=>Math.floor(s.seats.length/2)+1
const pooling=(s:EitherState)=>Math.ceil(s.seats.length/2)
const contain=(s:EitherState)=>Math.ceil(s.seats.length*9/16)
const rank=(s:EitherState)=>full(s).sort((a,b)=>s.points[b]-s.points[a]||s.priority.indexOf(a)-s.priority.indexOf(b))
const act=(s:EitherState)=>s.turnOrder[s.turnIndex]??null
const plus=(a:number[],i:number,n:number)=>a.map((v,j)=>j===i?v+n:v)
const legalIndex=(n:number,max:number)=>Number.isInteger(n)&&n>=0&&n<max
const isTestSeat=(s:EitherState,i:number)=>i>=0&&i<s.seats.length
function phase(s:EitherState,kind:Phase,at:number,duration:number|null):EitherState{
 return {...s,phase:kind,step:s.step+1,opened:at,deadline:duration===null?null:at+duration}
}
function notice(s:EitherState,title:string,detail:string,next:Next,at:number):EitherState{
 return {...phase(s,'review',at,1700),next,quiz:null,buzzer:null,history:[...s.history,{title,detail}]}
}
function vote(s:EitherState,choice:number,at:number){
 return {...phase(s,'choice',at,s.window),choice,votes:s.seats.map(()=>null)}
}
export function eitherStart(seats:string[],seed:number,now:number,window:number,deckIndex?:(bound:number)=>number):EitherState{
 if(seats.length<4||seats.length>16||new Set(seats).size!==seats.length||!Number.isFinite(now)||!Number.isFinite(window)||window<1000)throw new RangeError('Either Or needs four to sixteen distinct seats and a valid clock')
 const zeros=seats.map(()=>0),missing=seats.map(()=>null),no=seats.map(()=>false)
 return vote({seats:[...seats],seed,deckIndex,window,step:-1,phase:'choice',choice:1,opened:now,deadline:null,votes:missing,insurance:missing,intel:no,points:zeros,pieces:seats.map(()=>1),
  priority:seats.map((_,i)=>i),seal:false,solved:[],cooldowns:zeros,quiz:null,quizNumber:0,attempted:[],teams:[],challengers:[],buzzer:null,
  tiles:missing,parkBoard:park.map(()=>null),markers:[],placed:[],attack:no,partners:no,tree:no,turnOrder:[],turnIndex:0,outCount:2,run:null,duel:null,next:null,history:[],continueAt:null},1,now)
}
function teamFor(s:EitherState,i:number){return s.teams.findIndex(t=>t.members.includes(i))}
function choiceEligible(s:EitherState,i:number){
 if(s.choice!==3)return true
 const t=s.teams[teamFor(s,i)]
 return !!t&&(t.members.length===1||t.won||t.rep===i)
}
function makeTeams(s:EitherState,votes:(Vote|null)[]):Team[]{
 const trio=s.priority.filter(i=>votes[i]===0),families:number[][]=[]
 while(trio.length>=3)families.push(trio.splice(0,3))
 for(const i of s.priority)if(!families.some(t=>t.includes(i)))families.push([i])
 return families.map(m=>({members:m,solved:0,rep:m[0],won:false}))
}
function closeVote(s:EitherState,at:number){
 const v=s.votes,count=v.filter(x=>x===0).length,choice=s.choice
 const result=(state:EitherState,detail:string,next:Next)=>notice(state,'Decision '+choice,detail,next,at)
 if(choice===1)return result({...s,insurance:v},'Your forecast pays out at the final standings.','cubes')
 if(choice===2){
  const teams=makeTeams(s,v)
  return result({...s,teams},teams.filter(t=>t.members.length===3).length+' trio(s) and '+teams.filter(t=>t.members.length===1).length+' solo seat(s).','rectangles')
 }
 if(choice===3){
  let points=s.points.slice()
  const challengers:number[]=[]
  for(const t of s.teams){
   if(t.members.length===1){const i=t.rep;if(v[i]===0)challengers.push(i);else points[i]--;continue}
   const concentrate=t.members.filter(i=>v[i]===0).length>=2
   for(const i of t.members){
    if(t.won)points[i]+=i===t.rep?(concentrate?5:1):(concentrate?1:3)
    else if(v[t.rep]===1)points[i]-=i===t.rep?0:2
    else points[i]-=i===t.rep?3:0
   }
  }
  return result({...s,points,challengers,pieces:challengers.length===1?plus(s.pieces,challengers[0],3):s.pieces},challengers.length>=2?'Solo challengers will face one extra board.':challengers.length?'One challenger receives 3 Pieces without a duel.':'Team splits and solo decisions are settled.',challengers.length>=2?'challenge':4)
 }
 if(choice===4)return result({...s,seal:count>=majority(s),points:s.points.map((p,i)=>p+(v[i]===1?5:0))},count>=majority(s)?'The table unlocked a Prize Seal.':'The public vote fell short.',5)
 if(choice===5)return result({...s,intel:v.map(x=>x===1),points:s.points.map((p,i)=>p+(v[i]===0?5:0))},'Points were applied. Information stays with the seat that requested it.','draft')
 if(choice===6)return result({...s,attack:v.map(x=>x===0)},'Placement contracts sealed.',7)
 if(choice===7)return result({...s,partners:v.map(x=>x===0)},'Park partners assigned after the ballots close.',8)
 if(choice===8){
  const tree=v.map(x=>x===0),order=full(s).sort((a,b)=>Number(tree[a])-Number(tree[b])||s.priority.indexOf(a)-s.priority.indexOf(b))
  return result({...s,tree,turnOrder:order,turnIndex:0},'Manholes first, then trees. Each seat adds one marker.','markers')
 }
 if(choice===9){
  const contributors=full(s).filter(i=>v[i]===0&&s.pieces[i]>0)
  const passed=contributors.length>=pooling(s)
  return result({...s,outCount:passed?1:2,pieces:s.pieces.map((p,i)=>p-(passed&&contributors.includes(i)?1:0))},passed?'The pool passed: only last place goes Out.':'The pool fell short: bottom two go Out.',10)
 }
 const order=rank(s),bottom=order.slice(-2)
 const mode=v.filter(x=>x===1).length<majority(s)&&count>=majority(s)-1?'nomination':'staircase'
 return result({...s,run:{order,seen:bottom,pending:bottom,candidate:null,attempted:[],mode,played:0,ties:0}},mode==='nomination'?'Candidates may nominate a higher seat.':'Candidates challenge the next seat above.','poker')
}
function quizFor(s:EitherState,at:number,challenge=false):EitherState{
 const quizNumber=s.quizNumber+1,round=challenge?2:1+(quizNumber-1)%2
 return {...phase(s,challenge?'challenge':'rectangles',at,Math.max(s.window,38_000)),quizNumber,quiz:puzzle('rectangles',s.seed^Math.imul(quizNumber,0x9e3779b9),round),attempted:[],buzzer:null,continueAt:null}
}
function begin(s:EitherState,next:Next,at:number):EitherState{
 s={...s,next:null,continueAt:null}
 if(typeof next==='number')return vote(s,next,at)
 if(next==='cubes')return {...phase(s,'cubes',at,Math.max(50_000,s.window)),quiz:puzzle('cubes',s.seed,1)}
 if(next==='rectangles'||next==='challenge')return quizFor(s,at,next==='challenge')
 if(next==='draft')return {...phase(s,next,at,s.window),turnOrder:full(s).sort((a,b)=>s.points[a]-s.points[b]||s.priority.indexOf(a)-s.priority.indexOf(b)),turnIndex:0}
 if(next==='markers')return phase(s,next,at,s.window)
 if(next==='grass')return {...phase(s,next,at,s.window),turnOrder:full(s).sort((a,b)=>s.tiles[a]!-s.tiles[b]!||s.priority.indexOf(a)-s.priority.indexOf(b)),turnIndex:0}
 if(next==='poker')return nextDuel(s,at)
 return finish(s,at)
}
function finishCubes(s:EitherState,at:number){
 const priority=[...s.solved,...s.priority.filter(i=>!s.solved.includes(i))]
 return notice({...s,priority},'Count the Cubes','Solve order now breaks point ties. Unsolved seats follow in table order.',2,at)
}
function rectEligible(s:EitherState,i:number){
 if(s.phase==='challenge')return s.challengers.includes(i)&&!s.attempted.includes(i)
 const k=teamFor(s,i)
 return k>=0&&!s.teams[k].won&&!s.attempted.includes(k)
}
function finishRect(s:EitherState,at:number){
 let points=s.points.slice()
 for(const team of s.teams)if(team.members.length===1)points[team.rep]+=team.won?7:-3
 return notice({...s,points},'Count the Rectangles','Solo scores posted. Decision 3 settles each trio’s share and the optional extra race.',3,at)
}
function endQuiz(s:EitherState,at:number,winner:number|null){
 if(s.phase==='challenge'){
  const pieces=winner===null?s.pieces:plus(s.pieces,winner,3)
  const points=s.points.map((p,i)=>p-(s.challengers.includes(i)&&i!==winner?3:0))
  return notice({...s,pieces,points},'Extra rectangle race',winner===null?'Nobody solved it; each challenger loses 3 points.':'One challenger gains 3 Pieces. Other challengers lose 3 points.',4,at)
 }
 let teams=s.teams
 if(winner!==null){
  const k=teamFor(s,winner)
  teams=teams.map((t,i)=>i!==k?t:{...t,solved:t.solved+1,rep:winner,won:t.solved===1})
 }
 if(teams.filter(t=>t.won).length>=Math.ceil(teams.length/2)||s.quizNumber>=Math.ceil(teams.length/2)*2+2)
  return finishRect({...s,teams},at)
 const title='Rectangle board '+s.quizNumber
 return {...s,teams,step:s.step+1,buzzer:null,deadline:at+1200,continueAt:at+1200,opened:at,history:[...s.history,{title,detail:winner===null?'No correct answer.':'A correct answer banked one solve.'}]}
}
function wrongBuzz(s:EitherState,at:number){
 const actor=s.buzzer!.actor,i=s.phase==='challenge'?actor:teamFor(s,actor)
 const out={...s,buzzer:null,attempted:[...s.attempted,i],step:s.step+1}
 return full(s).some(x=>rectEligible(out,x))?out:endQuiz(out,at,null)
}
function grassStep(s:EitherState,at:number,next:Next){
 if(s.turnIndex+1<s.turnOrder.length)return {...phase(s,s.phase,at,s.window),turnIndex:s.turnIndex+1}
 if(next===9)return finishGrass(s,at)
 if(next===6)return notice(s,'Grass draft','Every seat has one tile. Numbers place smallest first.',6,at)
 return notice(s,'Park prepared','Rotate your tile to fit. You cannot flip it.','grass',at)
}
function finishGrass(s:EitherState,at:number){
 let points=s.points.slice()
 for(const i of full(s)){
  const n=parkValues[s.tiles[i]??0]
  if(s.placed.includes(i)){points[i]+=n*(s.attack[i]?2:1)+s.markers.reduce((v,m)=>v+(s.parkBoard[m.cell]===i?(m.kind==='plus'?1:m.kind==='minus'?-1:0):0),0)
   if(!s.partners[i]&&s.placed.length<=contain(s))points[i]+=5
  }else if(s.attack[i])points[i]-=4
 }
 const partners=s.priority.filter(i=>s.partners[i])
 for(let j=0;j+1<partners.length;j+=2){
  const [a,b]=partners.slice(j,j+2),edges=parkContact(s.parkBoard,a,b)
  points[a]+=Math.ceil(edges/2);points[b]+=Math.floor(edges/2)
 }
 return notice({...s,points},'Lay the Grass',s.placed.length+' tile(s) placed. Points include contracts, markers and shared edges.',9,at)
}
function finalRows(s:EitherState){
 const order=s.run?.order??rank(s),safe=Math.max(1,Math.floor(s.seats.length*6/16))
 return order.map((i,index)=>({seat:s.seats[i],index:i,place:index+1,points:s.points[i],pieces:s.pieces[i],priority:s.priority.indexOf(i)+1,
  venue:index<safe?'Living Wing' as const:index>=order.length-s.outCount?'Out' as const:'Prison Wing' as const}))
}
function finish(s:EitherState,at:number){
 const pieces=s.pieces.slice()
 for(const r of finalRows(s))if(s.insurance[r.index]===0&&r.venue==='Living Wing')pieces[r.index]++;else if(s.insurance[r.index]===1&&r.venue==='Prison Wing')pieces[r.index]+=2
 return {...phase(s,'done',at,null),pieces,duel:null}
}
function nextDuel(s:EitherState,at:number):EitherState{
 const r=s.run!
 const candidate=r.candidate??r.pending[0]??null
 if(candidate===null||r.played>=Math.min(16,s.seats.length*2))return finish(s,at)
 const newRun=r.candidate===null?{...r,candidate,pending:r.pending.slice(1),attempted:[],ties:0}:r
 const state={...s,run:newRun,duel:null}
 const eligible=opponents(newRun)
 if(!eligible.length)return nextDuel({...state,run:{...newRun,candidate:null}},at)
 return newRun.mode==='nomination'?phase(state,'nominate',at,s.window):startDuel(state,eligible.at(-1)!,at)
}
function opponents(r:DuelRun){
 if(r.candidate===null)return []
 return r.order.slice(0,r.order.indexOf(r.candidate)).filter(i=>!r.attempted.includes(i))
}
function duelDeck(s:EitherState,salt:number){
 return memoryDuelDeal(s.deckIndex??random(s.seed^Math.imul(s.run!.played+1,0x85ebca6b)^Math.imul(salt,0x9e3779b9)))
}
function startDuel(s:EitherState,against:number,at:number){
 const r=s.run!,candidate=r.candidate!
 const duel=memoryDuelStart([s.seats[candidate],s.seats[against]],duelDeck(s,1),at)
 return {...phase(s,'poker',at,duel.deadline!-at),duel,run:{...r,attempted:[...r.attempted,against]}}
}
function endDuel(s:EitherState,at:number){
 const r=s.run!,d=s.duel!
 const candidate=r.candidate!,defender=s.seats.indexOf(d.seats[1])
 const winner=d.result?.winner??null,climb=winner===s.seats[candidate]
 const order=r.order.slice()
 let pieces=s.pieces
 if(climb){
  const where=order.indexOf(candidate)
  ;[order[where],order[where-1]]=[order[where-1],order[where]]
  if(r.mode==='nomination'&&defender!==order[where]){
   const j=order.indexOf(defender)
   // Keep the candidate's one-rung climb even if the defender's next
   // position is now occupied by the candidate. Skip the occupied rank.
   const below=order[j+1]===candidate?j+2:j+1
   ;[order[j],order[below]]=[order[below],order[j]]
  }
 }else if(winner===s.seats[defender]&&r.mode==='nomination')pieces=plus(pieces,defender,1)
 const added=order.slice(-2).filter(i=>!r.seen.includes(i))
 const run={...r,order,seen:[...r.seen,...added],pending:[...r.pending,...added],candidate:climb?candidate:null,played:r.played+1,ties:0}
 return notice({...s,run,pieces},'Memory Poker',climb?'The candidate climbs one place.':winner?'The defender holds.':'No winning lock. The defender holds position.','poker',at)
}
function settleDuel(s:EitherState,duel:MemoryDuelState,now:number):EitherState{
 const changed=duel.phase!==s.duel!.phase
 return {...s,duel,step:s.step+Number(changed),opened:changed?now:s.opened,deadline:duel.deadline??now+(duel.phase==='tie'?2500:3200)}
}
export function eitherApply(old:EitherState,seat:string,a:EitherAction,now:number):EitherState|null{
 const i=old.seats.indexOf(seat)
 if(!isTestSeat(old,i)||!Number.isFinite(now)||now<old.opened||old.phase==='done')return null
 const s=eitherTick(old,now)
 if(s.step!==old.step)return null
 if(s.phase==='choice'&&a.kind==='vote'&&options.includes(a.option)&&s.votes[i]===null&&choiceEligible(s,i)){
  if(s.choice===9&&a.option===0&&!s.pieces[i])return null
  const votes=s.votes.map((v,j)=>i===j?a.option:v),next={...s,votes}
  return full(s).every(x=>!choiceEligible(s,x)||votes[x]!==null)?closeVote(next,now):next
 }
 if(s.phase==='cubes'&&a.kind==='answer'&&legalIndex(a.total,226)&&!s.solved.includes(i)&&now>=s.cooldowns[i]){
  const total=s.quiz!.values.reduce((n,x)=>n+x,0)
  if(a.total!==total)return {...s,cooldowns:s.cooldowns.map((d,j)=>j===i?now+20_000:d)}
  const solved=[...s.solved,i],next={...s,solved}
  return solved.length>=s.seats.length-1?finishCubes(next,now):next
 }
 if((s.phase==='rectangles'||s.phase==='challenge')&&s.continueAt===null&&rectEligible(s,i)){
  if(a.kind==='buzz'&&!s.buzzer)return {...s,step:s.step+1,buzzer:{actor:i,deadline:Math.min(s.deadline!,now+10_000)}}
  if(a.kind==='answer'&&s.buzzer?.actor===i&&legalIndex(a.total,2000)){
   const q=s.quiz!,total=countRectangles(q.values,q.rows,q.cols,q.target)
   return a.total===total?endQuiz(s,now,i):wrongBuzz(s,now)
  }
 }
 if(s.phase==='draft'&&i===act(s)&&a.kind==='tile'&&legalIndex(a.index,parkValues.length))
  return grassStep({...s,tiles:s.tiles.map((v,j)=>i===j?a.index:v)},now,6)
 if(s.phase==='markers'&&i===act(s)&&(a.kind==='pass'||a.kind==='mark')){
  if(a.kind==='pass')return grassStep(s,now,'grass')
  if(!park[a.cell]||s.markers.some(m=>m.cell===a.cell))return null
  return grassStep({...s,markers:[...s.markers,{cell:a.cell,seat:i,kind:s.tree[i]?'tree':a.negative?'minus':'plus'}]},now,'grass')
 }
 if(s.phase==='grass'&&i===act(s)&&(a.kind==='pass'||a.kind==='place')){
  if(a.kind==='pass')return grassStep(s,now,9)
  if(!Number.isInteger(a.trim)||a.trim<0||a.trim>(s.attack[i]?0:2))return null
  const cells=parkCells(s.tiles[i]!,a.rotation,a.cell,a.trim)
  if(!validParkCells(cells,s.parkBoard,s.markers))return null
  return grassStep({...s,parkBoard:s.parkBoard.map((owner,cell)=>cells.includes(cell)?i:owner),placed:[...s.placed,i]},now,9)
 }
 if(s.phase==='nominate'&&a.kind==='nominate'&&s.run?.candidate===i&&opponents(s.run).includes(a.seat))return startDuel(s,a.seat,now)
 if(s.phase==='poker'&&s.duel?.phase==='select'&&a.kind==='hand'){
  const next=memoryDuelAction(s.duel,seat,s.duel.dealNumber,a.code,now)
  return next?settleDuel(s,next,now):null
 }
 return null
}
export function eitherTick(s:EitherState,now:number):EitherState{
 if(!Number.isFinite(now)||s.deadline===null)return s
 if(s.phase==='poker'){
  const d=s.duel!
  if(d.phase==='tie'&&now>=s.deadline){
   if(s.run!.ties>=2)return endDuel(s,now)
   const duel=memoryDuelRedeal(d,duelDeck(s,d.dealNumber+1),now)!
   return {...settleDuel(s,duel,now),run:{...s.run!,ties:s.run!.ties+1}}
  }
  if(d.phase==='finished'&&now>=s.deadline)return endDuel(s,now)
  const next=memoryDuelTick(d,now)
  return d===next?s:settleDuel(s,next,now)
 }
 if((s.phase==='rectangles'||s.phase==='challenge')&&s.buzzer&&now>=s.buzzer.deadline&&now<s.deadline)return wrongBuzz(s,now)
 if(now<s.deadline)return s
 switch(s.phase){
 case 'choice':return closeVote(s,now)
 case 'review':return begin(s,s.next!,now)
 case 'cubes':return finishCubes(s,now)
 case 'rectangles':case 'challenge':return s.continueAt!==null?quizFor(s,now,s.phase==='challenge'):endQuiz(s,now,null)
 case 'draft':return grassStep({...s,tiles:s.tiles.map((x,i)=>i===act(s)?0:x)},now,6)
 case 'markers':return grassStep(s,now,'grass')
 case 'grass':return grassStep(s,now,9)
 case 'nominate':return startDuel(s,opponents(s.run!).at(-1)!,now)
 default:return s
 }
}
export function eitherView(s:EitherState,seat:string,now:number){
 const i=s.seats.indexOf(seat),valid=isTestSeat(s,i),c=s.choice,team=s.teams[teamFor(s,i)]
 const duel=s.phase==='poker'&&s.duel?memoryDuelView(s.duel,seat,now):null
 const privateInfo=valid&&s.intel[i]&&c>=5&&c<=8?[grassPrompts[6],choiceInfo(7,majority(s),pooling(s),contain(s)),grassPrompts[8]]:null
 const myTeam=team?{teammates:team.members.map(x=>s.seats[x]),representative:s.seats[team.rep],won:team.won}:null
 return {step:s.step,phase:s.phase,choice:c,deadline:s.buzzer?.deadline??s.deadline,
  ownVote:valid&&s.phase==='choice'?s.votes[i]:null,canVote:valid&&s.phase==='choice'&&choiceEligible(s,i),
  canPledge:valid&&s.pieces[i]>0,publicSeal:s.seal,history:s.history.slice(-5),standings:finalRows(s),
  prompt:s.phase==='choice'?choiceInfo(c,majority(s),pooling(s),contain(s),team?.members.length===3?(team.won?'winning':'losing'):'solo'):null,privateInfo,
  puzzle:s.quiz?{...s.quiz,values:s.quiz.values.slice()}:null,quizNumber:s.quizNumber,
  solved:s.solved.map(x=>s.seats[x]),cooldown:valid&&s.phase==='cubes'&&s.cooldowns[i]>now?s.cooldowns[i]:null,
  buzzer:s.buzzer?s.seats[s.buzzer.actor]:null,canBuzz:valid&&(s.phase==='rectangles'||s.phase==='challenge')&&rectEligible(s,i)&&s.continueAt===null&&!s.buzzer,
  canAnswer:valid&&(s.phase==='cubes'&&!s.solved.includes(i)&&now>=s.cooldowns[i]||s.buzzer?.actor===i&&now<s.buzzer.deadline),
  teams:c>=2&&c<=3?s.teams.map(t=>({members:t.members.map(x=>s.seats[x]),solved:t.solved,won:t.won})):[],myTeam:c>=2&&c<=3?myTeam:null,
  actor:act(s)===null?null:s.seats[act(s)!],
  park:c>=5&&c<=8?{board:s.parkBoard.slice(),markers:s.markers.map(m=>({...m})),tiles:s.tiles.slice(),mine:valid?s.tiles[i]:null,
   tree:valid?s.tree[i]:false,canTrim:valid&&!s.attack[i],
   partner:valid&&s.partners[i]?(s.seats[s.priority.filter(x=>s.partners[x])[s.priority.filter(x=>s.partners[x]).indexOf(i)^1]]??null):null}:null,
  duel,duelSeats:s.duel?.seats??null,run:s.run?.mode??null,
  nominee:s.phase==='nominate'&&s.run?.candidate!==null?s.seats[s.run!.candidate!]:null,
  opponents:s.phase==='nominate'&&s.run?.candidate===i?opponents(s.run).map(x=>({index:x,seat:s.seats[x]})):[],
 }
}
/** Bot responses are ordinary validated actions; puzzle accuracy and latency are
 * intentionally modest so a person gets meaningful opportunities in practice. */
export function eitherBot(s:EitherState,seat:string,now:number,skill:'easy'|'normal'|'hard'='normal'):EitherAction|undefined{
 const i=s.seats.indexOf(seat),v=eitherView(s,seat,now)
 if(i<0||now<s.opened+600+i*100)return
 const next=random(s.seed^Math.imul(i+1,7919)^s.step)
 if(v.canVote&&v.ownVote===null)return {kind:'vote',option:s.choice===9&&!v.canPledge?1:s.choice===10?1:next(2) as Vote}
 if(s.phase==='cubes'&&v.canAnswer&&now>=s.opened+([9500,14500,20500,26000][i%4]))return {kind:'answer',total:s.quiz!.values.reduce((a,b)=>a+b,0)}
 if(v.canBuzz&&now>=s.opened+(skill==='hard'?5500:skill==='easy'?14_000:9000)+i*395)return {kind:'buzz'}
 if(v.canAnswer&&v.buzzer===seat){const q=s.quiz!;return {kind:'answer',total:countRectangles(q.values,q.rows,q.cols,q.target)}}
 if(s.phase==='draft'&&v.actor===seat)return {kind:'tile',index:next(5)+1}
 if(s.phase==='markers'&&v.actor===seat){const open=park.flatMap((allowed,j)=>allowed&&!s.markers.some(m=>m.cell===j)?[j]:[]);return open.length?{kind:'mark',cell:open[next(open.length)],negative:!!next(2)}:{kind:'pass'}}
 if(s.phase==='grass'&&v.actor===seat){
  for(const trim of s.attack[i]?[0]:[0,1,2])for(let r=0;r<4;r++)for(let a=0;a<park.length;a++){
   const cell=(a+i*19)%park.length
   if(validParkCells(parkCells(s.tiles[i]!,r,cell,trim),s.parkBoard,s.markers))return {kind:'place',cell,rotation:r,trim}
  }
  return {kind:'pass'}
 }
 if(v.opponents.length)return {kind:'nominate',seat:v.opponents.at(-1)!.index}
 if(v.duel?.phase==='select'&&v.duelSeats?.includes(seat)&&!v.duel.ownPicks){
  const one=next(16),two=(one+1+next(15))%16
  return {kind:'hand',code:memoryDuelPack([one,two])!}
 }
}
