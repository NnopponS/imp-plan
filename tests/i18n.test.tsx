import {describe,expect,it,vi} from 'vitest'
import {renderToStaticMarkup} from 'react-dom/server'
import {titles,type Game} from '../src/engine'
import catalog from '../src/catalog.json'
import {gameSearchKey} from '../src/game-search'
import {messageRows} from '../src/locales/messages'
import localeFonts from '../src/locales/fonts.json'
import {I18nProvider,LanguagePicker,LocalizedGameGuide,LocalizedText,gameTranslations,gameGuideSummary,interpolate,localeFromPath,localeLanguageTags,localeNames,locales,localeStorageKey,localizedGameSearchText,localizedGameTitle,localizedHref,localeNavigationUrl,messages,normalizeLocale,pageMetadataFor,persistLocale,readSavedLocale,resolveInitialLocale,translate,translateText,type Locale} from '../src/i18n'
import {HotSeatPlay} from '../src/hot-seat-ui'
import {TableInstruments} from '../src/table-instruments'
import {defaults,type Snapshot} from '../src/room'
import {UnknownBoard} from '../src/unknown-ui'
import {unknownStart,unknownView} from '../src/unknown'
import {RoundCountIn} from '../src/round-count-in'
import {TableBriefing} from '../src/table-briefing'
import {lessonFor} from '../src/lesson-book'

