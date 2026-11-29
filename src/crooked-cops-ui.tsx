import {LocalizedText,useI18n as useActionI18n} from './i18n'
import {useEffect,useState,type CSSProperties} from 'react'
import {copsNeighbors,copsRounds,type CopsAction,type CopsMap,type CopsRole,type CopsView} from './crooked-cops'
import './crooked-cops.css'

const precincts=['Copper','Jade','Indigo']
const roles:Record<CopsRole,string>={thief:'Thief',officer:'Patrol officer',crooked:'Crooked officer'}
const phases={route:'Hidden routes',patrol:'Patrol dispatch',review:'Case bulletin',vote:'Sealed precinct ballot',done:'Case closed'} as const
const outcomes={escaped:'Thieves escaped',captured:'All thieves arrested',contained:'Patrol held the city'} as const
const stationName=(i:number)=>'S'+String(i+1).padStart(2,'0')
const coords=(map:CopsMap,i:number)=>[(i%map.cols)*100+50,Math.floor(i/map.cols)*100+50]
type Props={view:CopsView;name:(id:string)=>string;you:string;active:boolean;hostNow:number;receivedAt?:number;preview?:boolean;send:(action:CopsAction)=>void}
function usePhaseTimer(deadline:number|null,hostNow:number,receivedAt:number|undefined,preview:boolean|undefined){
 const [seconds,setSeconds]=useState(()=>deadline===null?0:Math.ceil(Math.max(0,deadline-hostNow)/1000))
 useEffect(()=>{
  if(deadline===null||preview)return
  const from=receivedAt??performance.now(),remaining=deadline-hostNow
  const draw=()=>setSeconds(Math.ceil(Math.max(0,remaining-(performance.now()-from))/1000))
  draw()
  const timer=window.setInterval(draw,150)
  return ()=>window.clearInterval(timer)
 },[deadline,hostNow,receivedAt,preview])
 return seconds
}
function CityMap({v,name,privateOpen,canChoose,trace,selected,select}:{v:CopsView;name:(id:string)=>string;privateOpen:boolean;canChoose:(i:number)=>boolean;trace:readonly number[];selected:number|null;select:(i:number)=>void}){
 const m=v.map,mine=privateOpen?v.mine:null,crew=mine?.crew??[],caches=mine?.caches??[]
 const pri=mine?.role==='thief'&&!mine.captured?mine.station:null
 const lastArrests=v.arrests.filter(a=>a.round===v.round)
 const lastReports=v.reports.filter(a=>a.round===v.round)
 const lines=trace.map(i=>coords(m,i).join(',')).join(' ')
 return <figure className="cc-map" aria-label="City transit map">
  <div className="cc-graph" style={{'--cc-cols':m.cols,'--cc-rows':m.rows} as CSSProperties}>
   <svg viewBox={`0 0 ${m.cols*100} ${m.rows*100}`} preserveAspectRatio="none" aria-hidden="true">
    {m.edges.map(([a,b])=>{const [x,y]=coords(m,a),[u,w]=coords(m,b);return <path key={a+'-'+b} className={y===w?'cc-line':'cc-link'} d={`M${x} ${y}L${u} ${w}`}/>})}
    {lines&&<polyline className="cc-draft-line" points={lines}/>}
   </svg>
   {Array.from({length:m.rows*m.cols},(_,i)=>{
    const stationed=v.patrols.filter(p=>p.station===i),covert=crew.filter(p=>p.station===i)
    const arrest=lastArrests.some(p=>p.station===i),report=lastReports.some(p=>p.station===i&&p.found)
    const h=[stationName(i),...stationed.map(p=>precincts[p.team]+' patrol '+name(p.id)),...covert.map(p=>'hidden thief '+name(p.id)),
     ...(caches.includes(i)?['cache']:[]),...(arrest?['arrest site']:[]),...(report?['reported trace']:[])].join(', ')
    return <div className="cc-stop" key={i}>
     <button type="button" aria-label={h} title={h} data-cops-station={i} data-reachable={canChoose(i)||undefined}
       data-cache={caches.includes(i)||undefined} data-covert={covert.length>0||undefined} data-police={stationed.length>0||undefined}
       data-event={arrest?'arrest':report?'report':undefined} data-origin={pri===i||undefined} disabled={!canChoose(i)} aria-pressed={selected===i} onClick={()=>select(i)}>
      <i aria-hidden="true"/><span>{stationName(i)}</span>
      {stationed.length>0&&<b aria-hidden="true" data-precinct={stationed[0].team}>{stationed.length>1?stationed.length:precincts[stationed[0].team].slice(0,1)}</b>}
      {covert.length>0&&<em aria-hidden="true">T</em>}
     </button>
    </div>
   })}
  </div>
  <figcaption>Solid lines are rail links. <b>◆</b> cache (private) · <b>T</b> hidden thief (private) · <b>●</b> patrol. Pale routes are your unsealed draft.</figcaption>
 </figure>
}
function Operations({view:v,name,you,active,hostNow,receivedAt,preview,send,open}:Props&{open:boolean}){
 const {text:_actionText}=useActionI18n()
 const me=v.mine,[path,setPath]=useState<number[]>([]),[station,setStation]=useState<number|null>(null),[suspect,setSuspect]=useState<string|null>(null)
 const seconds=usePhaseTimer(v.deadline,hostNow,receivedAt,preview)
 const canAct=active&&!preview&&seconds>0&&open&&!!me&&!me.locked
 const route=v.phase==='route'&&me?.role==='thief'&&!me.captured
 const patrol=v.phase==='patrol'&&!!me&&me.role!=='thief'
 const ballot=v.phase==='vote'&&!!me&&me.role!=='thief'
 const waits=!!me&&(!route&&!patrol&&!ballot&&v.phase!=='review')
 const n=path.at(-1)??me?.station??-1
 const legalRoute=route&&path.length<2?copsNeighbors(v.map,n).filter(i=>i!==me?.station&&!path.includes(i)):[]
 const legalPatrol=patrol&&me?[me.station,...copsNeighbors(v.map,me.station)]:[]
 const choose=(i:number)=>{
  if(route)setPath([...path,i])
  else if(patrol)setStation(i)
 }
 const recent=v.arrests.filter(a=>a.round===v.round)
 const reports=v.reports.filter(a=>a.round===v.round)
 return <>
  <div className="cc-work">
   <CityMap v={v} name={name} privateOpen={open} canChoose={i=>canAct&&(legalRoute.includes(i)||legalPatrol.includes(i))} trace={open&&route&&path.length?[me!.station,...path]:[]} selected={open?(route?path.at(-1)??me!.station:station):null} select={choose}/>
   <section className="cc-desk" aria-label="Assignment">
    <div className="cc-panel-title"><h4>{phases[v.phase]}</h4>{v.phase!=='done'&&!preview&&<span role="timer" aria-label={seconds+' seconds remaining'}>{seconds}s</span>}</div>
    {!active&&!preview&&v.phase!=='done'&&<p className="cc-note" role="status">Connection paused. The host clock is still running.</p>}
    {v.phase!=='done'&&!me&&<p className="cc-note">Watching the public city map.</p>}
    {me&&v.phase!=='done'&&!open&&<p className="cc-note">Open the privacy curtain to see this seat’s assignment and private controls.</p>}
    {open&&me&&v.phase!=='done'&&<>
     {me.locked&&<p className="cc-note" role="status">Assignment sealed. Waiting for the dispatch bell.</p>}
     {waits&&<p className="cc-note">{me.captured?'You are under arrest. You can still follow the public case.':v.phase==='vote'?'Only members of a precinct vote. Follow the case file while they deliberate.':'Follow the patrols on the public map; this phase has no action for your role.'}</p>}
     {route&&!me.locked&&<>
      <p className="cc-note">Start at {stationName(me.station)}. Tap up to two connected stops, then seal. Any cache your path crosses is collected.</p>
      <p className="cc-receipt"><b>Private draft</b> {path.length?[me.station,...path].map(stationName).join(' → '):'Hold position'}</p>
      <div className="cc-actions"><button className="cc-primary" type="button" disabled={!canAct} onClick={()=>send({kind:'route',path:[...path]})}>{path.length?'Seal route':'Seal stay'}</button>
      {path.length>0&&<button type="button" disabled={!canAct} onClick={()=>setPath(path.slice(0,-1))}>Undo last stop</button>}</div>
     </>}
     {patrol&&!me.locked&&<>
      <p className="cc-note">You are at {stationName(me.station)}. Tap your station or one adjacent station to scan. Or stay and attempt an arrest.</p>
      <p className="cc-receipt"><b>Scan target</b> {station===null?'Not selected':stationName(station)}</p>
      <div className="cc-actions"><button className="cc-primary" type="button" disabled={!canAct||station===null} onClick={()=>{if(station!==null)send({kind:'search',station})}}>Seal scan</button>
      <button type="button" disabled={!canAct} onClick={()=>send({kind:'arrest'})}>Attempt arrest here</button></div>
     </>}
     {ballot&&!me.locked&&<>
      <p className="cc-note">Choose one other member of {precincts[me.team!]}, or abstain. Each precinct exposes only a unique plurality.</p>
      <div className="cc-suspects" role="group" aria-label="Precinct suspects">{me.ballot.map(id=><button key={id} type="button" disabled={!canAct} aria-pressed={suspect===id} onClick={()=>setSuspect(id)}>{name(id)}</button>)}</div>
      <div className="cc-actions"><button className="cc-primary" type="button" disabled={!canAct||suspect===null} onClick={()=>send({kind:'vote',suspect})}>Seal accusation</button>
      <button type="button" disabled={!canAct} onClick={()=>send({kind:'vote',suspect:null})}>Seal abstention</button></div>
     </>}
     {v.phase==='review'&&me.scan&&<>
      <p className="cc-receipt"><b>Private scan</b> {stationName(me.scan.station)}: {me.scan.found?'Recent trace found':'No recent trace'}. A trace is not a current position.</p>
      <div className="cc-actions"><button type="button" disabled={!canAct||me.reported} onClick={()=>send({kind:'report'})}>{me.reported?'Report is public':'Share scan publicly'}</button></div>
     </>}
    </>}
    {v.phase==='review'&&<div className="cc-events" aria-label="Public dispatch">
     <p>{recent.length?recent.map(e=>stationName(e.station)+' · '+(e.captured?name(e.captured)+' arrested':'arrest unsuccessful')).join(' / '):'No arrests attempted in this dispatch.'}</p>
     {reports.map(e=><p key={e.actor}>{stationName(e.station)} · {name(e.actor)} reported {e.found?'a recent trace':'no trace'}</p>)}
     {v.outcome&&<p><strong>{outcomes[v.outcome]}.</strong> The precinct ballots come next.</p>}
    </div>}
    {v.results&&<>
     <p className="cc-note"><strong>{v.outcome?outcomes[v.outcome]:'The chase has ended'}.</strong> Roles and scores are now public. The case file does not list individual ballots.</p>
     <ol className="cc-standings" role="list" aria-label={_actionText("Final standings")}>{v.results.map(r=><li key={r.id}>
      <b>#{r.rank}</b><div><strong>{name(r.id)}{r.id===you?' (you)':''}</strong><small>{roles[r.role]}{r.exposed?' · accused':''}{r.captured?' · arrested':''}</small>
       <small>{r.role==='officer'?'Arrests '+r.credit+' · ballot '+(r.ballot>0?'+':'')+r.ballot:'Loot share '+r.share}</small></div><strong>{r.score} <LocalizedText source="pts"/></strong>
     </li>)}</ol>
    </>}
   </section>
  </div>
 </>
}
export function CrookedCopsBoard({view:v,...props}:Props){
 const [unmasked,setUnmasked]=useState(!!props.preview)
 const mine=v.mine,open=unmasked&&!!mine&&v.phase!=='done'
 const arrested=v.thieves.filter(p=>p.captured).length
 return <section className="cc-board" aria-label="Crooked Cops table" data-cops-phase={v.phase}>
  <header className="cc-mast">
   <div><p>NIGHT SHIFT / S2·01</p><h3>{v.phase==='done'?'Case closed':'City dispatch'}</h3></div>
   <span>{v.phase==='done'?'FINAL REPORT':'ROUND '+v.round+' OF '+copsRounds}</span>
  </header>
  <div className="cc-bulletin">
   <span>ARRESTED <strong>{arrested}/{v.thieves.length}</strong></span>
   <span>ESCAPE GOAL <strong>{v.target}</strong></span>
   <span>LOOT BULLETIN <strong>{v.bulletin?v.bulletin.loot+'/'+v.target:'Sealed'}</strong>{v.bulletin&&<small> <LocalizedText source="Round"/> {v.bulletin.round}</small>}</span>
  </div>
  {mine&&v.phase!=='done'&&<div className="cc-curtain" data-open={open||undefined}>
   <div><small>PRIVATE DOSSIER</small>{open?<><strong>{roles[mine.role]}{mine.team!==null?' · '+precincts[mine.team]:''}</strong>
    {mine.role==='thief'&&<p>{mine.captured?'Arrested':'Your loot: '+mine.loot} · Only thieves see caches.</p>}
    {mine.network.length>0&&<p>Private network: {mine.network.map(props.name).join(', ')}.</p>}
    {mine.role==='crooked'&&<p>You see live thieves. Your arrests fail; help the thieves and avoid being accused to share their loot.</p>}</>:<p>Cover your screen before opening.</p>}</div>
   {!props.preview&&<button type="button" aria-expanded={open} onClick={()=>setUnmasked(!open)}>{open?'Close privacy curtain':'Open private dossier'}</button>}
  </div>}
  <Operations key={v.step} view={v} open={open} {...props}/>
  {v.reports.length+v.arrests.length>0&&<details className="cc-log"><summary>Public case log</summary>
   <ul>{[...v.reports.map(r=>({round:r.round,line:stationName(r.station)+' · '+props.name(r.actor)+' reported '+(r.found?'a trace':'no trace')})),
   ...v.arrests.map(r=>({round:r.round,line:stationName(r.station)+' · '+(r.captured?props.name(r.captured)+' arrested':'arrest unsuccessful')}))].sort((a,b)=>b.round-a.round).map((r,i)=>
    <li key={i}><b>R{r.round}</b> {r.line}</li>)}</ul>
  </details>}
  <footer>Fictional city, officers, and caches. This is a fan deduction game.</footer>
 </section>
}

