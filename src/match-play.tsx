import {LocalizedText,useI18n as useActionI18n} from './i18n'
import {useCallback,useEffect,useLayoutEffect,useRef,useState} from 'react'
import {isDuel,type GameView} from './engine'
import type {Seat,Snapshot} from './room'
import {SeatFigure} from './seat-figure'
import './match-play.css'

type ActiveSnapshot=Snapshot&{game:GameView}
function actingSeat(game:GameView):string|null{
 if(game.done)return null
 if(game.prisonPuzzle)return game.prisonPuzzle.actor
 if(game.sniperHoldem)return game.sniperHoldem.actor
 if(game.eitherOr)return game.eitherOr.phase==='nominate'?game.eitherOr.nominee:['draft','grass','markers'].includes(game.eitherOr.phase)?game.eitherOr.actor:game.eitherOr.buzzer
 if(game.rulesRace)return game.rulesRace.actor
 if(game.questionTruth)return game.questionTruth.actor
 if(game.hiddenWell)return game.hiddenWell.actor
 if(game.hitStay)return game.hitStay.turn
 if(game.doubtBet)return game.doubtBet.turn
 if(game.equationHighLow)return game.equationHighLow.turn
 if(game.bigSmall)return game.bigSmall.phase==='seal'?game.bigSmall.duelist:game.bigSmall.phase==='predict'?game.bigSmall.bettor:null
 if(game.cardJanggi)return game.cardJanggi.controller
 if(game.colorLink)return game.colorLink.actor
 if(game.wallGo2)return game.wallGo2.turn
 if(game.heavy13)return game.heavy13.currentSeat
 if(game.threeRow)return game.threeRow.turn
 if(game.unknown)return game.unknown.turn
 if(game.piggyBank)return game.piggyBank.phase==='doubt'||game.piggyBank.actor===null?null:game.seats[game.piggyBank.actor]??null
 if(game.equationTower)return game.equationTower.phase==='build'?game.equationTower.builder:null
 if(game.hiddenWord)return game.hiddenWord.phase==='clue'?game.hiddenWord.setter:null
 if(game.fragments)return game.fragments.question?game.turn:null
 if(game.grass)return game.grass.phase==='draft'?game.turn:null
 return isDuel(game.game)||game.mancala||game.piece||game.coopPuzzle||game.scale||game.tower?game.turn:null
}

export function useBoardFocus(match:string|undefined,finishedMatch:string|undefined){
 const [chosen,setChosen]=useState<string>()
 const button=useRef<HTMLButtonElement>(null)
 const handoff=useRef(false)
 const bindButton=useCallback((node:HTMLButtonElement|null)=>{
  // The detach callback runs before React removes the currently focused node.
  if(!node&&button.current)handoff.current=document.activeElement===button.current
  button.current=node
 },[])
 useLayoutEffect(()=>{
  const wasOnToggle=handoff.current
  handoff.current=false
  if(finishedMatch&&wasOnToggle&&document.activeElement===document.body)
   document.querySelector<HTMLElement>('[data-board-result]')?.focus()
 },[match,finishedMatch])
 const focused=!!match&&chosen===match
 useEffect(()=>{if(!match)setChosen(undefined)},[match])
 useEffect(()=>{
  if(!focused)return
  function leave(event:KeyboardEvent){
   // Game controls get first refusal (e.g. cancel a wall draft or release a bid).
   if(document.querySelector('dialog[open]')||event.key!=='Escape'||event.defaultPrevented||event.repeat||event.altKey||event.ctrlKey||event.metaKey)return
   setChosen(undefined)
   button.current?.focus({preventScroll:true})
  }
  document.addEventListener('keydown',leave)
  return ()=>document.removeEventListener('keydown',leave)
 },[focused])
 return {focused,button:bindButton,toggle:()=>{
  if(!match)return
  setChosen(focused?undefined:match)
  // The same button remains mounted in both layouts and keeps its focus.
  if(!focused)requestAnimationFrame(()=>window.scrollTo({top:0,behavior:'instant'}))
 }}
}

