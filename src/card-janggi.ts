export const janggiCards=['rat','horse','monkey','elephant','giraffe'] as const
export type JanggiCard=typeof janggiCards[number]
export type JanggiSide=0|1
type Sides<T>=readonly [T,T]
type JanggiPiece={side:JanggiSide;kind:'king'|'guard'}
export type JanggiMove={from:number;to:number}
export type JanggiAction={type:'seal';cards:readonly JanggiCard[]}|({type:'move'}&JanggiMove)|{type:'pass'}|{type:'resign'}
type Queue={cards:readonly JanggiCard[];cursor:number}
type JanggiPhase='layout'|'reload'|'move'|'takeover'|'review'|'finished'
type RoundResult={winner:string|null;reason:'capture'|'temple'|'resign'|'limit'}
type TurnRecord={side:JanggiSide;card:JanggiCard;move:JanggiMove|null;taken:JanggiPiece['kind']|null;forced:boolean}
export const janggiFiles=5, janggiRanks=6, janggiCells=janggiFiles*janggiRanks
export const janggiHomes=[27,2] as const
export const janggiClock={layout:180_000,move:90_000,takeover:30_000,review:6_000} as const
export const janggiRoundLimit=100
export const janggiStepLimit=750
export const janggiSquare=(n:number)=>'abcde'[n%janggiFiles]+(janggiRanks-Math.floor(n/janggiFiles))
const opposite=(side:JanggiSide):JanggiSide=>side===0?1:0
const replace=<T>(values:Sides<T>,side:JanggiSide,value:T):Sides<T>=>side===0?[value,values[1]]:[values[0],value]
const range=(n:number)=>Array.from({length:n},(_,i)=>i)
const orth=[[-1,0],[0,-1],[0,1],[1,0]]
const diagonals=[[-1,-1],[-1,1],[1,-1],[1,1]]
export const janggiCardInfo={
 rat:{name:'Rat',move:'Step one square straight',offsets:orth},
 horse:{name:'Horse',move:'Jump in an L: two and one',offsets:[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]},
 monkey:{name:'Monkey',move:'Step to any neighbouring square',offsets:[...orth,...diagonals]},
 elephant:{name:'Elephant',move:'Slide one or two squares diagonally',offsets:[...diagonals,...diagonals.map(([r,c])=>[r*2,c*2])]},
 giraffe:{name:'Giraffe',move:'Jump exactly two squares straight',offsets:orth.map(([r,c])=>[r*2,c*2])},
} satisfies Record<JanggiCard,{name:string;move:string;offsets:number[][]}>

export type JanggiState={
 seats:Sides<string>;starter:JanggiSide;phase:JanggiPhase;round:number;step:number;plies:number;turn:JanggiSide|null;
 board:readonly (JanggiPiece|null)[];queues:Sides<Queue|null>;layout:Sides<number|null>;deadline:number|null;score:Sides<number>;
 last:TurnRecord|null;result:RoundResult|null;winner:string|null
}
export type JanggiView=Omit<JanggiState,'queues'>&{
 mine:readonly JanggiCard[]|null;face:Sides<JanggiCard|null>;spent:Sides<readonly JanggiCard[]>;queueSizes:Sides<number>;
 sealed:Sides<boolean>;controller:string|null;moves:readonly JanggiMove[]
}

function startBoard():JanggiState['board']{
 const guards=[[22,26,28],[1,3,7]]
 return range(janggiCells).map(n=>n===janggiHomes[0]?{side:0,kind:'king'}:n===janggiHomes[1]?{side:1,kind:'king'}:
  guards[0].includes(n)?{side:0,kind:'guard'}:guards[1].includes(n)?{side:1,kind:'guard'}:null)
}

export function janggiStart(seats:readonly string[],now:number,seed:number):JanggiState{
 if(seats.length!==2||!seats[0]||!seats[1]||seats[0]===seats[1]||!Number.isFinite(now))throw new RangeError('Invalid Card Janggi table')
 const starter=(seed>>>0)%2 as JanggiSide
 return {seats:[seats[0],seats[1]],starter,phase:'layout',round:1,step:0,plies:0,turn:null,
  board:startBoard(),queues:[null,null],layout:starter===0?[5,4]:[4,5],deadline:now+janggiClock.layout,score:[0,0],
  last:null,result:null,winner:null}
}
export function janggiLegal(board:JanggiState['board'],side:JanggiSide,card:JanggiCard):JanggiMove[]{
 const result:JanggiMove[]=[]
 for(let from=0;from<janggiCells;from++){
  if(board[from]?.side!==side)continue
  const row=Math.floor(from/janggiFiles),col=from%janggiFiles
  for(const [dr,dc] of janggiCardInfo[card].offsets){
   const r=row+dr,c=col+dc
   if(r<0||r>=janggiRanks||c<0||c>=janggiFiles)continue
   const to=r*janggiFiles+c
   if(board[to]?.side===side)continue
   if(card==='elephant'&&Math.abs(dr)===2&&board[(row+dr/2)*janggiFiles+col+dc/2])continue
   result.push({from,to})
  }
 }
 return result
}

