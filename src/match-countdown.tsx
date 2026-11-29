import {LocalizedText,useI18n as useActionI18n} from './i18n'
import {useEffect,useState} from 'react'
import {formatMatchTime} from './match-limit'
import './match-countdown.css'

export function MatchCountdown({deadline,hostNow,receivedAt,active}:{deadline:number;hostNow:number;receivedAt?:number;active:boolean}){
 const {text:_actionText}=useActionI18n()
 const [started]=useState(()=>performance.now())
 const [now,setNow]=useState(started)
 useEffect(()=>{
  if(!active)return
  const refresh=()=>setNow(performance.now())
  refresh()
  const ticker=setInterval(refresh,250)
  return()=>clearInterval(ticker)
 },[active])
 const elapsed=Math.max(0,now-(receivedAt??started))
 const left=Math.max(0,Math.ceil((deadline-hostNow-elapsed)/1000))
 return <div role="timer" aria-label={_actionText("Match time remaining")} className="match-countdown" data-low={left<=20||undefined}>
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M9 2h6m-3 3V2m0 6v5l3 2m2-8 2-2"/></svg>
  <span><LocalizedText source="Match time"/></span><strong>{active?formatMatchTime(left):_actionText('Syncing')}</strong>
 </div>
}
