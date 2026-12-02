import {memo,useState} from 'react'
import {PlayerPortrait} from './player-wardrobe'
import {useI18n} from './i18n'
import {globalCopy} from './global-copy'
import type {Snapshot} from './room'
import {appearancePreset} from './wardrobe-look'

const Portrait=memo(PlayerPortrait)
export function TableChat({snap,online,send,muted,toggle}:{snap:Snapshot,online:boolean,muted:ReadonlySet<string>,toggle:(id:string)=>void,send:(text:string)=>void}){
 const {t,locale}=useI18n(), copy=globalCopy[locale]
 const [draft,setDraft]=useState('')
 const messages=snap.chat.filter(m=>!muted.has(m.seat))
 const duplicate=(name:string,seat:string)=>snap.seats.some(s=>s.name===name&&s.id!==seat)||snap.chat.some(m=>m.name===name&&m.seat!==seat)
 return <><div className="messages table-chat-log" role="log" aria-label={t('Table talk')}>
  {messages.length?messages.map((m,i)=>{
   const mine=m.seat===snap.you,seat=snap.seats.find(s=>s.id===m.seat),look=appearancePreset(m.appearance??seat?.appearance)
   return <div key={i} className="table-chat-line" data-own={mine} data-speaker={m.seat}>
    <span className="table-chat-face" data-seat-look={look} aria-hidden="true">{look!==undefined?<Portrait look={look} decorative/>:'♙'}</span>
    <div><strong><bdi>{m.name}</bdi>{duplicate(m.name,m.seat)&&<small> #{m.seat.slice(0,5)}</small>}</strong>{mine&&<small> · {copy.self}</small>}<span className="table-chat-text" dir="auto">{m.text}</span></div>
   </div>
  }):<p>{t('No messages yet.')}</p>}
 </div>
 {snap.seats.some(s=>!s.bot&&s.id!==snap.you)&&<details className="chat-mutes"><summary>{copy.mute} / {copy.unmute}</summary>{snap.seats.filter(s=>!s.bot&&s.id!==snap.you).map(s=><button type="button" key={s.id} aria-pressed={muted.has(s.id)} onClick={()=>toggle(s.id)}>{(muted.has(s.id)?copy.unmute:copy.mute)+' '+s.name}{duplicate(s.name,s.id)&&<small> #{s.id.slice(0,5)}</small>}</button>)}</details>}
 <form onSubmit={e=>{e.preventDefault();if(online&&draft.trim()){send(draft);setDraft('')}}}><input aria-label={copy.message} value={draft} onChange={e=>setDraft(e.target.value)} maxLength={240} placeholder={copy.message}/><button disabled={!online||!draft.trim()}>{t('Send')}</button></form></>
}