const actor=(g:JanggiState)=>g.turn===null||!(g.phase==='move'||g.phase==='takeover')?null:g.seats[g.phase==='takeover'?opposite(g.turn):g.turn]
const cardAt=(q:Queue|null)=>q?.cards[q.cursor]??null
const moveWindow=(g:JanggiState,side:JanggiSide,now:number):JanggiState=>
 ({...g,phase:'move',layout:[null,null],turn:side,step:g.step+1,deadline:now+janggiClock.move})

function seal(g:JanggiState,side:JanggiSide,cards:readonly JanggiCard[],now:number):JanggiState{
 const queues=replace(g.queues,side,{cards:[...cards],cursor:0})
 const layout=replace(g.layout,side,null)
 const next={...g,queues,layout}
 if(layout.some(n=>n!==null))return next // no step change while the other sealed packet can still be in flight
 return moveWindow(next,g.turn??g.starter,now)
}
function finishRound(g:JanggiState,winner:string|null,reason:RoundResult['reason'],now:number):JanggiState{
 const score:Sides<number>=[g.score[0]+Number(g.seats[0]===winner),g.score[1]+Number(g.seats[1]===winner)]
 const done=score.some(wins=>wins===2)||g.round===3
 return {...g,phase:done?'finished':'review',deadline:done?null:now+janggiClock.review,step:g.step+1,turn:null,layout:[null,null],
  score,result:{winner,reason},winner:done&&score[0]!==score[1]?g.seats[score[0]>score[1]?0:1]:null}
}
function finishTurn(g:JanggiState,move:JanggiMove|null,now:number):JanggiState{
 const turn=g.turn!,q=g.queues[turn]!,card=q.cards[q.cursor]
 let board=g.board
 const captured=move?board[move.to]:null,moved=move?board[move.from]:null
 if(move&&moved){
  const next=[...board]
  next[move.to]=moved;next[move.from]=null;board=next
 }
 const queues=replace(g.queues,turn,{...q,cursor:q.cursor+1})
 const next={...g,board,queues,plies:g.plies+1,last:{side:turn,card,move,taken:captured?.kind??null,forced:g.phase==='takeover'}}
 if(captured?.kind==='king')return finishRound(next,g.seats[turn],'capture',now)
 if(move&&moved?.kind==='king'&&move.to===janggiHomes[opposite(turn)])return finishRound(next,g.seats[turn],'temple',now)
 if(next.plies===janggiRoundLimit)return finishRound(next,null,'limit',now)
 if(q.cursor+1===q.cards.length)return {...next,phase:'reload',turn:opposite(turn),step:g.step+1,layout:replace([null,null],turn,5),deadline:now+janggiClock.layout}
 return moveWindow(next,opposite(turn),now)
}

export function janggiAct(g:JanggiState,seat:string,a:JanggiAction,now:number):JanggiState|null{
 if(!Number.isFinite(now)||g.deadline===null||now>=g.deadline||!g.seats.includes(seat))return null
 const side=Number(seat===g.seats[1]) as JanggiSide
 if(a.type==='resign'&&(g.phase==='move'||g.phase==='takeover'||g.phase==='reload'))return finishRound(g,g.seats[opposite(side)],'resign',now)
 if(a.type==='seal'){
  if(!(g.phase==='layout'||g.phase==='reload')||g.layout[side]!==a.cards.length||
    new Set(a.cards).size!==a.cards.length||!a.cards.every(card=>janggiCards.includes(card)))return null
  return seal(g,side,a.cards,now)
 }
 if(g.turn===null||actor(g)!==seat)return null
 const card=cardAt(g.queues[g.turn])
 if(!card)return null
 const moves=janggiLegal(g.board,g.turn,card)
 if(a.type==='pass'&&!moves.length)return finishTurn(g,null,now)
 if(a.type==='move'&&moves.some(m=>m.from===a.from&&m.to===a.to))return finishTurn(g,{from:a.from,to:a.to},now)
 return null
}
export function janggiTick(g:JanggiState,now:number):JanggiState{
 if(!Number.isFinite(now)||g.deadline===null||now<g.deadline)return g
 if(g.phase==='layout'||g.phase==='reload'){
  let next=g
  for(const side of [0,1] as const){
   const size=next.layout[side]
   if(size!==null)next=seal(next,side,janggiCards.slice(0,size),now)
  }
  return next
 }
 if(g.phase==='review'){
  const starter=opposite(g.starter)
  return {...g,phase:'layout',round:g.round+1,starter,step:g.step+1,plies:0,turn:null,board:startBoard(),queues:[null,null],
   layout:starter===0?[5,4]:[4,5],deadline:now+janggiClock.layout,last:null,result:null}
 }
 if(g.turn===null)return g
 const card=cardAt(g.queues[g.turn])
 if(!card)return g
 const moves=janggiLegal(g.board,g.turn,card)
 if(!moves.length||g.phase==='takeover')return finishTurn(g,moves[0]??null,now)
 return {...g,phase:'takeover',step:g.step+1,deadline:now+janggiClock.takeover}
}

