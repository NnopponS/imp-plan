import {editionNote,finishCue} from '../src/finish-cues'
import {gameGoal} from '../src/game-goals'
import {locales} from '../src/i18n'
import {existsSync} from 'node:fs'
import {describe,it,expect,vi} from 'vitest'
import {base} from '../src/brand'
import {titles,type Game} from '../src/engine'
import {Host,defaults} from '../src/room'
import {gameGuidePath,gamePlayerInfo,trailerChapters,trailerMedia} from '../src/game-experience'
import {requestTrailerPlayback} from '../src/game-trailer'
import {emptyGalleryFilters,fitsGalleryPlayers,galleryFilterUrl,galleryQueryLimit,readGalleryFilters} from '../src/gallery-filters'

describe('complete collection presentation',()=>{
 it('provides unique crawlable guides, real art and both trailer codecs for all 64 games',()=>{
  const games=Object.keys(titles) as Game[]
  expect(games).toHaveLength(64)
  expect(new Set(games.map(gameGuidePath)).size).toBe(64)
  for(const game of games){
   expect(gameGuidePath(game)).toMatch(/\/games\/[a-z0-9-]+\/$/)
   for(const chapter of trailerChapters)for(const format of ['mp4','webm'] as const){
    const media=trailerMedia(game,chapter,format)
    expect(media.src,game+' '+chapter).toBeTruthy()
    expect(existsSync('public/'+media.poster.slice(base.length)),game+' artwork').toBe(true)
    expect(existsSync('public/'+media.src!.split('?')[0].slice(base.length)),game+' '+chapter+' '+format).toBe(true)
   }
  }
 })
 it('starts every guide Play now target with a healthy default solo table',()=>{
  for(const game of Object.keys(titles) as Game[]){
   const host=new Host('Player',()=>100,true)
   expect(host.command('host','bot',host.rev,{kind:'bot'})).toBeNull()
   if(game!=='blind')expect(host.command('host','configure',host.rev,{kind:'config',settings:{...defaults,game}}),game).toBeNull()
   expect(host.command('host','start',host.rev,{kind:'start'}),game).toBeNull()
   expect(host.snapshot('host')?.game?.game,game).toBe(game)
   expect(host.snapshot('host')?.game?.done,game).toBe(false)
  }
 })
 it('shows supported room counts and distinguishes solitary puzzles from bot matches',()=>{
  expect(gamePlayerInfo('bagh')).toMatchObject({min:2,max:2,label:'2',soloBots:true})
  expect(gamePlayerInfo('morris')).toMatchObject({min:2,max:4,fixtureSize:2,label:'2–4'})
  expect(gamePlayerInfo('fence').soloBots).toBe(false)
  for(const game of Object.keys(titles) as Game[]){
   const {min,max}=gamePlayerInfo(game)
   expect(min).toBeGreaterThanOrEqual(1)
   expect(max).toBeGreaterThanOrEqual(min)
   expect(max).toBeLessThanOrEqual(16)
  }
 })
})

describe('trailer playback recovery',()=>{
 const handlers=()=>({current:vi.fn(()=>true),ready:vi.fn(),failed:vi.fn(),paused:vi.fn()})
 const element=(play:()=>Promise<void>,readyState=0,error:MediaError|null=null)=>({play,readyState,error})

 it('falls back when play rejects a failed source without another error event',async()=>{
  for(const [reason,mediaError] of [
   [new DOMException('Unsupported source','NotSupportedError'),null],
   [new Error('Decoder failed'),{code:3,message:'Decode failed'} as MediaError],
  ] as const){
   const events=handlers()
   requestTrailerPlayback(element(()=>Promise.reject(reason),0,mediaError),events)
   await Promise.resolve()
   expect(events.failed).toHaveBeenCalledOnce()
   expect(events.paused).not.toHaveBeenCalled()
   expect(events.ready).not.toHaveBeenCalled()
  }
 })

 it.each([0,2])('keeps autoplay rejection resumable with readyState %s',async readyState=>{
  const events=handlers()
  requestTrailerPlayback(element(()=>Promise.reject(new DOMException('Gesture needed','NotAllowedError')),readyState),events)
  await Promise.resolve()
  expect(events.failed).not.toHaveBeenCalled()
  expect(events.paused).toHaveBeenCalledOnce()
  expect(events.ready).toHaveBeenCalledTimes(readyState>=2?1:0)
 })

 it('marks the current video ready after playback actually starts',async()=>{
  let resolve!:()=>void
  const started=new Promise<void>(done=>{resolve=done})
  const events=handlers()
  requestTrailerPlayback(element(()=>started),events)
  expect(events.ready).not.toHaveBeenCalled()
  resolve()
  await Promise.resolve()
  expect(events.ready).toHaveBeenCalledOnce()
  expect(events.failed).not.toHaveBeenCalled()
  expect(events.paused).not.toHaveBeenCalled()
 })

 it('ignores stale playback promises after cleanup or video replacement',async()=>{
  for(const guard of ['cleanup','replacement'])for(const outcome of ['resolve','reject']){
   let resolve!:()=>void,reject!:(reason:unknown)=>void
   const pending=new Promise<void>((done,fail)=>{resolve=done;reject=fail})
   const events=handlers()
   const cancel=requestTrailerPlayback(element(()=>pending,2),events)
   if(guard==='cleanup')cancel()
   else events.current.mockReturnValue(false)
   if(outcome==='resolve')resolve()
   else reject(new DOMException('Old source failed','NotSupportedError'))
   await Promise.resolve()
   expect(events.ready,guard+' '+outcome).not.toHaveBeenCalled()
   expect(events.failed,guard+' '+outcome).not.toHaveBeenCalled()
   expect(events.paused,guard+' '+outcome).not.toHaveBeenCalled()
  }
 })
})