function MatchSeat({seat,you,watching,turn,featured=false,teammate=false,ordinal=0}:{seat:Seat;ordinal?:number;you:boolean;watching:boolean;turn:boolean;featured?:boolean;teammate?:boolean}){
 const {text}=useActionI18n()
 const detail=watching?'Watching':!seat.online?'Offline':you?'You':seat.bot?'Bot':teammate?'Teammate':'Opponent'
 return <div className="match-seat" data-match-role={you?'self':'opponent'} data-turn-seat={turn||undefined} data-featured-seat={featured||undefined}>
  <div className="match-seat-character"><SeatFigure seat={seat} ordinal={ordinal}/></div>
  <div className="match-seat-copy">
   <strong title={seat.name}>{seat.name}</strong>
   <small>{text(detail)}{turn&&<span> · {text('To move')}</span>}</small>
  </div>
 </div>
}

export function MatchHelp({open}:{open:()=>void}){
 const {t}=useActionI18n()
 return <button type="button" className="match-help" aria-haspopup="dialog" aria-label={t('How to play')} title={t('How to play')}
  onClick={event=>{event.currentTarget.focus({preventScroll:true});open()}}>
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
   <path d="M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14M5 9h4m-4 4h4m6-4h4m-4 4h3"/>
  </svg>
 </button>
}

export function MatchInstruments({snap,title,active,control,onHelp}:{onHelp:()=>void;snap:ActiveSnapshot;title:string;active:boolean;control:ReturnType<typeof useBoardFocus>}){
 const {text:_actionText}=useActionI18n()
 const {game,you}=snap
 const byId=new Map(snap.seats.map(seat=>[seat.id,seat]))
 const self=byId.get(you)
 const cast=game.seats.map(id=>byId.get(id)).filter((seat):seat is Seat=>!!seat)
 const yourTeam=game.gradation?.teams.find(side=>side.includes(you))??(game.halloweenMonster?.alliance&&game.halloweenMonster.alliance.length>1?game.halloweenMonster.alliance:undefined)
 const turn=active?actingSeat(game):null
 const moving=cast.find(seat=>seat.id===turn)
 const lead=moving??self??cast[0]
 const others=(self&&!game.seats.includes(you)?[self,...cast]:cast).filter(seat=>seat.id!==lead?.id)
 const watching=(seat:Seat)=>seat.id===you&&!game.seats.includes(you)
 return <div className="match-instruments">
  {!control.focused?<section className="match-seats" aria-label={_actionText("At this table")} data-crowded={others.length>2||undefined}>
   {lead&&<MatchSeat key={lead.id} seat={lead} you={lead.id===you} watching={watching(lead)} turn={lead.id===turn} featured ordinal={snap.seats.indexOf(lead)}/>}
   {others.length>0&&<div className="match-opponents" role="group" aria-label={_actionText(others.some(seat=>seat.id===you)||yourTeam&&game.seats.length>2?'Other seats':game.coopPuzzle||game.secretVault||game.hiddenWell?.coop||game.prisonPuzzle?.coop?'Teammates':'Opponents')} tabIndex={others.length>1?0:undefined}>
    {others.map(seat=><MatchSeat key={seat.id} seat={seat} you={seat.id===you} watching={watching(seat)} teammate={!!game.coopPuzzle||!!game.secretVault||!!game.hiddenWell?.coop||!!game.prisonPuzzle?.coop||!!yourTeam?.includes(seat.id)} turn={false} ordinal={snap.seats.indexOf(seat)}/>)}
   </div>}
   <span className="sr" role="status">{moving?_actionText('{name} to move.',{name:moving.name}):''}</span>
  </section>:<div className="match-focus-title" aria-hidden="true"><small><LocalizedText source="BOARD VIEW"/></small><strong>{title}</strong></div>}
  {control.focused&&<MatchHelp open={onHelp}/>}
  <div className="match-instrument-controls"><button type="button" className="board-focus-switch" ref={control.button} aria-pressed={control.focused} aria-label={_actionText(control.focused?'Exit focus':'Board focus')}
   onClick={control.toggle} title={_actionText(control.focused?'Exit focus (Esc)':'Enlarge the table and hide side information')}>
   <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    {control.focused?<path d="M3 8h5V3m8 0v5h5M3 16h5v5m8 0v-5h5"/>:<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5M10 10h4v4h-4z"/>}
   </svg>
   <span>{_actionText(control.focused?'Exit focus':'Board focus')}</span>
  </button>
  {!control.focused&&others.length>2&&<small className="match-cast-count">{_actionText('{count} seats',{count:game.seats.length})} <span aria-hidden="true">↔</span></small>}
  </div>
 </div>
}
