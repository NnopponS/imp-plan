import {useEffect,useLayoutEffect,useRef,useState,type CSSProperties} from 'react'
import './round-count-in.css'
import {gameArtSources} from './art'
import {GameToken} from './game-identity'
import type {Game} from './engine'
import type {Seat} from './room'
import {SeatFigure} from './seat-figure'
import {localizedSeatName,useI18n} from './i18n'
import type {CountInScene} from './round-scene'

export function RoundLineup({seats,compact=false}:{seats:Seat[];compact?:boolean}){
 const {locale,t}=useI18n()
 const columns=seats.length>8?Math.ceil(seats.length/2):seats.length
 if(!columns)return null
 return <ul className="round-lineup" aria-label={t('Players at this table')} data-compact={compact||undefined}
  style={{'--lineup-usual':columns,'--lineup-single-row':seats.length} as CSSProperties}>
  {seats.map((seat,ordinal)=>{const name=localizedSeatName(seat,locale);return <li key={seat.id} data-lineup-seat={seat.id} data-offline={!seat.online||undefined}>
   <SeatFigure seat={seat} ordinal={ordinal}/>
   <span title={name}>{name}<small className="sr">{!seat.online?' · '+t('Disconnected'):seat.bot?' · '+t('Bot'):''}</small></span>
  </li>})}
 </ul>
}
export function RoundCountIn({game,title,round,label='Round',seats,until,hostNow,receivedAt,motionOff,cancel,between=false}:{game?:Game;title:string;round:number;label?:CountInScene['label'];seats:Seat[];until:number;hostNow:number;receivedAt?:number;motionOff:boolean;cancel?:()=>void;between?:boolean}){
 const {t}=useI18n()
 const [mounted]=useState(()=>performance.now())
 const [clock,setClock]=useState(mounted)
 const heading=useRef<HTMLHeadingElement>(null)
 const cancelButton=useRef<HTMLButtonElement>(null)
 useLayoutEffect(()=>heading.current?.focus({preventScroll:true}),[])
 useEffect(()=>{
  const update=()=>setClock(performance.now())
  update()
  const timer=window.setInterval(update,80)
  return ()=>window.clearInterval(timer)
 },[])
 const cover=game&&gameArtSources(game)
 const left=Math.max(0,Math.min(3,Math.ceil((until-hostNow-Math.max(0,clock-(receivedAt??mounted)))/1000)))
 return <section className="round-count-in" data-motion-off={motionOff||undefined} role="dialog" aria-modal="true" aria-labelledby="round-count-in-heading" onKeyDown={event=>{
  if(event.key==='Tab'){event.preventDefault();(cancelButton.current??heading.current)?.focus({preventScroll:true})}
  if(event.key==='Escape'&&cancel){event.preventDefault();cancel()}
 }}>
  {cover&&<picture className="round-painting" aria-hidden="true">
   {cover.mobile&&<source media="(max-width:640px)" srcSet={cover.mobile}/>}
   <img alt="" src={cover.src}/>
  </picture>}
  <div className="round-count-in-inner">
   <span className="round-count-in-rune" aria-hidden="true">{game?<GameToken game={game}/>:'◇'}</span>
   {between&&<span className="round-next-label">{t('Next up')}</span>}
   <p>{title}</p>
   <h2 ref={heading} tabIndex={-1} id="round-count-in-heading">{t(`${label} {number}`,{number:round})}</h2>
   <div className="round-count-in-count" aria-hidden="true" data-count={left} key={left}>{left||'◈'}</div>
   <p className="sr" role="status">{t(left?'The round is about to begin.':'Opening the table.')}</p>
   <RoundLineup seats={seats}/>
  </div>
  {cancel&&<button type="button" className="round-count-in-cancel" ref={cancelButton} onClick={cancel}>{t('Cancel start')}</button>}
 </section>
}
