import {LocalizedText} from './i18n'
import {useId,useRef,useState} from 'react'
import {base} from './brand'
import {MatchCountdown} from './match-countdown'
import {skyMarks,vaultDials,vaultRules,type VaultAction,type VaultView} from './secret-vault'
import './secret-vault.css'

const objectPaths=[
 'M10 11h12l3 5-3 10H10L7 16Zm2 0V8l4-4 4 4v3M7 16h18m-13 0 1 10m7-10-1 10m-11 2h16',
 'M18 13a6 6 0 1 0-5 5L5 26v2h4v-3h3v-3h3l4-4m4-12 1 2',
 'M16 13C11 6 5 4 4 8c-1 6 5 10 11 11-2 5-6 5-8 1m9-7c5-7 11-9 12-5 1 6-5 10-11 11 2 5 6 5 8 1m-9-6v12m-3-17 3 4 3-4',
 'M4 19C5 8 13 4 16 9c3-5 11-1 12 10l-9 8h-6Zm12-10v17M9 12l5 14m9-14-5 14M6 17l7 9m13-9-7 9',
 'M8 5h16m-16 22h16M9 6v4c0 3 2 5 7 6-5 1-7 3-7 6v4M23 6v4c0 3-2 5-7 6 5 1 7 3 7 6v4m-11-3 4-2 4 2',
 'M6 27C15 16 21 10 28 5c-1 9-6 16-16 16M11 21c1-8 5-12 10-14l-3 6 7-4M4 28h17'
]
function ObjectGlyph({index}:{index:number}){
 return <svg viewBox="0 0 32 32" aria-hidden="true" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" strokeLinecap="round"><path d={objectPaths[index]}/></svg>
}
function Dial({direction}:{direction:number}){
 return <svg viewBox="0 0 90 90" aria-hidden="true" width="90" height="90">
  <circle cx="45" cy="45" r="40" fill="#101e1d" stroke="#a78558" strokeWidth="1.5"/>
  <circle cx="45" cy="45" r="27" fill="none" stroke="#785e42" strokeDasharray="1 3"/>
  <path d="M45 11v8m0 52v8M11 45h8m52 0h8" stroke="#be9a66" strokeWidth="1.5"/>
  <g transform={'rotate('+direction*90+' 45 45)'}><path d="m45 23 7 24-7 19-7-19Z" fill="#9f754c" stroke="#e8c98d"/><path d="m45 23 7 24H38Z" fill="#ffdc91"/><circle cx="45" cy="47" r="3" fill="#203934" stroke="#f1d599"/></g>
 </svg>
}
function Seal(){
 return <svg viewBox="0 0 100 100" aria-hidden="true" width="84" height="84"><path d="m50 3 11 4 12 1 7 9 10 6 2 12 5 11-3 12-1 12-9 8-6 11-13 2-11 6-12-3-12-1-8-9-11-6-2-13-6-11 4-12 1-12 9-8 6-11 13-2z" fill="#9e683a" stroke="#ffdf9d" strokeWidth="2"/><circle cx="50" cy="50" r="35" fill="#23423b" stroke="#f3c982" strokeWidth="2"/><circle cx="50" cy="50" r="29" fill="none" stroke="#e8b575" strokeDasharray="1 3"/><path d="m50 29 5 16 16 5-16 5-5 16-5-16-16-5 16-5z" fill="#f4cb85"/></svg>
}

