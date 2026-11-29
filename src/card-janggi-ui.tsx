import {LocalizedText} from './i18n'
import {useEffect,useRef,useState,type KeyboardEvent} from 'react'
import {formatMatchTime} from './match-limit'
import {janggiCardInfo,janggiCards,janggiCells,janggiFiles,janggiHomes,janggiSquare,type JanggiAction,type JanggiCard,type JanggiSide,type JanggiView} from './card-janggi'
import {JanggiAnimal,JanggiDiagram,JanggiMedallion} from './card-janggi-art'
import './card-janggi.css'

type Props={view:JanggiView;you:string;name:(seat:string)=>string;active:boolean;preview?:boolean;hostNow:number;receivedAt?:number;submit:(a:JanggiAction)=>void}
const sides=[0,1] as const
const house=['Jade','Vermilion'] as const
const explainResult={capture:'The rival great piece was captured.',temple:'The great piece reached the rival home.',resign:'The opposing seat resigned.',limit:'Draw at 100 turns (fan rule).'}
const nameOfCard=(card:JanggiCard)=>janggiCardInfo[card].name

function PhaseClock({view,active,preview,hostNow,receivedAt}:Pick<Props,'view'|'active'|'preview'|'hostNow'|'receivedAt'>){
 const [mount]=useState(()=>performance.now())
 const [now,setNow]=useState(mount)
 useEffect(()=>{
  if(!active||preview||view.deadline===null)return
  const tick=()=>setNow(performance.now())
  tick()
  const t=setInterval(tick,250)
  return()=>clearInterval(t)
 },[active,preview,view.deadline])
 if(view.deadline===null)return null
 const seconds=Math.max(0,Math.ceil((view.deadline-hostNow-(preview?0:Math.max(0,now-(receivedAt??mount))))/1000))
 return <div className="janggi-clock" data-low={seconds<15||undefined} role="timer" aria-label={view.phase==='layout'||view.phase==='reload'?'Layout time remaining':view.phase==='review'?'Time to next round':'Move time remaining'}>
  <small>{view.phase==='layout'||view.phase==='reload'?'LAYOUT':view.phase==='review'?'NEXT ROUND':'MOVE'}</small>
  <strong>{active||preview?formatMatchTime(seconds):'Paused'}</strong>
 </div>
}

function CardBack(){return <svg className="janggi-cardback" viewBox="0 0 28 37" aria-hidden="true" focusable="false"><rect x="1.5" y="1.5" width="25" height="34" rx="3" stroke="currentColor" strokeWidth=".8" fill="none"/><path d="M14 10 22 18.5 14 27 6 18.5zm0 5 4 3.5-4 3.5-4-3.5z" stroke="currentColor" fill="none"/></svg>}

function QueueRack({view,side,label}: {view:JanggiView;side:JanggiSide;label:string}){
 const {face,spent,queueSizes,layout}=view
 const current=face[side]
 const hidden=Math.max(0,queueSizes[side]-spent[side].length-Number(!!current))
 return <div className="janggi-rack" data-janggi-rack={side} data-janggi-face={current??''} data-house={side}>
  <div className="janggi-rack-head"><strong>{label}</strong><small>{layout[side]?'Building order':view.phase==='layout'?'Sealed':current?'Face up':view.phase==='finished'||view.phase==='review'?'Round ended':'Reloading'}</small></div>
  <ol className="janggi-queue-mini" aria-label={label+' public cards'}>
   {spent[side].map(card=><li key={card} className="janggi-used" title={nameOfCard(card)+' used'} aria-label={nameOfCard(card)+' used'}><JanggiAnimal card={card}/></li>)}
   {current&&<li className="janggi-face-mini" title={nameOfCard(current)}><JanggiAnimal card={current}/><span>{nameOfCard(current)}</span></li>}
   {Array.from({length:hidden},(_,i)=><li key={'hidden'+i} className="janggi-hidden" aria-label="Hidden card"><CardBack/></li>)}
  </ol>
 </div>
}

