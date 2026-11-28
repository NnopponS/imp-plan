import type {LessonMap} from './lesson-book'
import './rules-race.css'
const steps=[
 {title:'Draft the charter',caption:'Choose a different racer, one event and one benefit. A private rule fires at most once each lap. Swap your rule only if both players agree.'},
 {title:'Race the regular die',caption:'Numbers move on the track. Jail saves your position. Roll Escape in jail or spend a ticket, then roll your move.'},
 {title:'Land at an office',caption:'A die landing opens three options: take a ticket, roll again, or set a public rule. A private rule boost never opens an office.'},
 {title:'Reach the finish',caption:'Cross space 32 to earn a finish place. The first racer there wins. If the lap limit arrives, rank unfinished racers by distance.'}
]
export const extraLessons={rulesRace:{frames:steps,render:(step:number)=><div className="rr-lesson" aria-hidden="true" data-rr-lesson={step}>
 <svg viewBox="0 0 310 106" width="310" height="106" style={{maxWidth:'100%',height:'auto'}} role="presentation">
  <rect x="2" y="2" width="306" height="102" rx="8" fill="#20332a" stroke="#ad8556" strokeWidth="2"/>
  {step===0?<g fontSize="12" fill="#f6ddad" textAnchor="middle">
   {['Racer','Event','Benefit'].map((label,i)=><g key={label} transform={'translate('+(19+i*94)+' 18)'}>
    <rect x="0" y="0" width="84" height="70" rx="4" fill="#3c4130" stroke="#c5a87a"/>
    <path d={['M42 11a7 7 0 1 0 0 14a7 7 0 1 0 0-14m-13 32q1-14 13-14t13 14','M35 12h14v9l-7 7-7-7zM42 28v12m-8 2h16','M42 11l5 10 12 2-8 8 2 12-11-6-11 6 2-12-8-8 12-2z'][i]} fill="none" stroke="#f6ddad" strokeWidth="2"/>
    <text x="42" y="58">{label}</text>
   </g>)}
  </g>:<g textAnchor="middle" fill="#f6ddad" fontSize="13">
   <path d="M38 63h238" stroke="#bfa06a" strokeWidth="2"/>
   {(step===1?['1','2','3','Jail']:step===2?['05','Ticket','Roll','Public']:['30','31','32','Finish']).map((label,i)=><g key={label} transform={'translate('+(44+i*74)+' 0)'}>
    <circle cx="0" cy="63" r={i===(step===2?0:2)?18:14} fill={i===(step===2?0:2)?'#9b6242':'#3c4130'} stroke="#c5a87a"/>
    <text y="92">{label}</text>
   </g>)}
   {step===1?<g><rect x="183" y="19" width="19" height="19" rx="3" fill="#efdaa8"/><path d="M189 25h1m5 3h1m-4 4h1" stroke="#37281d" strokeWidth="2" strokeLinecap="round"/></g>:step===2?<path d="m44 20 9 10-9 10-9-10z" fill="#efdaa8"/>:<path d="M268 50V19h24l-6 7 6 7h-24" stroke="#efdaa8" strokeWidth="2" fill="none"/>}
  </g>}
 </svg>
 </div>}} satisfies LessonMap
