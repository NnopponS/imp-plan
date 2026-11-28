import {useCallback,useEffect,useLayoutEffect,useRef,useState} from 'react'
import {isDuel,type GameView} from './engine'
import type {Seat,Snapshot} from './room'
import {PlayerFigure} from './player-wardrobe'
import './match-play.css'

type ActiveSnapshot=Snapshot&{game:GameView}
function actingSeat(game:GameView):string|null{
 if(game.done)return null
 if(game.hitStay)return game.hitStay.turn
 if(game.doubtBet)return game.doubtBet.turn
 if(game.equationHighLow)return game.equationHighLow.turn
 if(game.bigSmall)return game.bigSmall.phase==='seal'?game.bigSmall.duelist:game.bigSmall.phase==='predict'?game.bigSmall.bettor:null
 if(game.colorLink)return game.colorLink.actor
 if(game.wallGo2)return game.wallGo2.turn
 if(game.heavy13)return game.heavy13.currentSeat
 if(game.threeRow)return game.threeRow.turn
 if(game.unknown)return game.unknown.turn
 if(game.piggyBank)return game.piggyBank.actor===null?null:game.seats[game.piggyBank.actor]??null
 if(game.equationTower)return game.equationTower.phase==='build'?game.equationTower.builder:null
 if(game.hiddenWord)return game.hiddenWord.phase==='clue'?game.hiddenWord.setter:null
 if(game.fragments)return game.fragments.question?game.turn:null
 return isDuel(game.game)||game.mancala||game.grass||game.piece||game.coopPuzzle||game.scale||game.tower?game.turn:null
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
   if(event.key!=='Escape'||event.defaultPrevented||event.repeat||event.altKey||event.ctrlKey||event.metaKey)return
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

function MatchSeat({seat,you,watching,turn,teammate=false}:{seat:Seat;you:boolean;watching:boolean;turn:boolean;teammate?:boolean}){
 const detail=watching?'Watching':!seat.online?'Offline':you?'You':seat.bot?'Bot':teammate?'Teammate':'Opponent'
 return <div className="match-seat" data-match-role={you?'self':'opponent'} data-turn-seat={turn||undefined}>
  <div className="match-seat-character"><PlayerFigure look={seat.appearance??0}/></div>
  <div className="match-seat-copy">
   <strong title={seat.name}>{seat.name}</strong>
   <small>{detail}{turn&&<span> · To move</span>}</small>
  </div>
 </div>
}

export function MatchInstruments({snap,title,active,control}:{snap:ActiveSnapshot;title:string;active:boolean;control:ReturnType<typeof useBoardFocus>}){
 const {game,you}=snap
 const byId=new Map(snap.seats.map(seat=>[seat.id,seat]))
 const self=byId.get(you)
 const rivals=game.seats.filter(id=>id!==you).map(id=>byId.get(id)).filter((seat):seat is Seat=>!!seat)
 const yourTeam=game.gradation?.teams.find(side=>side.includes(you))
 const turn=active?actingSeat(game):null
 const moving=turn?byId.get(turn):undefined
 const rail=useRef<HTMLDivElement>(null)
 useEffect(()=>{
  const list=rail.current,actor=list?.querySelector('[data-turn-seat]')
  if(!list||!actor)return
  const {left,right}=actor.getBoundingClientRect()
  const frame=list.getBoundingClientRect()
  const offset=left<frame.left?left-frame.left:right>frame.right?right-frame.right:0
  if(offset)list.scrollBy({left:offset,behavior:'instant'})
 },[turn,control.focused])
 return <div className="match-instruments">
  {!control.focused?<section className="match-seats" aria-label="At this table" data-crowded={rivals.length>2||undefined}>
   {self&&<MatchSeat seat={self} you watching={!game.seats.includes(you)} turn={you===turn}/>}
   {rivals.length>0&&<div className="match-opponents" ref={rail} role="group" aria-label={game.coopPuzzle?'Teammates':yourTeam&&game.seats.length>2?'Other seats':'Opponents'} tabIndex={rivals.length>1?0:undefined}>
    {rivals.map(seat=><MatchSeat key={seat.id} seat={seat} you={false} watching={false} teammate={!!game.coopPuzzle||!!yourTeam?.includes(seat.id)} turn={seat.id===turn}/>)}
   </div>}
   <span className="sr" role="status">{moving?moving.name+' to move.':''}</span>
  </section>:<div className="match-focus-title" aria-hidden="true"><small>BOARD VIEW</small><strong>{title}</strong></div>}
  <div className="match-instrument-controls"><button type="button" className="board-focus-switch" ref={control.button} aria-pressed={control.focused}
   onClick={control.toggle} title={control.focused?'Exit focus (Esc)':'Enlarge the table and hide side information'}>
   <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    {control.focused?<path d="M3 8h5V3m8 0v5h5M3 16h5v5m8 0v-5h5"/>:<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5M10 10h4v4h-4z"/>}
   </svg>
   <span>{control.focused?'Exit focus':'Board focus'}</span>
  </button>
  {!control.focused&&rivals.length>2&&<small className="match-cast-count">{game.seats.length} seats <span aria-hidden="true">↔</span></small>}
  </div>
 </div>
}
