import {LocalizedText,useI18n as useActionI18n} from './i18n'
import {useCallback,useEffect,useRef,useState,type ReactNode} from 'react'
import {base,seasons,seasonHref} from './brand'
import type {GameVenueKind} from './game-venues'
import {emptyGalleryFilters,galleryFilterUrl,galleryQueryLimit,readGalleryFilters,type GalleryFilters,type GalleryVenue} from './gallery-filters'
import './folio-controls.css'

type Mark='search'|'folio'|'stacks'|'venue'|'play'|'archive'|'main'|'prize'|'prison'|'secret'|'exile'|'final'|'other'|'name'|'create'|'invite'|'join'|'settings'|'arrow'
const engraving:Record<Mark,string>={
 search:'M12.8 12.8l5.1 5.1M4 9.2a5.2 5.2 0 1 0 10.4 0 5.2 5.2 0 0 0-10.4 0Z',
 folio:'M3 4h5.5l1.5 2 1.5-2H17v12h-5.5L10 18l-1.5-2H3z M10 7v8M5 8h2.6M12.4 8H15',
 stacks:'M3 8l7-4 7 4-7 4z M3 11l7 4 7-4m-14 3 7 4 7-4',
 venue:'M3 5h14M3 10h14M3 15h14M6 3v4m7 1v4m-5 1v4',
 play:'M4 4h12v12H4zM8 7l5 3-5 3z',
 archive:'M5 3h8l3 3v11H5zm8 0v4h3M7.5 11h6m-6 2.5h5',
 main:'M10 3l7 7-7 7-7-7z M10 7l3 3-3 3-3-3z',
 prize:'M6 4h8v4a4 4 0 0 1-8 0zm0 2H3v1a4 4 0 0 0 3 3m8-4h3v1a4 4 0 0 1-3 3m-4 2v4m-3 0h6',
 prison:'M4 4h12v12H4zM8 4v12m4-12v12',
 secret:'M4 17V9a6 6 0 0 1 12 0v8z M10 12v2m0-5h.01',
 exile:'M3 14l7-10 7 10zm2 3h10m-5-9v3m0 2h.01',
 final:'M10 3l2.2 4.3 4.8.6-3.5 3.5.8 4.9-4.3-2.5-4.3 2.5.8-4.9L3 7.9l4.8-.6z',
 other:'M10 3.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13Zm-3 6.5h.01m3 0h.01m3 0h.01',
 name:'M3 5h14v10H3zM6 12c.2-2.1 3.8-2.1 4 0M8 8.2h.01M12.5 8.5H15m-2.5 3H15',
 create:'M4 17V9a6 6 0 0 1 12 0v8M2 17h16m-8-4v-5m-2.5 2.5h5',
 invite:'M3 7v6l3 3h11V4H6z M6.5 10h.01M10 4v12m3-9h2m-2 3h2m-2 3h2',
 join:'M10 4h6v12h-6m-6-6h9m-3-3 3 3-3 3',
 settings:'M10 4v2m0 8v2M4 10h2m8 0h2M5.7 5.7l1.4 1.4m5.8 5.8 1.4 1.4m0-8.6-1.4 1.4m-5.8 5.8-1.4 1.4M10 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',
 arrow:'M4 10h11m-4-4 4 4-4 4',
}
export function FolioMark({kind}:{kind:Mark}){
 return <svg className="folio-mark" viewBox="0 0 20 20" width="20" height="20" fill="none" aria-hidden="true" focusable="false"><path d={engraving[kind]} stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round"/></svg>
}
function ChapterSeal({season}:{season:number}){
 const bars=season===1?'M12 8v10':season===2?'M10 8v10m4-10v10':'M8 8v10m4-10v10m4-10v10'
 return <svg className="chapter-seal" viewBox="0 0 24 30" width="24" height="30" fill="none" aria-hidden="true" focusable="false">
  <path className="chapter-metal" d="M1 2h22v26l-11-5-11 5z"/>
  <path d="M4 5h16v19l-8-4-8 4z" stroke="currentColor" opacity=".45"/>
  <path d={bars} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
 </svg>
}
export function ChapterBookmarks({selected}:{selected?:number}){
 const {text:_actionText,href}=useActionI18n()
 return <nav className="topright season-nav chapter-bookmarks" aria-label={_actionText("Seasons")}>{seasons.map(chapter=><a className="chapter-bookmark" href={href(seasonHref(chapter.id))} key={chapter.id} aria-label={_actionText('Season {number}',{number:chapter.id})} aria-current={selected===chapter.id?'page':undefined} data-chapter={chapter.id}><ChapterSeal season={chapter.id}/><span>{chapter.title}</span></a>)}</nav>
}

export const venueBins:{id:GalleryVenue;name:string;groups:GameVenueKind[]}[]=[
 {id:'main',name:'Main',groups:['main','mini']},
 {id:'prize',name:'Prize',groups:['prize']},
 {id:'prison',name:'Prison',groups:['prison']},
 {id:'secret',name:'Hidden',groups:['secret']},
 {id:'exile',name:'Exile',groups:['exile']},
 {id:'final',name:'Final',groups:['final']},
 {id:'other',name:'Other',groups:['side','unconfirmed','unaired']},
]
const playerFilterCopy={
 en:{label:'Party size',any:'Any size',solo:'Solo without bots'},
 th:{label:'จำนวนผู้เล่น',any:'ทุกขนาดห้อง',solo:'เล่นคนเดียว ไม่ใช้บอต'},
 ko:{label:'파티 인원',any:'인원 제한 없음',solo:'봇 없이 혼자'},
 ja:{label:'パーティー人数',any:'人数指定なし',solo:'ボットなしのソロ'},
 zh:{label:'队伍人数',any:'不限人数',solo:'单人（无机器人）'},
} as const

