import {LocalizedText} from './i18n'
import {useEffect,useState} from 'react'
import {describeRaceRule,raceEffects,raceEffectLabels,racePublic,racePublicLabels,racePublicRules,racePieces,raceRules,raceSubjects,raceSubjectLabels,raceTriggers,raceTriggerLabels,type RaceRule,type RaceView,type RaceAction} from './rules-race'
import './rules-race.css'

type Props={view:RaceView;you:string;name:(id:string)=>string;active:boolean;preview?:boolean;hostNow:number;receivedAt?:number;submit:(action:RaceAction)=>void}
const nodes=Array.from({length:raceRules.finish+1},(_,i)=>i)
const office=(i:number)=>raceRules.offices.some(n=>n===i)
const badges=['◇','◆','▲','●','✚','■','✦','⬟','✶','⬢','◉','✷'] as const
const phases={draft:'Build a private rule',market:'Rule exchange',reply:'A rule swap is offered',roll:'Run the circuit',office:'Choose an office power',done:'Finish ledger'}
function Sigil(){
 return <svg viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="m18 3 13 7.5v15L18 33 5 25.5v-15L18 3ZM5 10.5 18 18l13-7.5M18 18v15"/><path d="M12 13h.1m12 1h.1m-11 8h.1m11-2h.1m2 5h.1" strokeWidth="3" strokeLinecap="round"/></svg>
}
function Clock({deadline,hostNow,receivedAt,preview,active}:Pick<Props,'hostNow'|'receivedAt'|'preview'|'active'>&{deadline:number|null}){
 const [origin]=useState(()=>performance.now())
 const [now,set]=useState(origin)
 useEffect(()=>{
  if(preview||!active||deadline===null)return
  const update=()=>set(performance.now());update()
  const handle=setInterval(update,250);return()=>clearInterval(handle)
 },[active,preview,deadline])
 if(deadline===null)return null
 const seconds=Math.max(0,Math.ceil((deadline-hostNow-(preview?0:Math.max(0,now-(receivedAt??origin))))/1000))
 return <div className="rr-clock" role="timer" aria-label="Phase seconds remaining"><small><LocalizedText source="PHASE CLOCK"/></small><strong>{active?seconds+'s':'Paused'}</strong></div>
}
function Track({v,name,you}:{v:RaceView;name:Props['name'];you:string}){
 return <section className="rr-track" aria-label="Race track">
  <header><strong>THE 32-SPACE CIRCUIT</strong><small>◆ Office on a die landing</small></header>
  <ol>{nodes.map(p=>{
   const here=v.riders.flatMap((r,i)=>r.pos===p&&!r.jailed?[i]:[])
   return <li key={p} data-office={office(p)||undefined} data-end={p===0||p===raceRules.finish||undefined} aria-label={p===0?'Start':p===raceRules.finish?'Finish':'Space '+p+(office(p)?', Office':'')}>
    <span className="rr-cell-label">{p===0?'START':p===raceRules.finish?'FIN':office(p)?'◆ '+p:p}</span>
    <div>{here.map(i=><span key={i} className="rr-token" data-self={v.seats[i]===you||undefined} title={name(v.seats[i])} aria-label={name(v.seats[i])}>{badges[i]}</span>)}</div>
   </li>
  })}</ol>
  <div className="rr-jail"><strong>JAIL</strong><small>Escape to return to your saved space.</small>
   {v.riders.map((r,i)=>r.jailed?<span key={i} className="rr-token" title={name(v.seats[i])} aria-label={name(v.seats[i])}>{badges[i]}</span>:null)}
  </div>
 </section>
}
function RuleEditor({disabled,submit}:{disabled:boolean;submit:Props['submit']}){
 const [rule,setRule]=useState<RaceRule>({subject:'other',trigger:'two',effect:'advance'})
 return <fieldset className="rr-actions" disabled={disabled}>
  <legend>01 · Register a rule</legend>
  <div className="rr-builder">
   <label><strong>Person</strong><select value={rule.subject} onChange={e=>setRule({...rule,subject:e.target.value as RaceRule['subject']})}>{raceSubjects.map(k=><option key={k} value={k}>{raceSubjectLabels[k]}</option>)}</select></label>
   <label><strong>Trigger</strong><select value={rule.trigger} onChange={e=>setRule({...rule,trigger:e.target.value as RaceRule['trigger']})}>{raceTriggers.map(k=><option key={k} value={k}>{raceTriggerLabels[k]}</option>)}</select></label>
   <label><strong>Benefit</strong><select value={rule.effect} onChange={e=>setRule({...rule,effect:e.target.value as RaceRule['effect']})}>{raceEffects.map(k=><option key={k} value={k}>{raceEffectLabels[k]}</option>)}</select></label>
  </div>
  <div className="rr-action-row"><p>{describeRaceRule(rule)}</p><button type="button" className="rr-primary" onClick={()=>submit({kind:'draft',rule})}>Seal my rule</button></div>
 </fieldset>
}
function Actions({v,you,name,disabled,submit}:{v:RaceView;you:string;name:Props['name'];disabled:boolean;submit:Props['submit']}){
 const i=v.seats.indexOf(you),r=v.riders[i]
 const [target,setTarget]=useState(-1)
 const [group,setGroup]=useState(v.publicRule)
 const candidates=v.seats.map((id,j)=>({id,j})).filter(({j})=>j!==i&&(v.phase!=='roll'||v.riders[j].tickets<raceRules.tickets&&v.riders[j].finish===null))
 const selected=candidates.some(({j})=>j===target)?target:candidates[0]?.j??-1
 const choose=<label className="rr-target">Racer<select value={selected} onChange={e=>setTarget(Number(e.target.value))}>{candidates.map(({id,j})=><option value={j} key={id}>{name(id)}</option>)}</select></label>
 if(v.phase==='market')return <fieldset className="rr-actions" disabled={disabled}>
  <legend>02 · Personal rule exchange</legend>
  <p>Offer your rule for theirs. They can see your offer before choosing; nobody else sees the text.</p>
  <div className="rr-action-row">{choose}<button type="button" className="rr-primary" disabled={selected<0} onClick={()=>submit({kind:'offer',to:selected})}><LocalizedText source="Offer swap"/></button><button type="button" onClick={()=>submit({kind:'skip'})}>Skip exchange</button></div>
 </fieldset>
 if(v.phase==='reply')return <fieldset className="rr-actions" disabled={disabled}>
  <legend>02 · Reply to a swap</legend>
  <p>{v.offer?.rule?describeRaceRule(v.offer.rule):'An offer is waiting.'}</p>
  <div className="rr-action-row"><button type="button" className="rr-primary" onClick={()=>submit({kind:'reply',accept:true})}><LocalizedText source="Accept swap"/></button><button type="button" onClick={()=>submit({kind:'reply',accept:false})}><LocalizedText source="Decline swap"/></button></div>
 </fieldset>
 if(v.phase==='office')return <fieldset className="rr-actions" disabled={disabled}>
  <legend>04 · Office on space {r.pos}</legend>
  <p>Choose one: take a ticket, roll once more, or replace the rule everyone plays under.</p>
  <div className="rr-action-row"><button type="button" onClick={()=>submit({kind:'office',perk:'ticket'})}>Take a ticket</button><button type="button" onClick={()=>submit({kind:'office',perk:'extra'})}>Roll again</button></div>
  <div className="rr-action-row">
   <label className="rr-target">New public rule<select value={group} onChange={e=>setGroup(e.target.value as typeof group)}>{racePublic.map(k=><option value={k} key={k}>{racePublicLabels[k]}</option>)}</select></label>
   <button type="button" className="rr-primary" onClick={()=>submit({kind:'public',rule:group})}>Set public rule</button>
  </div>
  <p>{racePublicRules[group]}</p>
 </fieldset>
 const special=!r.jailed&&(r.special||v.publicRule==='special'&&r.tickets>0)
 return <fieldset className="rr-actions" disabled={disabled}>
  <legend>03 · {r.jailed?'Get out of jail':'Take your turn'}</legend>
  <p>{r.jailed?'Roll escape or use a ticket to return to your saved space. You may roll again when free.':'Regular die: 1, 2, 2, 3, jail, escape. Escape outside jail does not move you.'}</p>
  <div className="rr-action-row">
   <button className="rr-primary" type="button" onClick={()=>submit({kind:'roll',die:'normal'})}><Sigil/> Roll regular die</button>
   {r.jailed&&r.tickets>0&&<button type="button" onClick={()=>submit({kind:'release'})}>Use escape ticket</button>}
   {special&&<button type="button" onClick={()=>submit({kind:'roll',die:'special'})}>{r.special?'Roll banked special die':'Spend ticket for special die'}</button>}
  </div>
  {v.publicRule==='gift'&&r.tickets>0&&candidates.length>0&&<div className="rr-action-row">{choose}<button type="button" onClick={()=>submit({kind:'gift',to:selected})}>Give ticket instead</button></div>}
 </fieldset>
}