function OrderEditor({count,opening,active,submit}:{count:number;opening:boolean;active:boolean;submit:Props['submit']}){
 const [draft,setDraft]=useState<JanggiCard[]>([])
 const [inspect,setInspect]=useState<JanggiCard>('rat')
 const info=janggiCardInfo[inspect]
 return <section className="janggi-order" aria-label="Private movement cards" data-janggi-layout={count}>
  <div className="janggi-slate-label"><strong>Secret order</strong><span>{draft.length} / {count}</span></div>
  <p>Tap to add cards in order. {opening&&count===4?'Leave any one out for this opening only.':'Tap an occupied slot to remove it.'}</p>
  <div className="janggi-slots" role="group" aria-label="Card order, first to last">
   {Array.from({length:count},(_,i)=>{
    const card=draft[i]
    return card?<button type="button" key={i} className="janggi-slot" disabled={!active} aria-label={'Remove '+nameOfCard(card)+' from slot '+(i+1)}
     onClick={()=>{setDraft(prev=>prev.filter((_,index)=>index!==i));setInspect(card)}}><small>{i+1}</small><JanggiAnimal card={card}/></button>:
     <span className="janggi-slot janggi-vacancy" key={i} aria-label={'Empty slot '+(i+1)}>{i+1}</span>
   })}
  </div>
  <div className="janggi-deck" role="group" aria-label="Choose a movement card">
   {janggiCards.map(card=><button type="button" key={card} aria-label={'Add '+nameOfCard(card)} title={janggiCardInfo[card].move}
    onFocus={()=>setInspect(card)} onPointerEnter={()=>setInspect(card)} disabled={!active} aria-disabled={draft.includes(card)||draft.length>=count||undefined}
    onClick={()=>{setInspect(card);if(!draft.includes(card)&&draft.length<count)setDraft(prev=>[...prev,card])}}>
     <JanggiAnimal card={card}/><span>{nameOfCard(card)}</span>
   </button>)}
  </div>
  <div className="janggi-inspect"><JanggiDiagram card={inspect}/><span><strong>{info.name}</strong><small>{info.move}</small></span></div>
  <div className="janggi-order-action">
   <button type="button" className="janggi-reset" disabled={!active||!draft.length} onClick={()=>setDraft([])}><LocalizedText source="Clear"/></button>
   <button type="button" className="primary" disabled={!active||draft.length!==count}
    onClick={()=>submit({type:'seal',cards:draft})}>Seal card order</button>
  </div>
 </section>
}