export function SecretVaultBoard({view,active,preview,hostNow,receivedAt,submit}:{view:VaultView;active:boolean;preview?:boolean;hostNow:number;receivedAt?:number;submit:(a:VaultAction)=>void}){
 const [guess,setGuess]=useState('')
 const codeField=useRef<HTMLInputElement>(null)
 const title=useId(),codeLabel=useId()
 const open=!preview&&active&&view.eligible
 const alignment=view.alignment
 const needsMarks=view.route.some(i=>view.objects[i].digit===null)
 const hintUnavailable=!view.hintAvailable||view.deadline===null||view.deadline-hostNow<=vaultRules.hintCostMs
 const result=view.result
 return <section className="secret-vault" aria-labelledby={title} data-vault-phase={view.phase} data-vault-result={result??undefined}>
  <header className="vault-head">
   <div><p className="vault-overline"><LocalizedText source="Fan puzzle"/> <span aria-hidden="true">◆</span> Hidden stage</p><h2 id={title}>Secret Vault chamber</h2></div>
   {!preview&&view.deadline!==null&&<MatchCountdown deadline={view.deadline} hostNow={hostNow} receivedAt={receivedAt} active={active}/>}
  </header>
  {result?<div className="vault-finale">
   {result==='escaped'?<Seal/>:<Dial direction={0}/>}
   <div><h3>{result==='escaped'?'Seal recovered':result==='timeout'?'Time ran out':'No code attempts left'}</h3>
    <p>{result==='escaped'?'1 virtual seal for the whole team.':'The cabinet remains sealed. No virtual reward.'}</p>
    {view.finishedMs!==null&&<small>Time played · {Math.ceil(view.finishedMs/1000)} s</small>}</div>
  </div>:<div className="vault-layout">
   <div className="vault-workspace">
    {view.phase==='search'?<>
     <figure className="vault-scene"><img src={base+'art/seasonal-secretVault.svg'} width={960} height={540} alt="An engraved green cabinet with a compass seal and two brass lanterns."/><figcaption>01 / The cabinet of signs</figcaption></figure>
     <div className="vault-bench" role="group" aria-label="Six room objects">
      {view.objects.map(({label,digit},index)=><button key={label} type="button" className="vault-object" data-inspected={digit!==null} disabled={!open} aria-disabled={digit!==null||undefined}
       aria-label={digit===null?label+', inspect object':label+', engraved '+digit} onClick={()=>{if(digit===null)submit({kind:'inspect',object:index})}}>
       <ObjectGlyph index={index}/><span>{label}<b>{digit??'?'}</b></span>
      </button>)}
     </div>
    </>:alignment&&<>
     <div className="vault-compass"><Dial direction={alignment.reference}/><p>Compass points to <strong>{skyMarks[alignment.reference]}</strong></p></div>
     <div className="vault-dials" role="group" aria-label="Three alignment dials">
      {vaultDials.map((label,index)=><button type="button" key={label} disabled={!open} className="vault-dial"
       aria-label={'Rotate '+label+' clockwise; currently '+skyMarks[alignment.dials[index]]} onClick={()=>submit({kind:'rotate',dial:index})}>
       <Dial direction={alignment.dials[index]}/><strong>{label}</strong><span>{skyMarks[alignment.dials[index]]}</span>
      </button>)}
     </div>
    </>}
   </div>
   <div className="vault-control">
    {view.phase==='search'?<>
     <h3>Read the cabinet</h3>
     <div className="vault-note"><p className="vault-label">Route note</p>
      <ol aria-label="Route order">{view.route.map(index=><li key={index}>{view.objects[index].label}</li>)}</ol>
     </div>
     <div className="vault-note"><p className="vault-label">Shift note</p><p>For every mark, add <strong>{view.shift}</strong>. Keep only the ones digit.</p></div>
     <form className="vault-keypad" onSubmit={event=>{
      event.preventDefault()
      if(!open||needsMarks||guess.length!==4)return
      submit({kind:'code',guess})
      setGuess('')
      codeField.current?.focus()
     }}>
      <label htmlFor={codeLabel}><LocalizedText source="Four-digit code"/></label>
      <input ref={codeField} id={codeLabel} inputMode="numeric" autoComplete="off" maxLength={4} pattern="[0-9]{4}" disabled={!open} value={guess} placeholder="····"
       onChange={event=>setGuess(event.target.value.replace(/[^0-9]/g,'').slice(0,4))}/>
      <button type="submit" disabled={!open||needsMarks||guess.length!==4} className="vault-primary">Unlock cabinet</button>
     </form>
     <p className="vault-status" aria-live="polite">{view.triesLeft} of {vaultRules.attempts} code attempts {view.notice==='wrong'?'left. Code rejected.':'left.'}{needsMarks?' Inspect the four route objects first.':''}</p>
    </>:<>
     <p className="vault-label">02 / Behind the door</p>
     <h3>Align the dials</h3>
     <div className="vault-note"><ol aria-label="Alignment instructions">
      <li>Sun follows the compass.</li><li>Moon moves one step clockwise from Sun.</li><li>Star points opposite Moon.</li>
     </ol></div>
     <button className="vault-primary" type="button" disabled={!open} onClick={()=>submit({kind:'claim'})}>Claim virtual seal</button>
     <p className="vault-status" aria-live="polite">{view.notice==='misaligned'?'The dials do not align yet.':'Turn any dial to advance it one step clockwise.'}</p>
    </>}
    {!preview&&<div className="vault-hint">
     <button type="button" disabled={!open||hintUnavailable} onClick={()=>submit({kind:'hint'})}>Read private hint</button>
     <small>{hintUnavailable?'Hint used or too little time.':'One hint here · costs the team 20 seconds'}</small>
     {view.hint&&<p role="note" aria-label="Your private hint" aria-live="polite"><strong>Only you can read this.</strong> {view.hint}</p>}
    </div>}
   </div>
  </div>}
 </section>
}
