import {mills,points,titles,type Game,type GameView} from './engine'
import {wallGoEdges} from './wall-go'
import {balance,total} from './mancala'
import {isPuzzle} from './puzzles'

type Piece={cell:number;side:number;shape?:'round'|'square'}
type Sketch={size:number;kind:'territory'|'intersections'|'morris';pieces:Piece[];owners?:number[];walls?:number[]}
type Score={side:number;value:string}
export type ResultPrint={game:Game;title:string;label:string;winner:number;scores:Score[];board:Sketch|null}
const format=new Intl.NumberFormat('en',{maximumFractionDigits:2})
const score=(n:number,one:string,many:string)=>format.format(n)+' '+(n===1?one:many)

function publicBoard(g:GameView):Sketch|null{
 if(g.wallGo)return {size:7,kind:'territory',pieces:g.wallGo.pawns.map((cell,side)=>({cell,side})),owners:g.wallGo.territory.owners.map(owner=>owner??-1),walls:[...g.wallGo.walls]}
 if(g.wallGo2)return {size:7,kind:'territory',pieces:g.wallGo2.pieces.map(({cell,shape,side})=>({cell,shape,side})),owners:g.wallGo2.score.owners.map(owner=>owner??-1),walls:[...g.wallGo2.walls]}
 if(g.game==='point'||g.game==='morris'){
  const pieces=g.board.flatMap((seat,cell)=>{const side=g.seats.indexOf(seat);return side<0?[]:[{cell,side}]})
  return {size:g.game==='morris'?7:13,kind:g.game==='morris'?'morris':'intersections',pieces}
 }
 // Never use full view state, screenshots, hidden openings, answer keys, or private hands.
 return null
}

function publicScores(g:GameView):Score[]{
 const cells=g.wallGo?.territory.scores??g.wallGo2?.score.totals
 if(cells)return cells.map((n,side)=>({side,value:score(n,'cell','cells')}))
 if(g.game==='point')return g.scores.map((n,side)=>({side,value:score(n,'point','points')}))
 if(g.game==='morris')return g.seats.map((seat,side)=>({side,value:score(g.board.filter(x=>x===seat).length,'stone left','stones left')}))
 if(g.mancala)return g.mancala.points.map((p,side)=>({side,value:balance(p)+' balance · '+total(p)+' total'}))
 if(isPuzzle(g.game))return g.scores.map((n,side)=>({side,value:format.format(n)+' correct'}))
 return []
}

// Deliberately reduce down to local title, public metrics, and numeric silhouettes; if a
// view contains a revealed secret or player-specific transcript it won’t leak via a spread.
export function resultPrint(g:GameView,label:string,expired=false):ResultPrint|null{
 if(!g.done)return null
 const winner=expired||g.seats.length<2||!g.winner?-1:g.seats.indexOf(g.winner)
 return {game:g.game,title:titles[g.game],label,winner,scores:expired?[]:publicScores(g),board:publicBoard(g)}
}

export function anonymousOutcome(p:ResultPrint){return p.winner>=0?'Seat '+(p.winner+1)+' wins':p.label}

