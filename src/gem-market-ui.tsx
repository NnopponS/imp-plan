import {LocalizedText,useI18n as useActionI18n} from './i18n'
import {useEffect,useState} from 'react'
import {gemKinds,gemRules,type GemAction,type GemMarketView} from './gem-market'
import {GemCard,gemCardLabel} from './gem-market-art'
import './gem-market.css'

type Props={view:GemMarketView;you:string;name:(seat:string)=>string;active?:boolean;preview?:boolean;hostNow?:number;receivedAt?:number;submit:(action:GemAction)=>void}
const signed=(n:number)=>(n>0?'+':'')+String(n).replace('-','−')
function Clock({deadline,hostNow,receivedAt,preview}:{deadline:number;hostNow:number;receivedAt:number;preview?:boolean}){
 const [now,setNow]=useState(()=>performance.now())
 useEffect(()=>{if(preview)return;setNow(performance.now());const handle=setInterval(()=>setNow(performance.now()),250);return ()=>clearInterval(handle)},[deadline,preview,hostNow])
 const sec=Math.max(0,Math.ceil((deadline-hostNow-(preview?0:Math.max(0,now-receivedAt)))/1000))
 return <time className="gem-clock" aria-label={sec+' seconds left'}>{Math.floor(sec/60)}:{String(sec%60).padStart(2,'0')}</time>
}
export function GemMarketBoard({view:v,you,name,active=true,preview,hostNow=0,receivedAt=0,submit}:Props){
 const {text:_actionText}=useActionI18n()
 const n=v.seats.length,m=v.mine,self=v.seats.indexOf(you),buy=[n,n+1,n+2],live=active&&!preview
 const [choice,setChoice]=useState<{step:number;slot:number;mode:'swap'|'peek'}|null>(null)
 const [peekStep,setPeekStep]=useState(-1)
 const [bid,setBid]=useState(1)
 const isAuction=v.phase==='auction',isBriefing=v.phase==='briefing',isTrade=v.phase==='trade'
 const isPeek=peekStep===v.step&&m?.canPeek
 const selected=choice?.step===v.step&&choice.mode===(isPeek?'peek':'swap')?choice.slot:null
 const slotName=(slot:number)=>slot<n?name(v.seats[slot]):slot===n+3?'Discard':'Buyer '+(slot-n+1)
 const swapTargets=m?.targets??[]
 const isLegal=(slot:number)=>live&&(isPeek?slot>=n:swapTargets.includes(slot))
 const cardAt=(slot:number)=>v.reveal?.table[slot]??(slot===self?m?.card??null:m?.known[slot]??null)
 const slotButton=(slot:number)=> <button key={slot} type="button" className="gem-slot" aria-label={slotName(slot)} aria-description={cardAt(slot)===null?'Face-down card':gemCardLabel(cardAt(slot)!)+(!v.reveal?' (tracked)':'')} aria-pressed={selected===slot} disabled={!isLegal(slot)} onClick={()=>setChoice({step:v.step,slot,mode:isPeek?'peek':'swap'})}>
   <span>{slotName(slot)}</span><GemCard id={cardAt(slot)} known={!v.reveal&&cardAt(slot)!==null}/>
  </button>
 const canConfirm=selected!==null&&isLegal(selected)
 const heading=v.phase==='finished'?'Final valuation':v.phase==='review'?'Settle the buyer’s tray':isAuction?'Bid for first exchange':isBriefing?'Inspect your sealed card':v.turn===you?'Choose a card to swap':name(v.turn!)+' is exchanging'
 return <div className="gem-table" role="region" aria-label="Gem Black Market table" data-gem-stage={v.phase} data-gem-round={v.round}>
  <header className="gem-top">
   <span className="gem-kicker">Gem Black Market <i>·</i> {isAuction?'Opening auction':'Round '+v.round+' / '+gemRules.rounds}</span>
   <h2>{heading}</h2>
   {v.deadline!==null&&<Clock deadline={v.deadline} hostNow={hostNow} receivedAt={receivedAt} preview={preview}/>}
   {isTrade&&<span className="gem-pass" data-direction={v.pass===2?'reverse':'forward'}>{v.pass===1?'Forward pass →':'← Reverse pass'}</span>}
  </header>

  {v.final&&<section className="gem-fin" aria-label={_actionText("Final standings")}>
   <h3>{name(v.final[0].seat)} wins</h3>
   <p>Personal total × secret friend’s total. Ties favor higher personal totals, then the earlier final reverse-pass turn.</p>
   <ol>{v.final.map((r,i)=><li key={r.seat}><b>{i+1}</b><span><strong>{name(r.seat)}</strong><small>{signed(r.ownScore)} × ({signed(r.buddyScore)}) with {name(r.buddy)} · {r.award} reward {r.award===1?'Piece':'Pieces'}</small></span><output>{signed(r.total)}</output></li>)}</ol>
  </section>}

  <div className="gem-desk">
   <div className="gem-field">
    <section className="gem-market" aria-label="Market cards">
     <div className="gem-cabinet-title"><span>01</span><h3>Buyer’s tray</h3><span>03</span></div>
     <div className="gem-slots">{buy.map(slotButton)}<div className="gem-discard">{slotButton(n+3)}</div></div>
     <p>{v.reveal?gemKinds.flatMap(kind=>v.reveal?.buyerCounts[kind]?[kind+' ×'+v.reveal.buyerCounts[kind]]:[]).join(' · ')||'No buyer gems this round.':'Three cards determine demand. The discard never scores.'}</p>
    </section>
    <section className="gem-ring" aria-label="Seat order">
     <div className="gem-cabinet-title"><span>{isAuction?'BASE':'PASS '+v.pass}</span><h3>Exchange order</h3><span>{n} seats</span></div>
     <ol>{v.order.map((seat,i)=>{
      const slot=v.seats.indexOf(seat)
      return <li key={seat} data-acting={v.turn===seat||undefined} data-self={seat===you||undefined}>
       <button type="button" aria-label={'Exchange with '+name(seat)} aria-description={cardAt(slot)===null?'Face-down card':gemCardLabel(cardAt(slot)!)+(!v.reveal?' (tracked)':'')} aria-pressed={selected===slot} disabled={!isLegal(slot)} onClick={()=>setChoice({step:v.step,slot,mode:'swap'})}>
        <span className="gem-seat-order">{i+1}</span><GemCard id={cardAt(slot)} known={!v.reveal&&slot!==self&&cardAt(slot)!==null}/>
        <span className="gem-seat-name"><b>{name(seat)}</b><small>{seat===you?'You':v.turn===seat?'Acting':cardAt(slot)!==null?gemCardLabel(cardAt(slot)!):v.leader===seat?'Round starter':isAuction&&v.eligible.includes(seat)?'Eligible':' '}</small></span><span className="gem-seat-score">{signed(v.scores[slot])}</span>
       </button>
      </li>
     })}</ol>
    </section>
   </div>

   {m&&!v.final&&<section className="gem-till" aria-label="Your private station">
    <div className="gem-cabinet-title"><span>✦</span><h3>Private station</h3><span>✦</span></div>
    <div className="gem-pocket"><GemCard id={m.card}/><div><b>{m.card===null?'Your card is sealed':gemCardLabel(m.card)}</b><small>{m.pieces} {m.pieces===1?'Piece':'Pieces'} left{m.bonus?' · '+signed(m.bonus)+' bomb credit':''}</small></div></div>
    <p className="gem-link">Your total counts toward <b>{name(m.helps)}</b>’s final result. The dealer does not name whose total counts toward yours.{n===3&&' With three seats, you can infer that link.'}</p>
    {isAuction?<div className="gem-actions">
     <p>{v.sealed}/{v.eligible.length} sealed{v.flight>1?' · Tie auction '+v.flight+' / '+gemRules.bidFlights:''}</p>
     {m.canBid&&live?<><div className="gem-bid" role="group" aria-label="Bid Pieces">{Array.from({length:m.pieces+1},(_,i)=><button type="button" key={i} aria-pressed={bid===i} aria-label={'Bid '+i} onClick={()=>setBid(i)}>{i}</button>)}</div>
      <button type="button" className="gem-primary" onClick={()=>submit({type:'bid',amount:bid})}>Seal {bid} {bid===1?'Piece':'Pieces'}</button></>:<p>{m.bid!==null?'Your bid: '+m.bid+' (sealed)':'Waiting for eligible bidders.'}</p>}
     <small>Only the winner pays and opens both the first and last swaps.</small>
    </div>:<>
     {v.auctionReceipt&&v.round===1&&isBriefing&&<p className="gem-auction-note">{name(v.auctionReceipt.seat)} paid {v.auctionReceipt.bid} {v.auctionReceipt.bid===1?'Piece':'Pieces'} and opens{v.auctionReceipt.priority?' by lottery priority':''}.</p>}
     {(isBriefing||isTrade)&&<div className="gem-actions">
      {isBriefing&&<p>{v.inspected}/{n} ready. Check your card before play.</p>}
      {isTrade&&m.targets.length===n-1&&<p className="gem-warning">Bomb in hand. Swap with another seat, not the market.</p>}
      {isTrade&&!m.targets.length&&<p>Watch the swaps. Your card opens on your turn.</p>}
      {m.canPeek&&live&&<button type="button" className="gem-alternate" aria-pressed={!!isPeek} onClick={()=>{setChoice(null);setPeekStep(isPeek?-1:v.step)}}>{isPeek?'Cancel peek':'Private peek · 1 Piece'}</button>}
      {isPeek&&<small>Choose a buyer card or discard to inspect once this match.</small>}
      {isBriefing&&!isPeek&&<button type="button" className="gem-primary" disabled={!m.canInspect||!live} onClick={()=>submit({type:'inspect'})}>{m.canInspect?'Ready to exchange':'Ready · waiting'}</button>}
      {(isPeek||isTrade&&m.targets.length>0)&&<button type="button" className="gem-primary" disabled={!canConfirm} onClick={()=>{
       if(!canConfirm||selected===null)return
       submit({type:isPeek?'peek':'swap',slot:selected});setChoice(null);if(isPeek)setPeekStep(-1)
      }}>{isPeek?'Peek at':'Swap with'} {canConfirm&&selected!==null?slotName(selected):'a selected card'}</button>}
      {m.peek&&<small className="gem-receipt">Private peek · Round {m.peek.round} · {slotName(m.peek.slot)} was {gemCardLabel(m.peek.card)}.</small>}
      {m.receipt&&<small className="gem-receipt">You took {gemCardLabel(m.receipt.card)} from {slotName(m.receipt.slot)}.</small>}
     </div>}
    </>}
   </section>}
  </div>

  {v.reveal&&<section className="gem-round-ledger" aria-label="Round ledger">
   <h3><LocalizedText source="Round"/> {v.round} ledger</h3>
   <p>{v.phase==='finished'?'All three rounds are complete.':'The next round opens with '+name(v.seats[v.reveal.nextLeader])+'.'}</p>
   <ul>{v.reveal.lines.map(row=><li key={row.seat}><b>{name(row.seat)}</b><span>{gemCardLabel(row.card)} · {row.matches?'×'+row.matches+' buyers':row.sale<0?'bomb debit':'no demand'}{row.bonus?' · +'+row.bonus+' from taken bombs':''}{row.diamondPiece?' · +1 Piece':''}</span><output>{signed(row.delta)}</output></li>)}</ul>
  </section>}
  {!!v.swaps.length&&<details className="gem-log"><summary>Public swap ledger · {v.swaps.length} recorded</summary><ol>{v.swaps.slice().reverse().map((move,i)=><li key={i}>{move.pass===1?'Forward':'Reverse'} · <b>{name(move.seat)}</b> ↔ {slotName(move.slot)}{move.automatic?' (clock)':''}</li>)}</ol></details>}
  <footer className="gem-rules-note">Episode-informed fan table. Fictional Pieces only. Equal wallets, a room clock, sealed reserve below nine seats.</footer>
 </div>
}
