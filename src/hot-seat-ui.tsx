import {LocalizedText,LocalizedGameGuide,useI18n as useActionI18n} from './i18n'
import {getPlayerLook} from './player-wardrobe'
import {useCallback,useEffect,useLayoutEffect,useRef,useState,type FormEvent} from 'react'
import {ArenaTable,warmTable} from './arena-table'
import {tutorials} from './engine'
import {createHotSeat,hotSeatGames,type HotSeatGame,type LocalFrame} from './hot-seat'
import {MatchInstruments,useBoardFocus} from './match-play'
import {GameFeedbackControls,type useGameFeedback} from './game-feedback'
import {TableBriefing} from './table-briefing'
import './hot-seat.css'
import {MatchRecord} from './match-record'

const games=Object.keys(hotSeatGames) as HotSeatGame[]
const descriptions:Record<HotSeatGame,string>={
 morris:'Form mills and remove rival stones.',
 point:'Build scoring lines in forty placements.',
 blind:'Trade hidden stones, then reveal the winning line.',
 wallGo:'Move and wall off territory. The 25-second timer waits during handoffs.',
}
type LocalMatch=ReturnType<typeof createHotSeat>
type AtTable=Exclude<LocalFrame,{kind:'handoff'}>
function PlayerSeal(){
 return <svg aria-hidden="true" className="hot-seat-seal" width="68" height="48" viewBox="0 0 68 48" fill="none">
  <path d="M8 30h52M49 23l11 7-11 7M19 23l-11 7 11 7M23 38h22v5H23z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
  <circle cx="24" cy="15" r="7" stroke="currentColor" strokeWidth="1.5"/>
  <path d="m44 6 9 9-9 9-9-9z" stroke="currentColor" strokeWidth="1.5"/>
 </svg>
}
function Table({frame,game,onMove,onNext,motionOff}:{frame:AtTable;game:HotSeatGame;onMove:Parameters<typeof ArenaTable>[0]['command'];onNext:()=>void;motionOff:boolean}){
 const {t,gameTitle}=useActionI18n()
 const snap=frame.snapshot
 const done=frame.kind==='result'
 const [reading,read]=useState(false)
 const name=(id:string)=>snap.seats.find(seat=>seat.id===id)?.name??t('Player')
 const focus=useBoardFocus(done?undefined:snap.match,done?snap.match:undefined)
 const rematch={label:t('Rematch'),run:onNext}
 const heading=useRef<HTMLHeadingElement>(null)
 useLayoutEffect(()=>heading.current?.focus({preventScroll:true}),[frame.kind])
 return <section className="room hot-seat-live" data-game={game} data-playing data-live-match={!done||undefined} data-board-focus={focus.focused||undefined} data-layout={game==='blind'?'chamber':undefined}>
  <h2 className={done?'hot-seat-turn':'sr hot-seat-turn-announcement'} tabIndex={-1} ref={heading}>
   {done?(snap.game.winner?t('{name} wins the match',{name:name(snap.game.winner)}):t('Drawn match')):t('{name} to move.',{name:name(snap.you)})}
  </h2>
  {!done&&<MatchInstruments onHelp={()=>read(true)} snap={snap} title={gameTitle(game)} active control={focus}/>}
  {reading&&!done&&<TableBriefing inMatch game={game} seats={snap.seats} caption="" motionOff={motionOff} close={()=>read(false)}/>}
  <div className="room-grid"><ArenaTable snap={snap} active nameOf={name} command={onMove} send={()=>false} practice={false}
   motionOff={motionOff} blindActions={done&&game==='blind'?{next:rematch}:undefined}>
   {done&&game!=='blind'&&<MatchRecord snap={snap} name={name} active onNext={rematch.run}/>}
   {!done&&<details className="match-rules"><summary><LocalizedText source="How to play"/></summary><LocalizedGameGuide game={game}/></details>}
  </ArenaTable></div>
 </section>
}