const stoneColors=['#4f8790','#b65049','#92744e']
const tintColors=['#a9c1bf','#e5b6a1','#dbc47e']
function boardDrawing(board:Sketch){
 const size=240,pad=20,n=board.size,width=board.kind==='territory'?size/n:size/(n-1)
 const pos=(cell:number)=>{
  if(board.kind==='morris'){
   const [x,y]=points[cell]
   return [pad+x*width,pad+y*width]
  }
  const inset=board.kind==='territory'?width/2:0
  return [pad+cell%n*width+inset,pad+Math.floor(cell/n)*width+inset]
 }
 const line=(x1:number,y1:number,x2:number,y2:number,stroke='#825f3a',w=1)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round"/>`
 const fill=board.owners?.map((side,cell)=>`<rect x="${pad+cell%n*width}" y="${pad+Math.floor(cell/n)*width}" width="${width}" height="${width}" fill="${tintColors[side]??'#e9d8b4'}"/>`).join('')??''
 const grid=board.kind==='morris'?mills.map(([first,,last])=>{const [x,y]=pos(first),[xx,yy]=pos(last);return line(x,y,xx,yy,'#825f3a',2)}).join(''):
  Array.from({length:n+(board.kind==='territory'?1:0)},(_,i)=>{
   const c=pad+i*width
   return line(pad,c,pad+size,c)+line(c,pad,c,pad+size)
  }).join('')
 const walls=board.walls?.map(edge=>{
  const [a,b]=wallGoEdges[edge], [x,y]=pos(a),[xx,yy]=pos(b)
  const u=(x+xx)/2,v=(y+yy)/2,k=width/2
  const wall=a+1===b?line(u,v-k,u,v+k,'#46312a',6):line(u-k,v,u+k,v,'#46312a',6)
  const highlight=a+1===b?line(u,v-k,u,v+k,'#d5ad72',1.2):line(u-k,v,u+k,v,'#d5ad72',1.2)
  return `<g data-wall="${edge}">${wall}${highlight}</g>`
 }).join('')??''
 const pieces=board.pieces.map(({cell,side,shape})=>{
  const [x,y]=pos(cell),r=Math.min(12,width*.39),color=stoneColors[side]??'#92744e'
  const token=shape==='square'?`<rect x="${-r}" y="${-r}" width="${r*2}" height="${r*2}" rx="2"/>`:`<circle r="${r}"/>`
  const mark=side===0?`<circle r="${r*.38}" fill="none"/>`:side===1?`<path d="M0 ${-r*.52} ${r*.45} 0 0 ${r*.52} ${-r*.45} 0Z" fill="none"/>`:`<path d="M${-r*.43} 0h${r*.86}M0 ${-r*.43}v${r*.86}" fill="none"/>`
  return `<g data-piece="${cell}" transform="translate(${x} ${y})"><g fill="${color}" stroke="#302321" stroke-width="1.5">${token}</g><g stroke="#fff4d7" stroke-width="1">${mark}</g></g>`
 }).join('')
 return '<rect width="280" height="280" rx="7" fill="#574133"/><rect x="7" y="7" width="266" height="266" rx="4" fill="#eddbb6" stroke="#bd9153"/>'+
  '<path d="M12 31V12h19m218 0h19v19m0 218v19h-19m-218 0H12v-19" fill="none" stroke="#946636" stroke-width="1.5"/>'+fill+grid+walls+pieces
}
const xml=(v:string)=>v.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]!))
export const svgUrl=(svg:string)=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
export function resultBoardSvg(board:Sketch){return `<svg xmlns="http://www.w3.org/2000/svg" width="280" height="280" viewBox="0 0 280 280">${boardDrawing(board)}</svg>`}
export const resultBoardAlt=(p:ResultPrint)=>p.board?`Final ${p.title} board: ${p.board.size} by ${p.board.size}${p.board.walls?', '+p.board.walls.length+' walls':''}, ${p.board.pieces.length} pieces.`:''
export function resultText(p:ResultPrint){
 return [p.title+' · Imp Plan',anonymousOutcome(p),...p.scores.map(({side,value})=>'Seat '+(side+1)+': '+value)].join('\n')
}

export function resultCardSvg(p:ResultPrint){
 const width=520,height=215+(p.board?300:55)+p.scores.length*27,under=134+p.scores.length*27
 const scores=p.scores.map(({side,value},i)=>`<text x="42" y="${126+i*27}" font-size="15" fill="#f1d3a0">Seat ${side+1}</text><text x="478" y="${126+i*27}" text-anchor="end" font-size="15" fill="#fff2da">${xml(value)}</text>`).join('')
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><defs><pattern id="engraving" width="19" height="19" patternUnits="userSpaceOnUse"><path d="M2 12l8-5m2 11 4-3" stroke="#cfad74" opacity=".10" stroke-width=".7"/></pattern></defs><rect width="${width}" height="${height}" fill="#382922"/><rect width="${width}" height="${height}" fill="url(#engraving)"/><path d="M28 16h464l12 12v${height-56}l-12 12H28l-12-12V28Z" fill="none" stroke="#a6804d" stroke-width="2"/><path d="M32 21h456l11 11v${height-64}l-11 11H32l-11-11V32Z" fill="none" stroke="#6c503b"/><g font-family="sans-serif"><text x="42" y="55" fill="#daba83" font-size="15" letter-spacing="1.5">${xml(p.title)}</text><text x="42" y="91" fill="#fff1d2" font-size="27" font-family="Georgia,serif">${xml(anonymousOutcome(p))}</text>${scores}
 ${p.board?`<g transform="translate(120 ${under})">${boardDrawing(p.board)}</g>`:`<text x="42" y="${under+25}" font-size="14" fill="#d9bf9d">No public board snapshot for this game.</text>`}
 <text x="42" y="${height-52}" fill="#daba83" font-size="17" letter-spacing="1.5">IMP PLAN</text><text x="42" y="${height-33}" fill="#ceb798" font-size="12">The Devil’s Plan Fan Games · Result card</text></g></svg>`
}