const lessonLabels=[
 'Open the private dossier: Patrol officer or Crooked officer; others see the same public badge.',
 'A thief takes two connected rail links, crosses one cache and leaves a private route.',
 'A patrol scans a station for a recent trace or stays to attempt an arrest. Only the scanner sees an unshared result.',
 'Precinct members seal their votes and open the final case ledger; a tied plurality exposes nobody.',
]
export function CrookedCopsLesson({step}:{step:number}){
 return <svg className="cc-demo" viewBox="0 0 360 178" role="img" aria-label={lessonLabels[step]}>
 <rect width="360" height="178" rx="8" fill="#1d3338"/><path d="M9 8h342v162H9zM16 15h328v148H16z" stroke="#a08455" fill="none"/>
 <g key={step}>
  {step===0&&<><rect x="42" y="44" width="127" height="90" rx="4" fill="#e5d1a8"/><rect x="191" y="44" width="127" height="90" rx="4" fill="#587970" stroke="#bf9f61"/>
   <path d="M59 63h89m-89 9h61m-61 46h89" stroke="#8b7049"/><path d="M208 63h89m-89 9h61m-61 46h89" stroke="#b1c2a4"/>
   <text className="cc-demo-ink" x="58" y="98">PATROL</text><text x="208" y="98">CROOKED</text><text x="180" y="154" textAnchor="middle">SAME PUBLIC BADGE</text></>}
  {step===1&&<><path d="M48 89h266M183 57v62M112 70v42M253 53v69" fill="none" stroke="#65948e" strokeWidth="2"/>
   {[49,114,184,252,314].map(x=><circle key={x} cx={x} cy="89" r="7" fill="#20343b" stroke="#e9c88e" strokeWidth="2"/>)}
   <path className="cc-demo-route" pathLength="1" d="M114 89h138" fill="none" stroke="#f6d08f" strokeWidth="4"/><path d="m184 79 9 10-9 10-9-10z" fill="#f5d093"/>
   <text x="44" y="44">SEALED ROUTE</text><text x="180" y="147" textAnchor="middle">TWO LINKS · ONE CACHE</text></>}
  {step===2&&<><circle cx="111" cy="86" r="40" fill="#385f5c" stroke="#b89d6e"/><circle cx="111" cy="86" r="25" fill="none" stroke="#b5cfab" strokeDasharray="3 4"/>
   <path d="m111 86 20-17" stroke="#e4b878" strokeWidth="4"/><circle cx="111" cy="86" r="5" fill="#f7ce86"/>
   <rect x="190" y="52" width="124" height="64" rx="4" fill="#e5d1a8"/><text className="cc-demo-ink" x="202" y="76">PRIVATE SCAN</text><text className="cc-demo-ink" x="202" y="100">TRACE FOUND</text>
   <text x="180" y="151" textAnchor="middle">TRACE ≠ LIVE POSITION</text></>}
  {step===3&&<><path d="M45 55h269v74H45zM45 55l135 50L314 55" fill="#e4d3ab" stroke="#b39260" strokeWidth="2"/>
   <circle cx="180" cy="97" r="17" fill="#7e4046"/><path d="m173 97 5 5 9-10" stroke="#f4cf97" strokeWidth="2" fill="none"/>
   <text x="180" y="43" textAnchor="middle">SEALED PRECINCT BALLOT</text><text x="180" y="153" textAnchor="middle">UNIQUE HIGH VOTE ONLY</text></>}
 </g>
 </svg>
}
