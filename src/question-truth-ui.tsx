import {LocalizedText,useI18n as useActionI18n} from './i18n'
import {useEffect,useState,type ReactNode} from 'react'
import {dealTruth,rankLabel,sortTruthSuits,truthDeck,truthQuestion,truthQueryLabels,truthRank,truthRules,truthSuit,truthSuits,truthSymbols,validTruthLayout,type TruthAction,type TruthEntry,type TruthQuery,type TruthView} from './question-truth'
import {truthDeductions,truthSumPlan} from './question-truth-bot'
import './question-truth.css'

const slots=Array.from({length:truthRules.slots},(_,i)=>i)
const ranks=Array.from({length:13},(_,i)=>i+1)
type EditProps={disabled:boolean;submit:(action:TruthAction)=>void}
type Props={view:TruthView;you:string;name:(id:string)=>string;active:boolean;preview?:boolean;hostNow:number;receivedAt?:number;submit:EditProps['submit']}
const hasRedInk=(suit:number)=>suit===1||suit===2
const cardName=(card:number)=>rankLabel(truthRank(card))+' of '+truthSuits[truthSuit(card)]
function SealIcon({size=20}:{size?:number}){
 return <svg width={size} height={size} viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.45" aria-hidden="true">
  <path d="M5 7h18v15H5zM5 7l9 8.5L23 7M5 22l6-6m12 6-6-6"/><path d="m14 2 2 2-2 2-2-2z"/>
 </svg>
}
function Card({card,back=false}:{card?:number;back?:boolean}){
 const suit=card===undefined?null:truthSuit(card)
 return <span className="qt-card" aria-hidden="true" data-qt-face={card!==undefined?'card':back?'sealed':'empty'} data-red={suit!==null&&hasRedInk(suit)||undefined}>
  {card!==undefined&&suit!==null?<><b>{rankLabel(truthRank(card))}</b><span>{truthSymbols[suit]}</span></>:back?<SealIcon/>:<b>·</b>}
 </span>
}
function CardLine({cards,back=false,label,select,selected}:{cards?:readonly number[];back?:boolean;label:string;select?:(i:number)=>void;selected?:number|null}){
 return <ol className="qt-line" aria-label={label}>{slots.map(i=>{
  const card=cards?.[i], content=<><small aria-hidden="true">{String(i+1).padStart(2,'0')}</small><Card card={card} back={back}/></>
  const name='Slot '+(i+1)+': '+(card!==undefined?cardName(card):back?'sealed':'empty')
  return <li key={i}>{select&&card!==undefined?<button type="button" className="qt-slot" aria-label={name} aria-pressed={i===selected} onClick={()=>select(i)}>{content}</button>:<div aria-label={name} role="img" className="qt-slot">{content}</div>}</li>
 })}</ol>
}
function phaseName(v:TruthView){
 if(v.phase==='setup')return 'Arrange your line'
 if(v.phase==='bid')return 'The sealed auction'
 if(v.phase==='action')return 'Question or Truth'
 return v.end==='solved'?'Case solved':'The vault closes'
}
function Timer({view,active,hostNow,receivedAt,preview}:Pick<Props,'view'|'active'|'hostNow'|'receivedAt'|'preview'>){
 const [mounted]=useState(()=>performance.now())
 const [local,setLocal]=useState(mounted)
 useEffect(()=>{
  if(!active||preview||view.deadline===null)return
  const refresh=()=>setLocal(performance.now())
  refresh()
  const id=window.setInterval(refresh,250)
  return()=>window.clearInterval(id)
 },[active,preview,view.deadline])
 if(view.deadline===null)return null
 const left=Math.max(0,Math.ceil((view.deadline-hostNow-(preview?0:Math.max(0,local-(receivedAt??mounted))))/1000))
 const formatted=String(Math.floor(left/60))+':'+String(left%60).padStart(2,'0')
 return <div className="qt-timer" role="timer" aria-label="Phase time remaining" data-low={left<=10||undefined}><small><LocalizedText source="PHASE CLOCK"/></small><b>{active?formatted:'Paused'}</b></div>
}
function localSample(bound:number){
 const data=new Uint32Array(1),limit=2**32-(2**32%bound)
 do crypto.getRandomValues(data);while(data[0]>=limit)
 return data[0]%bound
}
function Setup({disabled,submit}:EditProps){
 const [cards,setCards]=useState<number[]>([])
 const [suit,setSuit]=useState(0)
 const [selected,setSelected]=useState<number|null>(null)
 const valid=validTruthLayout(cards), full=cards.length===truthRules.slots
 function replace(next:number[]){setCards(next);setSelected(null)}
 function move(by:number){
  if(selected===null||selected+by<0||selected+by>=cards.length)return
  const next=cards.slice();[next[selected],next[selected+by]]=[next[selected+by],next[selected]]
  setCards(next);setSelected(selected+by)
 }
 return <fieldset className="qt-workspace" disabled={disabled}>
  <legend>01 · Your private line</legend>
  <p className="qt-copy">Choose eight cards. Keep each suit in ascending order, with Ace as 1. Different suits can go anywhere.</p>
  <CardLine cards={cards} label="Your draft" selected={selected} select={i=>setSelected(i===selected?null:i)}/>
  {selected!==null&&<div className="qt-flex qt-edit" aria-label="Selected card actions">
   <button type="button" disabled={selected===0} onClick={()=>move(-1)}>← Move left</button>
   <button type="button" disabled={selected===cards.length-1} onClick={()=>move(1)}>Move right →</button>
   <button type="button" onClick={()=>replace(cards.filter((_,i)=>i!==selected))}>Remove card</button>
  </div>}
  <div className="qt-deck">
   <div className="qt-pick-suit" role="group" aria-label="Choose a suit">{truthSuits.map((label,i)=><button key={label} type="button" aria-pressed={suit===i} data-red={hasRedInk(i)||undefined} onClick={()=>setSuit(i)}>
    <span aria-hidden="true">{truthSymbols[i]}</span> {label}</button>)}</div>
   <div className="qt-pick-cards" role="group" aria-label={truthSuits[suit]+' in your deck'}>{truthDeck.slice(suit*13,suit*13+13).map(card=><button key={card} type="button" disabled={full||cards.includes(card)} aria-label={'Add '+cardName(card)} data-red={hasRedInk(suit)||undefined} onClick={()=>{setCards([...cards,card]);setSelected(null)}}>
    {rankLabel(truthRank(card))}
   </button>)}</div>
  </div>
  <div className="qt-setup-footer">
   <div className="qt-flex qt-edit">
    <button type="button" onClick={()=>replace(dealTruth(localSample))}>Draw 8</button>
    <button type="button" disabled={cards.length<2} onClick={()=>replace(sortTruthSuits(cards))}>Sort suits</button>
    <button type="button" disabled={!cards.length} onClick={()=>replace([])}><LocalizedText source="Clear"/></button>
   </div>
   <p aria-live="polite" data-invalid={full&&!valid||undefined}>{full&&!valid?'Sort each suit from low to high.':cards.length+' / 8 selected'}</p>
   <button type="button" className="qt-primary" disabled={!valid} onClick={()=>submit({kind:'layout',cards})}><SealIcon/> Seal my line</button>
  </div>
 </fieldset>
}
function Bid({disabled,submit,tokens}:EditProps&{tokens:number}){
 const {text:_actionText}=useActionI18n()
 const [amount,setAmount]=useState(Math.min(2,tokens))
 return <fieldset className="qt-workspace qt-bid" disabled={disabled}>
  <legend>02 · Lock a private bid</legend>
  <p className="qt-copy">Both bids are spent. Higher bid gets a move; ties go straight to the next auction. You each get +2 before the next bid.</p>
  <div className="qt-flex qt-bid-row">
   <div className="qt-bid-dial">
    <button type="button" aria-label="Decrease bid" disabled={amount===0} onClick={()=>setAmount(amount-1)}>−</button>
    <label className="qt-bid-label"><span>BID</span><input type="number" value={amount} min={0} max={tokens} aria-label={_actionText("Bid amount")} onChange={e=>setAmount(Math.max(0,Math.min(tokens,Math.trunc(Number(e.target.value)||0))))}/></label>
    <button type="button" aria-label="Increase bid" disabled={amount===tokens} onClick={()=>setAmount(amount+1)}>+</button>
   </div>
   <div className="qt-flex qt-edit"><button type="button" onClick={()=>setAmount(0)}>Pass (0)</button><button type="button" onClick={()=>setAmount(tokens)}>Use all ({tokens})</button></div>
   <button type="button" className="qt-primary" onClick={()=>submit({kind:'bid',amount})}><SealIcon/> <LocalizedText source="Seal bid"/></button>
  </div>
 </fieldset>
}
const questionKinds=Object.keys(truthQueryLabels) as TruthQuery['kind'][]
function Questions({disabled,submit}:EditProps){
 const [kind,setKind]=useState<TruthQuery['kind']>('tripleSum')
 const [picked,setPicked]=useState<number[]>([])
 const [suit,setSuit]=useState(0)
 const [rank,setRank]=useState(1)
 const [order,setOrder]=useState<'highest'|'lowest'>('highest')
 const query:TruthQuery=kind==='tripleSum'?{kind,slots:picked}:kind==='suitSum'||kind==='suitPositions'?{kind,suit}:kind==='rankCount'?{kind,rank}:kind==='extremePositions'?{kind,order}:{kind}
 const ordered=picked.slice().sort((a,b)=>a-b)
 return <fieldset className="qt-question" disabled={disabled}>
  <legend className="sr">Ask a question</legend>
  <label className="qt-field-label">Question
   <select value={kind} onChange={e=>setKind(e.target.value as TruthQuery['kind'])}>{questionKinds.map(k=><option key={k} value={k}>{truthQueryLabels[k]}</option>)}</select>
  </label>
  {kind==='tripleSum'&&<div className="qt-slot-select" role="group" aria-label="Pick exactly three slots">
   {slots.map(i=><button type="button" key={i} aria-pressed={picked.includes(i)} disabled={picked.length===3&&!picked.includes(i)} onClick={()=>setPicked(picked.includes(i)?picked.filter(n=>n!==i):[...picked,i])}>{i+1}</button>)}
  </div>}
  {(kind==='suitSum'||kind==='suitPositions')&&<label className="qt-field-label">Suit<select value={suit} onChange={e=>setSuit(Number(e.target.value))}>{truthSuits.map((s,i)=><option key={s} value={i}>{truthSymbols[i]} {s}</option>)}</select></label>}
  {kind==='rankCount'&&<label className="qt-field-label"><LocalizedText source="Rank"/><select value={rank} onChange={e=>setRank(Number(e.target.value))}>{ranks.map(n=><option value={n} key={n}>{rankLabel(n)}</option>)}</select></label>}
  {kind==='extremePositions'&&<label className="qt-field-label">Extreme<select value={order} onChange={e=>setOrder(e.target.value as typeof order)}><option value="highest">Highest rank</option><option value="lowest">Lowest rank</option></select></label>}
  <div className="qt-flex qt-question-footer">
   <small>{kind==='tripleSum'&&picked.length!==3?'Select three different slot numbers.':truthQuestion(kind==='tripleSum'?{kind,slots:ordered}:query)}</small>
   <button type="button" className="qt-primary" disabled={kind==='tripleSum'&&picked.length!==3} onClick={()=>submit({kind:'ask',query})}>Ask question</button>
  </div>
 </fieldset>
}
type Notes=Array<number|null>
function Notepad({notes,setNotes,history,you,guessing,disabled,submit}:{notes:Notes;setNotes:(notes:Notes)=>void;history:TruthEntry[];you:string;guessing:boolean}&EditProps){
 const deduction=truthDeductions(history,you)
 const valid=notes.every((rank):rank is number=>rank!==null)
 const known=deduction.known.filter(val=>val!==undefined).length
 function setRank(i:number,raw:string){setNotes(notes.map((rank,j)=>j===i?(raw===''?null:Number(raw)):rank))}
 return <div className="qt-notes">
  <p className="qt-copy">{guessing?'Enter all eight ranks from left to right. Suits do not count. A wrong call reveals nothing and opens another auction.':'Keep a private theory here. These ranks become your draft if you choose Truth.'}</p>
  <ol className="qt-line qt-rank-select" aria-label={guessing?'Truth rank order':'Private rank notes'}>
   {notes.map((rank,i)=><li key={i}><label><span>Slot {i+1}</span><select aria-label={'Rank in slot '+(i+1)} disabled={disabled} value={rank??''} onChange={e=>setRank(i,e.target.value)}>
    <option value="">?</option>{ranks.map(n=><option key={n} value={n}>{rankLabel(n)}</option>)}
   </select></label></li>)}
  </ol>
  <div className="qt-flex qt-question-footer">
   {deduction.ranks&&<button type="button" disabled={disabled} onClick={()=>setNotes(deduction.ranks!.map((n,i)=>n??notes[i]))}>Copy calculated ranks</button>}
   {guessing&&<button type="button" className="qt-primary" disabled={disabled||!valid} onClick={()=>{if(valid)submit({kind:'guess',ranks:notes})}}>Call Truth</button>}
  </div>
  <details className="qt-strategy"><summary>Sum calculator · {known}/8 clues</summary>
   <p>Ask for these eight triples. The first four totals pin down slots 1–4. The last four reuse slots 1 and 2 to isolate each remaining rank.</p>
   <ul>{truthSumPlan.map((s,i)=><li key={i}><span>{s.map(n=>n+1).join(' + ')}</span><b>{deduction.known[i]??'—'}</b></li>)}</ul>
   <p>Only your own answers count in this calculator.</p>
  </details>
 </div>
}
function Timeline({history,you,name}:{history:TruthEntry[];you:string;name:Props['name']}){
 if(!history.length)return null
 function line(entry:TruthEntry){
  const who=entry.kind==='tie'?'':entry.seat===you?'You':name(entry.seat)
  let label:string,answer:string
  if(entry.kind==='tie'){label='Bids tied';answer='No move'}
  else if(entry.kind==='skip'){label=who+' ran out of action time';answer='Skipped'}
  else if(entry.kind==='truth'){label=who+' called Truth';answer=entry.correct?'Correct':'Incorrect'}
  else {
   label=who+' · '+truthQuestion(entry.query)
   answer=typeof entry.answer==='number'?String(entry.answer):entry.answer.length?'Slots '+entry.answer.join(', '):'No matching slots'
  }
  return <><span className="qt-ledger-num" aria-label={'Auction '+entry.round}>{String(entry.round).padStart(2,'0')}</span><span>{label}</span><strong>{answer}</strong></>
 }
 return <section className="qt-ledger" aria-label="Evidence ledger">
  <div className="qt-latest" aria-live="polite"><small>LATEST EVIDENCE</small><div>{line(history.at(-1)!)}</div></div>
  {history.length>1&&<details><summary>Full evidence ledger ({history.length})</summary><ol>{history.slice().reverse().map(entry=><li key={entry.round}>{line(entry)}</li>)}</ol></details>}
 </section>
}
function ActionDesk({children,mode,setMode}:{children:ReactNode;mode:'ask'|'guess';setMode:(mode:'ask'|'guess')=>void}){
 return <div className="qt-workspace qt-action">
  <div className="qt-desk-heading"><strong>03 · You won the bid</strong>
   <div className="qt-flex qt-modes" role="group" aria-label="Choose action">
    <button type="button" aria-pressed={mode==='ask'} onClick={()=>setMode('ask')}>Question</button>
    <button type="button" aria-pressed={mode==='guess'} onClick={()=>setMode('guess')}>Truth</button>
   </div>
  </div>
  {children}
 </div>
}
export function QuestionTruthBoard({view:v,you,name,active,preview,hostNow,receivedAt,submit}:Props){
 const [notes,setNotes]=useState<Notes>(()=>slots.map(()=>null))
 const [action,setAction]=useState<{step:number;mode:'ask'|'guess'}>({step:-1,mode:'ask'})
 const mode=action.step===v.step?action.mode:'ask'
 const me=v.seats.indexOf(you),rival=v.seats[me===0?1:0],rivalIndex=me===0?1:0
 const myMove=v.phase==='action'&&v.actor===you
 const pStatus=v.phase==='finished'?(v.winner?(v.winner===you?'You':name(v.winner))+' solved the full sequence.':'No correct Truth in 36 auctions. Draw.'):
 v.phase==='setup'?(me<0?'Both players are arranging cards.':v.ready[me]?'Your line is sealed. Waiting for '+name(rival)+'.':'Build a line your rival cannot read.'):
 v.phase==='bid'?(me<0?'Both bids are sealed privately.':v.ownBid===null?'Choose how many fictional tokens to spend.':'Your bid of '+v.ownBid+' is sealed. Waiting for '+name(rival)+'.'):
 myMove?'Ask a factual question, or call the full eight-card order.':name(v.actor!)+' won the right to act.'
 const notepad=(guessing:boolean)=><Notepad notes={notes} setNotes={setNotes} history={v.history} you={you} guessing={guessing} disabled={!active||!!preview} submit={submit}/>
 return <section className="qt-board" aria-label="Question and Truth table" data-qt-phase={v.phase} data-qt-round={v.round}>
  <header className="qt-header">
   <div className="qt-emblem"><SealIcon size={34}/></div>
   <div className="qt-header-intro"><p>{v.phase==='setup'?'THE SEALED VAULT · SETUP':'THE SEALED VAULT · AUCTION '+String(v.round).padStart(2,'0')+' / '+truthRules.rounds}</p><h3>{phaseName(v)}</h3></div>
   <Timer view={v} active={active} hostNow={hostNow} receivedAt={receivedAt} preview={preview}/>
  </header>
  {v.revealed?<div className="qt-reveal">{v.seats.map((s,i)=><div className="qt-chamber" key={s}>
   <p className="qt-chamber-title">{s===you?'Your':name(s)+'’s'} revealed line</p>
   <CardLine cards={v.revealed![i]??[]} label={name(s)+'’s revealed cards'}/>
  </div>)}</div>:<div className="qt-chamber" data-qt-rival>
   <div className="qt-chamber-top"><p className="qt-chamber-title">{name(rival)}’s sealed line</p>
    <span className="qt-rival-status">{v.phase==='setup'?(v.ready[rivalIndex]?'Line locked':'Arranging'):(v.bidLocked[rivalIndex]?'Bid locked':'Bid private')}</span>
   </div>
   <CardLine back={v.ready[rivalIndex]} label="Rival card slots"/>
   {v.phase!=='setup'&&<div className="qt-reserves">
    <span>{me>=0&&<><strong>{v.ownTokens}</strong> fictional tokens in your reserve</>}</span>
    <span data-low={v.warning[rivalIndex]||undefined}><i aria-hidden="true"/>{name(rival)}: {v.warning[rivalIndex]?'5 or fewer tokens':'more than 5 tokens'}</span>
   </div>}
  </div>}
  <p className="qt-status" role="status">{pStatus}</p>
  {v.phase==='setup'&&me>=0&&!v.ready[me]&&<Setup disabled={!active||!!preview} submit={submit}/>}
  {v.phase==='bid'&&me>=0&&v.ownBid===null&&<Bid key={v.step} tokens={v.ownTokens??0} disabled={!active||!!preview} submit={submit}/>}
  {myMove&&<ActionDesk mode={mode} setMode={mode=>setAction({step:v.step,mode})}>
   {mode==='ask'?<Questions key={v.step} disabled={!active||!!preview} submit={submit}/>:notepad(true)}
  </ActionDesk>}
  <Timeline history={v.history} you={you} name={name}/>
  {v.ownCards&&v.phase!=='finished'&&<details className="qt-pocket"><summary>Your sealed line <span><LocalizedText source="Private"/></span></summary><CardLine cards={v.ownCards} label="Your sealed line cards"/></details>}
  {me>=0&&v.phase!=='setup'&&v.phase!=='finished'&&!(myMove&&mode==='guess')&&
   <details className="qt-pocket"><summary>Your deduction pad <span><LocalizedText source="Private"/></span></summary>{notepad(false)}</details>}
  <p className="qt-disclaimer">Episode-inspired fan table · Fictional tokens only</p>
 </section>
}

export function QuestionTruthLesson({step}:{step:number}){
 const example=[0,15,5,40,25,30,50,37]
 return <div className="qt-lesson" aria-hidden="true">
  {step===0?<CardLine cards={example} label="Example ascending ranks within suits"/>:
   step===1?<div className="qt-lesson-seals"><span><SealIcon size={32}/><LocalizedText source="Sealed bid"/></span><b>↔</b><span><SealIcon size={32}/><LocalizedText source="Sealed bid"/></span></div>:
   step===2?<div className="qt-lesson-answer"><span>Slots 1 + 2 + 3</span><strong>10</strong><small>1 + 3 + 6</small></div>:
   <div className="qt-lesson-answer"><span>A · 3 · 6 · 2 · K · 5 · Q · Q</span><strong>✓</strong><small>Exact order</small></div>}
 </div>
}
