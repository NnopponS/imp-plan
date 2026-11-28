import type {ReactNode} from 'react'
import './sniper-holdem.css'

export function SniperNumber({value,checked=false}:{value?:number;checked?:boolean}){
 return <svg className="sniper-card" viewBox="0 0 62 83" role="img" aria-label={value===undefined?'Face down':'Card '+value} data-sniper-card={value===undefined?'covered':'face'} data-marked={checked||undefined}>
  <path className="sniper-card-shadow" d="M7 6h48l5 7v61l-5 7H7l-5-7V13z"/>
  <path className="sniper-card-face" d="M7 3h48l5 7v60l-5 7H7l-5-7V10z"/>
  <path className="sniper-card-rule" d="M9 7h44l3 5v56l-3 5H9l-3-5V12zM10 14h9m-9 0v8m42 44h-9m9 0v-8"/>
  {value===undefined?<g className="sniper-card-well" fill="none" strokeWidth="1"><circle cx="31" cy="39" r="14"/><circle cx="31" cy="39" r="9" strokeDasharray="1 2"/><path d="m31 20 18 19-18 19-18-19zM17 39h6m16 0h6M31 25v6m0 16v6"/></g>:
   <><text className="sniper-card-index" x="11" y="26">{value}</text><text className="sniper-card-value" x="31" y="50" textAnchor="middle">{value}</text><path className="sniper-card-index" d="M22 60h18M27 63h8" strokeWidth=".8"/></>}
 </svg>
}
export function SniperStrip({values,total=values.length}:{values:readonly number[];total?:number}){
 return <div className="sniper-strip">{Array.from({length:total},(_,i)=><SniperNumber key={i} value={values[i]}/>)}</div>
}
export function SniperInstrument(){
 return <svg className="sniper-instrument" viewBox="0 0 90 90" fill="none" aria-hidden="true" focusable="false">
  <path d="M28 4h34l24 24v34L62 86H28L4 62V28Z" opacity=".6" stroke="currentColor"/>
  <circle cx="45" cy="45" r="33" stroke="currentColor" strokeDasharray="1 3"/>
  <circle cx="45" cy="45" r="24" stroke="currentColor"/>
  <circle cx="45" cy="45" r="15" stroke="currentColor" opacity=".66"/>
  <path d="M45 10v19m0 32v19M10 45h19m32 0h19M45 37l7 8-7 8-7-8Z" stroke="currentColor" strokeWidth="1.4"/>
 </svg>
}
export function SniperFolio({children}:{children:ReactNode}){
 return <div className="sniper-folio"><svg viewBox="0 0 630 250" className="sniper-etch" preserveAspectRatio="none" fill="none" aria-hidden="true" focusable="false">
  <path d="M20 5h590l15 15v210l-15 15H20L5 230V20Z" stroke="#79aaa4" vectorEffect="non-scaling-stroke"/>
  <path d="M28 12h574l15 14v198l-15 14H28l-15-14V26Z" stroke="#8bbcb1" strokeDasharray="1 3" vectorEffect="non-scaling-stroke"/>
  <path d="M10 38h27M37 12v26M620 38h-27m0-26v26M10 212h27m0 26v-26m583 0h-27m0 26v-26" stroke="#acb8a2" vectorEffect="non-scaling-stroke"/>
 </svg>{children}</div>
}
