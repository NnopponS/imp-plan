import {createContext,useCallback,useContext,useEffect,useMemo,useState,type ReactNode} from 'react'
import type {Game} from './engine'
import originalRules from './tutorials.json'
import originalCatalog from './catalog.json'
import localizedCatalog from './locales/catalog.json'
import variantSummaries from './locales/variants.json'
import runtimeMetadata from './locales/page-meta.json'
import localeFonts from './locales/fonts.json'
import {messageRows,type MessageKey,type MessageParams} from './locales/messages'
import './i18n.css'

export const locales=['en','th','ko','ja','zh'] as const
export type Locale=typeof locales[number]
export const localeStorageKey='imp-plan-language'
export const localeNames:Readonly<Record<Locale,string>>={en:'English',th:'ไทย',ko:'한국어',ja:'日本語',zh:'简体中文'}
export const localeLanguageTags:Readonly<Record<Locale,string>>={en:'en',th:'th',ko:'ko',ja:'ja',zh:'zh-Hans'}
export const localeFontStylesheets:Readonly<Record<Locale,string>>=localeFonts
export const gameTranslations:Readonly<Record<Game,Record<Locale,{title:string;summary:string}>>>=localizedCatalog
export const messages=Object.fromEntries(locales.map((locale,index)=>[locale,Object.fromEntries(messageRows.map(row=>[row[0],row[index]]))])) as Record<Locale,Record<MessageKey,string>>
export type LocaleStorage=Pick<Storage,'getItem'|'setItem'>
const appBase=import.meta.env.BASE_URL||'/'
type PageMetadata={title:string;description:string;url:string;language:string;og:string}
const pageMetadata:Readonly<Record<Locale,Readonly<Record<string,PageMetadata>>>>=runtimeMetadata
const hasKey=(value:string):value is MessageKey=>Object.prototype.hasOwnProperty.call(messages.en,value)
export function normalizeLocale(value:unknown):Locale|undefined{
 if(typeof value!=='string')return undefined
 const code=value.trim().toLowerCase().replace(/_/g,'-').split('-')[0]
 return locales.find(locale=>locale===code)
}
/** A saved choice is validated; unavailable or corrupt storage never blocks play. */
export function readSavedLocale(storage?:Pick<LocaleStorage,'getItem'>):Locale|undefined{
 try{return normalizeLocale(storage?.getItem(localeStorageKey))}catch{return undefined}
}
export function persistLocale(locale:Locale,storage?:Pick<LocaleStorage,'setItem'>):boolean{
 try{if(!storage)return false;storage.setItem(localeStorageKey,locale);return true}catch{return false}
}
function browserStorage():Storage|undefined{
 try{return typeof window==='undefined'?undefined:window.localStorage}catch{return undefined}
}
export function localeFromPath(pathname:string,base='/'):Locale|undefined{
 const normalizedBase=base.endsWith('/')?base:base+'/'
 if(!pathname.startsWith(normalizedBase))return undefined
 const segment=pathname.slice(normalizedBase.length).split('/')[0]
 // The unprefixed root is eligible for saved/browser preference; translated URLs are explicit.
 return locales.find(locale=>locale!=='en'&&locale===segment)
}
export function resolveInitialLocale({storage,languages=[],pathname='',base='/',search=''}:{storage?:Pick<LocaleStorage,'getItem'>;languages?:readonly string[];pathname?:string;base?:string;search?:string}={}):Locale{
 const explicit=normalizeLocale(new URLSearchParams(search).get('lang'))??localeFromPath(pathname,base)
 return explicit??readSavedLocale(storage)??languages.map(normalizeLocale).find((locale):locale is Locale=>!!locale)??'en'
}
export function interpolate(message:string,params:MessageParams={}):string{
 return message.replace(/\{(\w+)\}/g,(whole,key:string)=>Object.prototype.hasOwnProperty.call(params,key)?String(params[key]):whole)
}
const singularEnglish:Partial<Record<MessageKey,string>>={'{count} games':'{count} game','{count} players':'{count} player','{count} seats':'{count} seat','{count} open seats':'{count} open seat','{count} humans':'{count} human','{count} bots':'{count} bot','{count} questions':'{count} question','{count} minutes':'{count} minute','{count} seconds':'{count} second','{count} stones laid':'{count} stone laid','{count} matching tiles':'{count} matching tile'}
export function translate(locale:Locale,key:MessageKey,params?:MessageParams):string{
 const copy=locale==='en'&&Number(params?.count)===1?singularEnglish[key]??messages[locale][key]:messages[locale][key]
 return interpolate(copy,params)
}
/** Exact source lookup for legacy data-owned copy. It never touches DOM nodes or player text. */
export function translateText(locale:Locale,source:string,params?:MessageParams):string{
 return hasKey(source)?translate(locale,source,params):interpolate(source,params)
}
export function localizeVenueCaption(caption:string,locale:Locale):string{
 return caption.split(' · ').map(part=>{
  const found=/^(Season|Day|Final game|Either Or mini-game|Exile Zone match) (\d+)$/.exec(part)
  return found?translateText(locale,found[1]+' {number}',{number:found[2]}):translateText(locale,part)
 }).join(' · ')
}
export function localizedGameTitle(game:Game,locale:Locale):string{return gameTranslations[game][locale].title}
export function localizedGameSummary(game:Game,locale:Locale):string{return gameTranslations[game][locale].summary}
export function localizedGameSearchText(game:Game):string{
 const row=originalCatalog.find(entry=>entry.game===game)
 return [...locales.map(locale=>gameTranslations[game][locale].title),row?.title,game].filter(Boolean).join(' ')
}
/** Accept an existing app-relative href and preserve query strings and fragments. */
export function localizedHref(href:string,locale:Locale,base=appBase):string{
 if(/^(?:https?:|mailto:|tel:|\/\/)/i.test(href)||href.startsWith('#'))return href
 const normalizedBase=base.endsWith('/')?base:base+'/'
 const path=href===normalizedBase.slice(0,-1)?'':href.startsWith(normalizedBase)?href.slice(normalizedBase.length):href.replace(/^\//,'')
 const withoutLocale=path.replace(/^(?:th|ko|ja|zh)\//,'')
 return normalizedBase+(locale==='en'?'':locale+'/')+withoutLocale
}
/** Keep an explicit English choice reloadable when its preference cannot be saved. */
export function localeNavigationUrl(href:string,locale:Locale,{explicit,persisted}:{explicit:boolean;persisted:boolean},base=appBase):URL{
 const next=new URL(href)
 next.pathname=localizedHref(next.pathname,locale,base)
 // Other languages already have an unambiguous path; English uses the unprefixed root.
 if(locale==='en'&&explicit&&!persisted)next.searchParams.set('lang','en')
 else next.searchParams.delete('lang')
 return next
}
export function pageMetadataFor(locale:Locale,pathname:string,base=appBase):PageMetadata{
 const normalizedBase=base.endsWith('/')?base:base+'/'
 const path=(pathname.startsWith(normalizedBase)?pathname.slice(normalizedBase.length):'').replace(/^(?:th|ko|ja|zh)\//,'').replace(/index\.html$/,'')
 return pageMetadata[locale][path]??pageMetadata[locale]['']
}
function syncLocaleFont(locale:Locale){
 // Vite's dev HTML is not prerendered, so initialize the link on demand.
 // Published pages already include one link; never fetch all five families.
 let link=document.querySelector<HTMLLinkElement>('link[data-imp-locale-font]')
 if(!link){
  link=document.createElement('link')
  link.rel='stylesheet'
  link.dataset.impLocaleFont=locale
  document.head.append(link)
 }
 const href=new URL(appBase+localeFontStylesheets[locale],location.origin).href
 if(link.href!==href)link.href=href
 link.dataset.impLocaleFont=locale
}
function syncLocalePage(locale:Locale){
 document.documentElement.lang=localeLanguageTags[locale]
 document.documentElement.dataset.locale=locale
 syncLocaleFont(locale)
 const previous=new URL(location.href)
 const explicit=normalizeLocale(previous.searchParams.get('lang'))??localeFromPath(previous.pathname,appBase)
 const persisted=!!explicit&&persistLocale(locale,browserStorage())
 const current=localeNavigationUrl(previous.href,locale,{explicit:!!explicit,persisted})
 try{if(current.href!==location.href)history.replaceState(history.state,'',current)}catch{/* Embedded contexts can deny history changes. The selected language still works. */}
 const meta=pageMetadataFor(locale,current.pathname)
 document.title=meta.title
 const set=(selector:string,attribute:string,value:string)=>document.querySelector(selector)?.setAttribute(attribute,value)
 set('meta[name="description"]','content',meta.description)
 set('meta[property="og:title"]','content',meta.title)
 set('meta[property="og:description"]','content',meta.description)
 set('meta[property="og:url"]','content',meta.url)
 set('meta[property="og:locale"]','content',meta.og)
 set('meta[name="twitter:title"]','content',meta.title)
 set('meta[name="twitter:description"]','content',meta.description)
 set('meta[name="twitter:url"]','content',meta.url)
 set('link[rel="canonical"]','href',meta.url)
 const schema=document.querySelector<HTMLScriptElement>('script[type="application/ld+json"]')
 if(schema){
  const season=/\/season\/([123])\//.exec(current.pathname)?.[1]
  const entries=originalCatalog.filter(entry=>entry.game&&(!season||entry.season===Number(season)))
  const site=pageMetadata.en[''].url
  const prefix=site+(locale==='en'?'':locale+'/')
  const graph=[
   {'@type':'WebSite','@id':site+'#website',url:site,name:'Imp Plan',inLanguage:locales.map(value=>localeLanguageTags[value])},
   {'@type':'CollectionPage','@id':meta.url+'#page',url:meta.url,name:meta.title,description:meta.description,inLanguage:meta.language,isPartOf:{'@id':site+'#website'},mainEntity:{'@id':meta.url+'#games'}},
   {'@type':'ItemList','@id':meta.url+'#games',name:translate(locale,season?'Play this season':'Pick a game'),itemListOrder:'https://schema.org/ItemListUnordered',numberOfItems:entries.length,itemListElement:entries.map((entry,i)=>({'@type':'ListItem',position:i+1,name:localizedGameTitle(entry.game as Game,locale),url:prefix+'games/'+entry.title.toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+'/'}))},
  ]
  schema.textContent=JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c')
 }
}
function initialBrowserLocale():Locale{
 return resolveInitialLocale({storage:browserStorage(),languages:typeof navigator==='undefined'?[]:navigator.languages?.length?navigator.languages:[navigator.language],pathname:typeof location==='undefined'?'':location.pathname,search:typeof location==='undefined'?'':location.search,base:appBase})
}
type I18nValue={locale:Locale;setLocale:(locale:Locale)=>void;t:(key:MessageKey,params?:MessageParams)=>string;text:(source:string,params?:MessageParams)=>string;gameTitle:(game:Game)=>string;gameSummary:(game:Game)=>string;gameAliases:(game:Game)=>string;href:(path:string)=>string}
function localeValue(locale:Locale,setLocale:(locale:Locale)=>void):I18nValue{
 return {locale,setLocale,t:(key,params)=>translate(locale,key,params),text:(source,params)=>translateText(locale,source,params),gameTitle:game=>localizedGameTitle(game,locale),gameSummary:game=>localizedGameSummary(game,locale),gameAliases:localizedGameSearchText,href:path=>localizedHref(path,locale)}
}
const I18nContext=createContext<I18nValue>(localeValue('en',()=>{}))
export function I18nProvider({children,initialLocale}:{children:ReactNode;initialLocale?:Locale}){
 const [locale,setCurrentLocale]=useState<Locale>(()=>initialLocale??initialBrowserLocale())
 const setLocale=useCallback((next:Locale)=>{
  if(!locales.includes(next))return
  const persisted=persistLocale(next,browserStorage())
  setCurrentLocale(next)
  if(typeof location!=='undefined'&&typeof history!=='undefined'){
   const url=localeNavigationUrl(location.href,next,{explicit:true,persisted})
   // No navigation/reload: a private room and the player's in-progress moves stay intact.
   try{history.replaceState(history.state,'',url)}catch{/* Keep the live room usable when navigation is restricted. */}
  }
 },[])
 useEffect(()=>{
  syncLocalePage(locale)
 },[locale])
 useEffect(()=>{
  const sync=(event:StorageEvent)=>{
   if(event.key!==localeStorageKey)return
   const next=normalizeLocale(event.newValue)
   if(next)setCurrentLocale(next)
  }
  const route=()=>setCurrentLocale(initialBrowserLocale())
  window.addEventListener('storage',sync)
  window.addEventListener('popstate',route)
  return()=>{window.removeEventListener('storage',sync);window.removeEventListener('popstate',route)}
 },[])
 const value=useMemo(()=>localeValue(locale,setLocale),[locale,setLocale])
 return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}
export function useI18n(){return useContext(I18nContext)}
/** Only localize host-generated bot labels; a player's chosen name is always literal. */
export function localizedSeatName(seat:{name:string;bot:boolean},locale:Locale):string{
 const number=seat.bot&&/^Bot ([1-9]\d*)$/.exec(seat.name)?.[1]
 return number?translate(locale,'Bot {number}',{number}):seat.name
}
export function LanguagePicker(){
 const {locale,setLocale,t}=useI18n()
 return <label className="language-picker"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18Z"/></svg><span className="sr">{t('Choose language')}</span><select value={locale} onChange={event=>{const next=normalizeLocale(event.target.value);if(next)setLocale(next)}} aria-label={t('Language')} title={t('Language changes only your screen.')}>{locales.map(option=><option key={option} value={option} lang={localeLanguageTags[option]}>{localeNames[option]}</option>)}</select></label>
}
export type GameGuideVariant='hold'|'episode'|'practice'
export function gameGuideSummary(game:Game,locale:Locale,variant?:GameGuideVariant):string{
 const key=(game+':'+variant) as keyof typeof variantSummaries
 return variantSummaries[key]?.[locale]??localizedGameSummary(game,locale)
}
export function LocalizedText({source}:{source:MessageKey}){const {t}=useI18n();return <>{t(source)}</>}
export function LocalizedGameGuide({game,englishRules,compact=false,variant}:{game:Game;englishRules?:string;compact?:boolean;variant?:GameGuideVariant}){
 const {locale,t,gameSummary}=useI18n()
 const rules=englishRules??(variant?gameGuideSummary(game,'en',variant):originalRules[game])
 if(locale==='en')return <p className="localized-game-guide">{rules}</p>
 return <div className="localized-game-guide" lang={localeLanguageTags[locale]}>
  <p>{gameGuideSummary(game,locale,variant)}</p>
  {!compact&&<><p className="translation-note">{t('Shared controls and quick rules are translated. Detailed examples and some game-specific text remain in English.')}</p><details className="original-rules"><summary>{t('Full rules in English')}</summary><p lang="en">{rules}</p></details></>}
 </div>
}
