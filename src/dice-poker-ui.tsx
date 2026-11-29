import {LocalizedText} from './i18n'
import {useEffect,useState} from 'react'
import {pokerCategories,pokerRules,type PokerAction,type PokerView} from './dice-poker'
import {PokerChip,PokerExampleDice,PokerFace,PokerFelt,PokerSeal} from './dice-poker-art'

function useClock(deadline:number|null,hostNow:number,receivedAt:number|undefined,enabled:boolean){
 const [clock,setClock]=useState(()=>performance.now())
 useEffect(()=>{
  if(!enabled||deadline===null||receivedAt===undefined)return
  const sample=()=>setClock(performance.now())
  sample()
  const interval=window.setInterval(sample,200)
  return ()=>window.clearInterval(interval)
 },[deadline,receivedAt,enabled])
 const ms=Math.max(0,(deadline??hostNow)-hostNow-(receivedAt===undefined?0:Math.max(0,clock-receivedAt)))
 return Math.ceil(ms/1000)
}

type Props={view:PokerView;you:string;name:(id:string)=>string;active:boolean;preview?:boolean;hostNow:number;receivedAt?:number;submit:(a:PokerAction)=>void}
const number=(n:number)=>String(n).padStart(2,'0')
const chipWord=(n:number)=>n===1?'chip':'chips'
function Chips({amount,label=''}:{amount:number;label?:string}){
 return <span className="poker-stack"><PokerChip/><strong>{amount}</strong>{label&&<small>{label}</small>}</span>
}
function PrivateTray({view:v,preview,available,submit}:{view:PokerView;preview:boolean;available:boolean;submit:Props['submit']}){
 const [mask,setMask]=useState(0)
 const count=mask.toString(2).replaceAll('0','').length
 if(!v.mine)return <div className="poker-empty-tray"><PokerSeal/><p role="status">You’re watching this round.</p><small>Watch the showdown to see the hands still in play.</small></div>
 const mine=v.mine
 const legalDraw=v.legal.includes('reroll')
 const locked=mine.locked&&v.phase==='draw'
 const sealed=v.phase==='wager'&&mine.choice!==null
 return <>
  <div className="poker-tray-copy">
   <span className="poker-engraving"><i/> {preview?'Example roll':'Private tray'} <i/></span>
   <h3>{v.phase==='draw'?locked?'Hand locked':mine.rolled?'Lock your hand':'Choose dice to reroll':sealed?'Decision sealed':'Wager or fold'}</h3>
  </div>
  <div className="poker-dice-row" role="group" aria-label="Your private dice">
   {mine.dice.map((d,i)=>legalDraw&&!preview?
    <button type="button" className="poker-die-button" key={i} aria-label={'Die '+(i+1)+': '+d} aria-pressed={Boolean(mask&(1<<i))}
     disabled={!available} onClick={()=>setMask(m=>m^(1<<i))}><PokerFace value={d}/></button>:
    <span className="poker-die-tile" key={i} role="img" aria-label={'Die '+(i+1)+': '+d}><PokerFace value={d}/></span>)}
  </div>
  <div className="poker-rank-readout"><span>Your hand</span><strong>{mine.rank.label}</strong></div>
  <div className="poker-tray-action">
   <p className="poker-hint" role="status">{preview?'Example only. No dice or decisions are submitted.':locked?'Waiting for the other seats to lock.':v.phase==='draw'?
    mine.rolled?'Reroll used. Lock these dice.':count?count+' selected for the one reroll.':'Select any dice to reroll once, or keep all five.':
    sealed?(mine.choice==='fold'?'Fold sealed. Your dice stay private.':mine.choice==='ante'?'Ante sealed. You’re in the showdown.':'Wager sealed. Waiting for the reveal.'):
    v.legal.includes('ante')?'Your stack can’t cover the fixed wager. Play with your ante or fold.':'Wager 2 to stay in. Fold and lose only your ante.'}</p>
   {v.phase==='draw'&&!locked&&<div className="poker-buttons">
    {legalDraw&&<button className="poker-alt" type="button" disabled={!available||!mask}
      onClick={()=>submit({kind:'reroll',mask})}>{count===1?'Reroll 1 die':count?'Reroll '+count+' dice':'Reroll selected'}</button>}
    <button className="poker-primary" type="button" disabled={!available||!v.legal.includes('lock')} onClick={()=>submit({kind:'lock'})}><LocalizedText source="Lock hand"/></button>
   </div>}
   {v.phase==='wager'&&!sealed&&<div className="poker-buttons">
    <button className="poker-alt" type="button" disabled={!available||!v.legal.includes('fold')} onClick={()=>submit({kind:'fold'})}><LocalizedText source="Fold"/></button>
    <button className="poker-primary" type="button" disabled={!available||(!v.legal.includes('wager')&&!v.legal.includes('ante'))}
     onClick={()=>submit({kind:v.legal.includes('ante')?'ante':'wager'})}>{v.legal.includes('ante')?'Play for your ante':'Wager 2 chips'}</button>
   </div>}
  </div>
 </>
}
export function DicePokerBoard({view:v,you,name,active,preview=false,hostNow,receivedAt,submit}:Props){
 const live=v.phase==='draw'||v.phase==='wager'
 const seconds=useClock(v.deadline,hostNow,receivedAt,active&&!preview)
 const available=active&&!preview&&seconds>0
 const headline=v.phase==='draw'?'Draw & lock':v.phase==='wager'?'Wager or fold':v.phase==='review'?'Showdown':'Final stacks'
 const steps=['Draw','Wager','Reveal']
 const stage=v.phase==='draw'?0:v.phase==='wager'?1:2
 const reveal=v.reveal
 const showdown=reveal?.refunded?'All folded. Antes returned.':reveal?.winners.length===1?name(reveal.winners[0])+' takes the pot':'The pot is split'
 return <section className="poker-table" aria-label="Dice Poker table" data-poker-phase={v.phase} data-poker-round={v.round}>
  <header className="poker-mast">
   <div><p>Original fan variant · unaired slot</p><h2>Dice Poker</h2></div>
   <div className="poker-serial"><span><LocalizedText source="ROUND"/></span><strong>{number(v.round)}<sup> / {pokerRules.rounds}</sup></strong></div>
  </header>
  <div className="poker-bar">
   <ol className="poker-steps" aria-label="Round phases">{steps.map((text,i)=><li key={text} aria-current={i===stage?'step':undefined} data-done={i<stage||undefined}><span>{i+1}</span>{text}</li>)}</ol>
   {live&&!preview&&active&&<span className="poker-clock" role="timer" aria-label={headline+' clock'} data-urgent={seconds<=5||undefined}>{seconds}<small>s</small></span>}
  </div>
  <div className="poker-table-grid">
   <div className="poker-main">
    <PokerFelt>{live?<PrivateTray key={v.round} view={v} preview={preview} available={available} submit={submit}/>:
     <div className="poker-showdown" role="status"><PokerSeal/><span className="poker-engraving">{v.phase==='finished'?'The table is closed':'Showdown'}</span>
      <h3>{v.phase==='finished'?(v.leaders.length===1?name(v.leaders[0])+' wins':'Shared lead'):showdown}</h3>
      <p>{v.phase==='finished'?(v.end==='one-stack'?'Only one seat has chips left.':'Ten rounds complete.'):reveal?.winners.length&&reveal.winners.length>1?reveal.winners.map(name).join(' · '):'Only hands still in play are shown.'}</p>
     </div>}
    </PokerFelt>
    {v.phase==='review'&&(v.legal.includes('next')?
     <button className="poker-primary poker-next" type="button" disabled={!active||preview} onClick={()=>submit({kind:'next'})}>Deal next round</button>:
     <p className="poker-next-note">The host can deal early. The next round also starts automatically.</p>)}
   </div>
   <aside className="poker-ledger" aria-label="Table stacks">
    <header><small><LocalizedText source="Fictional chips only"/></small><Chips amount={live?v.pot:reveal?.pot??0} label={live?'in pot':reveal?.refunded?'returned':'settled'}/></header>
    {live?<ul>{v.seats.map((seat,i)=><li key={seat.id} data-you={seat.id===you||undefined}>
      <span className="poker-seat-number">{number(i+1)}</span><span><strong>{name(seat.id)}</strong><small>{seat.id===you?'You':seat.active?'Hand private':'Sitting out'}</small></span><Chips amount={seat.chips}/>
     </li>)}</ul>:v.standings.length>0?<section aria-label="Final chip standings"><ol>{v.standings.map(s=><li key={s.id} data-you={s.id===you||undefined}>
      <span className="poker-seat-number">#{s.rank}</span><span><strong>{name(s.id)}</strong><small>{s.rank===1?'Lead':'Final stack'}</small></span><Chips amount={s.chips}/>
     </li>)}</ol></section>:null}
    <details className="poker-reference"><summary>Hand ranking</summary><ol>{[...pokerCategories].reverse().map(category=><li key={category}>{category}</li>)}</ol></details>
   </aside>
  </div>
  {reveal&&<section className="poker-review" aria-label="Showdown ledger">
   <header><p>{v.phase==='finished'?'Last round':'Round '+v.round} result</p><h3>{showdown}</h3></header>
   <ul>{reveal.rows.map(row=><li key={row.id} data-poker-winner={reveal.winners.includes(row.id)||undefined}>
    <div><strong>{name(row.id)}</strong><small>{row.rank?.label??(row.choice==='fold'?'Folded · hidden':'Sat out')}{row.choice==='ante'?' · ante only':''}</small></div>
    {row.dice&&<PokerExampleDice dice={row.dice} compact/>}
    <span className="poker-award">{row.award>0?'+'+row.award+' '+chipWord(row.award):'—'}</span>
   </li>)}</ul>
  </section>}
 </section>
}