export function RulesRaceBoard({view:v,you,name,active,preview,hostNow,receivedAt,submit}:Props){
 const i=v.seats.indexOf(you),current=v.actor===you
 const note=v.phase==='done'?(v.ranks?.[0]===you?'You took first place.':name(v.ranks?.[0]??'')+' took first place.'):
  v.phase==='draft'?(i>=0&&!v.rulesLocked[i]?'Choose a racer, a trigger and your benefit.':v.rulesLocked.filter(Boolean).length+' / '+v.seats.length+' rules sealed.'):
  current?(v.phase==='reply'?'An offer is yours to accept or decline.':'You have control.'):name(v.actor??'')+' has control.'
 const recent=v.history.at(-1)
 const line=(e:NonNullable<typeof recent>)=><>{name(e.seat)} · {e.detail}{e.effects.length?' · '+e.effects.map(x=>name(x.seat)+' '+raceEffectLabels[x.effect]).join('; '):''}</>
 return <section className="rr-board" aria-label="Rules Race table" data-rr-phase={v.phase} data-rr-step={v.step} data-rr-lap={v.lap}>
  <header className="rr-hero"><span className="rr-emblem"><Sigil/></span><div><p>THE CHARTER CIRCUIT{v.phase==='roll'||v.phase==='office'?' · LAP '+v.lap+' / '+raceRules.laps:''}</p><h3>{phases[v.phase]}</h3></div><Clock deadline={v.deadline} active={active} hostNow={hostNow} receivedAt={receivedAt} preview={preview}/></header>
  <p className="rr-status" role="status">{note}</p>
  {(v.phase==='draft'||v.phase==='market'||v.phase==='reply')?null:<Track v={v} name={name} you={you}/>}
  {v.phase==='draft'&&i>=0&&!v.rulesLocked[i]&&<RuleEditor disabled={!active||!!preview} submit={submit}/>}
  {current&&v.phase!=='draft'&&v.phase!=='done'&&<Actions key={v.step} v={v} you={you} name={name} disabled={!active||!!preview} submit={submit}/>}
  {v.phase!=='draft'&&<div className="rr-charters">
   <section><small>PUBLIC RULE</small><strong>{racePublicLabels[v.publicRule]}</strong><p>{racePublicRules[v.publicRule]}</p></section>
   {v.ownRule&&<section><small>YOUR PRIVATE RULE</small><strong>{v.ownRuleUsed?'Used this lap':'Ready'}</strong><p>{describeRaceRule(v.ownRule)}</p></section>}
  </div>}
  {recent&&<div className="rr-receipt"><div aria-live="polite"><small>LATEST EVENT</small><p>{line(recent)}</p></div>
   {v.history.length>1&&<details><summary>Recent race events</summary><ol>{v.history.slice().reverse().map((e,k)=><li key={k}>{line(e)}</li>)}</ol></details>}
  </div>}
  {v.ranks?<section className="rr-standings" aria-label="Race standings">
   <p>{v.end==='lap-limit'?'Lap limit reached. Unfinished racers are sorted by track space, then their starting seat.':'All racers finished.'} Fictional podium: 3, 2, 1 Pieces.{v.seats.length===12&&' Last three: −1, −3, −5 Pieces.'}</p>
   <ol>{v.ranks.map((id,rank)=>{const n=v.seats.indexOf(id),r=v.riders[n],rule=v.revealed?.[n],pieces=racePieces(rank,v.seats.length);return <li key={id}><b>{rank+1} · {name(id)}</b><span>{r.finish?'Finished':'Space '+r.pos}</span>{pieces!==0&&<strong>{pieces} {Math.abs(pieces)===1?'Piece':'Pieces'}</strong>}{rule&&<small>{describeRaceRule(rule)}</small>}</li>})}</ol>
  </section>:<ul className="rr-roster" aria-label="Racers">{v.seats.map((id,j)=><li key={id} data-acting={id===v.actor||undefined}>
   <span className="rr-token" data-self={id===you||undefined} aria-hidden="true">{badges[j]}</span><b>{name(id)}{id===you?' · You':''}</b>
   <small>{v.phase==='draft'?v.rulesLocked[j]?'Sealed':'Drafting':v.riders[j].finish?'Finished #'+v.riders[j].finish:v.riders[j].jailed?'Jail · saved '+v.riders[j].pos:'Space '+v.riders[j].pos} · {v.riders[j].tickets} {v.riders[j].tickets===1?'ticket':'tickets'}{v.riders[j].special?' · safe die':''}</small>
  </li>)}</ul>}
  <p className="rr-note">Episode-inspired fan rules · No real stakes</p>
 </section>
}
