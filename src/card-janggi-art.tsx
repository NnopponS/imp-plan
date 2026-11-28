import {janggiCardInfo,type JanggiCard} from './card-janggi'

const animals={
 rat:<path d="M9 23c1-4 3-6 8-6l5-4c2-1 4 1 3 4l6 4-7 4h-9c-3 0-5-1-6-2Zm0 0c-6 2-7-5-3-6m17 3h.1"/>,
 horse:<path d="m9 29 4-10 5-5-2-4 5 1 3-3 2 7 5 6-4 5-7-3-3 6H9Zm14-10h.1"/>,
 monkey:<path d="M11 18a4 4 0 1 0-3 6l3-1m16-5a4 4 0 1 1 3 6l-3-1M11 20c0-6 3-9 8-9s8 3 8 9c0 5-3 9-8 9s-8-4-8-9Zm4 0h.1m7 0h.1m-7 4c2 2 5 2 7 0"/>,
 elephant:<path d="M14 14c-5-3-8 0-8 5 0 4 4 7 8 4m10-9c5-3 8 0 8 5 0 4-3 6-8 4m-10-9c1-3 9-3 10 0v10c0 6-8 7-8 2m0-7h.1m6 0h.1"/>,
 giraffe:<path d="M12 30l5-14v-6m5 4 3-5m-8 7c3 1 6-3 8-2l5 5-5 4-5-2-2 9m0-6 2 1m-4 1 3 2m6-10h.1"/>,
} satisfies Record<JanggiCard,React.ReactNode>

export function JanggiAnimal({card}:{card:JanggiCard}){
 return <svg className="janggi-animal" viewBox="0 0 38 38" fill="none" aria-hidden="true" focusable="false">
  <path d="M19 2 36 19 19 36 2 19z" stroke="currentColor" strokeWidth=".6" opacity=".45"/>
  <g stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">{animals[card]}</g>
 </svg>
}
export function JanggiDiagram({card}:{card:JanggiCard}){
 const info=janggiCardInfo[card], targets=new Set(info.offsets.map(([r,c])=>12+r*5+c))
 return <svg className="janggi-diagram" role="img" aria-label={info.name+': '+info.move} viewBox="0 0 65 65" focusable="false">
  <rect className="janggi-diagram-frame" x="1" y="1" width="63" height="63" rx="5"/>
  {Array.from({length:25},(_,n)=><rect key={n} x={4+n%5*11.5} y={4+Math.floor(n/5)*11.5} width="11.25" height="11.25" rx="1"
   className={targets.has(n)?'janggi-diagram-stop':'janggi-diagram-cell'}/>)}
  <path d="M32.5 28 37 32.5 32.5 37 28 32.5z" fill="currentColor"/>
 </svg>
}
export function JanggiMedallion({kind,side}:{kind:'king'|'guard';side:0|1}){
 return <svg className="janggi-medallion" data-janggi-side={side} data-janggi-piece={kind} aria-hidden="true" focusable="false" viewBox="0 0 52 52">
  <path className="janggi-counter-shadow" d="m17 6 18 0 11 11v19L35 47H17L6 36V17z"/>
  <path className="janggi-counter-body" d="m17 4 18 0 11 11v19L35 45H17L6 34V15z"/>
  <path className="janggi-counter-rim" d="m19 8 14 0 9 9v15l-9 9H19l-9-9V17z" fill="none"/>
  {kind==='king'?<path className="janggi-counter-ink" d="M17 16h18m-16 9h14M17 34h18M26 16v18"/>:<path className="janggi-counter-ink" d="M26 16l8 9-8 9-8-9zm0 6v6"/>}
 </svg>
}
