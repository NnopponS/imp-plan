import {existsSync} from 'node:fs'
import {describe,it,expect} from 'vitest'
import {base} from '../src/brand'
import {titles,type Game} from '../src/engine'
import {gameGuidePath,gamePlayerInfo,trailerChapters,trailerMedia} from '../src/game-experience'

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
