import type {ReactNode} from 'react'
import type {PokerDie,PokerRoll} from './dice-poker'
import './dice-poker.css'

const pipSpots:Record<PokerDie,readonly number[]>={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]}
export function PokerFace({value}:{value:PokerDie}){
 return <svg className="poker-face" data-poker-face={value} viewBox="0 0 72 76" aria-hidden="true" focusable="false">
  <path className="poker-face-edge" d="M12 3h48a10 10 0 0 1 10 10v47a13 13 0 0 1-13 13H15A13 13 0 0 1 2 60V13A10 10 0 0 1 12 3Z"/>
  <rect className="poker-face-ivory" x="3" y="3" width="66" height="64" rx="10"/>
  <rect className="poker-face-inlay" x="7" y="7" width="58" height="56" rx="7"/>
  {pipSpots[value].map(p=><circle key={p} className="poker-face-pip" cx={20+p%3*16} cy={19+Math.floor(p/3)*16} r={value===1?5.3:4.2}/>)}
 </svg>
}
export function PokerExampleDice({dice,mark=0,compact=false}:{dice:PokerRoll;mark?:number;compact?:boolean}){
 return <div className={compact?'poker-example-dice poker-small-dice':'poker-example-dice'} role="img" aria-label={'Dice '+dice.join(', ')}>{dice.map((d,i)=>
  <span key={i} data-poker-mark={(mark&(1<<i))!==0||undefined}><PokerFace value={d}/></span>)}</div>
}
export function PokerChip(){
 return <svg className="poker-chip" viewBox="0 0 32 32" fill="none" aria-hidden="true" focusable="false">
  <circle cx="16" cy="16" r="14" fill="#4e3126" stroke="#d5aa72" strokeWidth="1.5"/>
  <circle cx="16" cy="16" r="10.3" stroke="#daaf76" strokeWidth="1.5" strokeDasharray="1.5 2.5"/>
  <path d="m16 9 5 7-5 7-5-7Zm-1.8 7h3.6" stroke="#f3ce8e" strokeWidth="1.2"/>
 </svg>
}
export function PokerSeal(){
 return <svg className="poker-seal" viewBox="0 0 94 94" fill="none" aria-hidden="true" focusable="false">
  <path d="M29 4h36l25 25v36L65 90H29L4 65V29Z" stroke="currentColor" opacity=".6"/>
  <path d="M32 11h30l21 21v30L62 83H32L11 62V32Z" stroke="currentColor" strokeDasharray="1 4" strokeLinecap="round"/>
  <circle cx="47" cy="47" r="25" stroke="currentColor" opacity=".5"/>
  <path d="M39 46v-5a8 8 0 0 1 16 0v5m-18 0h20v14H37zM47 51v4M20 47h5m44 0h5M47 20v5m0 44v5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
 </svg>
}
export function PokerFelt({children}:{children:ReactNode}){
 return <div className="poker-felt">
  <svg className="poker-rail" viewBox="0 0 600 340" preserveAspectRatio="none" fill="none" aria-hidden="true" focusable="false">
   <path d="M25 4h550l21 17v298l-21 17H25L4 319V21Z" stroke="#be9969" opacity=".49" vectorEffect="non-scaling-stroke"/>
   <path d="M31 11h538l17 15v290l-17 13H31l-17-13V26Z" stroke="#e0b77b" opacity=".19" vectorEffect="non-scaling-stroke"/>
   <path d="M5 46h25m-6-25v28M595 46h-25m6-25v28M5 293h25m-6 25v-28m571 3h-25m6 25v-28" stroke="#d4a977" opacity=".66" vectorEffect="non-scaling-stroke"/>
  </svg>
  {children}
 </div>
}