const gameIds=catalog.flatMap(entry=>entry.game?[entry.game as Game]:[])
const placeholders=(text:string)=>[...text.matchAll(/\{(\w+)\}/g)].map(match=>match[1]).sort()
const script:Record<Exclude<Locale,'en'>,RegExp>={th:/\p{Script=Thai}/u,ko:/\p{Script=Hangul}/u,ja:/[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u,zh:/\p{Script=Han}/u}
const storage=(value:string|null)=>({getItem:()=>value})

describe('complete original locale dictionaries',()=>{
 it('uses one same-origin font stylesheet per locale',()=>{
  expect(Object.keys(localeFonts)).toEqual(locales)
  for(const locale of locales)expect(localeFonts[locale]).toBe('fonts/'+locale+'.css')
 })
 it('provides five native language choices and a Simplified Chinese document tag',()=>{
  expect(locales).toEqual(['en','th','ko','ja','zh'])
  expect(localeNames).toEqual({en:'English',th:'ไทย',ko:'한국어',ja:'日本語',zh:'简体中文'})
  expect(localeLanguageTags.zh).toBe('zh-Hans')
 })
 it('has every UI key in every locale with identical interpolation parameters',()=>{
  expect(messageRows.length).toBeGreaterThan(600)
  expect(new Set(messageRows.map(row=>row[0])).size).toBe(messageRows.length)
  for(const row of messageRows){
   expect(row).toHaveLength(5)
   for(const locale of locales){
    const copy=messages[locale][row[0]]
    expect(copy,locale+': '+row[0]).toBeTruthy()
    expect(placeholders(copy),locale+': '+row[0]).toEqual(placeholders(row[0]))
    expect(copy).not.toContain('\ufffd')
   }
  }
 })
 it('covers all 64 game IDs with useful native summaries and retains existing English titles',()=>{
  expect(gameIds).toHaveLength(64)
  expect(Object.keys(gameTranslations).sort()).toEqual([...gameIds].sort())
  for(const game of gameIds){
   expect(localizedGameTitle(game,'en')).toBe(titles[game])
   for(const locale of locales){
    const item=gameTranslations[game][locale]
    expect(item.title.length,game+': '+locale).toBeGreaterThan(1)
    expect(item.summary.length,game+': '+locale).toBeGreaterThan(locale==='zh'?35:locale==='ja'||locale==='ko'?55:100)
    if(locale!=='en')expect(item.summary,game+': '+locale).toMatch(script[locale])
   }
  }
 })
 it('localizes the actual worked examples on seven tables and the three chapter titles',()=>{
  const upgraded=['blind','auction','morris','knight','fence','colorLink','fragments'] as const
  for(const locale of ['th','ko','ja','zh'] as const){
   for(const title of ['The First Plan','Death Room','Dead Again'])expect(translateText(locale,title)).toMatch(script[locale])
   for(const game of upgraded){
    const lesson=lessonFor(game,game==='colorLink'?{label:'6 × 6 FAN TABLE',rules:'',demo:()=>null}:undefined)
    expect(lesson?.frames.length??0,game).toBeGreaterThan(0)
    for(const {title,caption} of lesson!.frames)for(const source of [title,caption]){
     const localized=translateText(locale,source)
     expect(localized,locale+' '+game+': '+source).not.toBe(source)
     expect(localized).toMatch(script[locale])
    }
   }
  }
 })
 it('finds titles in any supported language after normalizing a query',()=>{
  for(const game of gameIds){
   const haystack=gameSearchKey(localizedGameSearchText(game))
   for(const locale of locales)expect(haystack).toContain(gameSearchKey(gameTranslations[game][locale].title))
  }
  expect(gameSearchKey(localizedGameSearchText('knight'))).toContain('knights tour')
 })
 it('interpolates values once without interpreting player names as copy or markup',()=>{
  expect(translate('ja','Practice {game}',{game:'テスト'})).toBe('テストを練習')
  expect(interpolate('{name}: {count}',{name:'{count} <script> $&',count:2})).toBe('{count} <script> $&: 2')
  expect(translateText('th','a player named Submit')).toBe('a player named Submit')
  expect(interpolate('{missing}',{})).toBe('{missing}')
 })
})

describe('locale selection and navigation',()=>{
 it('normalizes supported browser language variants and rejects unsupported values',()=>{
  expect(['TH-th','ko-KR','ja-JP','zh-TW','zh_Hans_CN','en-GB'].map(normalizeLocale)).toEqual(['th','ko','ja','zh','zh','en'])
  for(const value of ['fr','not-a-locale','',null,12,{}])expect(normalizeLocale(value)).toBeUndefined()
 })
 it('selects explicit query, language path, saved choice, first supported browser language, then English',()=>{
  const common={base:'/imp-plan/',pathname:'/imp-plan/ko/',storage:storage('th'),languages:['fr-FR','ja-JP']}
  expect(resolveInitialLocale({...common,search:'?lang=en'})).toBe('en')
  expect(resolveInitialLocale(common)).toBe('ko')
  expect(resolveInitialLocale({...common,pathname:'/imp-plan/'})).toBe('th')
  expect(resolveInitialLocale({...common,pathname:'/imp-plan/',storage:storage('invalid')})).toBe('ja')
  expect(resolveInitialLocale({languages:['de','fr']})).toBe('en')
 })
 it('survives unavailable, throwing or corrupt local storage',()=>{
  const blocked={getItem:()=>{throw new Error('disabled')},setItem:()=>{throw new Error('disabled')}}
  expect(readSavedLocale(blocked)).toBeUndefined()
  expect(persistLocale('ja',blocked)).toBe(false)
  expect(persistLocale('ko')).toBe(false)
  expect(resolveInitialLocale({storage:blocked,languages:['th-TH']})).toBe('th')
  expect(readSavedLocale(storage('{"locale":"ja"}'))).toBeUndefined()
 })
 it('persists a canonical choice under a stable key',()=>{
  const saved=new Map<string,string>()
  const store={getItem:(key:string)=>saved.get(key)??null,setItem:(key:string,value:string)=>{saved.set(key,value)}}
  expect(persistLocale('zh',store)).toBe(true)
  expect(saved.get(localeStorageKey)).toBe('zh')
  expect(resolveInitialLocale({storage:store,languages:['en-US']})).toBe('zh')
 })
 it('keeps an explicit English link stable after reload when storage is unavailable or blocked',()=>{
  const unavailable=[undefined,{getItem:()=>{throw Error('blocked')},setItem:()=>{throw Error('blocked')}},{getItem:()=> 'th',setItem:()=>{throw Error('read-only')}}]
  for(const store of unavailable){
   const original=new URL('https://example.test/imp-plan/season/1/?lang=en&practice=point#/join?room=ABC234')
   const locale=resolveInitialLocale({storage:store,languages:['th-TH'],pathname:original.pathname,search:original.search,base:'/imp-plan/'})
   expect(locale).toBe('en')
   const saved=persistLocale(locale,store)
   expect(saved).toBe(false)
   const normalized=localeNavigationUrl(original.href,locale,{explicit:true,persisted:saved},'/imp-plan/')
   expect(normalized.pathname).toBe('/imp-plan/season/1/')
   expect(normalized.searchParams.get('lang')).toBe('en')
   expect(normalized.searchParams.get('practice')).toBe('point')
   expect(normalized.hash).toBe('#/join?room=ABC234')
   expect(resolveInitialLocale({storage:store,languages:['th-TH'],pathname:normalized.pathname,search:normalized.search,base:'/imp-plan/'})).toBe('en')
   expect(localeNavigationUrl(normalized.href,locale,{explicit:true,persisted:false},'/imp-plan/').href).toBe(normalized.href)
   expect(original.search).toBe('?lang=en&practice=point')
  }
 })
 it('retains the English picker choice when leaving any localized route with blocked storage',()=>{
  const blocked={getItem:()=> 'th',setItem:()=>{throw Error('blocked')}}
  for(const from of ['th','ko','ja','zh']){
   const next=localeNavigationUrl('https://example.test/imp-plan/'+from+'/season/2/?practice=point&lang='+from+'#/join?room=ABC234','en',{explicit:true,persisted:persistLocale('en',blocked)},'/imp-plan/')
   expect(next.pathname).toBe('/imp-plan/season/2/')
   expect([...next.searchParams]).toEqual([['practice','point'],['lang','en']])
   expect(next.hash).toBe('#/join?room=ABC234')
   expect(resolveInitialLocale({storage:blocked,languages:['th-TH'],pathname:next.pathname,search:next.search,base:'/imp-plan/'})).toBe('en')
  }
 })
 it('removes redundant English query intent once the selected language is persisted',()=>{
  const saved=new Map<string,string>([[localeStorageKey,'th']])
  const store={getItem:(key:string)=>saved.get(key)??null,setItem:(key:string,value:string)=>{saved.set(key,value)}}
  const next=localeNavigationUrl('https://example.test/imp-plan/th/season/1/?practice=point&lang=en#play','en',{explicit:true,persisted:persistLocale('en',store)},'/imp-plan/')
  expect(next.href).toBe('https://example.test/imp-plan/season/1/?practice=point#play')
  expect(resolveInitialLocale({storage:store,languages:['th-TH'],pathname:next.pathname,search:next.search,base:'/imp-plan/'})).toBe('en')
 })
 it('uses localized paths as fallback intent and does not mark an automatic English default as explicit',()=>{
  for(const locale of locales.filter(value=>value!=='en')){
   const next=localeNavigationUrl('https://example.test/imp-plan/season/1/?practice=point&lang=en#play',locale,{explicit:true,persisted:false},'/imp-plan/')
   expect(next.href).toBe('https://example.test/imp-plan/'+locale+'/season/1/?practice=point#play')
   expect(resolveInitialLocale({languages:['en-US'],pathname:next.pathname,search:next.search,base:'/imp-plan/'})).toBe(locale)
  }
  expect(localeNavigationUrl('https://example.test/imp-plan/?practice=point#play','en',{explicit:false,persisted:false},'/imp-plan/').href).toBe('https://example.test/imp-plan/?practice=point#play')
 })
 it('keeps localized runtime metadata aligned with the equivalent published page',()=>{
  for(const locale of locales){
   const home=pageMetadataFor(locale,'/imp-plan/','/imp-plan/')
   const season=pageMetadataFor(locale,'/imp-plan/th/season/2/','/imp-plan/')
   const prefix='https://nnoppons.github.io/imp-plan/'+(locale==='en'?'':locale+'/')
   expect(home.url).toBe(prefix)
   expect(season.url).toBe(prefix+'season/2/')
   expect(season.language).toBe(localeLanguageTags[locale])
   expect(season.title).not.toBe(home.title)
   expect(season.description).not.toBe(home.description)
   if(locale!=='en')expect(home.description).toMatch(script[locale])
  }
 })
 it('formats singular English counts while leaving native wording in its dictionary',()=>{
  expect(translate('en','{count} games',{count:1})).toBe('1 game')
  expect(translate('en','{count} games',{count:2})).toBe('2 games')
  expect(translate('ja','{count} games',{count:1})).toBe('1ゲーム')
 })
 it('recognizes only a locale segment beneath the configured base',()=>{
  expect(localeFromPath('/imp-plan/th/season/2/','/imp-plan/')).toBe('th')
  expect(localeFromPath('/imp-plan/zh/','/imp-plan/')).toBe('zh')
  expect(localeFromPath('/other/ja/','/imp-plan/')).toBeUndefined()
  expect(localeFromPath('/imp-plan/things/','/imp-plan/')).toBeUndefined()
 })
 it('changes equivalent URLs without losing the room, practice query or page anchor',()=>{
  expect(localizedHref('/imp-plan/th/season/2/?practice=point#/join?room=ABC234','ja','/imp-plan/')).toBe('/imp-plan/ja/season/2/?practice=point#/join?room=ABC234')
  expect(localizedHref('/imp-plan/ja/season/2/','en','/imp-plan/')).toBe('/imp-plan/season/2/')
  expect(localizedHref('/imp-plan/games/','ko','/imp-plan/')).toBe('/imp-plan/ko/games/')
  expect(localizedHref('#play','th','/imp-plan/')).toBe('#play')
  expect(localizedHref('https://example.com/source','th','/imp-plan/')).toBe('https://example.com/source')
 })
})

describe('localized play surfaces and rule variants',()=>{
 it('renders native picker options and source-backed action labels without a DOM replacement layer',()=>{
  const html=renderToStaticMarkup(<I18nProvider initialLocale="th"><LanguagePicker/><LocalizedText source="Rotate clockwise"/><LocalizedText source="Lock answer"/></I18nProvider>)
  expect(html).toContain('aria-label="ภาษา"')
  expect(html).toContain('หมุนตามเข็มนาฬิกา')
  expect(html).toContain('ล็อกคำตอบ')
  expect(html).toContain('lang="zh-Hans"')
 })
 it('translates all shared table settings while retaining their wire values',()=>{
  const snap={settings:{...defaults,game:'knight',size:6,seconds:300},seats:[]} as unknown as Snapshot
  const html=renderToStaticMarkup(<I18nProvider initialLocale="ko"><TableInstruments snap={snap} solo readOnly={false} config={()=>{}}/></I18nProvider>)
  expect(html).toContain('테이블 설정')
  expect(html).toContain('판 크기')
  expect(html).toContain('닫힌 투어')
  expect(html).toContain('경기 시간 제한')
  expect(html).toContain('aria-checked="true"')
 })
 it('provides a fully native same-device setup and game rules summary',()=>{
  const html=renderToStaticMarkup(<I18nProvider initialLocale="ja"><HotSeatPlay motionOff onClose={()=>{}} feedback={{prefs:{sound:false,motion:'off'},toggleSound(){},toggleMotion(){},playConfirmed(){return false}}}/></I18nProvider>)
  expect(html).toContain('同じ端末で遊ぶ')
  expect(html).toContain('ローカル対戦を開始')
  expect(html).toContain('プレイヤー1の名前')
  expect(html).toContain(gameTranslations.morris.ja.summary)
 })
 it('offers native summaries for every game with honest access to original English rules',()=>{
  for(const game of gameIds){
   const html=renderToStaticMarkup(<I18nProvider initialLocale="zh"><LocalizedGameGuide game={game}/></I18nProvider>)
   expect(html,game).toContain(gameTranslations[game].zh.summary)
   expect(html,game).toContain('英文完整规则')
   expect(html,game).toContain('lang="en"')
  }
 })
 it('uses the exact rules of hold, episode and solo variants in both native summary and English copy',()=>{
  const cases=[['auction','hold'],['memoryPoker','episode'],['montage','practice']] as const
  for(const [game,variant] of cases){
   for(const locale of locales){
    const summary=gameGuideSummary(game,locale,variant)
    expect(summary).not.toBe(gameTranslations[game][locale].summary)
    const html=renderToStaticMarkup(<I18nProvider initialLocale={locale}><LocalizedGameGuide game={game} variant={variant}/></I18nProvider>)
    expect(html).toContain(summary)
   }
  }
  expect(gameGuideSummary('auction','en','hold')).toContain('nineteen rounds')
  expect(gameGuideSummary('memoryPoker','en','episode')).toContain('sixteen cards')
  expect(gameGuideSummary('montage','en','practice')).toContain('No Pieces are awarded')
  expect(gameGuideSummary('morris','en','hold')).toBe(gameTranslations.morris.en.summary)
 })
})

describe('Unknown and shared match transitions',()=>{
 it('renders a Thai briefing including the worked example and its controls',()=>{
  vi.stubGlobal('window',{matchMedia:()=>({matches:true})})
  let html:string
  try{html=renderToStaticMarkup(<I18nProvider initialLocale="th"><TableBriefing game="unknown" seats={[]} caption="" close={()=>{}}/></I18nProvider>)}finally{vi.unstubAllGlobals()}
  expect(html).toContain('อ่านแผ่นลาย')
  expect(html).toContain('ไปให้ถึงตรากลาง')
  expect(html).toContain('ปัดไปทางขวา')
  expect(html).not.toContain('Reach the seal')
 })
 it('renders the Thai Unknown turn and observations without translating a player’s name',()=>{
  const state=unknownStart(['a','b'],17,0,25000,()=>0)
  const base=unknownView(state,'a')
  const event={seat:'b',from:45,to:38,top:'white',stop:38,after:'white',echo:false,exiled:false,shifted:false,pushed:null} as const
  const html=renderToStaticMarkup(<I18nProvider initialLocale="th"><UnknownBoard view={{...base,trace:[event,event]}} you="a" name={id=>id==='b'?'Captain Bot':'มาลี'} hostNow={0} active send={()=>{}}/></I18nProvider>)
  for(const label of ['ตากลิ้งของคุณ','รอบเดิน 1 / 10','ลูกบาศก์ของคุณ','ตรากติกา','บันทึกการสังเกต · 2','Captain Bot กลิ้งได้หน้างาช้าง'])expect(html).toContain(label)
  expect(html).not.toMatch(/Your roll|Observation log|rolled Ivory/)
 })
 it('localizes the transition and uses metadata to distinguish bots from real names',()=>{
  const seats=[
   {id:'bot',name:'Bot 1',bot:true,ready:true,online:true},
   {id:'human',name:'Bot 2',bot:false,ready:true,online:true},
  ]
  const html=renderToStaticMarkup(<I18nProvider initialLocale="th"><RoundCountIn title="เกมทดสอบ" round={3} seats={seats} until={3000} hostNow={0} motionOff between/></I18nProvider>)
  expect(html).toContain('ถัดไป')
  expect(html).toContain('รอบ 3')
  expect(html).toContain('บอต 1')
  expect(html).toContain('Bot 2')
  expect(html).not.toMatch(/Next up|Round 3/)
 })
})
