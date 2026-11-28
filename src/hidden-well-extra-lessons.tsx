import type {LessonMap} from './lesson-book'
const frames=[
 {title:'Collect the impressions',caption:'Inspect four objects in each gallery. Align the four sigils from their overlapping before-and-after clues.'},
 {title:'Balance Level and Flow',caption:'Set both gauges between 1 and 9. Use the sum and difference found on your notes.'},
 {title:'Map the six channels',caption:'Follow the six marks in order from the start to the exit. Undo an incorrect bend before sealing the route.'},
 {title:'Recover the Atlas Key',caption:'Once all three galleries are clear, take the virtual key. A private hint in each gallery costs thirty seconds.'},
] as const
const pictures=['Reed → Ripple → Wing → Spark','Level + Flow = 9 · Level − Flow = 3','Pearl → Finch → Crescent','One virtual Atlas Key']
export const extraLessons={hiddenWell:{frames,render:(step:number)=>{
 const i=Math.max(0,Math.min(3,step))
 return <svg viewBox="0 0 330 118" role="img" aria-label={'Example: '+pictures[i]}>
  <rect width="330" height="118" rx="5" fill="#223c4b"/><rect x="5" y="5" width="320" height="108" fill="none" stroke="#d0a97d" strokeDasharray="2 3"/>
  {i===2?<g fill="none" stroke="#c2d4b8"><path d="M76 76h57V53h57V30h60" strokeWidth="2"/><circle cx="133" cy="76" r="6"/><circle cx="190" cy="53" r="6"/><circle cx="250" cy="30" r="6"/></g>:
   i===3?<path d="M164 25a12 12 0 1 0-11 15l-19 20v8h10v-6h7v-7h6l12-13a12 12 0 0 0-5-17Z" fill="none" stroke="#ebc486" strokeWidth="2"/>:
   i===1?<g fill="#87b7b3" stroke="#ebc486"><rect x="122" y="21" width="18" height="47"/><rect x="188" y="44" width="18" height="24"/><path d="M106 69h118"/></g>:
   <g fill="#659597" stroke="#efd6a4">{[68,130,192,254].map(x=><path key={x} d={'M'+x+' 23l19 19-19 19-19-19Z'}/>)}</g>}
  <text x="165" y="97" textAnchor="middle" fill="#fae7c3" fontFamily="Georgia,serif" fontSize="15">{pictures[i]}</text>
 </svg>
}}} satisfies LessonMap
