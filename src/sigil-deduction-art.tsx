import type {ReactNode} from 'react'
import './sigil-deduction.css'

export function SigilGlyph({glyph='sealed'}:{glyph?:'crest'|'echo'|'sealed'}){
 return <svg viewBox="0 0 56 56" className="sigil-glyph" data-glyph-art={glyph} fill="none" aria-hidden="true" focusable="false">
  {glyph==='crest'?<><path d="M28 5 47 16v24L28 51 9 40V16Z" stroke="currentColor" strokeWidth="1.5"/>
    <path d="m28 13 12 15-12 15-12-15Z" stroke="currentColor" strokeWidth="1.5"/>
    <path d="m28 20 6 8-6 8-6-8Z" fill="currentColor"/><circle cx="28" cy="28" r="2" fill="#264447"/></>:
   glyph==='echo'?<><path d="M28 5 47 16v24L28 51 9 40V16Z" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2 3"/>
    <path d="M17 35c6 4 11 2 15-1 6-5 8-13 4-18-3-5-13-4-18 1-5 4-5 11-1 15 7 7 17 4 22-4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/>
    <circle cx="28" cy="28" r="3" fill="currentColor"/></>:
    <><path d="M16 8h24l8 8v24l-8 8H16l-8-8V16Z" stroke="currentColor" opacity=".64"/>
     <path d="m28 17 11 11-11 11-11-11zm0 7 4 4-4 4-4-4Z" stroke="currentColor"/>
     <path d="M28 9v4m0 30v4M9 28h4m30 0h4" stroke="currentColor"/></>}
 </svg>
}
export function SigilFrame({children}:{children:ReactNode}){
 return <div className="sigil-frame">
  <svg className="sigil-corners" viewBox="0 0 630 420" preserveAspectRatio="none" fill="none" aria-hidden="true" focusable="false">
   <path d="M18 5h594l13 13v384l-13 13H18L5 402V18zM28 13h574l15 15v364l-15 15H28l-15-15V28z" stroke="#7cabbc" vectorEffect="non-scaling-stroke"/>
   <path d="M7 38h27m-7-27v23m596 4h-27m7-27v23M7 382h27m-7 27v-23m596-4h-27m7 27v-23" stroke="#e6d6a4" vectorEffect="non-scaling-stroke"/>
  </svg>{children}
 </div>
}
export const sigilFolio=(tile:number)=>String.fromCharCode(65+Math.floor(tile/4))+(tile%4+1)
