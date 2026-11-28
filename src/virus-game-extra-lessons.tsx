import type {LessonMap} from './lesson-book'
const steps=[
 ['Read your private role','Your card is seen only by you. Citizens share an outcome; Saboteurs, Marshal and Wildcard have their own objectives.'],
 ['Follow the numbered ring','One opening marker moves to the next active seat in each direction. The highest seat wraps to seat 1 and retired seats are skipped.'],
 ['Lock one order','Use your role’s ability, check your status once, or pass. A private lock never tells the rest of the table what you selected.'],
 ['Complete the workshop','A Researcher needs a volunteer who is secretly the Key. Two successful rounds finish the archive; two Researcher matches in one round only count once.'],
 ['Read the final register','When the table closes, each role’s independent outcome pays fictional Pieces. Roles and the Key are visible in the final register.'],
] as const
function Figure({step}:{step:number}){
 const caption=['Your role · private','Six wraps to one','Orders remain sealed','Two separate workshop steps','Pieces by role'][step]
 return <svg role="img" aria-label={caption} viewBox="0 0 360 150" style={{width:'100%',maxHeight:170}}>
  <rect width="360" height="150" rx="8" fill="#28251f"/><path d="M14 14h332v122H14Z" fill="none" stroke="#83704f"/>
  {step===0?<><rect x="142" y="25" width="76" height="78" rx="6" fill="#53604c" stroke="#d8be8c"/><path d="M180 39 199 58 180 77 161 58z" fill="#bdc7a0"/><path d="M166 88h28" stroke="#e4d4a9"/></>:
  step===1?<><ellipse cx="180" cy="69" rx="83" ry="37" fill="none" stroke="#c5a878" strokeDasharray="2 4"/><path d="M110 48q17-17 44-19m-9-6 10 6-7 7" fill="none" stroke="#f0c486"/>
   {[[180,32],[247,47],[247,86],[180,106],[113,86],[113,48]].map(([x,y],i)=><g key={i}><circle cx={x} cy={y} r="12" fill={i===0||i===5?'#646f50':'#44372a'} stroke="#c5a878"/><text x={x} y={y+4} textAnchor="middle" fill="#f4dda7" fontSize="10">{i+1}</text></g>)}</>:
  step===2?<><path d="M132 44h95v51h-95zM132 44l47 27 48-27" fill="#584337" stroke="#c69e73"/><circle cx="180" cy="72" r="15" fill="#a87658" stroke="#edc895"/><path d="m173 73 5 5 9-12" fill="none" stroke="#ffe6bb" strokeWidth="2"/></>:
  step===3?<g><path d="M111 66h137" stroke="#b79b73" strokeWidth="2"/>{[128,230].map((x,i)=><g key={x}><rect x={x-22} y="44" width="44" height="44" rx="6" fill={i===0?'#79906f':'#454235'} stroke="#d6b37d"/><text x={x} y="73" textAnchor="middle" fill="#ffe9b8" fontSize="19">{i+1}</text></g>)}</g>:
  <g>{[102,155,208,261].map((x,i)=><g key={x}><path d={'M'+x+' 45l17 16-17 16-17-16z'} fill={i===0?'#d6bd84':'#87684b'} stroke="#edc895"/><text x={x} y="96" textAnchor="middle" fill="#eed8ac" fontSize="13">{[4,3,2,1][i]}</text></g>)}</g>}
  <text x="180" y="124" textAnchor="middle" fill="#ffebbd" fontFamily="Georgia" fontSize="15">{caption}</text>
 </svg>
}
export const extraLessons:LessonMap={virusGame:{frames:steps.map(([title,caption])=>({title,caption})),render:step=><Figure step={step}/>}}
