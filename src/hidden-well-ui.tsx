import {LocalizedText,useI18n as useActionI18n} from './i18n'
import {useEffect,useId,useState} from 'react'
import {base} from './brand'
import {MatchCountdown} from './match-countdown'
import {channelMarks,wellGlyphs,wellRules,type Glyph,type WellAction,type WellView} from './hidden-well'
import './hidden-well.css'

const coordinates=(id:number)=>String.fromCharCode(65+id%4)+(Math.floor(id/4)+1)
const glyphPaths=['M8 26c2-8 5-16 14-20m-10 13c-1-6 0-10 4-13m-3 13c5 0 10-3 13-7M7 27h13','M5 12c5-7 7 7 12 0s7 7 12 0M5 19c5-7 7 7 12 0s7 7 12 0','M7 24c0-9 7-16 18-17-3 10-8 13-16 15m1 0 9-9m-8 5 2-4','m16 3 3 10 10 3-10 3-3 10-3-10-10-3 10-3Z']
const markGlyph=['●','⌁','☾']
const galleryNames=['The sigil gallery','The gauge chamber','The canal chart','The atlas chamber','Journey record']
function SealGlyph({i}:{i:number}){
 return <svg viewBox="0 0 32 32" aria-hidden="true" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"><path d={glyphPaths[i%4]}/></svg>
}
function KeyGlyph(){
 return <svg viewBox="0 0 100 100" aria-hidden="true" width="100" height="100"><path d="m51 8 10 4 9 1 7 8 8 7 1 9 5 12-5 10-1 11-9 7-6 9-11 2-10 4-12-4-11-2-5-9-9-7-1-11-4-10 4-12 1-9 8-7 8-8 10-1Z" fill="#1a3842" stroke="#c9a96c" strokeWidth="2"/><circle cx="50" cy="50" r="33" fill="none" stroke="#c9a96c" strokeDasharray="1 4"/><path d="M54 39a10 10 0 1 0-12 13L29 65v6h7v-5h5v-5h5l9-9a10 10 0 0 0-1-13Zm-5-4h1" fill="none" stroke="#f0ca83" strokeWidth="3" strokeLinejoin="round"/></svg>
}
function TurnTimer({deadline,hostNow,receivedAt}:{deadline:number;hostNow:number;receivedAt?:number}){
 const [first]=useState(()=>performance.now()),[clock,setClock]=useState(first)
 useEffect(()=>{const t=setInterval(()=>setClock(performance.now()),250);return()=>clearInterval(t)},[])
 return <span role="timer" aria-label="Shared turn time">{Math.max(0,Math.ceil((deadline-hostNow-Math.max(0,clock-(receivedAt??first)))/1000))} s</span>
}

function CanalChart({route,enabled,send}:{route:NonNullable<WellView['route']>;enabled:boolean;send:(a:WellAction)=>void}){
 const at=route.path.at(-1),point=(n:number)=>[20+(n%4)*68,20+Math.floor(n/4)*68]
 const traced=(a:number,b:number)=>route.path.some((n,i)=>i>0&&route.path[i-1]===a&&n===b)
 return <div className="well-chart" role="group" aria-label="Directed canal chart">
  <svg viewBox="0 0 244 244" aria-hidden="true">
   <rect x="2" y="2" width="240" height="240" rx="7" fill="none" stroke="#638084" strokeDasharray="2 5"/>
   {route.channels.map(({from,to,mark})=>{
    const [a,b]=point(from),[c,d]=point(to),x=(a+c)/2,y=(b+d)/2
    return <g key={from+'-'+to} data-channel-from={from} data-channel-to={to} data-channel-mark={mark} data-traced={traced(from,to)} className={'canal-mark canal-'+mark}>
     <path d={'M'+a+' '+b+'L'+c+' '+d} strokeWidth="3" fill="none"/>
     <circle cx={x} cy={y} r="8.5"/><text x={x} y={y+3} textAnchor="middle" fontSize="10">{markGlyph[mark]}</text>
    </g>
   })}
  </svg>
  {Array.from({length:16},(_,n)=>{
   const [x,y]=point(n),edge=route.channels.find(c=>c.from===at&&c.to===n),label=coordinates(n),on=route.path.includes(n)
   return <button type="button" key={n} data-well-node={n} data-on-path={on} data-origin={n===route.start||undefined} data-exit={n===route.finish||undefined}
    aria-label={label+(n===route.start?', start':n===route.finish?', exit':'')+(edge?', '+channelMarks[edge.mark]+' channel':'')}
    style={{left:x/244*100+'%',top:y/244*100+'%'}} disabled={!enabled||!edge} onClick={()=>send({kind:'trace',cell:n})}>{label}</button>
  })}
 </div>
}

