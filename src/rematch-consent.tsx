import {LocalizedText,useI18n} from './i18n'
import {useId,useLayoutEffect,useRef} from 'react'
import type {Command,RematchView} from './room'
import './rematch-consent.css'

type Reply=Extract<Command,{kind:'rematch-vote'}>['answer']

function ReplayMark(){
 return <svg viewBox="0 0 38 38" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" focusable="false">
  <path d="M19 1.5 35 10v18l-16 8.5L3 28V10Z" opacity=".5"/>
  <path d="M26 14a8 8 0 1 0 .2 9M26 9v6h-6M19 16l3 3-3 3-3-3Z" strokeLinecap="round" strokeLinejoin="round"/>
 </svg>
}

function RematchInvitation({name,table,reply}:{name:string,table:string,reply:(vote:Reply)=>void}){
 const {t}=useI18n()
 const element=useRef<HTMLDialogElement>(null),title=useId(),description=useId()
 useLayoutEffect(()=>{
  const node=element.current
  const before=document.activeElement instanceof HTMLElement?document.activeElement:null
  node?.showModal()
  return ()=>{
   node?.close()
   if(before?.isConnected&&before!==document.body)before.focus()
   else document.querySelector<HTMLElement>('[data-board-result]')?.focus()
  }
 },[])
 return <dialog ref={element} className="rematch-dialog" aria-labelledby={title} aria-describedby={description}
   onCancel={event=>{event.preventDefault();reply('decline')}}>
  <header className="rematch-heading">
   <ReplayMark/><div><p>{name}</p><h2 id={title}><LocalizedText source="Rematch invitation"/></h2></div>
  </header>
  <div className="rematch-message">
   <p id={description}>{t('Play {table} again in this room? The board resets only if everyone agrees.',{table})}</p>
   <div className="rematch-choices">
    <button type="button" autoFocus onClick={()=>reply('decline')}><LocalizedText source="Decline"/></button>
    <button type="button" className="primary" onClick={()=>reply('accept')}><LocalizedText source="Accept"/></button>
   </div>
  </div>
 </dialog>
}

export function RematchConsent({match,view,active,you,table,name,send}:{match:string,view:RematchView|undefined,active:boolean,you:string,
 table:string,name:(id:string)=>string,send:(command:Command)=>void}){
 const {t,text:translate}=useI18n()
 if(!active||view?.status==='ready')return null
 if(view?.status==='pending'){
  const vote=(answer:Reply)=>send({kind:'rematch-vote',match,offer:view.offer,answer})
  if(!view.yours)return <RematchInvitation key={view.offer} name={name(view.from)} table={table} reply={vote}/>
  return <div className="rematch-note">
   <p role="status">{t('Waiting for consent · {accepted} of {total} accepted.',{accepted:view.accepted,total:view.total})}</p>
   {view.from===you&&<button type="button" onClick={()=>vote('cancel')}><LocalizedText source="Cancel request"/></button>}
  </div>
 }
 const text=view?.status==='offline'?'A player is offline. Wait for everyone to reconnect before asking for a rematch.':
  view?.status==='closed'?view.reason==='declined'&&view.by?t('{name} declined the rematch.',{name:name(view.by)}):
   view.reason==='roster'?'A connection changed. The rematch was cancelled.':
   view.reason==='expired'?'The rematch invitation expired.':'The rematch invitation was cancelled.':
   'Rematch invitations need everyone to use a current version of the game.'
 return <div className="rematch-note"><p role="status">{translate(text)}</p></div>
}
