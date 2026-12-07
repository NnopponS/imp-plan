import {LocalizedText,useI18n as useActionI18n} from './i18n'
import {useEffect,useId,useState,type CSSProperties} from 'react'
import {marketCashAfter,marketClueCost,marketFamilies,marketFamilyRound,marketOrderLimit,marketRounds,marketRuleRound,marketRules,marketStocks,type MarketAction,type MarketView} from './mystery-market'
import './mystery-market.css'

const emblemPaths=[
 'm12 2 9 10-9 10L3 12Zm0 0v20M3 12h18',
 'M4 5h16v14H4zM8 9h8M8 13h8M8 17h8',
 'M4 5h16L16 9H8zM8 9v9m8-9v9M4 18h16',
 'M4 4h16v16H4zM4 4l16 16M20 4 4 20M4 12h16',
 'M5 6h14v12H5zM8 5h8M8 18v3m8-3v3M8 10h8m-8 4h8',
]
const colors=['#387268','#916034','#7c4c56','#635f91','#32657c']
const sign=(n:number)=>n>0?'+'+n:n<0?'−'+String(-n):'0'
const blankTicket=()=>marketStocks.map(()=>0)
function Seal({stock}:{stock:number}){
 return <span className="mk-seal" style={{'--mk-seal':colors[stock]} as CSSProperties}><svg aria-hidden="true" viewBox="0 0 24 24"><path d={emblemPaths[stock]}/></svg><b>{marketStocks[stock].code}</b></span>
}
function TapeLine({values}:{values:readonly number[]}){
 const points=values.map((p,i)=>[3+i*11,36-p])
 const xy=points.at(-1)!
 return <svg className="mk-spark" viewBox="0 0 95 38" aria-hidden="true"><path className="mk-spark-grid" d="M3 6h88M3 18h88M3 30h88"/>
 <polyline points={points.map(p=>p.join(',')).join(' ')}/><circle cx={xy[0]} cy={xy[1]} r="2.2"/></svg>
}
function Ticks({round}:{round:number}){
 return <ol className="mk-rounds" aria-label="Eight market rounds">{Array.from({length:marketRounds},(_,i)=><li key={i} aria-current={i+1===round?'step':undefined} data-past={i+1<round||undefined}>{i+1}</li>)}</ol>
}
function Tape({ticks,title}:{ticks:MarketView['history'];title:string}){
 return <table className="mk-tape" aria-label={title}><thead><tr><th scope="col">Tick</th><th scope="col">Sig.</th>{marketStocks.map(s=><th key={s.code} scope="col" title={s.name}>{s.code}</th>)}</tr></thead><tbody>
 {ticks.map(t=><tr key={t.round}><th scope="row">{t.round<=0?'S'+(t.round+3):'R'+t.round}</th><td title={'Previous signal '+sign(t.previousIndicator)}>{sign(t.indicator)}</td>
 {marketStocks.map((s,i)=><td key={s.code} aria-label={s.name+': '+t.open[i]+' to '+t.close[i]+', net '+sign(t.net[i])}><strong>{t.close[i]}</strong><small>{sign(t.net[i])}</small></td>)}</tr>)}</tbody></table>
}
type Props={view:MarketView;you:string;name:(seat:string)=>string;hostNow:number;receivedAt?:number;active:boolean;preview?:boolean;send:(action:MarketAction)=>void}
export function MysteryMarketBoard({view:v,you,name,hostNow,receivedAt,active,preview,send}:Props){
 const {text:_actionText,t,locale}=useActionI18n()
 const quote=(n:number)=>locale==='en'&&n===1?'1 chip':t('{count} chips',{count:n})
 const [editStock,setEditStock]=useState(0)
 const [ticket,setTicket]=useState(blankTicket)
 const [selected,setSelected]=useState(0)
 const stockId=useId()
 const [confirmClue,setConfirmClue]=useState(false)
 const [seconds,setSeconds]=useState(()=>v.deadline===null?0:Math.ceil(Math.max(0,v.deadline-hostNow)/1000))
 useEffect(()=>{
  if(v.deadline===null||preview)return
  const at=receivedAt??performance.now(),remaining=v.deadline-hostNow
  const draw=()=>setSeconds(Math.ceil(Math.max(0,remaining-(performance.now()-at))/1000))
  draw()
  const timer=window.setInterval(draw,150)
  return ()=>window.clearInterval(timer)
 },[v.deadline,hostNow,receivedAt,preview])
 const mine=v.mine,review=v.phase==='review',done=v.phase==='done',display=v.history.at(-1)
 const writable=active&&!preview&&seconds>0&&v.phase==='trade'&&!!mine&&mine.orders===null
 const order=mine?.orders??ticket
 const cash=mine?marketCashAfter(mine,v.prices,ticket):null
 const draftChanged=ticket.some(Boolean)
 const clueAvailable=writable&&mine!.clue===null&&mine!.cash>=marketClueCost&&v.round<marketRuleRound
 const canClue=v.phase==='trade'&&!!mine&&!mine.clue&&v.round<marketRuleRound
 const phaseLabel=done?'Final ledger':review?'Market cleared':'Orders open'
 const handle=(i:number,delta:number)=>setTicket(prev=>prev.map((n,j)=>i===j?Math.max(-Math.min(marketOrderLimit,mine?.holdings[i]??0),Math.min(marketOrderLimit,n+delta)):n))
 return <section className="mk-board" aria-label="Mystery Stock Market table" data-market-phase={v.phase}>
  <header className="mk-mast">
   <div><p>THE EXCHANGE <span> / S3·06</span></p><h3>{_actionText(phaseLabel)}</h3></div>
   <div className="mk-clock"><small><LocalizedText source="ROUND"/> {v.round} {locale==='en'?'OF':'/'} {marketRounds}</small><Ticks round={v.round}/>
   {!done&&!preview&&<span role="timer" aria-label={seconds+' seconds to '+(review?'next phase':'seal orders')}>{seconds}<small>s</small></span>}</div>
  </header>
  <div className="mk-signal" aria-label="Public market signal"><span>{t('Public signal')} <strong>{sign(v.indicator)}</strong></span><span>{t('Previous signal')} <b>{sign(v.previousIndicator)}</b></span><span>{_actionText(v.round>=marketRuleRound?'All rules public':v.round>=marketFamilyRound?'Rule families public':'Rule families open at round 4')}</span></div>
  <div className="mk-work">
   <section className="mk-quotes" aria-label={review?'Public clearing ledger':'Market quotes'}>
    <header className="mk-title-row"><h4>{_actionText(done?'Closing quotes':review?'Clearing ledger':'Listed stocks')}</h4><small>{_actionText(review?'Open → close':'Price in chips')}</small></header>
    {writable&&<p className="mk-order-hint">{t('Choose a stock, then set its order.')}</p>}
    <ul className="mk-stock-list" role="list">
    {marketStocks.map((s,i)=>{
     const quotes=[10,...v.history.map(t=>t.close[i])]
     const disclosure=v.disclosures[i]
     const quantity=mine?.holdings[i]??0
     const delta=display?display.close[i]-display.open[i]:0
     const rule=disclosure.rule?marketRules[disclosure.rule].title:disclosure.family?marketFamilies[disclosure.family]:null
     const identity=<><Seal stock={i}/><span className="mk-name"><strong>{s.name}</strong>{rule&&<small>{rule}</small>}</span></>
     return <li className="mk-stock" key={s.code} data-editing={writable&&editStock===i||undefined}>
      {writable?<button type="button" className="mk-listed mk-pick" aria-pressed={editStock===i} aria-label={t('Edit order for {stock}',{stock:s.name})} onClick={()=>setEditStock(i)}>{identity}</button>:<div className="mk-listed">{identity}</div>}
      <div className="mk-quote"><TapeLine values={quotes}/><strong data-stock-price={s.code}>{review&&display?<><small>{display.open[i]} → </small>{v.prices[i]}</>:v.prices[i]}</strong>
       {review&&display?<small title="Aggregate net buys minus sells">Net {sign(display.net[i])}</small>:display?<small className="mk-price-delta" data-down={delta<0||undefined}>{sign(delta)}</small>:null}</div>
      {mine&&<div className="mk-trade">
       <small data-holding={s.code}>{t('{count} owned',{count:quantity})}</small>
       {done?null:review?<strong data-filled={s.code}>{order[i]?sign(order[i])+' filled':'No fill'}</strong>:
       mine.orders!==null?<strong>{order[i]?sign(order[i])+' sealed':'—'}</strong>:
       (!writable||editStock!==i)?<output className="mk-inactive-order" aria-label={s.code+' draft shares'}>{order[i]?t('Order')+' '+sign(order[i]):'—'}</output>:
       <div className="mk-stepper" role="group" aria-label={s.name+' order'}>
        <button type="button" aria-label={t('Sell one {code}',{code:s.code})} title="Decrease order by one" disabled={!writable||ticket[i]<=-Math.min(marketOrderLimit,quantity)} onClick={()=>handle(i,-1)}>−</button>
        <output aria-label={s.code+' draft shares'}>{sign(ticket[i])}</output>
        <button type="button" aria-label={t('Buy one {code}',{code:s.code})} title="Increase order by one" disabled={!writable||ticket[i]>=marketOrderLimit} onClick={()=>handle(i,1)}>+</button>
       </div>}
      </div>}
     </li>
    })}</ul>
   </section>
   <aside className="mk-wallet" aria-label={done?'Final standings area':'Your private portfolio'}>
    <header className="mk-title-row"><h4>{_actionText(done?'Final standings':'Private portfolio')}</h4><small>{done?'NET WORTH':t('Only you')}</small></header>
    {mine&&<dl className="mk-stats"><div><dt><LocalizedText source="Cash"/></dt><dd>{mine.cash}</dd></div><div><dt>{_actionText(done?'Final value':'Market value')}</dt><dd>{mine.worth}</dd></div></dl>}
    {done&&v.results&&<ol className="mk-standings" role="list" aria-label={_actionText("Final standings")}>{v.results.map(r=><li key={r.seat}><b>#{r.rank}</b><span>{name(r.seat)}{r.seat===you?' (you)':''}</span><strong>{quote(r.worth)}</strong></li>)}</ol>}
    {!done&&<p className="mk-status" role="status">{_actionText(preview?'Read-only sample exchange.':!active?'Connection paused. The room clock is still running.':review?(mine?.orders===null?'No ticket was sealed. Nothing traded.':'Tickets settled at opening prices. Closing quotes now value your holdings.'):
     !mine?'Watching the exchange.':mine.orders!==null?'Ticket sealed. Waiting for the market to clear.':seconds===0?'The order window has ended.':'Review your quantities, then seal the ticket.')}</p>}
    {writable&&mine&&<div className="mk-ticket">
     <div><span>{t('Cash after fills')}</span><strong aria-live="polite">{cash===null?t('Over budget'):quote(cash)}</strong></div>
     <button type="button" className="mk-primary" disabled={cash===null} onClick={()=>send({kind:'lock',orders:[...ticket]})}>{_actionText(draftChanged?'Seal ticket':'Seal no trade')}</button>
     {draftChanged&&<button type="button" onClick={()=>setTicket(blankTicket())}><LocalizedText source="Clear draft"/></button>}
     <small>Sales fund buys. Tickets stay private. When the market clears, other seats see only aggregate flow.</small>
    </div>}
    {mine?.clue&&<div className="mk-dossier" aria-label={_actionText("Private dossier")}><small>PRIVATE DOSSIER · {marketStocks[mine.clue.stock].code}</small><strong>{marketRules[mine.clue.rule].title}</strong><p>{marketRules[mine.clue.rule].detail}</p></div>}
    {canClue&&!preview&&<details className="mk-dossier" open={confirmClue} onToggle={e=>setConfirmClue(e.currentTarget.open)}>
     <summary><LocalizedText source="Private dossier"/> <b>{marketClueCost} chips</b></summary>
     <p>Once per match, before round {marketRuleRound}, learn the exact rule for one stock.</p>
     <div className="mk-dossier-stock"><label htmlFor={stockId}>Stock</label><select id={stockId} value={selected} onChange={e=>setSelected(Number(e.target.value))} disabled={!clueAvailable}>{marketStocks.map((s,i)=><option key={s.code} value={i}>{s.code} · {s.name}</option>)}</select></div>
     <button type="button" disabled={!clueAvailable} onClick={()=>send({kind:'clue',stock:selected})}><LocalizedText source="Buy dossier"/></button>
    </details>}
   </aside>
  </div>
  <div className="mk-reference">
   <details><summary>{t('Market tape')} <small>Sample + {v.history.length} live {v.history.length===1?'round':'rounds'}</small></summary>
    <p>The sample uses the same pricing rules; live prices reset to 10. Each cell shows closing price and signed net buys minus sells. The lower number is not the price move.</p>
    {v.history.length>0&&<Tape ticks={v.history} title="Live market tape"/>}<Tape ticks={v.sample} title="Three-step sample tape"/>
   </details>
   <details><summary><LocalizedText source="Rule notebook"/> <small>{Object.keys(marketRules).length} possibilities</small></summary>
    <p>There’s one stock from each family. The table names the family in round {marketFamilyRound} and gives the exact rule in round {marketRuleRound}. Prices stay between 1 and 30.</p>
    <dl className="mk-rulebook">{Object.entries(marketRules).map(([id,r])=><div key={id}><dt>{r.title} <small>{marketFamilies[r.family]}</small></dt><dd>{r.detail}</dd></div>)}</dl>
   </details>
  </div>
  <footer>Fictional chips, listings and prices. Nothing has real-world value.</footer>
 </section>
}

const examples=[
 'Five fictional listings start at ten chips; the sample tape shows one stock rose from ten to twelve.',
 'A sealed ticket buys three shares at ten chips each, leaving seventy chips.',
 'After clearing, the price moves from ten to twelve; three shares are worth thirty-six chips.',
 'The final ledger adds seventy cash to thirty-six in holdings for one hundred six chips.',
]
export function MysteryMarketLesson({step}:{step:number}){
 return <svg className="mk-lesson" viewBox="0 0 360 184" role="img" aria-label={examples[step]}>
  <rect width="360" height="184" rx="9" fill="#13292c"/><path d="M9 9h342v166H9zM15 15h330v154H15z" fill="none" stroke="#746549"/>
  <g key={step} className="mk-lesson-content">
   {step===0&&<><text x="26" y="41">THE SAMPLE TAPE</text><path d="M29 130h300M29 102h300M29 72h300" stroke="#446566"/>
    <path className="mk-lesson-line" pathLength="1" d="M40 131 110 111 180 94 250 103 320 63" fill="none" stroke="#e3a75e" strokeWidth="3"/>
    <circle cx="320" cy="63" r="5" fill="#f9d899"/><text x="29" y="153">10 CHIPS</text><text x="249" y="49">12 CHIPS</text></>}
   {step===1&&<><rect x="37" y="42" width="286" height="105" rx="5" fill="#eadbbe"/><path d="M37 63h286m-286 56h286" stroke="#ae9063" strokeDasharray="3 5"/>
    <text x="55" y="56" className="mk-lesson-ink">PRIVATE BUY TICKET</text><text x="55" y="96" className="mk-lesson-ink mk-lesson-value">3 × 10 = 30</text>
    <text x="55" y="135" className="mk-lesson-ink">CASH AFTER FILL: 70</text><g className="mk-lesson-stamp"><circle cx="282" cy="93" r="18" fill="#893b43"/><path d="m274 93 5 5 10-10" fill="none" stroke="#faf0cc" strokeWidth="2"/></g></>}
   {step===2&&<><text x="27" y="43">CLEAR AT THE OPENING QUOTE</text><rect x="35" y="60" width="101" height="63" rx="4" fill="#eee0c2"/><rect x="224" y="60" width="101" height="63" rx="4" fill="#a8d1bf"/>
    <text x="85" y="101" textAnchor="middle" className="mk-lesson-ink mk-lesson-value">10</text><text x="274" y="101" textAnchor="middle" className="mk-lesson-ink mk-lesson-value">12</text>
    <path className="mk-lesson-line" pathLength="1" d="M151 92h58m-11-9 11 9-11 9" fill="none" stroke="#d7a964" strokeWidth="3"/>
    <text x="36" y="149">PAID 10 PER SHARE</text><text x="228" y="149">3 SHARES = 36</text></>}
   {step===3&&<><text x="31" y="43">NET WORTH AT THE LAST PRICE</text><rect x="30" y="59" width="300" height="86" rx="5" fill="#eaddbd"/><path d="M30 101h300" stroke="#a58c60"/>
    <text x="48" y="86" className="mk-lesson-ink">CASH 70 + SHARES 36</text><text x="48" y="129" className="mk-lesson-ink mk-lesson-value">106 CHIPS</text><path d="m282 121 6 6 13-15" fill="none" stroke="#387268" strokeWidth="4"/></>}
  </g>
 </svg>
}
