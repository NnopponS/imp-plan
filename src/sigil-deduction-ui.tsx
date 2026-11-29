import {LocalizedText,useI18n as useActionI18n} from './i18n'
import {useEffect,useState} from 'react'
import {sigilAdjacent,sigilCosts,sigilRules,type SigilAction,type SigilView} from './sigil-deduction'
import {SigilFrame,SigilGlyph,sigilFolio} from './sigil-deduction-art'

type Props={view:SigilView;you:string;name:(id:string)=>string;active:boolean;preview?:boolean;hostNow:number;receivedAt?:number;submit:(a:SigilAction)=>void}
type Tool='inspect'|'survey'|'exchange'
const tools=['inspect','survey','exchange'] as const
const label={inspect:'Inspect',survey:'Survey',exchange:'Exchange'}
const descriptions={inspect:'Read one folio privately.',survey:'Choose two neighboring folios. The table learns how many are Echoes.',exchange:'Choose any two covered folios. The table sees where they move.'}
const title=(glyph:'crest'|'echo')=>glyph==='crest'?'Crest':'Echo'
function useClock(deadline:number|null,hostNow:number,receivedAt:number|undefined,on:boolean){
 const [clock,setClock]=useState(()=>performance.now())
 useEffect(()=>{
  if(!on||deadline===null||receivedAt===undefined)return
  const sample=()=>setClock(performance.now());sample()
  const id=window.setInterval(sample,200)
  return ()=>window.clearInterval(id)
 },[deadline,receivedAt,on])
 return Math.max(0,Math.ceil(((deadline??hostNow)-hostNow-(receivedAt===undefined?0:Math.max(0,clock-receivedAt)))/1000))
}
function Workbench({v,active,preview,submit}:{v:SigilView;active:boolean;preview:boolean;submit:Props['submit']}){
 const [tool,setTool]=useState<Tool>('inspect'),[chosen,setChosen]=useState<number[]>([])
 const researching=v.phase==='research',nomination=v.phase==='nominate'
 const live=researching||nomination
 const available=active&&live&&!!v.mine&&!v.mine.committed&&!preview
 const enough=(mode:Tool)=>(v.mine?.influence??0)>=sigilCosts[mode]
 const allowed=available&&(nomination||enough(tool))
 const count=researching&&tool!=='inspect'?2:1
 const pick=(tile:number)=>setChosen(old=>{
  if(old.includes(tile))return old.filter(t=>t!==tile)
  if(count===1||old.length===2||researching&&tool==='survey'&&old.length===1&&!sigilAdjacent(old[0],tile))return [tile]
  return [...old,tile]
 })
 const send=()=>{
  if(!allowed||chosen.length!==count)return
  if(nomination){submit({kind:'nominate',tile:chosen[0]});return}
  if(tool==='inspect'){submit({kind:'inspect',tile:chosen[0]});return}
  submit({kind:tool,first:chosen[0],second:chosen[1]})
 }
 return <div className="sigil-workbench">
  <SigilFrame>
   <p className="sigil-label">{preview?'Read-only example':'The folio wall'}</p>
   <div className="sigil-grid" role="group" aria-label="Folio wall">{Array.from({length:sigilRules.tiles},(_,tile)=>{
    const note=v.mine?.notes.find(s=>s.tile===tile)
    const disclosed=v.reveal?.tiles.find(s=>s.tile===tile)
    const glyph=disclosed?.glyph??note?.glyph
    const selected=v.mine?.committed?v.mine.nomination===tile:chosen.includes(tile)
    return <button type="button" key={tile} className="sigil-folio" data-sigil-tile={tile} data-glyph={glyph} data-public={!!disclosed||undefined} data-sigil-note={!!note||undefined}
     aria-label={'Folio '+sigilFolio(tile)+(glyph?', '+(note?'private note: ':'')+title(glyph):'')}
     aria-pressed={live?!!selected:undefined} disabled={!allowed} onClick={()=>pick(tile)}>
     <small>{sigilFolio(tile)}</small><SigilGlyph glyph={glyph}/><span>{glyph?title(glyph):'Covered'}</span>
    </button>
   })}</div>
  </SigilFrame>
  {live&&<div className="sigil-console">
   <p className="sigil-label">{researching?'Research desk':'Nomination slip'}</p>
   {researching&&<div className="sigil-tools" role="group" aria-label="Research options">{tools.map(mode=><button key={mode} type="button" disabled={!available||!enough(mode)} aria-pressed={tool===mode}
    onClick={()=>{setTool(mode);setChosen([])}}>{label[mode]} <small>{sigilCosts[mode]} influence</small></button>)}</div>}
   <p role="status">{preview?'Preview only. No choice submitted.':v.mine?.committed?(researching?'Research sealed. Waiting for the table.':'Nomination sealed. Waiting for the reveal.'):
    researching?(!enough(tool)?'You can pass without spending influence.':descriptions[tool]):'Nominate one folio. Crests add influence; Echoes add suspicion.'}</p>
   {!v.mine?.committed&&<><p className="sigil-selection">{chosen.length?chosen.map(sigilFolio).join(' + ')+' selected':'No folio selected'}</p>
    <div className="sigil-actions"><button type="button" className="sigil-secondary" disabled={!available}
     onClick={()=>submit({kind:researching?'pass':'abstain'})}>{researching?'Pass':'Abstain'}</button>
     <button type="button" className="sigil-primary" disabled={!allowed||chosen.length!==count} onClick={send}>{researching?'Seal research':'Nominate folio'}</button></div></>}
  </div>}
 </div>
}
export function SigilDeductionBoard({view:v,you,name,active,preview=false,hostNow,receivedAt,submit}:Props){
 const {text:_actionText}=useActionI18n()
 const seconds=useClock(v.deadline,hostNow,receivedAt,active&&!preview)
 const live=v.phase==='research'||v.phase==='nominate',stage=v.phase==='research'?0:v.phase==='nominate'?1:2
 const leaders=v.standings.filter(s=>s.rank===1)
 const scores=v.standings.length?v.standings:v.scores.map(s=>({...s,rank:null}))
 return <section className="sigil-table" aria-label="Sigil Deduction table" data-sigil-phase={v.phase} data-sigil-round={v.round}>
  <header className="sigil-mast"><div><p>Season 3 · Prison D2 · Abstract fan game</p><h2>Sigil Deduction</h2></div>
   <div className="sigil-round"><small><LocalizedText source="ROUND"/></small><strong>{v.round}<sup> / {sigilRules.rounds}</sup></strong></div></header>
  <div className="sigil-progress"><ol aria-label="Round stages">{['Research','Nominate','Reveal'].map((x,i)=><li aria-current={i===stage?'step':undefined} key={x}><span>{i+1}</span>{x}</li>)}</ol>
   {live&&active&&!preview&&<span role="timer" aria-label={_actionText("Phase clock")} className="sigil-clock" data-urgent={seconds<=5||undefined}>{seconds} s</span>}</div>
  {v.phase==='finished'&&<section className="sigil-final" role="status"><small>Archive complete</small><strong>{leaders.length===1?name(leaders[0].id)+' leads':'Shared lead'}</strong></section>}
  <div className="sigil-main-grid"><Workbench key={v.slot} v={v} active={active&&seconds>0} preview={preview} submit={submit}/>
   <section className="sigil-ledger" aria-label={v.standings.length?'Final standings':'Influence and suspicion'}>
    <header><small>Influence · Suspicion</small><span>Lowest suspicion first</span></header>
    <ul>{scores.map(s=><li key={s.id} data-you={s.id===you||undefined}><span>{s.rank!==null?'#'+s.rank:s.id===you?'YOU':''}</span><strong>{name(s.id)}</strong>
     <small aria-label={s.influence+' influence, '+s.suspicion+' suspicion'}><b>{s.influence}</b> · {s.suspicion}</small>
    </li>)}</ul>
    <div className="sigil-priority">Priority: {name(v.opener)}</div>
   </section>
  </div>
  {v.phase==='review'&&(v.canNext?<button type="button" className="sigil-primary sigil-next" disabled={!active||preview} onClick={()=>submit({kind:'next'})}>Open next folio</button>:
   <p className="sigil-wait">The next folio opens automatically.</p>)}
  {!!v.mine?.notes.length&&<section className="sigil-evidence" aria-label="Your private observations"><h3>Private note</h3><ul>{v.mine.notes.map(n=>
   <li key={n.tile}><strong>{sigilFolio(n.tile)}</strong><span>{title(n.glyph)} · only you can see this note</span></li>)}</ul></section>}
  {(v.surveys.length>0||v.exchanges.length>0)&&<section className="sigil-evidence" aria-label="Public research log"><h3>Public research</h3><ul>
   {v.surveys.map(s=><li key={'s'+s.id}><strong>{s.tiles.map(sigilFolio).join(' + ')}</strong><span>{s.echoes} {s.echoes===1?'Echo':'Echoes'} · {name(s.id)} surveyed</span></li>)}
   {v.exchanges.map(s=><li key={'e'+s.id}><strong>{sigilFolio(s.first)} ↔ {sigilFolio(s.second)}</strong><span>{name(s.id)} exchanged</span></li>)}
  </ul></section>}
  {v.reveal&&<section className="sigil-evidence" aria-label="Nomination ledger"><h3>Nomination ledger</h3><ul>
   {v.reveal.seats.map(s=><li key={s.id}><strong>{name(s.id)}</strong>
    <span>{s.tile===null?'Abstained':sigilFolio(s.tile)+' · '+title(s.glyph!)} · {s.glyph==='crest'?'+2 influence':'+1 suspicion'}</span></li>)}</ul>
  </section>}
 </section>
}
