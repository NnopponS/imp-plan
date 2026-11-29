import {LocalizedText,LocalizedGameGuide,gameGuideSummary,useI18n as useActionI18n,type GameGuideVariant} from './i18n'
import {Fragment,lazy,Suspense,useEffect,useId,useLayoutEffect,useRef,useState,type ReactNode} from 'react'
import {createPortal} from 'react-dom'
import {ArenaGamePreview,clipFormats,previewClipURL,previewDialogIsActive,previewStartupMs,watchPreview,watchPreviewDialogs,type SaveDataConnection} from './arena-preview'
import {titles,tutorials,type Game} from './engine'
import {GameToken} from './game-identity'
import {loadTable,TableLoadBoundary} from './lazy-table'
import {episodePokerRules,holdAuctionRules,isHoldAuction,type Settings} from './room'
import './game-details.css'

const RealTablePreview=lazy(()=>loadTable(()=>import('./real-table-preview')).then(m=>({default:m.RealTablePreview})))

export function GameRulePreview({game,motionOff,illustration}:{game:Game;motionOff?:boolean;illustration?:ReactNode}){
 return illustration?<CustomRulePreview game={game} motionOff={motionOff} illustration={illustration}/>:<RecordedRulePreview key={game} game={game} motionOff={motionOff}/>
}

function RecordedRulePreview({game,motionOff=false}:{game:Game;motionOff?:boolean}){
 const art=useRef<HTMLDivElement>(null)
 const [url,setUrl]=useState<string>()
 const [ready,setReady]=useState(false)
 const fail=useRef<(source:string)=>void>(()=>{})
 const play=useRef<(source:string)=>void>(()=>{})
 useEffect(()=>{
  const target=art.current
  if(!target||motionOff||typeof IntersectionObserver!=='function')return
  const sources=clipFormats(document.createElement('video')).map(format=>previewClipURL('rule-'+game,format))
  if(!sources.some(Boolean))return
  const media=window.matchMedia?.('(prefers-reduced-motion: reduce)')
  const connection=(navigator as Navigator&{connection?:SaveDataConnection}).connection
  let ratio=0,active:string|undefined
  const failed=new Set<string>()
  let timer:number|undefined
  const stop=()=>{
   if(!active)return
   active=undefined
   window.clearTimeout(timer)
   const clip=target.querySelector('video')
   if(clip){clip.pause();clip.removeAttribute('src');clip.load()}
   setReady(false)
   setUrl(undefined)
  }
  const changed=()=>{
   if(ratio<.25||document.hidden||media?.matches||connection?.saveData||navigator.onLine===false||
    !previewDialogIsActive(target)||document.documentElement.dataset.gameMotion==='off'){stop();return}
   if(active)return
   const source=sources.find(source=>source&&!failed.has(source))
   if(!source)return
   active=source
   setUrl(source)
   timer=window.setTimeout(()=>fail.current(source),previewStartupMs)
  }
  fail.current=source=>{
   if(active!==source)return
   failed.add(source);stop();changed()
  }
  play.current=source=>{
   if(active!==source)return
   window.clearTimeout(timer);setReady(true)
  }
  const offView=watchPreview(target,entry=>{ratio=entry.isIntersecting?entry.intersectionRatio:0;changed()})
  const offDialogs=watchPreviewDialogs(changed)
  const onOnline=()=>{failed.clear();changed()}
  document.addEventListener('visibilitychange',changed)
  media?.addEventListener?.('change',changed)
  connection?.addEventListener('change',changed)
  window.addEventListener('online',onOnline)
  window.addEventListener('offline',changed)
  return ()=>{
   stop()
   offView()
   offDialogs()
   document.removeEventListener('visibilitychange',changed)
   media?.removeEventListener?.('change',changed)
   connection?.removeEventListener('change',changed)
   window.removeEventListener('online',onOnline)
   window.removeEventListener('offline',changed)
  }
 },[game,motionOff])
 return <figure className="game-rule-preview" data-preview-motion={motionOff?'off':undefined} data-preview-loop={ready&&!motionOff?'playing':'paused'}>
  <figcaption><LocalizedText source="Worked rules example"/></figcaption>
  <div ref={art} className="game-rule-illustration">
   <div className="recorded-rule-clip" data-rule-playing={ready&&!motionOff||undefined}>
    <ArenaGamePreview game={game} motionOff/>
    {url&&!motionOff&&<video key={url} src={url} data-rule-clip={game} muted autoPlay loop playsInline preload="none" disablePictureInPicture disableRemotePlayback
     aria-hidden="true" tabIndex={-1} onPlaying={()=>play.current(url)} onError={()=>fail.current(url)}/>}
   </div>
  </div>
 </figure>
}