function JanggiGrid({v,you,name,active,preview,submit}:{v:JanggiView}&Omit<Props,'view'|'hostNow'|'receivedAt'>){
 const [selection,setSelection]=useState<{step:number;from:number}|null>(null)
 const [focus,setFocus]=useState<number|null>(null)
 const refs=useRef<(HTMLButtonElement|null)[]>([])
 const hasControl=v.controller===you&&(active||preview)
 const selected=selection?.step===v.step?selection.from:null
 const side=v.seats.indexOf(you)
 const cells=Array.from({length:janggiCells},(_,i)=>side===1?janggiCells-i-1:i)
 const sources=new Set(hasControl?v.moves.map(m=>m.from):[])
 const targets=new Set(hasControl?v.moves.filter(m=>m.from===selected).map(m=>m.to):[])
 const defaultFocus=sources.values().next().value??janggiHomes[side===1?1:0]
 const rankRows=Array.from({length:janggiCells/janggiFiles},(_,i)=>cells.slice(i*janggiFiles,(i+1)*janggiFiles))
 function nav(e:KeyboardEvent<HTMLButtonElement>,i:number){
  if(e.altKey||e.ctrlKey||e.metaKey)return
  if(e.key==='Escape'&&selected!==null){e.preventDefault();setSelection(null);refs.current[selected]?.focus();return}
  const next=e.key==='ArrowLeft'&&i%janggiFiles>0?i-1:e.key==='ArrowRight'&&i%janggiFiles<janggiFiles-1?i+1:e.key==='ArrowUp'&&i>=janggiFiles?i-janggiFiles:e.key==='ArrowDown'&&i<janggiCells-janggiFiles?i+janggiFiles:null
  if(next!==null){e.preventDefault();setFocus(cells[next]);refs.current[cells[next]]?.focus()}
 }
 return <div className="janggi-board">
  <div className="janggi-board-caption"><span>5 FILES × 6 RANKS</span><span>囍</span><span>{side<0?'BOARD VIEW':'YOUR HOME NEAR YOU'}</span></div>
  <div className="janggi-grid" aria-label="Card Janggi board" role="group" data-janggi-grid>
   {rankRows.flat().map((n,i)=>{
    const piece=v.board[n],home=janggiHomes.findIndex(cell=>cell===n),move=v.last?.move
    const choose=hasControl&&!preview&&(sources.has(n)||targets.has(n))
    const description=janggiSquare(n)+(piece?', '+name(v.seats[piece.side])+(piece.kind==='king'?' great piece':' guard'):', empty')+
     (home>=0?', '+name(v.seats[home])+' home':'')+(targets.has(n)?', legal destination':'')+(sources.has(n)?', movable piece':'')
    return <button type="button" key={n} ref={node=>{refs.current[n]=node}} className="janggi-cell" data-janggi-cell={janggiSquare(n)} data-square-ink={(Math.floor(n/janggiFiles)+n%janggiFiles)%2} data-home={home>=0?home:undefined}
     data-janggi-moved={move?.to===n||undefined} data-janggi-trail={move?.from===n||undefined}
     data-janggi-source={sources.has(n)||undefined} data-janggi-target={targets.has(n)||undefined} data-capture={targets.has(n)&&!!piece||undefined}
     aria-disabled={!choose} aria-pressed={selected===n} aria-label={description}
     tabIndex={!active||preview||n!==(focus??defaultFocus)?-1:0} onFocus={()=>setFocus(n)} onKeyDown={e=>nav(e,i)}
     onClick={()=>{
      if(!choose)return
      if(targets.has(n)&&selected!==null){submit({type:'move',from:selected,to:n});setSelection(null)}
      else if(sources.has(n))setSelection(selected===n?null:{step:v.step,from:n})
     }}>
     <span className="janggi-coordinate" aria-hidden="true">{janggiSquare(n)}</span>
     {home>=0&&<span className="janggi-temple" aria-hidden="true"><svg viewBox="0 0 28 28" fill="none"><path d="M3 11 14 4l11 7M6 12h16M7 22h14m-11-9v8m8-8v8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg></span>}
     {piece&&<JanggiMedallion kind={piece.kind} side={piece.side}/>}
    </button>
   })}
  </div>
  <div className="janggi-board-key"><span><i className="janggi-key-king">王</i> Great piece</span><span><i>◇</i> Guard</span><span><i>⌂</i> Home square</span></div>
 </div>
}

export function CardJanggiBoard(props:Props){
 const {view:v,you,name,active,preview,submit}=props
 const [confirm,setConfirm]=useState<number|null>(null)
 const side=v.seats[0]===you?0:v.seats[1]===you?1:-1, count=side===-1?null:v.layout[side]
 const layout=v.phase==='layout'||v.phase==='reload'
 const moving=v.phase==='move'||v.phase==='takeover'
 const selfMove=v.controller===you
 const turnCard=v.turn===null?null:v.face[v.turn]
 const instruction=v.phase==='finished'?v.winner?name(v.winner)+' wins the match':'Match drawn':
  v.phase==='review'?v.result?.winner?name(v.result.winner)+' wins the round':'Round drawn':
  count?'Arrange '+count+' animal cards':
  v.phase==='layout'?'Waiting for both seals':
  v.phase==='reload'?'Waiting for '+name(v.seats[v.layout[0]?0:1])+' to reload':
  v.phase==='takeover'?selfMove?'You make the rival’s move':(v.controller?name(v.controller):'Opponent')+' takes the turn':
  selfMove?'Your move':(v.controller?name(v.controller):'Opponent')+' to move'
 const detail=v.result?explainResult[v.result.reason]:
  count?v.phase==='reload'?'Your new first card turns face up before the next move.':'First move: '+name(v.seats[v.starter])+'. The first cards turn over together.':
  layout?v.phase==='reload'?'Their next card is revealed before play resumes.':'Your opponent cannot see the order.':
  v.phase==='takeover'?'Clock expired. The rival chooses a legal move with this side’s card.':
  turnCard?nameOfCard(turnCard)+' · '+janggiCardInfo[turnCard].move+'.':null
 const console=<aside className="janggi-console" aria-label="Card racks and actions">
  {count?<OrderEditor key={v.step} count={count} opening={v.phase==='layout'} active={active&&!preview} submit={submit}/>:null}
  {moving&&turnCard&&<div className="janggi-active-card" data-house={v.turn??undefined}>
   <JanggiDiagram card={turnCard}/><div><small>{selfMove?v.phase==='takeover'?'RIVAL PIECE':'YOUR FACE-UP CARD':'FACE-UP CARD'}</small><strong>{nameOfCard(turnCard)}</strong>
    <span>{janggiCardInfo[turnCard].move}</span></div>
  </div>}
  {selfMove&&!preview&&v.moves.length===0&&<button type="button" className="primary" disabled={!active} onClick={()=>submit({type:'pass'})}>No legal move · skip card</button>}
  <div className="janggi-racks">
   {sides.map(i=><QueueRack key={i} side={i} view={v} label={v.seats[i]===you?'Your public rack':name(v.seats[i])+'’s public rack'}/>)}
  </div>
  {side!==-1&&v.mine&&moving&&<details className="janggi-secret"><summary>Your sealed order</summary><p>{v.mine.map(nameOfCard).join(' › ')}</p></details>}
  {!preview&&side!==-1&&(moving||v.phase==='reload')&&(confirm!==v.step?
   <button className="janggi-resign" type="button" disabled={!active} onClick={()=>setConfirm(v.step)}>Resign this round</button>:
   <div className="janggi-resign-confirm"><button className="janggi-resign" type="button" onClick={()=>setConfirm(null)}>Cancel</button><button className="janggi-resign" type="button" disabled={!active} onClick={()=>{setConfirm(null);submit({type:'resign'})}}>Confirm resignation</button></div>)}
 </aside>
 return <section className="janggi" aria-label="Card Janggi table" data-janggi-phase={v.phase} data-janggi-starter={v.starter} data-janggi-control={selfMove?'self':v.controller?'rival':'none'} data-layout-first={layout||undefined}>
  <header className="janggi-head">
   <div className="janggi-title">
    <span><LocalizedText source="ROUND"/> {v.round} OF 3 · FIRST TO TWO</span>
    <h2 aria-live="polite">{instruction}</h2>{detail&&<p>{detail}</p>}
   </div>
   <PhaseClock {...props}/>
  </header>
  <ul className="janggi-scores" aria-label="Rounds won">
   {sides.map(i=><li key={i} data-house={i}><JanggiMedallion kind="king" side={i}/><span><strong>{name(v.seats[i])}</strong><small>{house[i]}</small></span><b>{v.score[i]}</b></li>)}
  </ul>
  <div className="janggi-field">
   {layout&&console}
   <JanggiGrid v={v} you={you} name={name} active={active} preview={preview} submit={submit}/>
   {!layout&&console}
  </div>
  <div className="janggi-footer">
   <p data-janggi-history>{v.last?name(v.seats[v.last.side])+' · '+nameOfCard(v.last.card)+(v.last.move?' '+janggiSquare(v.last.move.from)+' → '+janggiSquare(v.last.move.to):' · skipped')+(v.last.taken?' · captured '+(v.last.taken==='king'?'great piece':'guard'):'')+(v.last.forced?' · rival chose':''):'Capture the rival great piece or move yours to the rival home.'}</p>
   <small>FAN RECREATION · EPISODE 14</small>
  </div>
 </section>
}
