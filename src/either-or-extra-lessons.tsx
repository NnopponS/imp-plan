import type {LessonMap} from './lesson-book'

const steps=[
 ['Decide in private','Choose one of two contracts, then seal it. Your vote is private; the point ledger is public.'],
 ['Set tie priority','Count the Cubes comes first. Answer correctly for an earlier tie-breaking place, not points.'],
 ['Find matching rectangles','Buzz on the shared grid. Count every rectangle equal to the target, including singles. Race solo or in a trio.'],
 ['Fit one grass tile','Draft openly, then place by ascending tile size. Rotate without flipping; Defense can trim tips.'],
 ['Climb through Memory Poker','At-risk seats study sixteen cards. Pick two remembered positions to complete the hand with three shared cards.'],
] as const
const notes=['Seal one decision','First correct breaks ties','2 + 1 = 3','Rotate, do not flip','2 hidden picks + 3 shared']
function Plate({step}:{step:number}){
 const note=notes[step]
 return <svg role="img" aria-label={note} viewBox="0 0 360 149" style={{width:'100%',maxHeight:167}}>
  <rect width="360" height="149" rx="9" fill="#25231f"/><path d="M14 15h332v119H14z" fill="none" stroke="#685640"/>
  {step===0?<><rect x="91" y="27" width="69" height="66" rx="6" fill="#48382b" stroke="#b99264"/>
   <rect x="194" y="27" width="69" height="66" rx="6" fill="#29433d" stroke="#a4c4a8"/><path d="m214 53 10 10 19-19" fill="none" stroke="#b6dbc3" strokeWidth="3"/>
   <text x="125" y="69" textAnchor="middle" fill="#ffebbd" fontSize="22">A</text><text x="229" y="82" textAnchor="middle" fill="#ffebbd" fontSize="11">SEALED</text></>:
   step===1?<><g transform="translate(102 9)" stroke="#ebc790" strokeLinejoin="round"><path d="m24 48 24-12 24 12v25L48 86 24 73z" fill="#8f6241"/><path d="m48 36 24 12-24 13-24-13z" fill="#d0a16e"/><path d="m49 26 24-12 24 12v25L73 65 49 52z" fill="#9d7050"/><path d="m73 14 24 12-24 13-24-13z" fill="#e5bd80"/><path d="M48 61v25m25-47v26"/><path d="m11 75 41 21 66-35" fill="none" opacity=".6"/></g><circle cx="246" cy="61" r="21" fill="#6c5234" stroke="#d9a96e"/><text x="246" y="68" textAnchor="middle" fill="#fbe6b9" fontSize="20">1</text></>:
   step===2?<g>{[2,1,-1,3,0,2].map((n,i)=><g key={i} transform={'translate('+(126+36*(i%3))+' '+(27+36*Math.floor(i/3))+')'}><rect width="34" height="34" rx="3" fill={i<2?'#997040':'#43392f'} stroke={i<2?'#edc180':'#6d5a43'}/><text x="17" y="22" textAnchor="middle" fill="#fff3d7" fontSize="16">{n}</text></g>)}</g>:
   step===3?<g>{[[0,0],[1,0],[0,1],[6,0],[6,1],[7,1]].map(([x,y])=><rect key={x+':'+y} x={106+x*18} y={46+y*18} width="17" height="17" rx="2" fill="#749a70" stroke="#bbcfaa"/>)}<path d="M153 63q24-30 48-1m-2-11 2 11-12-1" stroke="#efcb8a" strokeWidth="2" fill="none"/></g>:
   <g>{['?','?','K','K','4'].map((card,i)=><g key={i} transform={'translate('+(89+i*37+Number(i>1)*11)+' 32)'}><rect width="32" height="59" rx="3" fill={i<2?'#67454e':'#e6d2a3'} stroke="#d8a76f"/><text x="16" y="34" textAnchor="middle" fill={i<2?'#ffe7ac':'#4d3329'} fontSize="17">{card}</text></g>)}</g>}
  <text x="180" y="119" textAnchor="middle" fontFamily="Georgia" fill="#ffebbd" fontSize="15">{note}</text>
 </svg>
}
export const extraLessons:LessonMap={eitherOr:{frames:steps.map(([title,caption])=>({title,caption})),render:step=><Plate step={step}/>}}
