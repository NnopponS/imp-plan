import type {UnknownMove} from './unknown'

export function UnknownCircuitArc({round,finished}:{round:number;finished:boolean}){
 return <svg className="unknown-circuits" viewBox="0 0 152 18" aria-hidden="true" focusable="false">
  <path d="M6 11Q76 1 146 11" fill="none" stroke="#c39457" strokeWidth="1.2" strokeDasharray="2 2"/>
  {Array.from({length:10},(_,i)=>{
   const x=7+15.3*i,y=6+5*Math.pow((i-4.5)/4.5,2)
   const state=i+1===round&&!finished?'current':i+1<round||(finished&&i+1===round)?'past':'ahead'
   return <g key={i} data-unknown-circuit={state} transform={`translate(${x} ${y})`}>
    <path d="M-5 0-2-4 2-4 5 0 2 4-2 4Z" strokeWidth="1.1"/>
    {state==='current'&&<path d="M0-2 2 0 0 2-2 0Z" fill="#fff0c9" stroke="none"/>}
   </g>
  })}
 </svg>
}

export function UnknownSealSet({opened}:{opened:number}){
 return <svg className="unknown-seals" viewBox="0 0 78 26" aria-hidden="true" focusable="false">
  {[0,1,2].map(i=><g key={i} transform={`translate(${13+i*26} 12)`} data-unknown-seal={i<opened?'open':'closed'}>
   <path className="unknown-seal-face" d="M-9-5-5-9h10l4 4v10L5 9H-5l-4-4Z" strokeWidth="1.2"/>
   <path d="M-6 9-8 13l4-1 3 1 1-4m6 0 2 4-4-1-3 1-1-4" fill="none" stroke="currentColor" strokeWidth="1"/>
   {i<opened?<path d="m-4 0 3 3 5-6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>:<path d="M-2-1v-2a2 2 0 0 1 4 0v2m-5 0h6v5h-6Z" fill="none" stroke="currentColor" strokeWidth="1.05"/>}
  </g>)}
 </svg>
}

const angle={north:0,east:90,south:180,west:270} as const
export function UnknownRollGlyph({dir}:{dir:Exclude<UnknownMove,'pass'>}){
 return <svg className="unknown-roll-glyph" viewBox="0 0 28 28" aria-hidden="true" focusable="false">
  <path d="M14 2 25 8v12l-11 6-11-6V8Z" fill="none" stroke="currentColor" strokeWidth=".85" opacity=".55"/>
  <path transform={`rotate(${angle[dir]} 14 14)`} d="m8 14 6-7 6 7-4-1v8h-4v-8Z" fill="currentColor"/>
 </svg>
}

export function UnknownTimerGlyph(){
 return <svg className="unknown-timer-glyph" viewBox="0 0 20 24" aria-hidden="true" focusable="false">
  <path d="M4 2h12M4 22h12M5 2c0 5 1 7 5 10-4 3-5 5-5 10m10-20c0 5-1 7-5 10 4 3 5 5 5 10" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
  <path d="m7 7 3 3 3-3zm0 12 3-4 3 4z" fill="currentColor"/>
 </svg>
}

export function UnknownNoteGlyph(){
 return <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className="unknown-note-glyph">
  <path d="M5 4h11l3 3v12l-3 2H5L3 19V6Zm11 0v4h3M7 10h8m-8 4h8m-8 4h5" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round" strokeLinecap="round"/>
 </svg>
}
