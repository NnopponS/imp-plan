import {LocalizedText,useI18n as useActionI18n} from './i18n'
import {useEffect,useState} from 'react'
import {sniperCategories,sniperRules,sniperTarget,type SniperAction,type SniperView} from './sniper-holdem'
import {SniperFolio,SniperInstrument,SniperStrip} from './sniper-holdem-art'

type Props={view:SniperView;you:string;name:(id:string)=>string;active:boolean;preview?:boolean;hostNow:number;receivedAt?:number;submit:(a:SniperAction)=>void}
const two=(n:number)=>String(n).padStart(2,'0')
const phaseNames=['First two','Last two','Declarations','Showdown']
function useSeconds(deadline:number|null,sample:number,received:number|undefined,running:boolean){
 const [clock,setClock]=useState(()=>performance.now())
 useEffect(()=>{
  if(deadline===null||!running||received===undefined)return
  const update=()=>setClock(performance.now())
  update()
  const timer=window.setInterval(update,200)
  return ()=>window.clearInterval(timer)
 },[deadline,received,running])
 return Math.max(0,Math.ceil(((deadline??sample)-sample-(received===undefined?0:Math.max(0,clock-received)))/1000))
}
function Declare({enabled,submit}:{enabled:boolean;submit:Props['submit']}){
 const [category,setCategory]=useState(''),[rank,setRank]=useState('')
 const valid=category!==''&&rank!==''&&sniperTarget(Number(category),Number(rank))
 return <div className="sniper-controls">
  <p>Select the exact hand to dispute. Matching opponents move to last; no one swaps cards.</p>
  <div className="sniper-pick">
   <label>Hand category<select value={category} disabled={!enabled} onChange={e=>{setCategory(e.currentTarget.value);setRank('')}}>
    <option value="">Choose category</option>{sniperCategories.map((x,i)=><option value={i} key={x}>{x}</option>)}
   </select></label>
   <label>Main number<select value={rank} disabled={!enabled||category===''} onChange={e=>setRank(e.currentTarget.value)}>
    <option value="">Choose rank</option>{Array.from({length:10},(_,i)=>i+1).filter(n=>category!==''&&sniperTarget(Number(category),n)).map(n=><option value={n} key={n}>{n}</option>)}
   </select></label>
  </div>
  <div className="sniper-actions"><button className="sniper-secondary" disabled={!enabled} type="button" onClick={()=>submit({kind:'pass'})}><LocalizedText source="Pass"/></button>
   <button className="sniper-primary" disabled={!enabled||!valid} type="button" onClick={()=>submit({kind:'snipe',category:Number(category),rank:Number(rank)})}>Declare snipe</button></div>
 </div>
}
export function SniperHoldemBoard({view:v,you,name,active,preview=false,hostNow,receivedAt,submit}:Props){
 const {text:_actionText}=useActionI18n()
 const seconds=useSeconds(v.deadline,hostNow,receivedAt,active&&!preview)
 const alive=v.phase==='bet'||v.phase==='snipe',yours=v.actor===you
 const enabled=active&&!preview&&yours&&seconds>0
 const order=v.phase==='bet'?v.street??0:v.phase==='snipe'?2:3
 const legal=v.legal,bet=legal.bet
 const reveal=v.reveal
 const resultText=reveal?.uncontested?(name(reveal.winners[0])+' wins uncontested'):reveal?.allHit?'Every contender was sniped. The pot is shared.':
  reveal?.winners.length===1?name(reveal.winners[0])+' takes the pot':'The pot is shared'
 const turn=preview?'Example deal · read only':!v.actor?'':yours?'Your move':name(v.actor)+' to act'
 return <section className="sniper-table" aria-label="Sniper Hold’em table" data-sniper-phase={v.phase} data-sniper-round={v.round} data-sniper-step={v.step}>
  <header className="sniper-mast"><div><p>Prison D3 · Browser adaptation</p><h2>Sniper Hold’em</h2></div>
   <div className="sniper-id"><small>DEAL</small><strong>{two(v.round)} <sup>/ {two(sniperRules.rounds)}</sup></strong></div></header>
  <div className="sniper-progress"><ol aria-label="Hand stages">{phaseNames.map((x,i)=><li key={x} data-done={i<order||undefined} aria-current={i===order?'step':undefined}><i>{i+1}</i>{x}</li>)}</ol>
   {alive&&active&&!preview&&<span className="sniper-clock" role="timer" aria-label={_actionText("Turn clock")} data-urgent={seconds<=5||undefined}>{seconds} s</span>}</div>
  <div className="sniper-board-grid"><div>
   <SniperFolio>
    <span className="sniper-overline">COMMUNITY · {v.community.length}/4</span>
    <div className="sniper-community" role="group" aria-label="Community cards"><SniperStrip values={v.community} total={4}/></div>
    {alive&&<p className="sniper-turn" role="status">{turn}</p>}
    {v.mine&&<div className="sniper-private" role="group" aria-label="Your private cards"><SniperStrip values={v.mine.cards}/>
     <div><small>Your private cards</small><strong>{v.mine.hand.rank} {v.mine.hand.label.toLowerCase()}</strong><span>{v.community.length===2?'Provisional hand':'Best hand'}</span></div></div>}
    {!alive&&<div className="sniper-result" role="status">
     <SniperInstrument/><small>{v.phase==='finished'?'Final standings':reveal?.uncontested?'No reveal needed':'Showdown'}</small>
     <h3>{v.phase==='finished'?(v.leaders.length===1?name(v.leaders[0])+' wins':'Shared lead'):resultText}</h3>
     <p>{v.phase==='finished'?(v.end==='one-stack'?'Only one seat has chips left.':'Eight deals complete.'):'Folded cards stay private.'}</p></div>}
   </SniperFolio>
   {v.phase==='bet'&&yours&&<div className="sniper-controls">
    <p>{legal.call?'Matching the current bet costs '+legal.call+' '+(legal.call===1?'chip.':'chips.'):'Check to stay in without adding chips.'}</p>
    <div className="sniper-actions">
     {legal.check&&<button type="button" className="sniper-primary" disabled={!enabled} onClick={()=>submit({kind:'check'})}><LocalizedText source="Check"/></button>}
     {legal.call&&<button type="button" className="sniper-primary" disabled={!enabled} onClick={()=>submit({kind:'call'})}><LocalizedText source="Call"/> {legal.call}</button>}
     {bet&&Array.from({length:bet[1]-bet[0]+1},(_,i)=>bet[0]+i).map(to=><button type="button" className="sniper-secondary" key={to} disabled={!enabled} onClick={()=>submit({kind:'bet',to})}>{legal.call?'Raise to':'Bet'} {to}</button>)}
     {legal.fold&&<button type="button" className="sniper-fold" disabled={!enabled} onClick={()=>submit({kind:'fold'})}><LocalizedText source="Fold"/></button>}
    </div></div>}
   {v.phase==='snipe'&&yours&&legal.snipe&&<Declare key={v.step} enabled={enabled} submit={submit}/>}
   {v.phase==='review'&&(legal.next?<button className="sniper-primary sniper-next" disabled={!active||preview} type="button" onClick={()=>submit({kind:'next'})}><LocalizedText source="Deal next hand"/></button>:<p className="sniper-turn">The next hand starts automatically.</p>)}
   </div><aside aria-label="Chip ledger" className="sniper-ledger"><header><p><LocalizedText source="Fictional chips only"/></p><strong>{alive?v.pot:reveal?.pot??0} <small>{alive?'in pot':'settled'}</small></strong></header>
    {v.standings.length?<section aria-label={_actionText("Final standings")}><ol>{v.standings.map(s=><li key={s.id}><i>#{s.rank}</i><strong>{name(s.id)}</strong><span>{s.chips}</span></li>)}</ol></section>:
     <ul>{v.seats.map((s,i)=><li key={s.id} data-active={v.actor===s.id||undefined}><i>{two(i+1)}</i><div><strong>{name(s.id)}</strong><small>{s.folded?'Out of hand':s.id===you?'You':s.id===v.actor?'To act':'In hand'}</small></div><span>{s.chips}</span></li>)}</ul>}
    <details className="sniper-rank-reference"><summary>Rank reference</summary><ol>{[...sniperCategories].reverse().map(x=><li key={x}>{x}</li>)}</ol></details>
   </aside></div>
  {v.log.length>0&&<details className="sniper-manifest"><summary>Betting log ({v.log.length} moves)</summary>
   <ol>{v.log.map((m,i)=><li key={i}><small>Street {m.street+1}</small><strong>{name(m.id)}</strong>
    <span>{m.kind==='bet'?'Added '+m.amount:m.kind==='call'?'Called '+m.amount:m.kind==='fold'?'Folded':'Checked'}</span></li>)}</ol>
  </details>}
  {v.calls.length>0&&<section className="sniper-log" aria-label="Public declarations">
   <h3>Called hands</h3><ul>{v.calls.map(c=><li key={c.id}><span>{name(c.id)}</span><strong>{c.rank} {sniperCategories[c.category].toLowerCase()}</strong></li>)}</ul>
  </section>}
  {reveal&&<section className="sniper-reveal" aria-label="Showdown ledger"><header><small>{v.phase==='finished'?'Last deal':'This deal'}</small><h3>{resultText}</h3></header>
   <ul>{reveal.rows.map((r,i)=><li key={r.id} data-sniper-hit={r.hit||undefined}>
    <div><strong>{name(r.id)}</strong><small>{r.hit?'Sniped · ':''}{r.hand?r.hand.rank+' '+r.hand.label.toLowerCase():r.folded?'Folded or sat out':'Hand not shown'}</small></div>
    {r.cards&&<SniperStrip values={r.cards}/>}<span>{reveal.awards[i]?'+'+reveal.awards[i]+' chips':'—'}</span>
   </li>)}</ul>
  </section>}
 </section>
}
