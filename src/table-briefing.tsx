import {useLessonMotion} from './table-motion'
import {useEffect,useRef,useState,type CSSProperties,type ReactNode} from 'react'
import {titles,tutorials,type Game} from './engine'
import type {Seat} from './room'
import {editionNote,finishCue} from './finish-cues'
import {montageSource} from './montage-ui'
import {base} from './brand'
import {hasIllustratedGame,IllustratedGame} from './art'
import {lessonFor,type Variant} from './lesson-book'
import {lessonKey,thaiLessonFrames,thaiRuleReferences} from './lesson-localization'
import {FolioTransition} from './stage-folio'
import {localizedSeatName,LocalizedGameGuide,useI18n} from './i18n'
import './table-briefing.css'

function Seats({seats}:{seats:Seat[]}){
 const {locale,t}=useI18n()
 const bots=seats.filter(s=>s.bot).length
 return <div className="brief-audience">
  <div className="brief-audience-key"><strong>{t('{count} at the table',{count:seats.length})}</strong><span>{t('{count} humans',{count:seats.length-bots})} · {t('{count} bots',{count:bots})}</span></div>
  <div className="brief-audience-pieces" role="group" aria-label={t('Player seating')}>
   {seats.map((s,i)=><span key={s.id} role="img" aria-label={t('Seat {number}',{number:i+1})+': '+localizedSeatName(s,locale)+(s.bot?', '+(locale==='en'?'bot':t('Bot')):'')} title={localizedSeatName(s,locale)} data-brief-seat={s.bot?'bot':'human'} style={{'--delay':i*20+'ms'} as CSSProperties}>
    <svg viewBox="0 0 30 32" aria-hidden="true"><path className="brief-piece-base" d="M15 1 29 16 15 31 1 16z"/><path className="brief-piece-rim" d="M15 5 25 16 15 27 5 16z"/><text x="15" y="19.4" textAnchor="middle">{i+1}</text></svg>
   </span>)}
  </div>
 </div>
}
export function TableBriefing({strictRecall,closedTour,game,seats,caption,close,start,inMatch=false,canStartFromLobby=false,variant,mechanic,setupHint,hold=false,motionOff=false}:{strictRecall?:boolean;closedTour?:boolean;game:Game;hold?:boolean;seats:Seat[];caption:string;mechanic?:ReactNode;setupHint?:string;motionOff?:boolean;inMatch?:boolean;canStartFromLobby?:boolean;close:()=>void;start?:{enabled:boolean;confirm:()=>void};variant?:Variant}){
 const {locale,t,text,gameTitle}=useI18n()
 const dialog=useRef<HTMLDialogElement>(null)
 const [step,setStep]=useState(0)
 const [skipEntrance,setSkipEntrance]=useState(false)
 const reader=useRef<HTMLElement>(null)
 const back=useRef<HTMLButtonElement>(null)
 const enter=useRef<HTMLButtonElement>(null)
 const enterTap=useRef<{id:number;x:number;y:number}|null>(null)
 const pageTap=useRef<{id:number;x:number;y:number;page:number}|null>(null)
 const validTap=useRef(false)
 const [reduced,setReduced]=useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches)
 const staticScene=motionOff||reduced
 const instruction=variant?.rules??tutorials[game]
 const finishMode=hold?'hold':game==='memoryPoker'&&variant?'episode':
  game==='montage'&&seats.length===1?'practice':game==='equationTower'&&seats.length===1?'workshop':
  game==='fragments'&&strictRecall?'strict':game==='knight'&&closedTour?'closed':undefined
 const edition=editionNote(game,locale,finishMode)
 const lesson=lessonFor(game,variant,hold)
 const rules=instruction.match(/[^.!?]+(?:[.!?]+(?=\s|$)|$)/g)?.map(x=>x.trim()).filter(Boolean)??[instruction]
 const sourceFrames=lesson?.frames??rules.map(caption=>({title:'Rule note',caption}))
 const key=lessonKey(game,hold,!!variant)
 const thaiFrames=thaiLessonFrames(key,locale,sourceFrames)
 const thaiRules=locale==='th'?thaiRuleReferences[key]:undefined
 const frames=thaiFrames??sourceFrames
 const {title,caption:line}=frames[step]
 const localizedTitle=thaiFrames?title:text(title)
 const localizedLine=thaiFrames?line:text(line)
 const gesture=useRef<{id:number;x:number;y:number}|null>(null)
 const pageBy=(delta:number)=>setStep(s=>Math.max(0,Math.min(s+delta,frames.length-1)))
 useEffect(()=>{
  const el=dialog.current
  const focus=document.activeElement instanceof HTMLElement?document.activeElement:null
  el?.showModal();reader.current?.focus({preventScroll:true})
  return ()=>{el?.close();if(focus?.isConnected)focus.focus()}
 },[])
 useEffect(()=>{
  const media=window.matchMedia('(prefers-reduced-motion: reduce)')
  const change=()=>setReduced(media.matches)
  media.addEventListener('change',change)
  return ()=>media.removeEventListener('change',change)
 },[])
 const scene=lesson?lesson.render(step):mechanic??(hasIllustratedGame(game)?<IllustratedGame game={game} className="brief-theater-poster" loading="eager"/>:null)
 const blind=game==='blind'
 useLessonMotion(reader,step,staticScene)
 const showEntrance=blind&&!skipEntrance&&!inMatch
 const closeGuide={en:'Back to game',th:'กลับเข้าเกม',ko:'게임으로 돌아가기',ja:'ゲームに戻る',zh:'返回游戏'}[locale]
 const timedGuide={en:'This guide does not pause the match.',th:'เปิดคู่มือแล้วเกมยังเดินต่อ',ko:'도움말을 열어도 게임은 계속됩니다.',ja:'ルールを開いても対局は止まりません。',zh:'查看规则不会暂停对局。'}[locale]
 function dismissEntrance(){
  setSkipEntrance(true)
  const next=enter.current
  if(next&&!next.disabled)next.focus({preventScroll:true})
  else back.current?.focus({preventScroll:true})
 }
 return <dialog ref={dialog} className="briefing briefing-theater" aria-labelledby="brief-game" aria-describedby={inMatch?'live-guide-note':undefined} data-brief-game={game} data-motion-off={staticScene||undefined} onCancel={e=>{e.preventDefault();close()}}>
  <div className="brief-head">
   <div><p className="eyebrow">{start?t('TABLE BRIEFING'):t('RULES PREVIEW')} · {text(variant?.label??(game==='sigilDeduction'?'ABSTRACT FAN GAME · PRISON D2':game==='chamberUnlock'?'FAN ADAPTATION · SIDE CHALLENGE':game==='dicePoker'?'ORIGINAL FAN VARIANT · UNAIRED SLOT':game==='sniperHoldem'?'FAN ADAPTATION · PRISON D3':'FAN RULES'))}<FolioTransition scene={{phase:start?'brief':'rules',game,hold}} motionOff={staticScene}/></p><h2 id="brief-game">{gameTitle(game)}</h2>{inMatch&&<small id="live-guide-note" className="live-guide-note">{timedGuide}</small>}</div>
   <button ref={back} type="button" className="brief-back" onClick={close}><svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true"><path d="M10.5 3 5.5 8l5 5M6 8h8" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round"/></svg>{inMatch?closeGuide:start?t('Back to setup'):t('Back to lobby')}</button>
  </div>
  <div className="brief-theater-scroll">
   {locale!=='en'&&!thaiFrames&&<div className="brief-localized"><LocalizedGameGuide game={game} englishRules={instruction} variant={hold?'hold':game==='memoryPoker'&&variant?'episode':game==='montage'&&instruction!==tutorials[game]?'practice':undefined} compact/><small>{t('Shared controls and quick rules are translated. Detailed examples and some game-specific text remain in English.')}</small></div>}
   <section ref={reader} className="brief-reader" role="region" aria-label={t('How to play')} aria-roledescription={t('carousel')} aria-describedby="brief-gestures" data-lesson-kind={lesson?'worked-example':'rule-notes'} tabIndex={0}
    onKeyDown={e=>{
     if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
     e.preventDefault()
     if(e.key==='Home')setStep(0);else if(e.key==='End')setStep(frames.length-1);else pageBy(e.key==='ArrowRight'?1:-1)
    }}>
    <span className="sr" id="brief-gestures">{t('Swipe or drag right for the next page and left to go back. You can also use the arrow keys or choose a page mark.')}</span>
    <div className="brief-page" data-step={step} onPointerDown={e=>{
     if(!e.isPrimary||e.button!==0||(e.target as Element).closest('button,a,summary')){gesture.current=null;return}
     gesture.current={id:e.pointerId,x:e.clientX,y:e.clientY}
     e.currentTarget.setPointerCapture(e.pointerId)
    }} onPointerCancel={()=>{gesture.current=null}} onPointerUp={e=>{
     const origin=gesture.current;gesture.current=null
     if(!origin||origin.id!==e.pointerId)return
     const dx=e.clientX-origin.x,dy=e.clientY-origin.y
     if(Math.abs(dx)>=36&&Math.abs(dx)>1.5*Math.abs(dy))pageBy(dx>0?1:-1)
    }}>
     <div role={showEntrance?'region':undefined} aria-label={showEntrance?t('Secret Chamber'):undefined} className="brief-theater-scene" data-diagram={lesson?'on':undefined} data-entrance={showEntrance||undefined}>
      {showEntrance&&<img className="brief-theater-backdrop" src={base+'art/secret-chamber.svg'} alt="" width={1200} height={660} decoding="async"/>}
      {showEntrance&&<div className="brief-scene-legend"><span className="brief-scene-title">{t('Secret Chamber')}</span><button type="button" className="brief-skip" onClick={dismissEntrance}>{t('Skip entrance')}</button></div>}
      {scene&&<div className="brief-scene-object">{scene}</div>}
      <SwipeCue key={step} motionOff={staticScene} finished={step===frames.length-1} canEnter={!!start}/>
     </div>
     <div className="brief-page-copy"><div className="brief-live" aria-live="polite" aria-atomic="true"><span className="brief-scene-title">{lesson?t('Field guide'):t('Rule notes')} · {String(step+1).padStart(2,'0')} / {String(frames.length).padStart(2,'0')}</span><h3 lang={thaiFrames?'th':localizedTitle===title?'en':undefined}>{localizedTitle}</h3><p lang={thaiFrames?'th':localizedLine===line?'en':undefined}>{localizedLine}</p></div>
      {frames.length>1&&<div className="lesson-nav">
       <PageArrow back disabled={step===0} turn={()=>pageBy(-1)}/>
       <div className="brief-marks" role="group" aria-label={t('Lesson pages')}>{frames.map((frame,i)=><button key={i} type="button" aria-label={t('Go to lesson page {number}: {title}',{number:i+1,title:thaiFrames?frame.title:text(frame.title)})} aria-current={step===i?'step':undefined} title={thaiFrames?frame.title:text(frame.title)}
       onPointerDown={e=>{pageTap.current=e.pointerType==='touch'&&e.isPrimary?{id:e.pointerId,x:e.clientX,y:e.clientY,page:i}:null}}
       onPointerCancel={()=>{pageTap.current=null}}
       onPointerUp={e=>{
        const tap=pageTap.current;pageTap.current=null
        if(!tap||tap.id!==e.pointerId||tap.page!==i||Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>12)return
        const target=e.currentTarget.getBoundingClientRect()
        if(e.clientX<target.left||e.clientX>target.right||e.clientY<target.top||e.clientY>target.bottom)return
        // A post-pan touch may omit click. Selecting the same page again is
        // harmless if the normal mouse/keyboard-compatible click also arrives.
        setStep(i)
       }} onClick={()=>setStep(i)}><i aria-hidden="true"/></button>)}</div>
       <PageArrow disabled={step===frames.length-1} turn={()=>pageBy(1)}/>
      </div>}
     </div>
    </div>
   </section>
   {step===frames.length-1&&(locale==='en'||locale==='th')&&<div className="brief-finish" role="note">
    <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
     <path d="M6 3h12v4c0 5-3 8-6 8S6 12 6 7zM6 5H2q0 6 6 6m10-6h4q0 6-6 6m-4 4v5m-4 1h8"/>
    </svg>
    <div><strong>{locale==='th'?'เกณฑ์ตัดสิน':'How to finish'}</strong> {finishCue(game,locale,finishMode)}</div>
   </div>}
   <details className="brief-reference"><summary>{thaiRules?'กติกาฉบับเต็ม':thaiFrames?'สรุปภาษาไทยและกติกาภาษาอังกฤษ':t(locale==='en'?'Full rules':'Full rules in English')}</summary>
    {thaiFrames&&<div className="brief-localized"><LocalizedGameGuide game={game} englishRules={instruction} variant={hold?'hold':game==='memoryPoker'&&variant?'episode':game==='montage'&&instruction!==tutorials[game]?'practice':undefined} compact/></div>}
    {edition&&<p className="brief-edition"><strong>{locale==='th'?'กติกาเวอร์ชันนี้':'This edition'}</strong> {edition}</p>}
    {thaiRules?<><p lang="th">{thaiRules}</p><details className="brief-original"><summary>{t('Full rules in English')}</summary><p lang="en">{instruction}</p></details></>:<p lang="en">{instruction}</p>}{caption&&<p>{text(caption)}</p>}{setupHint&&<p>{text(setupHint)}</p>}{game==='montage'&&<p><a href={montageSource} target="_blank" rel="noreferrer">Season 1 Episode 9 transcript</a></p>}</details>
   <Seats seats={seats}/>
  </div>
  {!inMatch&&<footer><span>{text(start?'Timers start only after you enter.':canStartFromLobby?'Back to lobby to start when you’re ready.':'Only the host can start the match.')}</span>{start&&<button ref={enter} className="primary" type="button" disabled={!start.enabled}
   onPointerDown={e=>{
    validTap.current=false
    enterTap.current=e.pointerType==='touch'&&e.isPrimary?{id:e.pointerId,x:e.clientX,y:e.clientY}:null
   }} onPointerCancel={()=>{enterTap.current=null}}
   onPointerUp={e=>{
    const tap=enterTap.current;enterTap.current=null
    if(!tap||tap.id!==e.pointerId||Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>12)return
    const target=e.currentTarget.getBoundingClientRect()
    if(e.clientX<target.left||e.clientX>target.right||e.clientY<target.top||e.clientY>target.bottom)return
    validTap.current=true
   }} onTouchEnd={e=>{
    // Keep the dialog mounted through touchend. Otherwise a compatibility
    // click can land on a live board control under the departing button.
    if(!validTap.current||!e.cancelable)return
    validTap.current=false
    e.preventDefault()
    start.confirm()
   }} onClick={start.confirm}>{t('Enter match')}</button>}</footer>}
 </dialog>
}

