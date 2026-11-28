import type {LessonMap} from './lesson-book'
const frames=[
 {title:'Read the region pins',caption:'Each etched number names one piece. Your piece must cover its own pin and no other.'},
 {title:'Shape before placing',caption:'Select a piece, rotate it, then select the top-left corner of its bounding box. Flip is optional in setup.'},
 {title:'Complete the stained window',caption:'Place without overlaps. Get full coverage in three minutes for one virtual Piece. Timed-out windows record their covered cells.'},
] as const
const colors=['#bc814c','#5a9a87','#a16692','#bd6f56']
export const extraLessons={prisonPuzzle:{frames,render:(step:number)=>{
 const i=Math.min(2,Math.max(0,step))
 return <svg role="img" aria-label={['Match piece 2 to pin 2','Rotate piece 2 without covering pin 4','Completed stained window'][i]} viewBox="0 0 320 105">
  <rect width="320" height="105" rx="5" fill="#2b292c"/><rect x="5" y="5" width="310" height="95" fill="none" stroke="#a58b64"/>
  <g transform="translate(178 15)" stroke="#403329">{Array.from({length:16},(_,j)=><rect key={j} x={j%4*18} y={Math.floor(j/4)*18} width="18" height="18" fill={i===2?colors[Math.floor(j/4)] :i===1&&[1,5,9].includes(j)?colors[1]:'#50494e'}/>)}
   <g fill="#fbe7bb" stroke="none" fontFamily="sans-serif" fontSize="11" textAnchor="middle"><text x="27" y="31">2</text><text x="61" y="49">4</text></g>
  </g>
  {i===0?<path d="M65 35h54v18H65z" fill={colors[1]} stroke="#b9cea1"/>:i===1?<path d="M87 22h18v54H87z" fill={colors[1]} stroke="#b9cea1"/>:<path d="m65 53 14 14 38-37" stroke="#f1ce8b" strokeWidth="3" fill="none"/>}
  <text x="93" y="88" textAnchor="middle" fill="#f6dbac" fontFamily="sans-serif" fontSize="10">{['Piece 2','Quarter turn','Full coverage'][i]}</text>
 </svg>
}}} satisfies LessonMap
