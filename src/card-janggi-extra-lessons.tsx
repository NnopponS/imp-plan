import type {LessonMap} from './lesson-book'
import {janggiCards,janggiCardInfo,janggiStart,janggiHomes,janggiFiles} from './card-janggi'
import {JanggiAnimal,JanggiDiagram} from './card-janggi-art'
import './card-janggi.css'

const frames=[
 {title:'Two ways to win',caption:'Take the rival great piece, or move yours onto the rival home square. The great piece has the 王 seal.'},
 {title:'Read the five animals',caption:'Gold squares are legal offsets. Rat and Monkey step, Horse and Giraffe jump, and Elephant slides diagonally unless a piece blocks its path.'},
 {title:'Seal your opening order',caption:'Choose five if you start; choose four if you play second. Both sides reveal only their first card after locking.'},
 {title:'Move one piece, then flip',caption:'Choose a piece and tap a highlighted square. Landing on an enemy captures it. The face-up card applies to every one of your pieces.'},
 {title:'Reload before they move',caption:'The second player reloads after their fourth turn, before the starter uses card five. Both use all five from then on. You get 3 minutes to lay cards and 90 seconds to move.'},
 {title:'Play for two wins',caption:'Miss your move clock and your rival plays your card for you. The starter alternates each round. Win two rounds to win the match.'},
]
const board=janggiStart(['Jade','Vermilion'],0,0).board
function BoardLesson({move=false}:{move?:boolean}){
 return <svg className="janggi-lesson-board" viewBox="0 0 150 178" role="img" aria-label={move?'An example guard on c2 can go to a3 or e3 on the Horse card':'Five columns and six rows. Three guards surround each great piece, one on either side and one directly in front.'}>
  <rect width="150" height="178" rx="5" fill="#291e15" stroke="#aa7d4a"/>
  {board.map((piece,i)=>{
   const x=5+i%janggiFiles*28,y=5+Math.floor(i/janggiFiles)*28, home=janggiHomes.some(n=>n===i), highlighted=move&&[15,19].includes(i)
   return <g key={i}><rect x={x} y={y} width="28" height="28" fill={highlighted?'#cda466':i%2?'#9d6845':'#7f5639'} stroke="#3e2a1b" strokeWidth=".5"/>
    {home&&<rect x={x+3} y={y+3} width="22" height="22" fill="none" stroke="#ffdda3" strokeDasharray="2 2"/>}
    {piece&&<g transform={'translate('+(x+14)+' '+(y+14)+')'}><path d="M-4-10H4L10-4V4L4 10H-4L-10 4V-4Z" fill={piece.side?'#9f4b37':'#386c58'} stroke={piece.side?'#ec9a72':'#abceac'}/>
     {piece.kind==='king'?<path d="M-5-5H5M-4 0H4M-5 5H5M0-5V5" stroke="#ffe5ab"/>:<path d="M0-4 4 0 0 4-4 0Z" fill="none" stroke="#ffe5ab"/>}</g>}
    {highlighted&&<circle cx={x+14} cy={y+14} r="4" fill="#fff0b8"/>}
   </g>
  })}
  {move&&<g fill="none" stroke="#ffe3a7" strokeWidth="1.5" strokeDasharray="2 2"><path d="M75 131q-40-42-55-28m55 28q39-42 55-28"/><circle cx="75" cy="131" r="11"/></g>}
 </svg>
}
function PackedCards({reload=false}:{reload?:boolean}){
 return <div className="janggi-lesson-order">
  {[0,1].map(i=><div key={i}><strong>{i===0?'START':'REPLY'}</strong>{Array.from({length:i===0||reload?5:4},(_,n)=><div key={n}>
   {n===0?<JanggiAnimal card={i===0?'horse':reload?'rat':'elephant'}/>:<svg width="15" height="20" viewBox="0 0 15 20" aria-hidden="true"><rect x="1" y="1" width="13" height="18" rx="2" fill="none" stroke="#b5935d"/><path d="m7.5 5 3.5 5-3.5 5L4 10Z" fill="#866945"/></svg>}
  </div>)}</div>)}
 </div>
}
export const extraLessons:LessonMap={cardJanggi:{frames,render:i=><figure data-janggi-lesson={i} className="janggi-lesson">
 {i===0||i===3?<BoardLesson move={i===3}/>:i===1?<div className="janggi-lesson-cards">{janggiCards.map(card=><div key={card} className="janggi-lesson-card"><JanggiDiagram card={card}/><strong>{janggiCardInfo[card].name}</strong></div>)}</div>:
 i===2||i===4?<PackedCards reload={i===4}/>:<div className="janggi-lesson-cards" role="img" aria-label="Round 1 Jade, Round 2 Jade, match over">
  <div className="janggi-lesson-card"><small>R1</small><strong>Jade</strong></div><div className="janggi-lesson-card"><small>R2</small><strong>Jade</strong></div><div className="janggi-lesson-card"><small>R3</small><strong>—</strong></div><div className="janggi-lesson-card"><small>MATCH</small><strong>2–0</strong></div></div>}
 <figcaption>{['The home squares stay on the board even after the great pieces move.','Move from the center diamond to a gold square.','First face up. All later cards face down.','Horse on c2 · two left and one forward, or two right and one forward.','Next layout: five cards each.','Two wins close the match.'][i]}</figcaption>
 </figure>}}