function PageArrow({back=false,disabled,turn}:{back?:boolean;disabled:boolean;turn:()=>void}){
 const {t}=useI18n()
 const label=t(back?'Previous example':'Next example')
 return <button type="button" disabled={disabled} aria-label={label} title={label} onClick={turn}>
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
   <path d={back?'M20 12H4l6-6m-6 6 6 6':'M4 12h16l-6-6m6 6-6 6'}/>
  </svg>
 </button>
}

function SwipeCue({motionOff,finished,canEnter}:{motionOff:boolean;finished:boolean;canEnter:boolean}){
 const {t}=useI18n()
 const el=useRef<HTMLDivElement>(null)
 const [ready,setReady]=useState(false)
 useEffect(()=>{
  const scene=el.current?.parentElement?.querySelector('.brief-scene-object')
  let timer:number|undefined,revision=0
  function update(){
   const current=++revision
   window.clearTimeout(timer)
   if(scene?.querySelector('[data-lesson-pending], [role="alert"]')){setReady(false);return}
   if(motionOff){setReady(true);return}
   setReady(false)
   timer=window.setTimeout(()=>{
    const movements=scene?.getAnimations({subtree:true}).filter(a=>a.playState==='running'&&Number(a.effect?.getComputedTiming().endTime)<=2000)??[]
    Promise.allSettled(movements.map(a=>a.finished)).then(()=>{if(current===revision)setReady(true)})
   },650)
  }
  const observer=new MutationObserver(update)
  if(scene)observer.observe(scene,{childList:true,subtree:true})
  update()
  return ()=>{revision++;window.clearTimeout(timer);observer.disconnect()}
 },[motionOff])
 return <div ref={el} aria-hidden="true" className="brief-cue" data-ready={ready||undefined} data-finished={finished||undefined}>
  {finished?<><span>{t(canEnter?'Enter match':'End of guide')}</span><span>{canEnter?'↓':'◆'}</span></>:<>
   <svg className="brief-cue-trail" width="45" height="18" viewBox="0 0 45 18" fill="none"><path d="M4 11h30m-4-4 5 4-5 4" stroke="currentColor" strokeDasharray="2 3" strokeLinecap="round"/><g className="brief-cue-hand"><path d="M8 13 5 9q-1-2 1-2l3 2V4q0-2 2-2t2 2v3l4 1q2 0 2 2l-1 4-2 2h-5Z" fill="#543c29" stroke="currentColor" strokeWidth="1.2"/></g></svg>
   <span className="brief-touch-hint">{t('Swipe right')}</span><span className="brief-key-hint">{t('Drag right')}</span>
  </>}
 </div>
}