export function janggiView(g:JanggiState,seat:string):JanggiView{
 const {queues,...safe}=g
 const side=g.seats.indexOf(seat)
 const controller=actor(g)
 const face:Sides<JanggiCard|null>=(g.phase==='layout'||g.phase==='review'||g.phase==='finished')?[null,null]:[cardAt(queues[0]),cardAt(queues[1])]
 const knownSpent=(i:JanggiSide)=>queues[i]?.cards.slice(0,queues[i]?.cursor)??[]
 return {...safe,mine:side===-1?null:queues[side as JanggiSide]?.cards.slice()??null,face,spent:[knownSpent(0),knownSpent(1)],
  queueSizes:[g.layout[0]??queues[0]?.cards.length??0,g.layout[1]??queues[1]?.cards.length??0],sealed:[!g.layout[0],!g.layout[1]],controller,
  moves:controller===seat&&g.turn!==null&&face[g.turn]?janggiLegal(g.board,g.turn,face[g.turn]!):[]}
}

const distance=(a:number,b:number)=>Math.abs(a%janggiFiles-b%janggiFiles)+Math.abs(Math.floor(a/janggiFiles)-Math.floor(b/janggiFiles))
export function janggiBot(g:JanggiView,seat:string,seed:number,level:'easy'|'normal'|'hard'='normal'):JanggiAction|undefined{
 if(!g.seats.includes(seat))return
 const side=Number(seat===g.seats[1]) as JanggiSide
 const jitter=(n:number)=>{
  let mixed=Math.imul(n^seed^Math.imul(g.step+1,0x2d14271),0x45d9f3b)
  mixed=Math.imul((mixed>>>16)^mixed,0x45d9f3b)
  return (((mixed>>>16)^mixed)>>>0)/2**32
 }
 if(g.layout[side]){
  const size=g.layout[side]!
  const cards=[...janggiCards].sort((a,b)=>jitter(janggiCards.indexOf(a))-jitter(janggiCards.indexOf(b)))
  // Read only an already revealed rival card. Never look ahead in their queue.
  const foe=opposite(side)
  const opening=(card:JanggiCard)=>Math.max(-100,...janggiLegal(g.board,side,card).map(m=>grade(m,side,g.face[foe],g.board,level)))
  if(level!=='easy')cards.sort((a,b)=>opening(b)-opening(a))
  return {type:'seal',cards:cards.slice(0,size)}
 }
 if(g.controller!==seat||g.turn===null)return
 if(!g.moves.length)return {type:'pass'}
 const turn=g.turn,foe=opposite(turn)
 const grades=(m:JanggiMove)=>grade(m,turn,g.face[foe],g.board,level)*(g.phase==='takeover'?-1:1)+jitter(m.from*janggiCells+m.to)*(level==='easy'?8:1)
 const [best]=[...g.moves].sort((a,b)=>grades(b)-grades(a))
 return {type:'move',...best}
}
function grade(m:JanggiMove,side:JanggiSide,threat:JanggiCard|null,board:JanggiState['board'],level:'easy'|'normal'|'hard'){
 const piece=board[m.from]!,taken=board[m.to], enemy=opposite(side),home=janggiHomes[enemy]
 if(taken?.kind==='king'||piece.kind==='king'&&m.to===home)return 10_000
 const simulated=[...board]
 simulated[m.from]=null;simulated[m.to]=piece
 const king=simulated.findIndex(p=>p?.kind==='king'&&p.side===side)
 const enemyKing=simulated.findIndex(p=>p?.kind==='king'&&p.side===enemy)
 let score=taken?13:0
 score+=piece.kind==='king'?(distance(m.from,home)-distance(m.to,home))*3:
  (distance(m.from,enemyKing)-distance(m.to,enemyKing))*2
 if(level!=='easy'&&threat&&janggiLegal(simulated,enemy,threat).some(move=>move.to===king||move.from===enemyKing&&move.to===janggiHomes[side]))score-=level==='hard'?300:125
 return score
}
