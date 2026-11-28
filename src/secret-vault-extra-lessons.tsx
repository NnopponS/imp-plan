import type {LessonMap} from './lesson-book'

const frames=[
 {title:'Inspect the objects',caption:'Reveal engraved numbers by selecting the cabinet objects. Everyone sees your discoveries.'},
 {title:'Decode the route',caption:'Read the four marks in route order. Add the shift to each number and write down only the ones digit. Keep leading zeroes.'},
 {title:'Align the three dials',caption:'Follow the compass and the relative directions. A correct alignment recovers one virtual seal for the whole team.'},
] as const

export const extraLessons={secretVault:{frames,render:(step:number)=>{
 const i=Math.max(0,Math.min(step,2))
 return <svg className="vault-lesson" role="img" aria-label={'Worked example: '+['A Key has a mark of 8','A shift of 4 turns 8 into 2','Compass East, Sun East, Moon South, Star North'][i]} viewBox="0 0 330 104">
  <rect width="330" height="104" rx="5" fill="#23362e"/><rect x="6" y="6" width="318" height="92" rx="3" fill="none" stroke="#bc9a65"/>
  <path d="M16 24v-8h12m274 0h12v8m0 56v8h-12m-274 0H16v-8" stroke="#e4bd80" fill="none"/>
  <text x="165" y="27" fill="#e7bf85" fontFamily="sans-serif" textAnchor="middle" fontSize="10" letterSpacing="2">{['EXAMPLE ENGRAVING','SHIFT OF FOUR','EXAMPLE ALIGNMENT'][i]}</text>
  {i<2?<g fill="#fff0cf" textAnchor="middle" fontFamily="Georgia,serif"><text x="165" y="66" fontSize="28">{i===0?'Key  ·  8':'8 + 4 = 12'}</text><text x="165" y="83" fontSize="11">{i===0?'Select an object to read its mark.':'Write only the ones digit: 2.'}</text></g>:
  <g fill="#f9e6bf" fontFamily="sans-serif" textAnchor="middle" fontSize="11">
   {['Sun: East','Moon: South','Star: North'].map((text,j)=><g key={text} transform={'translate('+(65+j*100)+' 56)'}><circle r="12" fill="#13221d" stroke="#c39e64"/><path d="M0-7 3 2 0 7-3 2Z" fill="#efcb86" transform={'rotate('+[90,180,0][j]+')'}/><text y="27">{text}</text></g>)}
  </g>}
 </svg>
}}} satisfies LessonMap