export function HiddenWellBoard({view,you,name,active,preview,hostNow,receivedAt,submit}:{view:WellView;you:string;name:(id:string)=>string;active:boolean;preview?:boolean;hostNow:number;receivedAt?:number;submit:(a:WellAction)=>void}){
 const {text:_actionText}=useActionI18n()
 const title=useId(),levelKey=useId(),flowKey=useId()
 const [order,setOrder]=useState<Glyph[]>([]),[level,setLevel]=useState('1'),[flow,setFlow]=useState('1')
 const {phase,route}=view
 const can=!preview&&active&&view.eligible&&!view.closed&&(!view.coop||view.actor===you)
 const ready=view.objects.length===4&&view.objects.every(o=>o.clue)
 const openAt=route?.path.at(-1)
 const range=(v:string)=>/^[1-9]$/.test(v)
 const hintOk=can&&view.hintAvailable&&view.deadline!==null&&view.deadline-hostNow>wellRules.hintCostMs
 return <section className="hidden-well" aria-labelledby={title} data-well-phase={phase}>
  <header className="well-head"><div><p className="well-kicker"><LocalizedText source="Fan puzzle"/> <span aria-hidden="true">✦</span> Atlas descent</p><h2 id={title}>Hidden Well descent</h2></div>
   {!preview&&view.deadline!==null&&<MatchCountdown deadline={view.deadline} hostNow={hostNow} receivedAt={receivedAt} active={active}/>}</header>
  <ol className="well-stages" aria-label="Galleries">{['Sigils','Gauges','Canals','Key'].map((s,i)=><li key={s} data-cleared={i<phase} aria-current={i===phase?'step':undefined}><b>{i+1}</b>{s}</li>)}</ol>
  {view.closed?<div className="well-finish">
   {view.reward>0&&<KeyGlyph/>}
   <div><h3>{view.reward?'Atlas Key recovered':'Chart closed · time expired'}</h3>
    <p>{view.reward?view.coop?'One virtual Atlas Key for the team.':'One virtual Atlas Key recorded.':'No key recovered. Gallery progress is recorded.'}</p>
    {!view.results&&<small>Waiting for the other journeys.</small>}</div>
  </div>:phase===3?<div className="well-finish"><KeyGlyph/><div><h3>The atlas chamber</h3><p>Your route reached the display. Take the virtual key to complete the descent.</p>
   <button className="well-primary" type="button" disabled={!can} onClick={()=>submit({kind:'take'})}>Recover Atlas Key</button></div></div>:
  <div className="well-desk">
   <div className="well-scene">
    {phase===2&&route?<><CanalChart route={route} enabled={can&&ready} send={submit}/>
     <p className="well-stroke">{route.path.length-1} / 6 steps · Now at <b>{coordinates(openAt!)}</b></p>
     <div className="well-legend" aria-label="Channel marks">{channelMarks.map((m,i)=><span key={m}><b>{markGlyph[i]}</b> {m}</span>)}</div>
     <details className="well-directions"><summary>Read channels as text</summary><ul>{route.channels.map(c=><li key={c.from+':'+c.to}>{coordinates(c.from)} to {coordinates(c.to)} · {channelMarks[c.mark]}</li>)}</ul></details>
    </>:<figure className="well-plate"><img src={base+'art/seasonal-hiddenWell.svg'} width="960" height="540" alt="A stylized blueprint of an octagonal canal observatory with brass and turquoise details."/><figcaption>Atlas observatory · {galleryNames[phase]}</figcaption></figure>}
    <div className="well-objects" role="group" aria-label="Gallery objects">{view.objects.map((o,i)=><button key={o.label} type="button" data-inspected={!!o.clue} aria-disabled={!!o.clue||undefined}
     disabled={!can} onClick={()=>{if(!o.clue)submit({kind:'inspect',object:i})}}><SealGlyph i={i+phase}/><span>{o.label}</span>{o.clue&&<b aria-hidden="true">✓</b>}</button>)}</div>
   </div>
   <div className="well-control">
    <h3>{galleryNames[phase]}</h3>
    <ol className="well-notes" aria-label="Impressions">{view.objects.filter(o=>o.clue).map(o=><li key={o.label}>{o.clue}</li>)}</ol>
    {!ready&&<p className="well-help">Inspect all four gallery objects to open the controls.</p>}
    {phase===0&&<>
     <div className="well-draft" aria-label="Selected sigil order">{Array.from({length:4},(_,i)=><span key={i}>{order[i]===undefined?'·':wellGlyphs[order[i]]}</span>)}</div>
     <div className="well-glyphs">{wellGlyphs.map((label,i)=><button key={label} type="button" aria-label={'Choose '+label} disabled={!can||order.includes(i as Glyph)} onClick={()=>setOrder(old=>[...old,i as Glyph])}><SealGlyph i={i}/>{label}</button>)}</div>
     <div className="well-actions"><button type="button" disabled={!can||!order.length} onClick={()=>setOrder(old=>old.slice(0,-1))}>Undo sigil</button>
      <button type="button" className="well-primary" disabled={!can||!ready||order.length!==4} onClick={()=>submit({kind:'order',order})}>Align sigils</button></div>
    </>}
    {phase===1&&<>
     <div className="well-gauges">
      <div><label htmlFor={levelKey}>Level</label><input id={levelKey} type="number" min={1} max={9} inputMode="numeric" value={level} disabled={!can} onChange={e=>setLevel(e.target.value)}/></div>
      <div><label htmlFor={flowKey}>Flow</label><input id={flowKey} type="number" min={1} max={9} inputMode="numeric" value={flow} disabled={!can} onChange={e=>setFlow(e.target.value)}/></div>
     </div>
     <button type="button" className="well-primary" disabled={!can||!ready||!range(level)||!range(flow)} onClick={()=>submit({kind:'balance',level:Number(level),flow:Number(flow)})}>Equalize gauges</button>
    </>}
    {phase===2&&route&&<div className="well-actions"><button type="button" disabled={!can||route.path.length<2} onClick={()=>submit({kind:'undo'})}>Undo channel</button>
     <button type="button" className="well-primary" disabled={!can||route.path.length!==7||openAt!==route.finish} onClick={()=>submit({kind:'seal'})}>Seal canal route</button></div>}
    <p className="well-help" role="status">{view.wrong?['That order does not align.','Those values do not balance.','That route does not match all six marks.'][phase]:null}</p>
    {!preview&&<div className="well-hint"><button type="button" disabled={!hintOk} onClick={()=>submit({kind:'hint'})}>Use private hint</button><small>One per gallery · costs 30 s</small>
     {view.hint&&<p role="note" aria-label="Private hint" aria-live="polite">{view.hint}</p>}</div>}
   </div>
  </div>}
  {!view.closed&&view.coop&&view.actor&&!preview&&<div className="well-turn"><span>{view.actor===you?'Your shared turn':name(view.actor)+' is acting'}</span>{view.turnDeadline!==null&&<TurnTimer deadline={view.turnDeadline} hostNow={hostNow} receivedAt={receivedAt}/>}<button type="button" disabled={!can} onClick={()=>submit({kind:'pass'})}><LocalizedText source="Pass turn"/></button></div>}
  {view.results&&!view.coop&&view.results.length>1&&<div className="well-standing" role="group" aria-label={_actionText("Final standings")}><h3><LocalizedText source="Final standings"/></h3><ol>
   {view.results.map(r=><li key={r.seat}><b>#{r.rank} {name(r.seat)}</b><span>{r.stages===4?'Key recovered':r.stages+' galleries cleared'}{r.adjustedMs!==null?' · '+(r.adjustedMs/1000).toFixed(2)+' s':''}</span></li>)}
  </ol></div>}
 </section>
}