export function useGalleryFilters(chapter?:number){
 const read=useCallback(()=>typeof window==='undefined'?emptyGalleryFilters:readGalleryFilters(new URLSearchParams(location.search),chapter),[chapter])
 const [filters,setFilters]=useState(read)
 useEffect(()=>{
  const restore=()=>setFilters(read())
  restore()
  window.addEventListener('popstate',restore)
  return()=>window.removeEventListener('popstate',restore)
 },[read])
 const change=useCallback((next:GalleryFilters,{typing=false}:{typing?:boolean}={})=>{
  const scoped=chapter?{...next,season:0}:next
  setFilters(scoped)
  try{
   const href=galleryFilterUrl(location.href,scoped)
   if(href===location.href)return
   // Discrete choices are navigable with Back/Forward. Typing edits the same entry.
   if(typing)history.replaceState(history.state,'',href)
   else history.pushState(history.state,'',href)
  }catch{/* Filtering still works when browser history is unavailable. */}
 },[chapter])
 return [filters,change] as const
}
export function GalleryDiscovery({selected,filters,change,kinds,empty=false}:{selected?:number;filters:GalleryFilters;change:ReturnType<typeof useGalleryFilters>[1];kinds:ReadonlySet<GameVenueKind>;empty?:boolean}){
 const {text:_actionText,href,locale}=useActionI18n()
 const copy=playerFilterCopy[locale]
 const search=useRef<HTMLInputElement>(null)
 const [open,setOpen]=useState(false)
 const count=Number(!!filters.season)+Number(!!filters.venue)+Number(!!filters.players)
 const hasFilters=!!filters.query||count>0
 const clear=()=>{change(emptyGalleryFilters);search.current?.focus()}
 return <div className="gallery-browser" role="search" aria-label={_actionText("Game library")}>
  <div className="gallery-search-row">
   <label className="gallery-search-field">
    <span className="sr"><LocalizedText source="Find playable games"/></span><FolioMark kind="search"/>
    <input ref={search} id="gallery-search" type="search" value={filters.query} maxLength={galleryQueryLimit} onChange={event=>change({...filters,query:event.target.value},{typing:true})} placeholder={_actionText("Search games")} />
   </label>
   <button className="gallery-filters-toggle" type="button" aria-expanded={open} aria-controls="gallery-filters" onClick={()=>setOpen(value=>!value)}><FolioMark kind="venue"/><span><LocalizedText source="Filters"/></span>{count>0&&<small aria-label={_actionText('{count} active',{count})}>{count}</small>}</button>
   <a className="gallery-guides" href={href(base+'games/')} aria-label={_actionText("Game guides")} title={_actionText("Game guides")}><FolioMark kind="folio"/><span><LocalizedText source="Game guides"/></span></a>
  </div>
  <div id="gallery-filters" className="gallery-filter-panel" hidden={!open}>
   {!selected&&<div className="gallery-filter-group" role="group" aria-label={_actionText("Season filters")}>
    <button type="button" aria-pressed={filters.season===0} onClick={()=>change({...filters,season:0})}><LocalizedText source="All seasons"/></button>
    {seasons.map(chapter=><button type="button" key={chapter.id} aria-pressed={filters.season===chapter.id} onClick={()=>change({...filters,season:chapter.id})}>{_actionText('Season {number}',{number:chapter.id})}</button>)}
   </div>}
   <div className="gallery-filter-group" role="group" aria-label={_actionText("Venue filters")}>
    {venueBins.filter(bin=>bin.groups.some(kind=>kinds.has(kind))||filters.venue===bin.id).map(bin=>
     <button type="button" key={bin.id} aria-pressed={filters.venue===bin.id} onClick={()=>change({...filters,venue:filters.venue===bin.id?undefined:bin.id})}><FolioMark kind={bin.id}/>{_actionText(bin.name)}</button>)}
   </div>
   <label className="gallery-player-filter">
    <span>{copy.label}</span>
    <select value={filters.players} onChange={event=>change({...filters,players:Number(event.target.value)})}>
     <option value={0}>{copy.any}</option>
     <option value={1}>{copy.solo}</option>
     {Array.from({length:15},(_,i)=>i+2).map(n=><option value={n} key={n}>{_actionText('{count} players',{count:n})}</option>)}
    </select>
   </label>
   {hasFilters&&!empty&&<button type="button" className="gallery-clear-filters" onClick={clear}><LocalizedText source="Clear filters"/></button>}
  </div>
  {empty&&<div className="gallery-empty"><p role="status"><LocalizedText source="No games match."/></p>{hasFilters&&<button type="button" className="gallery-clear-filters" onClick={clear}><LocalizedText source="Clear filters"/></button>}</div>}
 </div>
}

export function EntryNameplate({children}:{children:ReactNode}){
 return <div className="entry-identity entry-nameplate"><FolioMark kind="name"/>{children}</div>
}
export function EntryInviteTag({children}:{children:ReactNode}){
 return <div className="entry-invite-tag"><FolioMark kind="invite"/>{children}</div>
}