function CustomRulePreview({game,motionOff,illustration}:{game:Game;motionOff?:boolean;illustration:ReactNode}){
 const art=useRef<HTMLDivElement>(null)
 const [cycle,setCycle]=useState(0)
 const [playing,setPlaying]=useState(false)
 // Settings-specific diagrams stay live. Replay after the original hold.
 const period=2150
 useEffect(()=>{
  const target=art.current
  if(!target||motionOff||typeof IntersectionObserver!=='function'){setPlaying(false);return}
  const media=window.matchMedia?.('(prefers-reduced-motion: reduce)')
  let ratio=0,remaining=period,timer:number|undefined
  let start=0
  function replay(){
   start=performance.now()
   timer=window.setTimeout(()=>{
    setCycle(c=>c+1)
    remaining=period
    replay()
   },remaining)
  }
  function changed(){
   const active=ratio>=.25&&!document.hidden&&!media?.matches&&previewDialogIsActive(target!)&&
    document.documentElement.dataset.gameMotion!=='off'
   if(active&&timer===undefined)replay()
   else if(!active&&timer!==undefined){
    window.clearTimeout(timer)
    remaining=Math.max(1,remaining-(performance.now()-start))
    timer=undefined
   }
   setPlaying(active)
  }
  const release=watchPreview(target,entry=>{ratio=entry.isIntersecting?entry.intersectionRatio:0;changed()})
  const releaseDialogs=watchPreviewDialogs(changed)
  document.addEventListener('visibilitychange',changed)
  media?.addEventListener?.('change',changed)
  return ()=>{
   release()
   releaseDialogs()
   window.clearTimeout(timer)
   document.removeEventListener('visibilitychange',changed)
   media?.removeEventListener?.('change',changed)
  }
 },[period,game,motionOff])
 return <figure className="game-rule-preview" data-preview-motion={motionOff?'off':undefined} data-preview-loop={playing?'playing':'paused'} data-preview-cycle={cycle}>
  <figcaption><LocalizedText source="Worked rules example"/></figcaption>
  <div ref={art} className="game-rule-illustration"><Fragment key={cycle}>{illustration}</Fragment></div>
 </figure>
}

export function GameDetailsDialog({game,motionOff,source,context,close,restore,compact,action,settings,illustration,party}:{game:Game;settings?:Settings;party?:boolean;illustration?:ReactNode;motionOff?:boolean;source?:string;context?:ReactNode;close:()=>void;restore:()=>void;compact?:boolean;action?:{verb:'Practice'|'Choose';run:()=>void}}){
 const {text:_actionText,gameTitle}=useActionI18n()
 const node=useRef<HTMLDialogElement>(null)
 const closeButton=useRef<HTMLButtonElement>(null)
 const returnTo=useRef(restore)
 const title=useId()
 const [illustrated,setIllustrated]=useState(false)
 const guideVariant:GameGuideVariant|undefined=game==='auction'&&settings&&isHoldAuction(settings)?'hold':game==='memoryPoker'&&settings?.memoryPokerMode==='episode'?'episode':game==='montage'&&!party?'practice':undefined
 const rule=game==='auction'&&settings&&isHoldAuction(settings)?holdAuctionRules:game==='memoryPoker'&&settings?.memoryPokerMode==='episode'?episodePokerRules:game==='montage'&&!party?gameGuideSummary(game,'en','practice'):tutorials[game]
 useLayoutEffect(()=>{
  const dialog=node.current
  dialog?.showModal()
  closeButton.current?.focus({preventScroll:true})
  return ()=>{dialog?.close();returnTo.current()}
 },[])
 return createPortal(<dialog className="game-details-modal" data-cover-sheet={compact||undefined} ref={node} aria-labelledby={title} onCancel={e=>{e.stopPropagation();e.preventDefault();close()}}>
  <header className="game-details-head">
   <GameToken game={game}/>
   <div>{!compact&&<p className="eyebrow"><LocalizedText source="Game details"/></p>}<h2 id={title}>{gameTitle(game)}</h2></div>
   <button type="button" ref={closeButton} onClick={close} aria-label={_actionText("Close details")}>{compact?<CardMark kind="close"/>:_actionText("Close")}</button>
  </header>
  <TableLoadBoundary key={game} title={gameTitle(game)}>
   <Suspense fallback={<p className="game-details-pending" role="status"><LocalizedText source="Opening the table preview…"/></p>}>
    <RealTablePreview game={game} motionOff={motionOff} settings={settings} party={party}/>
   </Suspense>
  </TableLoadBoundary>
  {action&&<footer className="game-details-action"><button type="button" className="primary" aria-label={_actionText(action.verb+' {game}',{game:gameTitle(game)})} onClick={action.run}><CardMark kind={action.verb==='Practice'?'play':'choose'}/>{_actionText(action.verb)}</button></footer>}
  {compact?<details className="game-details-rules"><summary aria-label={_actionText("Rules")}><CardMark kind="rules"/> <LocalizedText source="How to play"/></summary><RuleCopy game={game} variant={guideVariant} rule={rule} context={context} source={source}/></details>:
   <section className="game-details-rules"><RuleCopy game={game} variant={guideVariant} rule={rule} context={context} source={source}/></section>}
  <details className="example-rules" onToggle={event=>setIllustrated(event.currentTarget.open)}>
   <summary><CardMark kind="rules"/> <LocalizedText source="Illustrated rules"/></summary>
   {illustrated&&<GameRulePreview game={game} motionOff={motionOff} illustration={illustration}/>}
  </details>
 </dialog>,document.body)
}

function RuleCopy({game,variant,rule,context,source}:{game:Game;variant?:GameGuideVariant;rule:string;context?:ReactNode;source?:string}){
 return <>{context&&<div className="game-details-context">{context}</div>}
  <h3><LocalizedText source="Rules"/></h3><LocalizedGameGuide game={game} variant={variant} englishRules={rule}/>
  {source&&<a className="game-context-source" href={source} target="_blank" rel="noreferrer"><LocalizedText source="Show context reference"/></a>}</>
}

export function CardMark({kind}:{kind:'play'|'inspect'|'close'|'choose'|'rules'}){
 const paths={play:'M8 5 19 12 8 19Z M4 4v16',inspect:'M3 12s4-6 9-6 9 6 9 6-4 6-9 6-9-6-9-6Z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  close:'m6 6 12 12M18 6 6 18',choose:'m5 12 4.5 4.5L19 7',rules:'M12 6v14m0-14C9 3 5 4 3 5v13c3-1 6-1 9 2 3-3 6-3 9-2V5c-2-1-6-2-9 1Z'}
 return <svg className="card-mark" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={paths[kind]}/></svg>
}
