import {useI18n} from './i18n'
import {useCaseText} from './locales/crooked-cops-ui-messages'
import {useEffect,useState,type CSSProperties} from 'react'
import {copsNeighbors,copsRounds,type CopsAction,type CopsMap,type CopsView} from './crooked-cops'
import './crooked-cops.css'

const precincts=['copper','jade','indigo'] as const
/** A small set of woodcut-style line symbols, shared by the drawing and its key. */
function Mark({name}:{name:'lock'|'map'|'time'|'seal'|'shield'}){
 const shapes={lock:<><path d="M7 10V7a5 5 0 0110 0v3M5 10h14v11H5z"/><circle cx="12" cy="15" r="1.3"/></>,map:<><path d="m2 6 6-3 8 3 6-3v15l-6 3-8-3-6 3zM8 3v15M16 6v15"/></>,time:<><circle cx="12" cy="13" r="8"/><path d="M10 2h4m-2 0v3m0 3v5l3 2"/></>,seal:<><path d="M3 5h18v14H3zM3 6l9 7 9-7"/></>,shield:<><path d="m12 2 8 3v6c0 5-4 9-8 11-4-2-8-6-8-11V5zM8 12l3 3 5-6"/></>}
 return <svg className="cc-mark" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" focusable="false" aria-hidden="true">{shapes[name]}</svg>
}
/** Unoccupied city blocks sit BETWEEN the rail lines; the only selectable marks are stations. */
function AtlasInk({cols,rows}:{cols:number;rows:number}){
 return <g className="cc-atlas-ink" aria-hidden="true">{Array.from({length:(cols-1)*(rows-1)},(_,i)=>{
  const c=i%(cols-1),r=Math.floor(i/(cols-1)),turn=(c*7+r*11)%4
  return <g key={i} transform={`translate(${(c+1)*100} ${(r+1)*100}) rotate(${turn*90})`}>
   {i%5===2?<><path className="cc-land" d="m-36-33 43 2 27 20-4 36-21 11-41-4-7-26z"/><path className="cc-park" d="m-21 18 12-18-4 6 9-19 10 18-3-4 10 17zm24 2 10-16 9 16z"/></>:<>
    <path className="cc-land" d="m-37-32 39-1-1 20-13 1v12h-25zM9-31h21l4 10-1 19-23 1zM-33 6h19v24h-17zM-6 7h38v24H-6z"/>
    <path className="cc-roof" d="m-31-25 25-1m22 4h10m-47 34v13M1 13h24"/>
   </>}
  </g>
 })}</g>
}
function NightSkyline(){
 // Original engraved silhouette: station clock tower, elevated rail, old town roofs.
 return <svg className="cc-skyline" viewBox="0 0 240 63" fill="none" aria-hidden="true" focusable="false">
  <path d="M1 52h14V37l9-5 8 5v8h9V25h15v17h8v-9l10-8 10 8v13h9V20l8-4v-6l4-7 4 7v6l8 4v26h10V31l13-10 13 10v12h7V18h12v25h9V32l9-6 9 6v13h8V24h11v23h15v5h6" fill="#925d35" fillOpacity=".25" stroke="currentColor" strokeLinejoin="round"/>
  <path d="M1 54q26-5 49-3t40 2q30 3 53-2t43-3q27 0 52 3M3 60q47-7 79-4t63-1q44-10 91 1M40 24h17m35-3h26m-21 2v19m17-19v20m-12-6v10m6-10v10m19-15 12-8 12 8m9-15 13-1m-71-3h6m-3-10v8m99 11h15" stroke="currentColor" strokeWidth=".8"/>
  <circle cx="105" cy="27" r="3.8" stroke="currentColor"/><path d="m105 24.7.2 2.6 1.7.9m-59 2v4m5-4v4m-5 3v4m5-4v4m20-4v4m7-4v4m57-5v4m8-4v4m21-15v5m0 3v5m28-3v4m20-10v5" stroke="currentColor" strokeWidth="1.4"/>
 </svg>
}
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
 const t=useCaseText()
 const m=v.map,mine=privateOpen?v.mine:null,crew=mine?.crew??[],caches=mine?.caches??[]
 const pri=mine?.role==='thief'&&!mine.captured?mine.station:null
 const lastArrests=v.arrests.filter(a=>a.round===v.round)
 const lastReports=v.reports.filter(a=>a.round===v.round)
 const lines=trace.map(i=>coords(m,i).join(',')).join(' ')
 return <figure className="cc-map" aria-label={t('map')}>
  <header className="cc-map-head"><Mark name="map"/><strong>{t('mapTitle')}</strong><span aria-hidden="true">{m.cols} × {m.rows}</span></header>
  <div className="cc-graph" style={{'--cc-cols':m.cols,'--cc-rows':m.rows} as CSSProperties}>
   <svg viewBox={`0 0 ${m.cols*100} ${m.rows*100}`} preserveAspectRatio="none" aria-hidden="true">
    <AtlasInk cols={m.cols} rows={m.rows}/>
    {m.edges.map(([a,b])=>{const [x,y]=coords(m,a),[u,w]=coords(m,b);return <path key={a+'-'+b} className={y===w?'cc-line':'cc-link'} d={`M${x} ${y}L${u} ${w}`}/>})}
    {lines&&<polyline className="cc-draft-line" points={lines}/>}
   </svg>
   {Array.from({length:m.rows*m.cols},(_,i)=>{
    const stationed=v.patrols.filter(p=>p.station===i),covert=crew.filter(p=>p.station===i)
    const arrest=lastArrests.some(p=>p.station===i),report=lastReports.some(p=>p.station===i&&p.found)
    const h=[stationName(i),...stationed.map(p=>t(precincts[p.team])+' · '+t('patrolKey')+' '+name(p.id)),...covert.map(p=>t('hidden')+' '+name(p.id)),
     ...(caches.includes(i)?[t('cache')]:[]),...(arrest?[t('arrestSite')]:[]),...(report?[t('seen')]:[])].join(', ')
    return <div className="cc-stop" key={i}>
     <button type="button" aria-label={h} title={h} data-cops-station={i} data-reachable={canChoose(i)||undefined}
       data-cache={caches.includes(i)||undefined} data-covert={covert.length>0||undefined} data-police={stationed.length>0||undefined}
       data-event={arrest?'arrest':report?'report':undefined} data-origin={pri===i||undefined} disabled={!canChoose(i)} aria-pressed={selected===i} onClick={()=>select(i)}>
      <i aria-hidden="true"/><span>{stationName(i)}</span>
      {stationed.length>0&&<b aria-hidden="true" data-precinct={stationed[0].team}>{stationed.length>1?stationed.length:['C','J','I'][stationed[0].team]}</b>}
      {covert.length>0&&<em aria-hidden="true">T</em>}
     </button>
    </div>
   })}
  </div>
  <figcaption className="cc-map-key" aria-label={t('key')}>
   <span><i className="cc-key-line"/>{t('rail')}</span>{[...new Set(v.patrols.map(p=>p.team))].sort().map(team=><span key={team}><i className="cc-key-patrol" data-precinct={team}>{['C','J','I'][team]}</i>{t(precincts[team])}</span>)}
   {mine?.caches&&<span><i className="cc-key-cache"/>{t('cache')}</span>}
   {crew.length>0&&<span><i className="cc-key-crew">T</i>{t('hidden')}</span>}
   {Array.from({length:m.rows*m.cols},(_,i)=>i).some(canChoose)&&<span><i className="cc-key-select"/>{t('reachable')}</span>}
   {trace.length>0&&<span><i className="cc-key-draft"/>{t('routeKey')}</span>}
  </figcaption>
 </figure>
}
function Operations({view:v,name,you,active,hostNow,receivedAt,preview,send,open,toggle}:Props&{open:boolean;toggle:()=>void}){
 const t=useCaseText()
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
   <section className="cc-desk" aria-label={t('next')}>
    <div className="cc-panel-title"><div><small>{t('phase')}</small><h4>{t(v.phase)}</h4></div>{v.phase!=='done'&&!preview&&<span role="timer" aria-label={t('clock')+': '+seconds}><Mark name="time"/>{Math.floor(seconds/60)}:{String(seconds%60).padStart(2,'0')}</span>}</div>
    {!active&&!preview&&v.phase!=='done'&&<p className="cc-note" role="status">{t('pause')}</p>}
    {v.phase!=='done'&&!me&&<p className="cc-note">{t('watching')}</p>}
    {me&&v.phase!=='done'&&<div className="cc-curtain" data-open={open||undefined}>
     <div className="cc-file-emblem"><Mark name={open?'shield':'seal'}/></div><div className="cc-file-heading"><small>{t('file')}</small>
     <strong>{open?t(me.role):t('gate')}</strong>{open&&me.team!==null&&<p>{t(precincts[me.team])}</p>}</div>
     {!open&&<p className="cc-file-hint">{t('privateHint')}</p>}
     {!preview&&<button className={open?'cc-mask':'cc-primary'} type="button" aria-expanded={open} onClick={toggle}><Mark name="lock"/>{open?t('conceal'):t('reveal')}</button>}
    </div>}
    {open&&me&&v.phase!=='done'&&<>
     {me.role==='thief'&&<p className="cc-intel">{me.captured?t('detained'):t('take')+' '+me.loot} · {t('cacheHint')}</p>}
     {me.network.length>0&&<p className="cc-intel">{t('network')} {me.network.map(name).join(', ')}</p>}
     {me.role==='crooked'&&<p className="cc-intel">{t('crookedHint')}</p>}
     {me.locked&&<p className="cc-note cc-status" role="status">{t('ready')}</p>}
     {waits&&!me.locked&&<p className="cc-note cc-status"><b>{t('wait')}</b> {t(me.captured?'arrestedHint':v.phase==='vote'?'waitingVote':v.phase==='route'?'waitThieves':'waitPatrol')}</p>}
     {route&&!me.locked&&<>
      <p className="cc-note">{stationName(me.station)} · {t('routeTask')}</p>
      <p className="cc-receipt"><b>{t('draft')}</b> {path.length?[me.station,...path].map(stationName).join(' → '):t('hold')}</p>
      <div className="cc-actions"><button className="cc-primary" type="button" disabled={!canAct} onClick={()=>send({kind:'route',path:[...path]})}>{t(path.length?'sendRoute':'stay')}</button>
      {path.length>0&&<button type="button" disabled={!canAct} onClick={()=>setPath(path.slice(0,-1))}>{t('undo')}</button>}</div>
     </>}
     {patrol&&!me.locked&&<>
      <p className="cc-note">{stationName(me.station)} · {t('patrolTask')}</p>
      <p className="cc-receipt"><b>{t('scanTarget')}</b> {station===null?t('none'):stationName(station)}</p>
      <div className="cc-actions"><button className="cc-primary" type="button" disabled={!canAct||station===null} onClick={()=>{if(station!==null)send({kind:'search',station})}}>{t('scan')}</button>
      <button type="button" disabled={!canAct} onClick={()=>send({kind:'arrest'})}>{t('arrest')}</button></div>
     </>}
     {ballot&&!me.locked&&<>
      <p className="cc-note">{t('ballotTask')}</p>
      <div className="cc-suspects" role="group" aria-label={t('suspects')}>{me.ballot.map(id=><button key={id} type="button" disabled={!canAct} aria-pressed={suspect===id} onClick={()=>setSuspect(id)}>{name(id)}</button>)}</div>
      <div className="cc-actions"><button className="cc-primary" type="button" disabled={!canAct||suspect===null} onClick={()=>send({kind:'vote',suspect})}>{t('accuse')}</button>
      <button type="button" disabled={!canAct} onClick={()=>send({kind:'vote',suspect:null})}>{t('abstain')}</button></div>
     </>}
     {v.phase==='review'&&me.scan&&<>
      <p className="cc-receipt"><b>{t('scanResult')}</b> {stationName(me.scan.station)}: {t(me.scan.found?'trace':'noTrace')}. {t('notPosition')}</p>
      <div className="cc-actions"><button type="button" disabled={!canAct||me.reported} onClick={()=>send({kind:'report'})}>{t(me.reported?'reported':'share')}</button></div>
     </>}
    </>}
    {v.phase==='review'&&<div className="cc-events" aria-label={t('event')}>
     <p>{recent.length?recent.map(e=>stationName(e.station)+' · '+(e.captured?name(e.captured)+' · '+t('detained'):t('failed'))).join(' / '):t('noArrest')}</p>
     {reports.map(e=><p key={e.actor}>{stationName(e.station)} · {name(e.actor)} · {t(e.found?'trace':'noTrace')}</p>)}
     {v.outcome&&<p><strong>{t(v.outcome)}</strong> · {t('nextVote')}</p>}
    </div>}
    {v.results&&<>
     <p className="cc-note"><strong>{t(v.outcome??'closed')}</strong> · {t('publicResult')}</p>
     <ol className="cc-standings" role="list" aria-label={t('final')}>{v.results.map(r=><li key={r.id}>
      <b>#{r.rank}</b><div><strong>{name(r.id)}{r.id===you?' ('+t('you')+')':''}</strong><small>{t(r.role)}{r.exposed?' · '+t('accused'):''}{r.captured?' · '+t('detained'):''}</small>
       <small>{r.role==='officer'?t('arrests')+' '+r.credit+' · '+t('ballot')+' '+(r.ballot>0?'+':'')+r.ballot:t('shareLoot')+' '+r.share}</small></div><strong>{r.score} {t('pts')}</strong>
     </li>)}</ol>
    </>}
   </section>
  </div>
 </>
}
export function CrookedCopsBoard({view:v,...props}:Props){
 const t=useCaseText()
 // A reused hot-seat component must not inherit another player's open dossier.
 const [revealedSeat,setRevealedSeat]=useState<string|null>(null)
 const open=(!!props.preview||revealedSeat===props.you)&&!!v.mine&&v.phase!=='done'
 useEffect(()=>{setRevealedSeat(null)},[props.you])
 const arrested=v.thieves.filter(p=>p.captured).length
 return <section className="cc-board" aria-label={t('table')} data-cops-phase={v.phase}>
  <header className="cc-mast">
   <div><p>{t('shift')} / S2·01</p><h3>{t(v.phase==='done'?'closed':'title')}</h3></div>
   <NightSkyline/><span>{v.phase==='done'?t('done'):t('round')+' '+v.round+' / '+copsRounds}</span>
  </header>
  <div className="cc-bulletin">
   <span>{t('detained')} <strong>{arrested}/{v.thieves.length}</strong></span>
   <span>{t('goal')} <strong>{v.target}</strong></span>
   <span>{t('loot')} <strong>{v.bulletin?v.bulletin.loot+'/'+v.target:t('sealed')}</strong>{v.bulletin&&<small> {t('round')} {v.bulletin.round}</small>}</span>
  </div>
  <Operations key={props.you+':'+v.step} view={v} open={open} toggle={()=>setRevealedSeat(open?null:props.you)} {...props}/>
  {v.reports.length+v.arrests.length>0&&<details className="cc-log"><summary>{t('log')}</summary>
   <ul>{[...v.reports.map(r=>({round:r.round,line:stationName(r.station)+' · '+props.name(r.actor)+' · '+t(r.found?'trace':'noTrace')})),
   ...v.arrests.map(r=>({round:r.round,line:stationName(r.station)+' · '+(r.captured?props.name(r.captured)+' · '+t('detained'):t('failed'))}))].sort((a,b)=>b.round-a.round).map((r,i)=>
    <li key={i}><b>R{r.round}</b> {r.line}</li>)}</ul>
  </details>}

 </section>
}

