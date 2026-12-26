import {opensWithRoundScene,scenePlayers} from './round-scene'
import {RoundCountIn} from './round-count-in'
import {MontageLesson,montagePracticeRules} from './montage-ui'
import {MemoryDuelLesson} from './memory-duel-ui'
import {total} from './mancala'
import React,{Suspense,lazy,useEffect,useLayoutEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {titles,tutorials,isDuel,type Game} from './engine'
import {defaults,explain,episodePokerRoster,episodePokerRules,holdAuctionRules,isHoldAuction,humanOnly,seatRules,seatCapacity,seatStartError,nickname,validCode,type Command,type Snapshot} from './room'
import {globalTable,hostRoom,joinRoom,practice,type SessionState,type ConnectOptions,type Session} from './session'
import catalog from './catalog.json'
import {GalleryCard} from './gallery-card'
import {localizedSeatName,I18nProvider,LanguagePicker,localizedHref,localizedGameSearchText,useI18n} from './i18n'
import {StartHere} from './start-here'
import {QuickPlay,type QuickPlayGame} from './quick-play'
import {gameSearchKey} from './game-search'
import {getGameVenue} from './game-venues'
import {BrandSeal} from './brand-seal'
import {CodexEntry} from './codex-entry'
import {introUiCopy} from './intro-story-copy'
import {PageTurn,type PageTurnScreen} from './page-turn'
import {base,brand,currentSeason,seasons,seasonHref} from './brand'
import './style.css'
import './design.css'
import './arena-refresh.css'
import {TableBriefing} from './table-briefing'
import {ChamberGlyph} from './blind-match'
import {getPlayerLook,PlayerPortrait,PlayerWardrobe} from './player-wardrobe'
import {GameFeedbackControls,useGameFeedback} from './game-feedback'
import './cinematic.css'
import './library.css'
import {ChapterArt,LandingMark,LandingPainting} from './landing-art'
import './landing-art.css'
import './room-stage.css'
import './codex.css'
import {ChapterBookmarks,GalleryDiscovery,EntryNameplate,EntryInviteTag,FolioMark,useGalleryFilters,venueBins} from './folio-controls'
import {fitsGalleryPlayers} from './gallery-filters'
import {PartyActionBar,PartyGlyph,PartyMechanicPreview,PartyRoster,PartyTable} from './party-table'
import {TableInstruments} from './table-instruments'
import {FolioTransition,stageFolio} from './stage-folio'
import {LeagueStandings,MatchRecord,ReturnToLobby} from './match-record'
import {MatchHelp,MatchInstruments,useBoardFocus} from './match-play'
import {RematchConsent} from './rematch-consent'
import {useOfflinePractice} from './offline-practice'
import {loadTable,TableLoadBoundary} from './lazy-table'
import {ArenaTable,warmTable,loadTimeHold,loadHeavy13,loadThreeRow,loadRelay,loadGradation,loadBigSmall,loadTripleDice,loadFlags,loadSymmetry,loadColorLink} from './arena-table'
import './game-experience.css'
import './typography.css'
import './global-table.css'
import './room-guidance.css'
import {GoalToggle} from './table-ornaments'
import {VisualGuide} from './visual-guide'
import {GameToken} from './game-identity'
import {useTableMotion} from './table-motion'
import './table-polish.css'
import {globalCopy} from './global-copy'
import {publicListingCopy} from './public-listing-copy'
import {readGlobalGuest,forgetGlobalGuest,writeGlobalGuest,type GlobalGuest} from './global-resume'
import {TableChat} from './table-chat'
const HotSeatPlay=lazy(()=>loadTable(()=>import('./hot-seat-ui')).then(module=>({default:module.HotSeatPlay})))
const ThreeRowLesson=lazy(()=>loadThreeRow().then(m=>({default:m.ThreeRowLesson})))
const RelayLesson=lazy(()=>loadRelay().then(m=>({default:m.RelayLesson})))
const GradationLesson=lazy(()=>loadGradation().then(m=>({default:m.GradationLesson})))
const BigSmallLesson=lazy(()=>loadBigSmall().then(m=>({default:m.BigSmallLesson})))
const TripleDiceLesson=lazy(()=>loadTripleDice().then(m=>({default:m.TripleDiceLesson})))
const FlagsLesson=lazy(()=>loadFlags().then(m=>({default:m.FlagsLesson})))
const SymmetryPuzzleLesson=lazy(()=>loadSymmetry().then(m=>({default:m.SymmetryPuzzleLesson})))
const ColorLinkLesson=lazy(()=>loadColorLink().then(m=>({default:m.ColorLinkLesson})))
const Heavy13Lesson=lazy(()=>loadHeavy13().then(m=>({default:m.Heavy13Lesson})))
// Keep the first playable cards stable on home and across the season shelves.
const galleryLeads:readonly Game[]=['blind','morris','auction','point']
const games:Game[]=[...galleryLeads,...(Object.keys(titles) as Game[]).filter(game=>!galleryLeads.includes(game))]
const catalogGame=new Map(catalog.filter(row=>row.game).map(row=>[row.game,row]))
const route=()=>{const [page,query]=location.hash.slice(1).split('?');return {page,room:new URLSearchParams(query).get('room')??''}}
const cleanCode=(x:string)=>x.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6)
const invite=(code:string)=>location.origin+base+'#/join?room='+code
const joinStatus={signaling:'Contacting signaling…',peer:'Opening a direct connection…',snapshot:'Waiting for the host’s room state…'} as const
function App(){
 // The pre-rendered shelf and the interactive home have different heights.
 // Resolve a direct gallery link again after React replaces the static page.
 useLayoutEffect(()=>{
  if(location.hash==='#play')document.getElementById('play')?.scrollIntoView({behavior:'instant'})
 },[])
 const [guideMatch,setGuideMatch]=useState<string|null>(null)
 const [showGoals,setShowGoals]=useState(false)
 const {locale,t,text,gameTitle}=useI18n()
 const startRoute=route()
 const [code,setCode]=useState(cleanCode(startRoute.room))
 const [name,setName]=useState(()=>{try{const stored=JSON.parse(sessionStorage.getItem('arena-resume-'+startRoute.room)??'null');return typeof stored?.name==='string'?stored.name:''}catch{return ''}})
 const [room,setRoom]=useState('')
 const [sameDevice,setSameDevice]=useState(false)
 const [replayIntro,setReplayIntro]=useState(0)
 const sameDeviceOrigin=useRef<number|null>(null)
 useLayoutEffect(()=>{
  if(!sameDevice&&sameDeviceOrigin.current!==null){
   document.getElementById('same-device-play')?.focus({preventScroll:true})
   window.scrollTo({top:sameDeviceOrigin.current,behavior:'instant'})
   sameDeviceOrigin.current=null
  }
 },[sameDevice])
 const [kind,setKind]=useState<'host'|'join'|'global'|'solo'|null>(null)
 const [state,setState]=useState<SessionState>({phase:'offline',snapshot:null,error:''})
 const feedback=useGameFeedback(state)
 const offlinePractice=useOfflinePractice()
 const [notice,setNotice]=useState('')
 const [inviteCopy,setInviteCopy]=useState<'copied'|'manual'|null>(null)
 const inviteInput=useRef<HTMLInputElement>(null)
 const [ice,setIce]=useState('')
 const selected=currentSeason()
 const [galleryFilters,setGalleryFilters]=useGalleryFilters(selected?.id)
 const [briefing,setBriefing]=useState<'preview'|'start'|'live'|null>(null)
 const [globalGuest,setGlobalGuest]=useState(readGlobalGuest)
 const [muted,setMuted]=useState<ReadonlySet<string>>(()=>new Set())
 const toggleMute=(id:string)=>setMuted(old=>{const next=new Set(old);if(next.has(id))next.delete(id);else next.add(id);return next})
 const gc=globalCopy[locale]
 const listingCopy=publicListingCopy[locale]
 const [publicPrompt,setPublicPrompt]=useState(false)
 const [boardSample,setBoardSample]=useState(false)
 const listing=state.publicListing
 const isPublic=listing==='listed'||listing==='paused'
 const tableSettings=useRef<HTMLDetailsElement>(null)
 function showTableSettings(){
  const panel=tableSettings.current
  if(!panel)return
  panel.open=true
  panel.querySelector('summary')?.focus({preventScroll:true})
  panel.scrollIntoView({block:'nearest'})
 }
 const globalAbort=useRef<AbortController|null>(null)
 const [joinWardrobe,setJoinWardrobe]=useState(false)
 const wardrobeToggle=useRef<HTMLButtonElement>(null)
 const [pendingEntry,setPendingEntry]=useState<'join'|'host'|'global'|null>(null)
 const [page,setPage]=useState(startRoute.page)
 const matchHeading=useRef<HTMLHeadingElement>(null)
 const practiceOrigin=useRef<{top:number,launcher:string,entering:boolean}|null>(null)
 const sig=useRef(0)
 const didAuto=useRef(false)
 const session=useRef<Session|null>(null)
 const submitEntry=pendingEntry??(page==='/join'?'join':'host')
 const snap=state.snapshot
 const countIn=state.phase==='online'?snap?.countIn:undefined
 const matchOpen=!!snap?.game
 const wasCounting=useRef<{between?:true}|undefined>(undefined)
 const resumeDiscardFocus=!countIn&&!!wasCounting.current?.between&&snap?.game?.game==='remove'
 useLayoutEffect(()=>{
  if(!countIn&&wasCounting.current&&!resumeDiscardFocus)matchHeading.current?.focus({preventScroll:true})
  wasCounting.current=countIn
 },[!!countIn,resumeDiscardFocus])
 const practiceLobby=kind==='solo'&&!!snap&&!matchOpen
 useLayoutEffect(()=>{
  const origin=practiceOrigin.current
  if(!origin)return
  if(kind==='solo'&&(practiceLobby||matchOpen)&&origin.entering){
   origin.entering=false
   matchHeading.current?.focus({preventScroll:true})
   window.scrollTo(0,0)
  }else if(!kind){
   practiceOrigin.current=null
   if(origin.launcher)document.getElementById(origin.launcher)?.focus({preventScroll:true})
   window.scrollTo(0,origin.top)
  }
 },[kind,practiceLobby,matchOpen])
 useEffect(()=>{
  if(!matchOpen){
   setBriefing(mode=>mode==='live'?null:mode)
   return
  }
  setBriefing(mode=>mode==='live'?mode:null)
  setBoardSample(false)
  if(countIn||!snap||resumeDiscardFocus)return
  // On tables without a countdown the removed briefing can leave focus on the body.
  const frame=requestAnimationFrame(()=>{
   if(document.activeElement===document.body)matchHeading.current?.focus()
  })
  return ()=>cancelAnimationFrame(frame)
 },[matchOpen,!!countIn])
 function connect(type:'host'|'join'|'global'|'solo',game:Game='blind',launcher='',resume?:GlobalGuest,quickStart?:true){
  const wardrobeLook=getPlayerLook()
  const options:ConnectOptions={appearance:wardrobeLook??undefined}
  let onlineName=''
  if(type!=='solo'){
   const n=resume?.name??nickname(name)
   if(!n){setPendingEntry(type);setNotice('Enter a nickname of 1–24 visible characters.');document.getElementById('nickname')?.focus();return}
   onlineName=n
   if(type==='join'&&!validCode(code)){setNotice('Enter the six-character invite code.');return}
   if(ice.trim()){
    const urls=ice.trim().split(/\s+/)
    if(urls.length>4||urls.some(x=>!/^stuns?:[\w.:[\]-]+$/i.test(x))){setNotice('Enter up to four STUN URLs, such as stun:example.net:3478.');return}
    options.iceServers=urls.map(urls=>({urls}))
   }
  }
  if(type==='solo'&&!kind)practiceOrigin.current={top:window.scrollY,launcher,entering:true}
  globalAbort.current?.abort();globalAbort.current=null
  if(type==='global'&&!resume){forgetGlobalGuest();setGlobalGuest(null)}
  setMuted(new Set(resume?.muted))
  const attempt=++sig.current
  session.current?.close();session.current=null
  setJoinWardrobe(false);setPublicPrompt(false);setBoardSample(false);setPendingEntry(null);setNotice('');setInviteCopy(null);setKind(type);setState({phase:'connecting',snapshot:null,error:''});setRoom(type==='join'?code:resume?.code??'')
  const listen=(v:SessionState)=>{
   if(attempt!==sig.current)return
   if(type==='global'&&(v.snapshot||v.publicResumeEnded))setGlobalGuest(readGlobalGuest())
   setState(v.publicResumeEnded?{...v,error:gc.resumeEnded}:v)
  }
  if(type==='solo'){
   session.current=practice(listen,options.appearance)
   if(game!=='blind')session.current.send({kind:'config',settings:{...defaults,game}})
   if(quickStart)session.current.send({kind:'start'})
  }else if(type==='global'&&resume){
   session.current=joinRoom(resume.code,resume.name,listen,{...options,publicRoom:true},resume)
  }else if(type==='global'){
   const controller=new AbortController();globalAbort.current=controller
   void globalTable(onlineName,listen,options,controller.signal).then(s=>{
    if(attempt!==sig.current){s.close();return}
    session.current=s;setRoom(s.code)
   }).catch(e=>listen({phase:'offline',snapshot:null,error:e instanceof Error&&e.message==='global-full'?gc.busy:e instanceof Error&&e.message==='global-unreachable'?listingCopy.unreachable:gc.failed}))
  }else if(type==='join'){
   location.hash='/join?room='+code
   session.current=joinRoom(code,onlineName,listen,options)
  }else{
   void hostRoom(onlineName,listen,options).then(s=>{
    if(attempt!==sig.current){s.close();return}
    session.current=s;setRoom(s.code)
   }).catch(()=>listen({phase:'offline',snapshot:null,error:'Couldn’t open signaling. Check your connection, retry, or try solo practice.'}))
  }
 }
 useEffect(()=>{
  const handler=()=>{const v=route();setPage(v.page);if(v.room){setCode(cleanCode(v.room));setPendingEntry(null)}}
  window.addEventListener('hashchange',handler)
  if(!didAuto.current){
   if(startRoute.page==='/join'&&name&&validCode(code)){didAuto.current=true;connect('join')}
   else if(startRoute.page!=='/join'){
    const query=new URLSearchParams(location.search)
    const play=query.get('play')
    const game=games.find(id=>id===(play??query.get('practice')))
    if(game){didAuto.current=true;connect('solo',game,'practice-gallery-'+game,undefined,play===game?true:undefined)}
   }
  }
  return ()=>{window.removeEventListener('hashchange',handler);++sig.current;globalAbort.current?.abort();session.current?.close()}
 },[])
 useEffect(()=>{
  if(kind!=='global'||!room)return
  const previous=readGlobalGuest()
  if(previous?.code===room)writeGlobalGuest({...previous,muted:[...muted].slice(-64)})
 },[muted,kind,room])
 function leave(){
  if(kind==='solo'){
   const current=new URL(location.href)
   if(current.searchParams.has('practice')||current.searchParams.has('play')){
    current.searchParams.delete('practice');current.searchParams.delete('play')
    history.replaceState(history.state,'',current)
   }
  }
  globalAbort.current?.abort();globalAbort.current=null
  ++sig.current;session.current?.close();session.current=null
  if(kind==='global'){forgetGlobalGuest();setGlobalGuest(null)}
  else if(room)try{sessionStorage.removeItem('arena-resume-'+room)}catch{/* storage unavailable */}
  setBriefing(null);setBoardSample(false);setKind(null);setRoom('');setState({phase:'offline',snapshot:null,error:''});setNotice('');setInviteCopy(null);if(!practiceOrigin.current)location.hash='/'
 }
 useEffect(()=>{if(inviteCopy==='manual'){inviteInput.current?.focus();inviteInput.current?.select()}},[inviteCopy])
 async function copyInvite(){
  const attempt=sig.current
  try{
   await navigator.clipboard.writeText(invite(room))
   if(attempt===sig.current)setInviteCopy('copied')
  }catch{
   if(attempt!==sig.current)return
   if(inviteCopy==='manual'){inviteInput.current?.focus();inviteInput.current?.select()}
   setInviteCopy('manual')
  }
 }
 const command=(c:Command)=>{setNotice('');session.current?.send(c)}
 const host=snap?.host===snap?.you
 const nameOf=(id:string)=>snap?.seats.find(s=>s.id===id)?.name??'Unknown'
 const playable=games.filter(game=>!selected||catalogGame.get(game)?.season===selected.id)
 const typed=gameSearchKey(galleryFilters.query).split(/\s+/).filter(Boolean)
 const venueFilter=venueBins.find(bin=>bin.id===galleryFilters.venue)
 const inSeason=playable.filter(game=>!galleryFilters.season||catalogGame.get(game)?.season===galleryFilters.season)
 const venueKinds=new Set(inSeason.flatMap(game=>{const row=catalogGame.get(game);return row?[getGameVenue(row).kind]:[]}))
 const shown=inSeason.filter(game=>{
  const row=catalogGame.get(game),venue=row&&getGameVenue(row)
  if(!fitsGalleryPlayers(game,galleryFilters.players))return false
  if(venueFilter&&(!venue||!venueFilter.groups.includes(venue.kind)))return false
  const terms=gameSearchKey([localizedGameSearchText(game),row?.title,row?.genre,row?.id,row?.category,venue?.label,venue?.caption].join(' '))
  return typed.every(term=>terms.includes(term))
 })
 const choice=snap?.settings.game
 useEffect(()=>{if(choice)void warmTable(choice)?.catch(()=>{})},[choice])
 const holdAuction=!!snap&&isHoldAuction(snap.settings)
 useEffect(()=>{if(holdAuction)void loadTimeHold().catch(()=>{})},[holdAuction])
 const botBlocked=!!snap&&(holdAuction||humanOnly(snap.settings.game))
 const episodePoker=snap?.settings.game==='memoryPoker'&&snap.settings.memoryPokerMode==='episode'
 const episodeRoster=!!snap&&kind!=='solo'&&episodePokerRoster(snap.seats)
 const heavyTable=snap?.settings.game==='heavy13'
 useEffect(()=>{if(heavyTable)void loadHeavy13().catch(()=>{})},[heavyTable])
 const montagePractice=snap?.settings.game==='montage'&&kind==='solo'
 const limit=snap?seatCapacity(snap.settings,kind==='solo'):0
 const canStart=!!snap&&host&&state.phase==='online'&&!seatStartError(snap.settings,snap.seats,kind==='solo')
 const partyLobby=kind!=='solo'&&!!snap&&!snap.game
 const youReady=snap?.seats.find(s=>s.id===snap.you)?.ready
 const missingSeats=snap?Math.max(0,seatRules(snap.settings,kind==='solo').min-snap.seats.length):0
 const waitingSeats=snap?.seats.filter(s=>s.online&&!s.ready).length??0
 const partyNote=state.phase!=='online'?'Waiting for a connection.':!host?(youReady?'Ready. Waiting for the host.':'Ready up when you’re set.'):canStart?'The table is ready.':
  episodePoker&&!episodeRoster?'Episode-style duel needs two connected humans.':botBlocked&&snap?.seats.some(s=>s.bot)?'Remove bots to play this game.':
  missingSeats?'Add '+missingSeats+' more '+(missingSeats===1?'player.':'players.'):snap?.seats.some(s=>!s.online)?'Wait for offline players to reconnect or remove their seats.':
  'Waiting for '+waitingSeats+' '+(waitingSeats===1?'player':'players')+' to ready up.'
 const numberPlayable=(n:number)=>catalog.filter(x=>x.season===n&&x.game).length
 const seasonLibrary=page==='/join'?undefined:selected
 const isLanding=!sameDevice&&!kind&&!selected&&page!=='/join'
 const openSameDevice=()=>{sameDeviceOrigin.current=window.scrollY;setSameDevice(true)}
 const quickPlay=(game:QuickPlayGame,launcher:string)=>connect('solo',game,launcher,undefined,true)
 const sameDeviceEntry=<button id="same-device-play" type="button" className="front-cta chapter-entry-link" title={t('Same-device play')} onClick={openSameDevice}><FolioMark kind="stacks"/><span>{t('Same-device play')}</span></button>
 const roomEntry=(
   <form id="room-entry" tabIndex={-1} className="panel entrance entry-ticket-form" onSubmit={e=>{e.preventDefault();connect(submitEntry)}}>
    <h2><FolioMark kind={page==='/join'?'invite':'create'}/>{page==='/join'?t('Join a party'):t('Start or join a game')}</h2>
    <EntryNameplate><label htmlFor="nickname">{t('Nickname')}</label><input id="nickname" autoComplete="off" placeholder={t('e.g. Ash')} value={name} onChange={e=>setName(e.target.value)} maxLength={160} required/></EntryNameplate>
    {page!=='/join'&&<button className="primary entry-create" type={submitEntry!=='host'?'button':'submit'} onClick={submitEntry!=='host'?()=>connect('host'):undefined}><FolioMark kind="create"/>{t('Create party')}<FolioMark kind="arrow"/></button>}
    <div className="join-line"><EntryInviteTag><label htmlFor="invite">{t('Invite code')}</label><input id="invite" autoCapitalize="characters" spellCheck={false} value={code} onChange={e=>setCode(cleanCode(e.target.value))} placeholder="ABC234" maxLength={6}/></EntryInviteTag><button className="entry-join" type={submitEntry==='join'?'submit':'button'} onClick={submitEntry==='join'?undefined:()=>connect('join')}><FolioMark kind="join"/>{t('Join party')}</button></div>
    {page!=='/join'&&<section id="global-entry" className="global-entry" aria-labelledby="global-heading"><strong id="global-heading">{gc.label}</strong><p id="global-notice">{gc.notice}</p><button type="button" aria-describedby="global-notice" onClick={()=>connect('global')}><FolioMark kind="join"/>{gc.enter}</button>{globalGuest&&<div className="global-resume"><button type="button" onClick={()=>connect('global','blind','',readGlobalGuest()??globalGuest)}>{gc.resume}</button><button type="button" onClick={()=>{forgetGlobalGuest();setGlobalGuest(null)}}>{gc.forget}</button></div>}</section>}
    <div className="join-wardrobe">
     <button type="button" className="join-wardrobe-toggle" ref={wardrobeToggle} aria-expanded={joinWardrobe} aria-controls="join-wardrobe-drawer" onClick={()=>setJoinWardrobe(value=>!value)}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" width="21" height="21" aria-hidden="true" focusable="false"><path d="M12 8V6a3 3 0 1 0-3-3m3 5 8 5a2 2 0 0 1-1 4H5a2 2 0 0 1-1-4l8-5Z"/><path d="M8 20h8"/></svg>
      {t('Dress your avatar')} <span>{t('Optional')}</span>
     </button>
     <div id="join-wardrobe-drawer" hidden={!joinWardrobe}>{joinWardrobe&&<PlayerWardrobe onDone={()=>{setJoinWardrobe(false);wardrobeToggle.current?.focus()}}/>}</div>
    </div>
    <div className="entry-tools"><button type="button" className="plain" id="practice-entry" onClick={e=>connect('solo','blind',e.currentTarget.id)}><FolioMark kind="play"/>{t('Solo practice')}</button>
    <details className="entry-connection"><summary><FolioMark kind="settings"/>{t('Connection options')}</summary><p>For an online room, signaling is provided by PeerJS, with Google STUN for network discovery by default. Peers can learn network information; some networks can’t connect directly.</p><label htmlFor="ice">{t('Custom STUN URLs (optional)')}</label><input id="ice" value={ice} onChange={e=>setIce(e.target.value)} placeholder="stun:example.net:3478"/></details></div>
    {offlinePractice&&<small className="practice-availability" role="status">{offlinePractice==='ready'?'Ready for offline practice.':offlinePractice==='saving'?'Saving games for offline practice… Keep this page open.':offlinePractice==='updating'?'This release isn’t ready for offline play. Finish any open games, then close all Imp Plan tabs and reopen online.':'Offline files aren’t saved. Open or reload this page with an internet connection.'}</small>}
    {notice&&<p role="alert" className="error">{text(notice)}</p>}
   </form>
 )
 const setupHint=snap?.settings.game==='auction'&&kind!=='solo'&&snap.seats.some(seat=>seat.bot)?'Remove bots to use Hold & release.':
  snap?.settings.game==='memoryPoker'&&kind!=='solo'&&!episodeRoster?'Episode-style duel needs two connected human players.':
  snap?.settings.game==='knight'&&(snap.settings.size??5)===5?'Closed tours are available on the 6 × 6 and 8 × 8 boards.':undefined
 const listingControl=partyLobby&&host&&listing!==undefined&&<div className="room-listing">
    {publicPrompt&&!isPublic&&listing!=='opening'?<div className="listing-confirm" aria-label={listingCopy.confirm} role="group">
     <p>{listingCopy.explain}</p><button type="button" className="primary" onClick={()=>{setPublicPrompt(false);void session.current?.setPublicListing?.(true)}}>{listingCopy.confirm}</button>
     <button type="button" onClick={()=>setPublicPrompt(false)}>{listingCopy.cancel}</button>
    </div>:<button type="button" disabled={listing==='opening'||state.phase!=='online'} className="listing-toggle" onClick={()=>isPublic?void session.current?.setPublicListing?.(false):setPublicPrompt(true)}>
     <PartyGlyph kind="open"/>{listing==='opening'?listingCopy.working:isPublic?listingCopy.hide:listingCopy.share}
    </button>}
    {isPublic&&<span role="status">{listing==='paused'?listingCopy.paused:listingCopy.listed}</span>}
    {listing==='unavailable'&&<span role="status">{listingCopy.failed}</span>}
   </div>
 const lobbySettings=snap&&!snap.game?<details className="room-table-options" ref={tableSettings}>
  <summary><FolioMark kind="settings"/>{t('Table settings')}</summary>
  <TableInstruments snap={snap} solo={kind==='solo'} readOnly={!host||state.phase!=='online'} config={changes=>command({kind:'config',settings:{...snap.settings,...changes}})}/>
 </details>:null
 const tableChat=snap&&<TableChat key={snap.epoch} snap={snap} muted={muted} toggle={toggleMute} online={state.phase==='online'} send={text=>command({kind:'chat',text})}/>
 const finished=snap?.game?.done
 const consentNeeded=!!snap&&kind!=='solo'&&snap.seats.filter(seat=>!seat.bot).length>1
 const nextResult=finished&&snap?(snap.seriesDone&&consentNeeded?
  snap.rematch?.status==='ready'?()=>command({kind:'rematch-request',match:snap.match}):undefined:
  host?()=>command({kind:'next'}):undefined):undefined
 const playing=!!snap?.game
 const liveMatch=playing&&!finished
 const guideVariant=holdAuction?'hold':episodePoker?'episode':montagePractice?'practice':undefined
 const boardFocus=useBoardFocus(liveMatch?snap?.match:undefined,finished?snap?.match:undefined)
 const guideOpen=liveMatch&&snap?.match===guideMatch&&!boardFocus.focused
 const motionOff=feedback.prefs.motion==='off'
 const scene=stageFolio({invite:page==='/join',season:selected?.id,seat:kind==='global'?(host?'host':'join'):kind??undefined,
  game:snap?.game?.game??choice,match:playing?snap?.match:undefined,finished,hold:holdAuction})
 const turnScreen:PageTurnScreen|undefined=!kind?(page==='/join'?'invite':selected?`season-${selected.id}`:'home'):
  !snap?undefined:playing?(finished?'result':'match'):kind==='solo'?'practice':'party'
 useTableMotion(motionOff,turnScreen,countIn?'countdown':snap?.settings.game)
 const folio=scene.phase==='result'?null:<FolioTransition key={scene.key} scene={scene} motionOff={motionOff} suspend={!!briefing&&!playing}/>
 return <>
  {!sameDevice&&<PageTurn screen={turnScreen} motionOff={motionOff}/>}
  <CodexEntry active={isLanding} motionOff={feedback.prefs.motion==='off'} replaySignal={replayIntro}/>
  <header className={'bar'+(isLanding?' landing-bar':playing?' playing-bar':'')} data-board-focus={boardFocus.focused||undefined}><div className="wrap top">
   <a className="brand" href={localizedHref(base,locale)} onClick={e=>{if(kind||sameDevice)e.preventDefault()}}><BrandSeal/><span>{brand}<small>{t('Unofficial fan project')}</small></span></a>
    {!kind&&!sameDevice&&<ChapterBookmarks selected={selected?.id}/>}
   <LanguagePicker/><span className="pill alpha-pill">{t('Playable alpha')}</span>
  </div></header>
  <main className={'wrap'+(isLanding?' illustrated-landing':playing?' playing-arena':'')+(!kind&&!sameDevice?' collection-lobby':'')} data-live-arena={liveMatch||undefined} data-board-focus={boardFocus.focused||undefined}>
  {sameDevice?<TableLoadBoundary title="Same-device play"><Suspense fallback={<p role="status">Opening the local table…</p>}><HotSeatPlay onClose={()=>setSameDevice(false)} motionOff={motionOff} feedback={feedback}/></Suspense></TableLoadBoundary>:!kind?<>{seasonLibrary?<section className="season-heading" aria-labelledby="season-title">
   <div><p className="eyebrow">Season {seasonLibrary.id} · {seasonLibrary.year}{folio}</p><h1 id="season-title">{text(seasonLibrary.title)}</h1></div>
   <div className="front-actions"><QuickPlay season={seasonLibrary.id} open={quickPlay}/><a className="front-cta chapter-entry-link" href="#room-entry" title={t('Create or join a room')}><FolioMark kind="invite"/><span>{t('Create or join a room')}</span></a>{sameDeviceEntry}</div>
  </section>:<section className={'front-desk'+(selected?' season-desk':'')+(page==='/join'?' invite-desk':'')+(isLanding?' painted-desk':'')}>
   {isLanding&&<LandingPainting/>}
   <div className="front-copy">
    {selected&&<p className="eyebrow">Season {selected.id} · {selected.year}{folio}</p>}
    {isLanding&&<p className="eyebrow landing-kicker"><LandingMark mark="lantern"/> {t('THE STRATEGY CHAMBERS')}{folio}</p>}
    {!selected&&page==='/join'&&<span className="invite-folio-line" aria-hidden="true">{folio}</span>}
    <h1>{selected?text(selected.title):page==='/join'?t('Join a game'):'Imp Plan'}</h1>
    <p>{selected?numberPlayable(selected.id)+' '+t('playable games'):page==='/join'?t('Enter a nickname and your friend’s room code.'):t('Strategy games inspired by The Devil’s Plan. Play solo or invite friends.')}</p>
    {page!=='/join'&&<div className="front-actions"><QuickPlay open={quickPlay}/><a className="front-cta" href="#play"><LandingMark mark="table"/> {t('Browse games')}</a><a className="front-cta" href="#room-entry"><LandingMark mark="door"/> {t('Create or join a room')}</a>{sameDeviceEntry}<a className="front-cta" href="#global-entry"><FolioMark kind="join"/>{gc.label}</a>{isLanding&&<button type="button" className="front-cta opening-replay" onClick={()=>setReplayIntro(value=>value+1)} disabled={motionOff} title={motionOff?t('Play previews'):introUiCopy[locale].replay}><LandingMark mark="book"/>{introUiCopy[locale].replay}</button>}</div>}
   </div>
   {!isLanding&&roomEntry}
  </section>}
  {isLanding&&<StartHere play={(game,launcher)=>connect('solo',game,launcher)}/>}
  {!selected&&<section className="season-directory"><div className="section-head"><div><h2><LandingMark mark="lantern"/> {t('Browse by season')}</h2></div><p>{games.length} {t('playable games')}</p></div><div className="season-cards">{seasons.map(x=><a key={x.id} className={'season-card '+x.tone} href={localizedHref(seasonHref(x.id),locale)}>{isLanding&&<ChapterArt season={x.id}/>}<span className="season-sigil" aria-hidden="true">{x.roman}</span><div><p className="eyebrow">{t('Season {number}',{number:x.id})}</p><h3>{text(x.title)}</h3><small>{numberPlayable(x.id)} {t('playable')}</small></div><span className="season-arrow" aria-hidden="true"><LandingMark mark="arrow"/></span></a>)}</div></section>}
  <section className={'featured'+(seasonLibrary?' season-gallery':'')} id="play"><div className="section-head"><h2>{isLanding&&<LandingMark mark="table"/>}{selected?t('Play this season'):t('Pick a game')}</h2><div className="gallery-reel-actions"><GoalToggle show={showGoals} toggle={()=>setShowGoals(s=>!s)}/><p aria-live={shown.length===0?'off':'polite'}>{shown.length===playable.length?t('{count} playable',{count:playable.length}):t('{count} of {total}',{count:shown.length,total:playable.length})}</p><button className="preview-reel-control" title={motionOff?t('Play previews'):t('Pause previews')} type="button"  onClick={feedback.toggleMotion}>{motionOff?t('Play previews'):t('Pause previews')}</button></div></div>
  <GalleryDiscovery selected={selected?.id} filters={galleryFilters} change={setGalleryFilters} kinds={venueKinds} empty={shown.length===0}/>
  <div className="cards" data-art-view={!showGoals||undefined}>{shown.map(g=><GalleryCard key={g} game={g} entry={catalogGame.get(g)} motionOff={motionOff} practice={launcher=>connect('solo',g,launcher)}/>)}</div>
  </section>
  {seasonLibrary&&<div className="front-desk season-room">{roomEntry}</div>}
  {isLanding&&<section className="friends-corner" aria-label={t('Play with friends')}><div>{roomEntry}</div><div className="landing-table"><PlayerWardrobe/></div></section>}
  </>
  :<section className="room" inert={!!countIn} data-party-lobby={partyLobby||undefined} data-guest-lobby={partyLobby&&!host||undefined} data-practice-lobby={practiceLobby||undefined} data-playing={playing||undefined} data-live-match={liveMatch||undefined} data-board-focus={boardFocus.focused||undefined} data-game={snap?.game?.game} data-layout={snap?.game?.game==='blind'?'chamber':undefined}>
   <div className="section-head"><div><p className="eyebrow">{kind==='solo'?t('OFFLINE PRACTICE'):kind==='global'||isPublic?gc.label:t('PRIVATE PARTY')}{folio}</p><h1 ref={matchHeading} tabIndex={snap?.game||kind==='solo'?-1:undefined}>{snap?.game&&liveMatch?<button className="guide-toggle" type="button" aria-expanded={guideOpen} aria-controls={guideOpen?'table-quick-guide':undefined} title={t('How to play')} onKeyDown={e=>{if(e.key==='Escape')setGuideMatch(null)}} onClick={()=>setGuideMatch(guideOpen?null:snap.match)}>
    <GameToken game={snap.game.game}/><span>{gameTitle(snap.game.game)}</span>
    <svg width="14" height="10" viewBox="0 0 14 10" aria-hidden="true"><path d="m2 2 5 5 5-5" stroke="currentColor" strokeWidth="2" fill="none"/></svg>
   </button>:snap?.game?<><GameToken game={snap.game.game}/>{gameTitle(snap.game.game)}</>:kind==='solo'?t('Practice lobby'):t('Party room')}</h1></div><div className="room-controls">{playing&&<MatchHelp open={()=>setBriefing('live')}/>}<GameFeedbackControls feedback={feedback} tableOptions={lobbySettings?showTableSettings:undefined} boardPreview={partyLobby&&!host?()=>setBoardSample(true):undefined}/><button className="room-leave" title={t('Leave room')} onClick={leave}>{playing&&<ChamberGlyph icon="exit"/>}<span>{t('Leave room')}</span></button></div></div>
   {kind==='global'&&host&&snap&&!snap.game&&snap.seats.length===1&&<p role="status">{gc.waiting}</p>}
   {kind!=='global'&&room&&!liveMatch&&<div className="invite">{partyLobby&&<PartyGlyph kind="invite"/>}<span>{t('Invite code')} <strong data-testid="room-code">{room}</strong></span>{snap&&<button onClick={()=>{void copyInvite()}}>{t('Copy invite')}</button>}{listingControl}
    {inviteCopy==='copied'&&<small role="status">{t('Invite copied.')}</small>}
    {inviteCopy==='manual'&&<div className="invite-manual"><p id="invite-copy-help">Couldn’t copy automatically. Copy the link below or share the invite code.</p><label>Invite link<input ref={inviteInput} readOnly value={invite(room)} aria-describedby="invite-copy-help" onFocus={e=>e.currentTarget.select()}/></label></div>}
   </div>}
   {kind==='global'&&listingControl}
   <p role="status" className="notice">{state.phase==='connecting'?joinStatus[state.joinStage??'signaling']:state.phase==='offline'?'Disconnected.':''}</p>
   {state.error&&<p role="alert" className="error">{text(state.error)}</p>}
   {state.phase==='offline'&&<div className="actions">{(!state.publicResumeEnded||kind!=='global')&&<button onClick={()=>{const saved=kind==='global'?readGlobalGuest():null;if(saved)connect(kind,'blind','',saved);else connect(kind)}}>{t('Retry')}</button>}<button onClick={()=>connect('solo')}>{t('Solo practice')}</button></div>}
   {guideOpen&&!countIn&&snap?.game&&<VisualGuide game={snap.game.game} live variant={guideVariant} motionOff={motionOff}/>}
   {!countIn&&liveMatch&&snap?.game&&<MatchInstruments onHelp={()=>setBriefing('live')} snap={{...snap,game:snap.game}} title={gameTitle(snap.game.game)} active={state.phase==='online'} control={boardFocus}/>}
   {snap&&!countIn&&<div className="room-grid"><div>
    {!snap.game?<><section className="panel lobby party-workspace"><PartyTable practice={kind==='solo'} game={snap.settings.game} settings={snap.settings} variant={holdAuction?'hold':episodePoker?'episode':undefined} canChoose={host} online={state.phase==='online'} motionOff={feedback.prefs.motion==='off'} error={state.error} guestSample={boardSample} closeGuestSample={()=>setBoardSample(false)} choose={game=>command({kind:'config',settings:{...snap.settings,game}})} preview={()=>setBriefing('preview')}/>
      <PartyActionBar note={partyLobby?partyNote:missingSeats?t('Add a bot for each empty required seat to start.'):undefined}>
       {host?<><button className="primary" disabled={!canStart} onClick={()=>setBriefing('start')}><FolioMark kind="play"/>{t('Start match')}</button><button title={t('Add bot')} disabled={state.phase!=='online'||snap.seats.length>=limit||botBlocked} onClick={()=>command({kind:'bot'})}><PartyGlyph kind="bot"/><span className={practiceLobby&&botBlocked?'sr':undefined}>{t('Add bot')}</span></button></>:<button className="primary" disabled={state.phase!=='online'} onClick={()=>command({kind:'ready'})}>{youReady?t('Unready'):t('Ready up')}</button>}
      </PartyActionBar>
     </section>
     {practiceLobby&&lobbySettings}</>:<ArenaTable snap={{...snap,game:snap.game}} active={state.phase==='online'} nameOf={nameOf} command={command} resumeDiscardFocus={resumeDiscardFocus}
     send={(action,expectedMatch)=>session.current?.send(action,expectedMatch)} practice={kind==='solo'} motionOff={motionOff}
     receivedAt={state.receivedAt} holdRejection={state.holdRejection}
     openBlindPractice={kind==='solo'&&snap.game.chamberUnlock?.mine?.phase==='opened'?()=>connect('solo','blind'):undefined}
     blindActions={snap.game.game==='blind'?{
      onReturn:host?()=>{if(finished||window.confirm('End this match and return to the lobby?'))command({kind:'lobby'})}:undefined,
      onExport:finished?()=>exportMatch(snap):undefined,
      next:nextResult?{label:snap.seriesDone?'Rematch':'Next leg',run:nextResult}:undefined,
      extra:finished?<LeagueStandings snap={snap} name={nameOf}/>:undefined,
      resultFolio:finished?<FolioTransition key={scene.key} scene={scene} motionOff={motionOff}/>:undefined,
     }:undefined}>

     {finished?<MatchRecord snap={snap} name={nameOf} active={state.phase==='online'} onExport={()=>exportMatch(snap)}
      onReturn={host?()=>command({kind:'lobby'}):undefined} onNext={nextResult} folio={<FolioTransition key={scene.key} scene={scene} motionOff={motionOff}/>}/>
      :host&&<ReturnToLobby active={state.phase==='online'} onReturn={()=>{if(window.confirm('End this match and return to the lobby?'))command({kind:'lobby'})}}/>}
    </ArenaTable>}
    {finished&&snap.seriesDone&&consentNeeded&&<RematchConsent key={snap.match} match={snap.match}
     view={snap.rematch} active={state.phase==='online'} you={snap.you} table={gameTitle(snap.settings.game)} name={nameOf} send={command}/>}
   </div>{(!liveMatch||kind!=='solo'&&!snap.game?.fragments?.strict)&&<aside className={liveMatch?'match-secondary':undefined}>{liveMatch?null:partyLobby?<PartyRoster snap={snap} capacity={limit} canRemove={host} online={state.phase==='online'} remove={seat=>command({kind:'kick',seat})}/>:<section className="panel roster"><h2>{t('Seats')} <small>{snap.seats.length}/{limit}</small></h2>{snap.seats.map((s,i)=><div key={s.id} className="seat"><span className="avatar" data-seat-look={s.appearance}>{s.appearance===undefined?s.bot?'◈':i+1:<PlayerPortrait look={s.appearance} decorative/>}</span><div><strong>{localizedSeatName(s,locale)}</strong><small>{text(s.id===snap.host?'Host':s.bot?'Bot':!s.online?'Offline':s.ready?'Ready':'Not ready')} · {t('Seat {number}',{number:i+1})}</small></div>{host&&s.id!==snap.host&&!snap.game&&<button aria-label={t('Remove {name} from seat {number}',{name:localizedSeatName(s,locale),number:i+1})} onClick={()=>command({kind:'kick',seat:s.id})}>×</button>}</div>)}</section>}
   {kind!=='solo'&&(!snap.game?.fragments?.strict||snap.game.done)&&(liveMatch?<details className="panel chat match-chat"><summary><PartyGlyph kind="chat"/>{t('Table talk')}</summary>{tableChat}</details>:<section className="panel chat"><h2>{partyLobby&&<PartyGlyph kind="chat"/>}{t('Table talk')}</h2>{tableChat}</section>)}</aside>}{partyLobby&&lobbySettings}</div>}
  </section>}
   {snap&&countIn&&<RoundCountIn game={snap.settings.game} key={countIn.label+countIn.round+snap.match} title={gameTitle(snap.settings.game)} round={countIn.round??1} label={countIn.label} seats={scenePlayers(snap,countIn.seats??snap.seats.map(s=>s.id))} between={countIn.between} until={countIn.until} hostNow={snap.hostNow} receivedAt={state.receivedAt} motionOff={motionOff} cancel={host&&(countIn.cancellable??!snap.game)?()=>command({kind:'cancel-count-in'}):undefined}/>}
   {briefing&&snap&&(!snap.game||briefing==='live')&&!countIn&&<TableBriefing inMatch={briefing==='live'} canStartFromLobby={host} strictRecall={snap.settings.fragmentStrict} closedTour={snap.settings.closed} key={snap.settings.game+':'+episodePoker+':'+holdAuction+':'+(snap.settings.flagsMode??'')} game={snap.settings.game} seats={snap.seats} hold={holdAuction} motionOff={motionOff} setupHint={briefing==='preview'?setupHint:undefined} mechanic={briefing==='preview'?<PartyMechanicPreview game={snap.settings.game} variant={holdAuction?'hold':episodePoker?'episode':undefined} motionOff={feedback.prefs.motion==='off'}/>:undefined} caption={holdAuction?'The table shares the round clock and results, never your live bid.':episodePoker?'Two duelists. The grid is read together; each pair is locked privately.':explain(snap.settings.game,snap.seats.length)} variant={holdAuction?{label:'Hold & release · episode-inspired',rules:holdAuctionRules,demo:()=> <img style={{display:'block',width:'100%',height:'auto',borderRadius:4}} src={base+'art/time-auction-chamber.svg'} alt="The timekeepers’ cabinet" width={1200} height={660}/>}:episodePoker?{label:'Episode-style duel',rules:episodePokerRules,demo:step=><MemoryDuelLesson step={step}/>} :snap.settings.game==='montage'?{label:montagePractice?'FAN RULES · SOLO PRACTICE':'FAN RULES',rules:montagePractice?montagePracticeRules:tutorials.montage,demo:step=><MontageLesson step={step}/>} :snap.settings.game==='colorLink'?{label:'6 × 6 FAN TABLE',rules:tutorials.colorLink,demo:step=><TableLoadBoundary title="Color Link"><Suspense fallback={<span data-lesson-pending role="status">Preparing route example…</span>}><ColorLinkLesson step={step}/></Suspense></TableLoadBoundary>} :snap.settings.game==='coopPuzzle'?{label:'FAN RULES · MOSAIC RELAY',rules:tutorials.coopPuzzle,demo:step=><TableLoadBoundary title="Cooperative Puzzle"><Suspense fallback={<span data-lesson-pending role="status">Preparing the mosaic…</span>}><RelayLesson step={step}/></Suspense></TableLoadBoundary>}:snap.settings.game==='gradation'?{label:'FAN RULES · WEIGHT ALLOCATION',rules:tutorials.gradation,demo:step=><TableLoadBoundary title="Gradation"><Suspense fallback={<span data-lesson-pending role="status">Opening the cabinet…</span>}><GradationLesson step={step}/></Suspense></TableLoadBoundary>}:snap.settings.game==='bigSmall'?{label:'FAN RULES · FICTIONAL CHIPS',rules:tutorials.bigSmall,demo:step=><TableLoadBoundary title="Big Small"><Suspense fallback={<span data-lesson-pending role="status">Preparing the comparison…</span>}><BigSmallLesson step={step}/></Suspense></TableLoadBoundary>}:snap.settings.game==='tripleDice'?{label:'FAN RULES · DICE & FORECAST',rules:tutorials.tripleDice,demo:step=><TableLoadBoundary title="Triple Dice"><Suspense fallback={<span data-lesson-pending role="status">Opening tray example…</span>}><TripleDiceLesson step={step}/></Suspense></TableLoadBoundary>}:snap.settings.game==='flags'?{label:'FAN RULES · FLAG MEMORY',rules:tutorials.flags,demo:step=><TableLoadBoundary title="Flags Around the World"><Suspense fallback={<span data-lesson-pending role="status">Preparing the flag archive…</span>}><FlagsLesson step={step}/></Suspense></TableLoadBoundary>}:snap.settings.game==='threeRow'?{label:'FAN RULES · SEALED ROLES',rules:tutorials.threeRow,demo:step=><TableLoadBoundary title="Four-Player Three in a Row"><Suspense fallback={<span data-lesson-pending role="status">Preparing the print block…</span>}><ThreeRowLesson step={step}/></Suspense></TableLoadBoundary>} :snap.settings.game==='symmetry'?{label:'FAN RULES · PRIVATE BOARDS',rules:tutorials.symmetry,demo:step=><TableLoadBoundary title="Symmetrical Puzzle"><Suspense fallback={<span data-lesson-pending role="status">Preparing mirror tiles…</span>}><SymmetryPuzzleLesson step={step}/></Suspense></TableLoadBoundary>} :snap.settings.game==='heavy13'?{label:'FAN RULES · 2–7 SEATS',rules:tutorials.heavy13,demo:step=><TableLoadBoundary title="Heavy 13"><Suspense fallback={<span data-lesson-pending role="status">Preparing example…</span>}><Heavy13Lesson step={step}/></Suspense></TableLoadBoundary>} :undefined} close={()=>setBriefing(null)} start={briefing==='start'&&host?{enabled:canStart,confirm:()=>{if(!holdAuction&&opensWithRoundScene(snap.settings.game,snap.seats.length)){setBriefing(null);command({kind:'start',countIn:true})}else command({kind:'start'})}}:undefined}/>}
  </main>
  <footer className={'wrap footer'+(isLanding?' landing-footer':'')}><strong>{isLanding&&<BrandSeal/>}{brand}</strong><span>{t('Fan-made and not affiliated with Netflix. No real stakes.')}</span></footer>
 </>
}
function exportMatch(snap:Snapshot){
 const g=snap.game
 if(!g?.done)return
 const seats=Object.fromEntries(snap.seats.map(s=>[s.id,s.name]))
 const out={game:titles[g.game],rules:g.gemMarket?'gem-black-market-fan-1':g.zoo?'zoo-fan-reserve-1':g.sigilDeduction?'sigil-deduction-fan-1':g.halloweenMonster?'halloween-monster-fan-1':g.crookedCops?'crooked-cops-fan-1':g.game==='virusGame'?'virus-game-fan-1':g.rulesRace?'rules-race-fan-1':g.chamberUnlock?'secret-chamber-unlock-fan-1':g.hiddenWell?'hidden-well-fan-1':g.questionTruth?'question-and-truth-fan-1':g.mysteryMarket?'mystery-stock-market-fan-1':g.eitherOr?'either-or-fan-1':g.sniperHoldem?'sniper-holdem-prison-fan-1':g.prisonPuzzle?'prison-puzzle-fan-1':g.cardJanggi?'card-janggi-fan-1':g.dicePoker?'dice-poker-original-fan-1':g.secretVault?'secret-vault-fan-1':g.hitStay?'hit-stay-fan-1':g.treasureIsland?'treasure-island-fan-1':g.piggyBank?'piggy-bank-fan-1':g.equationTower?'equation-tower-fan-1':g.doubtBet?'doubt-and-bet-fan-1':g.unknown?'unknown-fan-1':g.equationHighLow?'equation-high-low-fan-1':g.coopPuzzle?'cooperative-puzzle-fan-1':g.gradation?'gradation-fan-1':g.bigSmall?'big-small-fan-1':g.tripleDice?'triple-dice-fan-1':g.auctionBingo?'auction-bingo-fan-1':g.hiddenWord?'hidden-word-fan-1':g.flags?'flags-fan-1':g.threeRow?'three-row-fan-1':g.symmetry?'symmetry-fan-1':g.colorLink?'color-link-fan-1':g.heavy13?'heavy-13-fan-1':g.timeHold?'time-auction-hold-fan-1':g.memoryDuel?'memory-poker-episode-duel-1':'fan-alpha-1',...(g.secretVault?.result?{secretVault:{result:g.secretVault.result,elapsedMs:g.secretVault.finishedMs,triesLeft:g.secretVault.triesLeft,virtualSeals:g.secretVault.reward}}:{}),...(g.halloweenMonster?.results?{halloweenMonster:{rounds:g.halloweenMonster.round,standings:g.halloweenMonster.results.map(({seat,...row})=>({name:seats[seat],...row}))}}:{}),...(g.gemMarket?.final?{gemMarket:{rounds:g.gemMarket.history.map(r=>({round:r.round,buyerCounts:r.buyerCounts,settlements:r.lines.map(({seat,...row})=>({name:seats[seat],...row}))})),standings:g.gemMarket.final.map(({seat,buddy,...row})=>({name:seats[seat],buddy:seats[buddy],...row}))}}:{}),...(g.treasureIsland?.result?{treasureIsland:{...g.treasureIsland.result,standings:g.treasureIsland.result.standings.map(({seat,...row})=>({name:seats[seat],...row}))}}:{}),...(g.coopPuzzle?{team:{outcome:g.coopPuzzle.reason,covered:g.scores[0],area:g.coopPuzzle.width*g.coopPuzzle.height,turns:g.coopPuzzle.turns,elapsedMs:g.coopPuzzle.elapsed}}:{}),...(g.gradation?{gradation:{teams:g.gradation.teams.map(t=>t.map(id=>seats[id])),winner:g.gradation.winner,totals:g.gradation.totals,marked:g.gradation.marked,rounds:g.gradation.history}}:{}),...(g.sigilDeduction?{sigilDeduction:{end:g.sigilDeduction.end,standings:g.sigilDeduction.standings.map(({id,...row})=>({name:seats[id],...row}))}}:{}),...(g.hitStay?{hitStay:{hands:g.hitStay.round,stacks:g.hitStay.seats.map(({id,chips})=>({name:seats[id],chips}))}}:{}),...(g.bigSmall?{bigSmall:{end:g.bigSmall.end,rounds:g.bigSmall.history.length,stacks:g.bigSmall.seats.map((id,i)=>({name:seats[id],chips:g.bigSmall!.chips[i]}))}}:{}),...(g.crookedCops?.results?{crookedCops:{outcome:g.crookedCops.outcome,standings:g.crookedCops.results.map(({id,...row})=>({name:seats[id],...row}))}}:{}),...(g.auctionBingo?.results?{auctionBingo:{standings:g.auctionBingo.results.map(({seat,...row})=>({name:seats[seat],...row}))}}:{}),...(g.flags?.results?{flags:{mode:g.flags.mode,standings:g.flags.results.map(({seat,...row})=>({name:seats[seat],...row}))}}:{}),...(g.symmetry?.results?{symmetry:g.symmetry.results.map(({seat,rank,score})=>({name:seats[seat],rank,solved:score.solved,elapsedMs:score.elapsedMs,partial:score.partial}))}:{}),...(g.timeHold?{rounds:g.timeHold.history.map(r=>({round:r.round,winner:r.winner?seats[r.winner]:null,seconds:r.elapsedTenths/10})),ranks:g.timeHold.ranks?.map(group=>group.map(id=>seats[id]))}:{}),...(g.heavy13?{penalties:g.heavy13.scores.map(s=>({name:seats[s.seat],count:s.penalty,lastPlacement:s.lastPenalty})),leaders:g.heavy13.leaders.map(id=>seats[id])}:{}),...(g.montage?{team:{mode:g.montage.mode,outcome:g.montage.outcome,cleared:g.montage.clearedRounds,rounds:g.montage.totalRounds,errors:g.montage.errors,pieces:g.montage.pieces.map(p=>({name:seats[p.seat],pieces:p.pieces}))}}:{}),...(g.wallGo?{territory:{turns:g.wallGo.turns,reason:g.wallGo.end,neutral:g.wallGo.territory.neutral,areas:g.seats.map((s,i)=>({name:seats[s],cells:g.wallGo!.territory.scores[i]}))}}:{}),...(g.zoo?.results?{zoo:{rounds:g.zoo.round,standings:g.zoo.results.map(({seat,score,lines,doubled})=>({name:seats[seat],score,lines:lines.length,doubled}))}}:{}),...(g.memoryDuel?{deal:g.memoryDuel.dealNumber,outcome:g.memoryDuel.result?.kind}:{}),...(g.piece?{team:{...g.piece.score,clues:g.piece.hints}}:{}),...(g.tower?{team:{...g.tower.score,maximum:g.tower.columns.length}}:{}),...(g.scale?{team:{score:g.scale.score,maximum:5,weighings:g.scale.log.length}}:{}),...(g.fragments?{team:{correct:g.fragments.correct,total:g.fragments.total,passed:g.fragments.passed,strict:g.fragments.strict}}:{}),winner:g.winner?seats[g.winner]:null,fixtures:snap.fixtures.slice(0,snap.fixture+1).map(f=>({seats:f.sides.map(s=>seats[s]),winner:f.winner?seats[f.winner]:null})),scores:!g.sigilDeduction&&!g.secretVault&&!g.hitStay&&!g.heavy13&&!isDuel(g.game)?g.seats.map((s,i)=>({name:seats[s],points:g.scores[i],...(g.fence?.results?{solvedSeconds:(g.fence.results.find(r=>r.id===s)?.elapsed??null)===null?null:g.fence.results.find(r=>r.id===s)!.elapsed!/1000}:{}),...(g.spot?.results?.[s]?{adjustedSeconds:g.spot.results[s][1]/1000}:{}),...(g.mancala?{colorScores:g.mancala.points[i],total:total(g.mancala.points[i])}:{}),...(g.game==='auction'&&!g.timeHold?{timeBank:g.credits[i]/1000}:{})})):undefined}
 const url=URL.createObjectURL(new Blob([JSON.stringify(out,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='mind-arena-result.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
}
class TableRecovery extends React.Component<{children:React.ReactNode},{failed:boolean}>{
 state={failed:false}
 static getDerivedStateFromError(){return {failed:true}}
 render(){return this.state.failed?<main className="wrap"><h1>Table unavailable</h1><p>This table could not be displayed.</p><a href={base}>Leave and return home</a></main>:this.props.children}
}
createRoot(document.getElementById('root')!).render(<I18nProvider><TableRecovery><App/></TableRecovery></I18nProvider>)
