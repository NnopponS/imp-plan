import {Component,lazy,Suspense,useId,useLayoutEffect,useRef,useState,type ComponentProps,type ReactNode} from 'react'
import {createPortal} from 'react-dom'
import {GameArt} from './art'
import {useCardPress} from './card-press'
import {CardMark,GameDetailsDialog} from './game-details'
import {GameCardIdentity,GameVenue} from './game-identity'
import {GameLanguageBadge} from './game-language-badge'
import {type Game} from './engine'
import {gameGuidePath,gamePlayerInfo} from './game-experience'
import {localizedHref,useI18n} from './i18n'
import {gameGoal} from './game-goals'
import './card-shelf.css'
const GameTrailer=lazy(()=>import('./game-trailer').then(module=>({default:module.GameTrailer})))

export function GalleryCard({game,entry,motionOff,practice}:{game:Game;entry:ComponentProps<typeof GameCardIdentity>['entry']&{sources:string[]}|undefined;motionOff:boolean;practice:(launcher:string)=>void}){
 const {locale,t,gameTitle}=useI18n()
 const [sheet,setSheet]=useState<'cover'|'details'|'trailer'|null>(null)
 const cover=useRef<HTMLButtonElement>(null)
 const detail=useRef<HTMLButtonElement>(null)
 const watch=useRef<HTMLButtonElement>(null)
 const launcher='practice-gallery-'+game
 const press=useCardPress(()=>setSheet('cover'))
 const close=()=>setSheet(null)
 const play=()=>{close();practice(launcher)}
 const people=gamePlayerInfo(game)
 return <article className="card experience-card" data-cover-card>
  <GameArt mode={game} motionOff={motionOff}/>
  <button {...press} className="game-cover-hit" type="button" ref={cover} aria-label={t('Open {game}',{game:gameTitle(game)})} title={t('Game preview')} aria-haspopup="dialog"/>
  <div className="game-card-body">
   <a className="game-card-guide-link" href={localizedHref(gameGuidePath(game),locale)}><GameCardIdentity game={game} entry={entry}/></a>
   <GameLanguageBadge game={game}/>
   <p className="game-card-objective">{gameGoal(game,locale)}</p>
   <div className="game-card-meta"><span title={t('{count} players',{count:people.label})}><PlayerMark/>{people.label}</span><span className="card-solo" title={people.soloBots?t('Solo + bots'):t('Solo')}>
    <svg width="19" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
     {people.soloBots?<path d="M12 3v4m-1-4h2M6 7h12q3 0 3 3v7q0 3-3 3H6q-3 0-3-3v-7q0-3 3-3ZM8 12v2m8-2v2m-6 3h4M1 12v3m22-3v3"/>:<path d="M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 1 0 0 9Zm-8 9q0-7 8-7t8 7Z"/>}
    </svg><span>{people.soloBots?t('Solo + bots'):t('Solo')}</span></span>{entry&&<span className="game-card-season">S{entry.season}</span>}</div>
   <div className="game-card-actions">
    <button type="button" className="game-practice-mark" id={launcher} onClick={play} aria-label={t('Practice {game}',{game:gameTitle(game)})} title={t('Play')}><CardMark kind="play"/><span>{t('Play')}</span></button>
    <button type="button" className="game-watch-trigger" ref={watch} title={t('Watch')} onClick={()=>setSheet('trailer')} aria-label={t('Watch {game}',{game:gameTitle(game)})} aria-haspopup="dialog"><CardMark kind="inspect"/><span>{t('Watch')}</span></button>
    <button type="button" className="game-details-trigger" ref={detail} onClick={()=>setSheet('details')} aria-label={t('Details for {game}',{game:gameTitle(game)})} title={t('Rules')} aria-haspopup="dialog"><CardMark kind="rules"/><span>{t('Rules')}</span></button>
   </div>
  </div>
  {sheet==='trailer'?<TrailerLoadBoundary fallback={<UnavailableTrailer game={game} close={close} restore={()=>watch.current?.focus({preventScroll:true})} play={play}/>}><Suspense fallback={<span className="sr" role="status">{t('Game preview')}</span>}><GameTrailer game={game} motionOff={motionOff} close={close} restore={()=>watch.current?.focus({preventScroll:true})} play={play}/></Suspense></TrailerLoadBoundary>:sheet&&<GameDetailsDialog game={game} motionOff={motionOff} source={entry?.sources[0]} context={entry&&<GameVenue entry={entry}/>}
   compact={sheet==='cover'} action={{verb:'Practice',run:play}} close={close} restore={()=> (sheet==='cover'?cover:detail).current?.focus({preventScroll:true})}/>}
 </article>
}

/** A failed optional preview must never replace the game collection. */
class TrailerLoadBoundary extends Component<{children:ReactNode;fallback:ReactNode},{failed:boolean}>{
 state={failed:false}
 static getDerivedStateFromError(){return {failed:true}}
 render(){return this.state.failed?this.props.fallback:this.props.children}
}

function UnavailableTrailer({game,close,restore,play}:{game:Game;close:()=>void;restore:()=>void;play:()=>void}){
 const {t,gameTitle}=useI18n()
 const modal=useRef<HTMLDialogElement>(null)
 const dismiss=useRef<HTMLButtonElement>(null)
 const returnTo=useRef(restore)
 const title=useId()
 useLayoutEffect(()=>{
  const dialog=modal.current
  dialog?.showModal()
  dismiss.current?.focus({preventScroll:true})
  return ()=>{dialog?.close();returnTo.current()}
 },[])
 return createPortal(<dialog ref={modal} className="game-details-modal" aria-labelledby={title} onCancel={event=>{event.preventDefault();close()}}>
  <header className="game-details-head"><h2 id={title}>{gameTitle(game)}</h2><button type="button" ref={dismiss} onClick={close} aria-label={t('Close preview')}><CardMark kind="close"/></button></header>
  <p className="game-details-rules" role="status">{t('Preview unavailable. You can still play.')}</p>
  <footer className="game-details-action"><button type="button" className="primary" onClick={play}><CardMark kind="play"/>{t('Play')}</button></footer>
 </dialog>,document.body)
}

function PlayerMark(){
 return <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8v-2c0-3 3-5 7-5s7 2 7 5v2H2Zm15-8a3.5 3.5 0 0 0 0-7m2 9c2 1 3 2 3 4v2h-3"/></svg>
}
