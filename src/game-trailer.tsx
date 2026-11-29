import {useEffect,useId,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import {type Game} from './engine'
import {GameToken} from './game-identity'
import {CardMark} from './game-details'
import {clipFormats,previewStartupMs,type SaveDataConnection} from './arena-preview'
import {gameGuidePath,gamePlayerInfo,trailerChapterMs,trailerChapters,trailerMedia} from './game-experience'
import {localizedHref,useI18n} from './i18n'
import './game-trailer.css'

export function GameTrailer({game,motionOff=false,close,restore,play}:{game:Game;motionOff?:boolean;close:()=>void;restore:()=>void;play:()=>void}){
 const {locale,t,gameTitle,gameSummary}=useI18n()
 const modal=useRef<HTMLDialogElement>(null)
 const dismiss=useRef<HTMLButtonElement>(null)
 const video=useRef<HTMLVideoElement>(null)
 const returnTo=useRef(restore)
 const title=useId()
 const [step,setStep]=useState(0)
 const [reel,setReel]=useState(0)
 const [playing,setPlaying]=useState(true)
 const [ready,setReady]=useState(false)
 const [failed,setFailed]=useState(false)
 const [formats]=useState<Array<'mp4'|'webm'>>(()=>clipFormats(document.createElement('video')))
 const [formatIndex,setFormatIndex]=useState(0)
 const [share,setShare]=useState<'idle'|'copied'|'manual'>('idle')
 const [reduce,setReduce]=useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches)
 const connection=(navigator as Navigator&{connection?:SaveDataConnection}).connection
 const [saveData,setSaveData]=useState(!!connection?.saveData)
 const still=motionOff||reduce||saveData
 const active=playing&&!still&&!failed
 const chapter=trailerChapters[step]
 const media=trailerMedia(game,chapter,formats[formatIndex]??'mp4')
 const src=!still&&!failed&&formats.length?media.src:undefined
 const players=gamePlayerInfo(game)
 const chapterNames=[t('The table'),t('Your move'),t('The challenge')]
 const choose=(next:number)=>{setStep(next);setReel(value=>value+1);setReady(false);setFailed(false);setFormatIndex(0)}

 useEffect(()=>{
  modal.current?.showModal()
  dismiss.current?.focus({preventScroll:true})
  return ()=>{modal.current?.close();returnTo.current()}
 },[])
 useEffect(()=>{
  const preference=window.matchMedia('(prefers-reduced-motion: reduce)')
  const changed=()=>setReduce(preference.matches)
  const dataChanged=()=>setSaveData(!!connection?.saveData)
  const hidden=()=>{if(document.hidden)setPlaying(false)}
  preference.addEventListener('change',changed)
  connection?.addEventListener('change',dataChanged)
  document.addEventListener('visibilitychange',hidden)
  return ()=>{preference.removeEventListener('change',changed);connection?.removeEventListener('change',dataChanged);document.removeEventListener('visibilitychange',hidden)}
 },[connection])
 useEffect(()=>{
  const element=video.current
  if(!element)return
  if(!active){element.pause();return}
  let cancelled=false
  void element.play().catch(()=>{if(!cancelled)setPlaying(false)})
  return ()=>{cancelled=true}
 },[active,src,reel])
 useEffect(()=>{
  if(!active||!ready)return
  const timer=window.setTimeout(()=>{
   if(step===trailerChapters.length-1)setPlaying(false)
   else choose(step+1)
  },trailerChapterMs)
  return ()=>window.clearTimeout(timer)
 },[active,ready,step,reel])
 useEffect(()=>{
  if(!src||ready)return
  const timer=window.setTimeout(fallback,previewStartupMs)
  return ()=>window.clearTimeout(timer)
 },[src,ready,reel])
 function fallback(){
  setReady(false)
  if(formatIndex+1<formats.length)setFormatIndex(value=>value+1)
  else {setFailed(true);setPlaying(false)}
 }
 function replay(){choose(0);setPlaying(true)}
 const shareURL=new URL(localizedHref(gameGuidePath(game),locale),location.origin).href
 async function copyLink(){
  try{await navigator.clipboard.writeText(shareURL);setShare('copied')}
  catch{setShare('manual')}
 }

 return createPortal(<dialog ref={modal} className="game-trailer" aria-labelledby={title} data-trailer-game={game} data-trailer-still={still||undefined} onCancel={event=>{event.preventDefault();close()}} onKeyDown={event=>{
  if(event.target instanceof HTMLElement&&event.target.closest('button,a,input,select'))return
  if(event.key==='ArrowRight'){event.preventDefault();choose(Math.min(step+1,2))}
  if(event.key==='ArrowLeft'){event.preventDefault();choose(Math.max(step-1,0))}
 }}>
  <header className="trailer-head"><GameToken game={game}/><div><span>{t('Game preview')}</span><h2 id={title}>{gameTitle(game)}</h2></div><button ref={dismiss} type="button" onClick={close} aria-label={t('Close preview')}><CardMark kind="close"/></button></header>
  <div className="trailer-stage" data-chapter={chapter} data-playing={active&&ready||undefined} tabIndex={0} aria-label={chapterNames[step]}>
   <img src={media.poster} width="960" height="540" alt="" className="trailer-poster"/>
   {src&&<video key={src+':'+reel} ref={video} src={src} muted loop playsInline autoPlay={active} preload="metadata" aria-hidden="true" tabIndex={-1} disablePictureInPicture disableRemotePlayback data-trailer-clip data-ready={ready} onPlaying={()=>setReady(true)} onLoadedData={()=>{if(!playing)setReady(true)}} onError={fallback}/>}
   <div className="trailer-vignette"/>
   <div className="trailer-copy" key={step}>
    <span className="trailer-chapter-label">0{step+1} / 03 · {chapterNames[step]}</span>
    <h3>{step===0?gameTitle(game):step===1?t('Your move'):t('The challenge')}</h3>
    <p>{step===0?t('{count} players',{count:players.label}):gameSummary(game)}</p>
   </div>
   <div className="trailer-grain" aria-hidden="true"/>
  </div>
  <nav className="trailer-chapters" aria-label={t('Preview chapters')}>{trailerChapters.map((name,index)=><button key={name} type="button" aria-current={step===index?'step':undefined} onClick={()=>choose(index)}><span aria-hidden="true">0{index+1}</span>{chapterNames[index]}<i aria-hidden="true" data-running={step===index&&active&&ready||undefined}/></button>)}</nav>
  <footer className="trailer-footer"><div className="trailer-transport">
   {still?<span>{t('Still preview')}</span>:<button type="button" onClick={()=>setPlaying(value=>!value)} disabled={failed}>{active?t('Pause'):t('Resume')}</button>}
   {!still&&<button type="button" onClick={replay}>{t('Replay')}</button>}
   <button type="button" onClick={()=>{void copyLink()}}>{share==='copied'?t('Link copied'):t('Share game')}</button>
   {(failed||formats.length===0)&&!still&&<span role="status">{t('Preview unavailable. You can still play.')}</span>}
  </div><button className="primary trailer-play" type="button" onClick={play}><CardMark kind="play"/>{t('Play')}</button></footer>
  {share==='manual'&&<label className="trailer-share-fallback">{t('Copy link')}<input aria-label={t('Copy link')} readOnly value={shareURL} onFocus={event=>event.currentTarget.select()}/></label>}
 </dialog>,document.body)
}