describe('shareable gallery filters',()=>{
 it('restricts results by implemented party sizes, not television rosters',()=>{
  expect(fitsGalleryPlayers('bagh',2)).toBe(true)
  expect(fitsGalleryPlayers('bagh',3)).toBe(false)
  expect(fitsGalleryPlayers('morris',4)).toBe(true)
  expect(fitsGalleryPlayers('morris',16)).toBe(false)
  expect(fitsGalleryPlayers('memoryPoker',16)).toBe(true)
  expect(fitsGalleryPlayers('rectangles',1)).toBe(true)
  expect(fitsGalleryPlayers('bagh',1)).toBe(false)
 })
 it('safely round-trips gallery choices without replacing locale, practice, campaign or invite state',()=>{
  const old='https://game.example/th/?lang=th&practice=bagh&utm_source=partner#/join?room=ZX234B'
  const filtered={query:'ปริศนา & Thai',season:2,venue:'final' as const,players:2}
  const updated=galleryFilterUrl(old,filtered)
  const url=new URL(updated)
  expect(url.pathname).toBe('/th/')
  expect(url.hash).toBe('#/join?room=ZX234B')
  expect(url.searchParams.get('lang')).toBe('th')
  expect(url.searchParams.get('practice')).toBe('bagh')
  expect(url.searchParams.get('utm_source')).toBe('partner')
  expect(readGalleryFilters(url.searchParams)).toEqual(filtered)
  expect(galleryFilterUrl(updated,filtered)).toBe(updated)
  expect(galleryFilterUrl(updated,emptyGalleryFilters)).toBe(old)
 })
 it('rejects out-of-range and ambiguous parameters and respects the current chapter',()=>{
  const malformed=new URLSearchParams('library-season=0&library-venue=search&library-players=17&library-q='+('a'.repeat(250)))
  expect(readGalleryFilters(malformed)).toEqual({query:'a'.repeat(galleryQueryLimit),season:0,players:0,venue:undefined})
  expect(readGalleryFilters(new URLSearchParams('library-season=1&library-players=02'),2)).toEqual({...emptyGalleryFilters,venue:undefined})
 })
})

it('gives each game a concise goal and switches the instructions with the rules',()=>{
 for(const locale of locales){
  const goals=(Object.keys(titles) as Game[]).map(game=>gameGoal(game,locale))
  for(const goal of goals)expect(goal.trim().length).toBeGreaterThan(0)
  for(const [game,variant] of [['auction','hold'],['memoryPoker','episode'],['montage','practice']] as const)
   expect(gameGoal(game,locale,variant)).not.toBe(gameGoal(game,locale))
 }
 expect(gameGoal('colorLink','th')).toContain('หกช่องรวมปลายทั้งสอง')
 expect(gameGoal('dicePoker','en')).toContain('Reroll')
})

it('explains the end of each table and changes the target for special modes',()=>{
 for(const game of Object.keys(titles) as Game[]){
  expect(finishCue(game,'th'),game).toMatch(/\p{Script=Thai}/u)
  expect(finishCue(game,'en'),game).toMatch(/[A-Za-z]/)
 }
 for(const [game,mode] of [['auction','hold'],['memoryPoker','episode'],['montage','practice'],['equationTower','workshop'],['fragments','strict'],['knight','closed']] as const)
  for(const locale of ['en','th'] as const)expect(finishCue(game,locale,mode)).not.toBe(finishCue(game,locale))
})

it('distinguishes the quick tables from episode-inspired alternatives',()=>{
 expect(editionNote('auction','en')).toContain('Hold & release')
 expect(editionNote('auction','en','hold')).toBeUndefined()
 expect(editionNote('memoryPoker','th','episode')).toBeUndefined()
 expect(editionNote('montage','en','practice')).toContain('one slower round')
 expect(editionNote('hex','en')).toContain('eight targets')
 expect(editionNote('colorLink','th')).toContain('14 คู่')
})

import guides from '../src/play-guides.openui'
import {GuideArt} from '../src/guide-art'
import {createElement} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'

it('compiles an illustrated path for every table and both rules variants',()=>{
 expect(Object.keys(guides).sort()).toEqual([...Object.keys(titles),'hold','episode'].sort())
 for(const path of Object.values(guides)){
  expect(path).toHaveLength(3)
  for(const {icon,en,th} of path){
   expect(th).toMatch(/[ก-๙]/)
   expect(en).toMatch(/[a-z]/i)
   expect(renderToStaticMarkup(createElement(GuideArt,{icon})),icon).toMatch(/<(path|circle|rect|ellipse) /)
  }
 }
})
