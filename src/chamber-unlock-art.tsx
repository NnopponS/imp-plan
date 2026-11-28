import type {ReactNode} from 'react'
import {chamberShape,type ChamberClue} from './chamber-unlock'
import './chamber-unlock.css'

export const chamberMotifs=['I','II','III','IV'] as const
export function ChamberFragment({piece,turn=0}:{piece:number;turn?:number}){
 const cells=chamberShape(piece,turn)
 const maxX=Math.max(...cells.map(([x])=>x))+1,maxY=Math.max(...cells.map(([,y])=>y))+1
 return <svg viewBox="0 0 112 112" className="unlock-fragment" data-fragment={piece} aria-hidden="true" focusable="false">
  <g transform={'translate('+(56-11*maxX)+' '+(56-11*maxY)+')'}>
   {cells.map(([x,y],i)=><g key={i} className="unlock-piece-cell">
    <rect x={x*22+1} y={y*22+3} width="21" height="21" rx="2" className="unlock-piece-shadow"/>
    <rect x={x*22+1} y={y*22+1} width="21" height="21" rx="2" className="unlock-piece-face"/>
    <path d={'M'+(x*22+5)+' '+(y*22+16)+'v-11h11'} className="unlock-piece-incision" fill="none"/>
    {i===0&&<path className="unlock-pin" d={'M'+(x*22+11.5)+' '+(y*22+7)+'l4 4-4 4-4-4Z'}/>}</g>)}
  </g>
 </svg>
}
export function ChamberDial({open=false}:{open?:boolean}){
 return <svg className="unlock-dial" viewBox="0 0 180 152" data-door={open?'open':'sealed'} aria-hidden="true" focusable="false">
  <path d="M26 10h128l16 19v94l-16 19H26l-16-19V29Z" className="unlock-door-frame"/>
  <path d="M31 17h118l13 16v86l-13 16H31l-13-16V33Z" className="unlock-door-line"/>
  <circle cx="90" cy="76" r="46" className="unlock-door-vault"/>
  <circle cx="90" cy="76" r="39" className="unlock-door-line" strokeDasharray="2 5"/>
  {[0,1,2,3,4,5,6,7].map(i=><path key={i} d="M90 24v8" transform={'rotate('+i*45+' 90 76)'} className="unlock-door-line"/>)}
  <path d="m90 47 28 29-28 29-28-29Z" className="unlock-door-line"/>
  {open?<path d="m78 76 9 9 17-18" className="unlock-door-glyph"/>:
   <path d="M84 75v-8a6 6 0 0 1 12 0v8m-17 0h22v15H79zm11 4v6" className="unlock-door-glyph"/>}
  <path d="M24 37h17m-9-9v17m106 70h17m-9-9v17" className="unlock-door-line"/>
 </svg>
}
export function ChamberToken({index,clue}:{index:number;clue:ChamberClue}){
 return <li className="unlock-token" data-unlock-token={index+1} data-op={clue.op} data-a={clue.a} data-b={clue.b}>
  <span aria-hidden="true">{chamberMotifs[index]}</span>
  <div><small>Digit {index+1}</small><strong>{clue.op==='dial'?'Start at '+clue.a+', turn +'+clue.b:clue.a+' '+clue.op+' '+clue.b}</strong>
   {clue.op==='dial'&&<small>Dial wraps from 9 to 0.</small>}</div>
 </li>
}
export function ChamberPlate({children}:{children:ReactNode}){
 return <div className="unlock-plate">
  <svg className="unlock-etch" viewBox="0 0 640 400" preserveAspectRatio="none" fill="none" aria-hidden="true" focusable="false">
   <path d="M18 5h604l13 13v364l-13 13H18L5 382V18z" stroke="#bd965e" vectorEffect="non-scaling-stroke"/>
   <path d="M28 13h584l15 15v344l-15 15H28l-15-15V28z" stroke="#a77b54" strokeDasharray="2 4" vectorEffect="non-scaling-stroke"/>
   <path d="M5 33h26m-4-24v23m608 0h-26m4-24v23M5 367h26m-4 24v-23m608 0h-26m4 24v-23" stroke="#e5c18a" vectorEffect="non-scaling-stroke"/>
  </svg>{children}</div>
}
