import {existsSync} from 'node:fs'
import {describe,it,expect,vi} from 'vitest'
import {base} from '../src/brand'
import {titles,type Game} from '../src/engine'
import {gameGuidePath,gamePlayerInfo,trailerChapters,trailerMedia} from '../src/game-experience'
import {requestTrailerPlayback} from '../src/game-trailer'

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