export function HotSeatPlay({onClose,motionOff,feedback}:{onClose:()=>void;motionOff:boolean;feedback:ReturnType<typeof useGameFeedback>}){
 const {text:_actionText,t,gameTitle}=useActionI18n()
 const [game,setGame]=useState<HotSeatGame>('morris')
 const [names,setNames]=useState<[string,string]>(()=>[t('Player {number}',{number:1}),t('Player {number}',{number:2})])
 const [match,setMatch]=useState<LocalMatch>()
 const [frame,setFrame]=useState<LocalFrame>()
 const [error,setError]=useState<string|null>(null)
 const heading=useRef<HTMLHeadingElement>(null)
 const reveal=useRef<HTMLButtonElement>(null)
 useLayoutEffect(()=>{
  if(frame?.kind==='handoff')reveal.current?.focus({preventScroll:true})
  else if(!frame)heading.current?.focus({preventScroll:true})
  window.scrollTo({top:0,behavior:'instant'})
 },[frame?.kind,frame?.ticket])
 const sync=useCallback(({frame:next,error}:ReturnType<LocalMatch['ready']>)=>{setFrame(next);setError(error)},[])
 useEffect(()=>{
  if(game!=='wallGo'||!match||frame?.kind!=='playing')return
  const timer=setInterval(()=>{const result=match.tick(frame.ticket);if(result)sync(result)},175)
  return ()=>clearInterval(timer)
 },[frame?.kind,frame?.ticket,game,match,sync])
 const choose=(next:HotSeatGame)=>{setGame(next);void warmTable(next)?.catch(()=>{})}
 const start=(event:FormEvent<HTMLFormElement>)=>{
  event.preventDefault()
  try{
   const session=createHotSeat(game,names,undefined,getPlayerLook()??undefined)
   void warmTable(game)?.catch(()=>{})
   setMatch(session);setFrame(session.read());setError(null)
  }catch(problem){setError(problem instanceof Error?problem.message:'Could not start the local match.')}
 }
 const close=()=>{
  if(frame&&frame.kind!=='result'&&!window.confirm(t('Leave this local match? Its moves are not saved.')))return
  onClose()
 }
 return <section className="hot-seat" data-local-state={frame?.kind??'setup'} aria-label={_actionText("Same-device table")}>
  <div className="hot-seat-heading">
   <div className="hot-seat-title"><p className="eyebrow"><LocalizedText source="LOCAL · TWO PLAYERS"/></p>
    <h1 tabIndex={-1} ref={heading}>{frame?gameTitle(game):t('Same-device play')}</h1></div>
   <div className="hot-seat-controls">
    <GameFeedbackControls feedback={feedback}/>
    <button type="button" className="hot-seat-back" aria-label={_actionText("Back to games")} title={_actionText("Back to games")} onClick={close}>
     <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m15 5-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
     <span><LocalizedText source="Back to games"/></span>
    </button>
   </div>
  </div>
  {!frame?<form className="hot-seat-panel hot-seat-form" onSubmit={start}>
   <p><LocalizedText source="Take turns with one screen. No bots, account, or invite code."/></p>
   <fieldset className="hot-seat-options"><legend><LocalizedText source="Choose a table"/></legend>
    {games.map(option=><label key={option}><input name="local-game" type="radio" aria-label={gameTitle(option)} value={option} checked={game===option} onChange={()=>choose(option)}/>
     <span><strong>{gameTitle(option)}</strong><small>{_actionText(descriptions[option])}</small></span>
    </label>)}
   </fieldset>
   <div className="hot-seat-names">{names.map((value,index)=><label key={index}>{t('Player {number} name',{number:index+1})}
    <input maxLength={160} value={value} autoComplete="off" required onChange={event=>{const next=event.currentTarget.value;setNames(index===0?[next,names[1]]:[names[0],next])}}/>
   </label>)}</div>
   <details className="hot-seat-help" key={game}><summary>{t('How to play {game}',{game:gameTitle(game)})}</summary><LocalizedGameGuide game={game}/></details>
   <button className="primary" type="submit"><LocalizedText source="Start local match"/></button>
   <small className="hot-seat-note"><LocalizedText source="Load the site once before taking a saved copy offline."/></small>
  </form>:frame.kind==='handoff'&&match?<section className="hot-seat-panel hot-seat-curtain" aria-label={_actionText("Pass the device")}>
   <PlayerSeal/>
   <p className="eyebrow">{t('HANDOFF · PLAYER {number}',{number:frame.seatNumber})}</p>
   <h2>{t('Pass to {name}',{name:frame.name})}</h2>
   <p><LocalizedText source="The board is hidden. Reveal it when the next player has the device."/></p>
   <button className="primary" ref={reveal} onClick={()=>sync(match.ready(frame.ticket))} type="button"><LocalizedText source="Ready, show board"/></button>
  </section>:match&&frame.kind!=='handoff'?<Table key={frame.ticket} frame={frame} game={game} motionOff={motionOff}
    onMove={move=>sync(match.play(frame.ticket,move))} onNext={()=>sync(match.rematch(frame.ticket))}/>:null}
  {error&&<p className="error" role="alert">{_actionText(error)}</p>}
 </section>
}