const diagrams = {
 en:['Open the private dossier: Patrol officer or Crooked officer; others see the same public badge.','A thief takes two connected rail links, crosses one cache and leaves a private route.','A patrol scans a station for a recent trace or stays to attempt an arrest. Only the scanner sees an unshared result.','Precinct members seal their votes and open the final case ledger; a tied plurality exposes nobody.','PATROL','CROOKED','SAME PUBLIC BADGE','SEALED ROUTE','TWO LINKS · ONE CACHE','PRIVATE SCAN','TRACE FOUND','TRACE ≠ LIVE POSITION','SEALED PRECINCT BALLOT','UNIQUE HIGH VOTE ONLY'],
 th:['เปิดแฟ้มลับเพื่อดูบทบาท ตำรวจสายตรวจและตำรวจสองหน้าใช้ตราแบบเดียวกัน','โจรผ่านสถานีที่เชื่อมกันสองช่วง เก็บของหนึ่งจุด โดยตำรวจทั่วไปไม่เห็นเส้นทาง','สายตรวจค้นหาร่องรอยที่สถานี หรืออยู่กับที่เพื่อจับกุม หากยังไม่เปิดเผยผล จะรู้เฉพาะผู้ค้น','แต่ละเขตลงคะแนนลับ หากคะแนนสูงสุดเสมอกัน จะไม่เปิดโปงใคร','สายตรวจ','ตำรวจสองหน้า','ตราเดียวกัน คนละบทบาท','เส้นทางลับ','เดิน 2 ช่วง · เก็บของ 1 จุด','ผลค้นหาลับ','พบร่องรอย','ร่องรอย ≠ ตำแหน่งปัจจุบัน','ลงคะแนนลับในเขต','เปิดโปงเมื่อมีผู้ได้คะแนนสูงสุดเพียงคนเดียว'],
 ko:['비밀 파일로 역할을 확인하세요. 모든 경찰의 공개 배지는 같습니다.','도둑이 연결된 두 구간을 지나 은닉처를 수집합니다. 경로는 비밀입니다.','순찰대는 흔적을 찾거나 현 위치에서 체포합니다. 공개하기 전에는 수색한 사람만 결과를 봅니다.','관할서 투표에서 동률이면 아무도 공개되지 않습니다.','순찰 경찰','부패 경찰','같은 공개 배지','비밀 경로','두 구간 · 은닉처 하나','비밀 수색','흔적 발견','흔적 ≠ 현재 위치','관할서 비밀 투표','단독 최다 득표만 공개'],
 ja:['秘密ファイルで役割を確認。警官のバッジは同じです。','泥棒はつながった2区間を進み、隠し場所を通ります。経路は秘密です。','巡回隊は駅で痕跡を調べるか現在地で逮捕を試みます。共有前は捜索者だけが結果を見ます。','署内投票で最多票が同数なら、誰も公開されません。','巡回警官','汚職警官','外から見えるバッジは同じ','秘密ルート','2区間・隠し場所1か所','秘密の捜索','痕跡あり','痕跡 ≠ 現在地','署内の秘密投票','単独最多票のみ公開'],
 zh:['打开秘密档案查看身份。两类警察对外佩戴相同警徽。','窃贼沿两段相连轨道经过藏物点，路线保密。','巡警可以在车站搜寻踪迹，或原地抓捕。未公开前仅搜查者看到结果。','警区成员秘密投票。最高票并列时不揭露任何人。','巡警','腐警','同样的警徽','秘密路线','两段路线 · 一个藏物点','秘密搜查','发现踪迹','踪迹 ≠ 当前位置','警区秘密投票','仅揭露唯一最高票者'],
} as const
export function CrookedCopsLesson({step}:{step:number}){
 const labels=diagrams[useI18n().locale]
 return <svg className="cc-demo" viewBox="0 0 360 178" role="img" aria-label={labels[step]}>
 <rect width="360" height="178" rx="8" fill="#1d3338"/><path d="M9 8h342v162H9zM16 15h328v148H16z" stroke="#a08455" fill="none"/>
 <g key={step}>
  {step===0&&<><rect x="42" y="44" width="127" height="90" rx="4" fill="#e5d1a8"/><rect x="191" y="44" width="127" height="90" rx="4" fill="#587970" stroke="#bf9f61"/>
   <path d="M59 63h89m-89 9h61m-61 46h89" stroke="#8b7049"/><path d="M208 63h89m-89 9h61m-61 46h89" stroke="#b1c2a4"/>
   <text className="cc-demo-ink" x="58" y="98">{labels[4]}</text><text x="208" y="98">{labels[5]}</text><text x="180" y="154" textAnchor="middle">{labels[6]}</text></>}
  {step===1&&<><path d="M48 89h266M183 57v62M112 70v42M253 53v69" fill="none" stroke="#65948e" strokeWidth="2"/>
   {[49,114,184,252,314].map(x=><circle key={x} cx={x} cy="89" r="7" fill="#20343b" stroke="#e9c88e" strokeWidth="2"/>)}
   <path className="cc-demo-route" pathLength="1" d="M114 89h138" fill="none" stroke="#f6d08f" strokeWidth="4"/><path d="m184 79 9 10-9 10-9-10z" fill="#f5d093"/>
   <text x="44" y="44">{labels[7]}</text><text x="180" y="147" textAnchor="middle">{labels[8]}</text></>}
  {step===2&&<><circle cx="111" cy="86" r="40" fill="#385f5c" stroke="#b89d6e"/><circle cx="111" cy="86" r="25" fill="none" stroke="#b5cfab" strokeDasharray="3 4"/>
   <path d="m111 86 20-17" stroke="#e4b878" strokeWidth="4"/><circle cx="111" cy="86" r="5" fill="#f7ce86"/>
   <rect x="190" y="52" width="124" height="64" rx="4" fill="#e5d1a8"/><text className="cc-demo-ink" x="202" y="76">{labels[9]}</text><text className="cc-demo-ink" x="202" y="100">{labels[10]}</text>
   <text x="180" y="151" textAnchor="middle">{labels[11]}</text></>}
  {step===3&&<><path d="M45 55h269v74H45zM45 55l135 50L314 55" fill="#e4d3ab" stroke="#b39260" strokeWidth="2"/>
   <circle cx="180" cy="97" r="17" fill="#7e4046"/><path d="m173 97 5 5 9-10" stroke="#f4cf97" strokeWidth="2" fill="none"/>
   <text x="180" y="43" textAnchor="middle">{labels[12]}</text><text x="180" y="153" textAnchor="middle">{labels[13]}</text></>}
 </g>
 </svg>
}
