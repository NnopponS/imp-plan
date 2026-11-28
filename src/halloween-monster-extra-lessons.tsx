import type {LessonMap} from './lesson-book'
const frames=[
 {title:'Agree on the same alliance',caption:'Up to three players may confirm one team. Only exact mutual selections count. A team stays together for the match.'},
 {title:'Seal a lane and one card',caption:'A reusable Dagger deals 1 in this fan table; the one-use Moonblade deals 3. Attacks stay private until they settle.'},
 {title:'Finish the monster, replace it',caption:'Only the finishing hit earns rewards. If a new monster arrives, later sealed attacks in that lane hit the replacement.'},
 {title:'Average allied scores',caption:'Allies share their exact mean after six rounds or when the battlefield and reserve are empty.'},
] as const
const text=['Match the same team','Choose lane first, then a card','Reward once · new monster same lane','Alliance result: (8 + 12) ÷ 2 = 10']
export const extraLessons={halloweenMonster:{frames,render:(step:number)=>{
 const i=Math.max(0,Math.min(3,step))
 return <svg viewBox="0 0 330 105" role="img" aria-label={text[i]}>
  <rect width="330" height="105" rx="5" fill="#382c3d"/><rect x="5" y="5" width="320" height="95" fill="none" stroke="#d5a07a"/>
  {i===0?<g fill="#b16d70" stroke="#e4af85">{[123,165,207].map(x=><circle key={x} cx={x} cy="43" r="14"/>)}</g>:
   i===1?<g fill="#735578" stroke="#e4af85"><rect x="135" y="24" width="22" height="36"/><rect x="174" y="24" width="22" height="36"/><path d="M145 32v18m-4-4h8m34-13 5 8-5 8-5-8z"/></g>:
   i===2?<g stroke="#e4af85" fill="none"><circle cx="121" cy="43" r="13"/><circle cx="209" cy="43" r="13"/><path d="m115 37 12 12m0-12-12 12m31-6h38m-6-5 6 5-6 5"/></g>:
   <g fill="#edc394" fontFamily="Georgia,serif" fontSize="21" textAnchor="middle"><text x="165" y="52">8 + 12 → 10 each</text></g>}
  <text x="165" y="84" fill="#fae4c9" fontFamily="system-ui,sans-serif" textAnchor="middle" fontSize="11">{text[i]}</text>
 </svg>
}}} satisfies LessonMap
