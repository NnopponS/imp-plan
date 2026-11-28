import {describe,expect,it} from 'vitest'
import {titles,type Game} from '../src/engine'
import {Host,decode,type Command} from '../src/room'

const hasValidConfig=(seconds:unknown)=>decode(JSON.stringify({
 version:1,type:'command',epoch:'a'.repeat(32),match:'',seq:1,request:'b'.repeat(32),rev:0,
 command:{kind:'config',settings:{game:'blind',seconds:25,capacity:2,locked:false,matchLimitSeconds:seconds}},
}))

function practice(game:Game,options: {limit?:number,seconds?:number}={}){
 let now=10_000, request=0
 const h=new Host('Player',()=>now,true)
 const send=(c:Command)=>h.command('host',String(++request),h.rev,c)
 const read=()=>h.snapshot('host')!
 expect(send({kind:'config',settings:{...h.settings,game,seconds:options.seconds??25,matchLimitSeconds:options.limit}})).toBeNull()
 const setNow=(t:number)=>{now=t}
 return {h,send,read,setNow}
}

describe('optional match time limit',()=>{
 it('requires an exact bounded second count on the wire',()=>{
  for(const seconds of [0,60,137,5400])expect(hasValidConfig(seconds)).not.toBeNull()
  for(const seconds of [59,-1,5401,60.5,null,'60'])expect(hasValidConfig(seconds)).toBeNull()
 })

 it('keeps the native phase clock and untimed default',()=>{
  const {read,send,setNow}=practice('treasureIsland',{seconds:25})
  setNow(999_000)
  expect(read().matchClock).toBeUndefined()
  expect(send({kind:'start'})).toBeNull()
  const started=read()
  expect(started.matchClock).toBeUndefined()
  expect(started.game?.treasureIsland?.deadline).toBe(1_044_000)
  const custom=practice('treasureIsland',{limit:137})
  expect(custom.send({kind:'start'})).toBeNull()
  expect(custom.read().matchClock?.deadline).toBe(147_000)
  expect(custom.read().game?.treasureIsland?.deadline).toBe(55_000)
 })

 it('enforces a match limit for every playable table, without awarding a winner',()=>{
  for(const game of Object.keys(titles) as Game[]){
   const {h,read,send,setNow}=practice(game,{limit:103})
   setNow(600_000)
   expect(read().matchClock,game+' lobby').toBeUndefined()
   expect(send({kind:'start'}),game).toBeNull()
   expect(read().matchClock,game).toEqual({deadline:703_000,expired:false})
   setNow(703_000)
   expect(h.tick(),game).toBe(true)
   expect(read().matchClock,game).toEqual({deadline:703_000,expired:true})
   expect(read().game,game).toMatchObject({done:true,winner:null,legal:[]})
   expect(read().seriesDone,game).toBe(game!=='bagh')
   expect(h.tick(),game).toBe(false)
   expect(send({kind:'next'}),game).toBeNull()
   expect(read().matchClock,game).toEqual({deadline:806_000,expired:false})
  }
 })

 it('does not publish Gem Black Market cards or a valuation on a capped match',()=>{
  const {h,read,send,setNow}=practice('gemMarket',{limit:60})
  expect(send({kind:'start'})).toBeNull()
  expect(read().game?.gemMarket).toBeTruthy()
  setNow(70_000)
  expect(h.tick()).toBe(true)
  expect(read().game).toMatchObject({done:true,winner:null,gemMarket:null})
 })

 it('closes before accepting an exact-boundary move and never unveils unfinished blind stones',()=>{
  const {h,read,send,setNow}=practice('blind',{limit:60})
  expect(send({kind:'start'})).toBeNull()
  setNow(69_999)
  expect(send({kind:'move',action:10})).toBeNull()
  expect(read().game?.board[10]).toBe('?')
  setNow(70_000)
  expect(send({kind:'move',action:11})).toMatch(/time limit/i)
  expect(h.tick()).toBe(false)
  const finished=read()
  expect(finished.matchClock?.expired).toBe(true)
  expect(finished.game?.board[10]).toBe('?')
  expect(finished.game?.board[11]).toBe('')
  expect(finished.fixtures[0]?.expired).toBe(true)
  expect(send({kind:'lobby'})).toBeNull()
  expect(read().matchClock).toBeUndefined()
  expect(read().settings.matchLimitSeconds).toBe(60)
 })

 it('does not turn an earlier completed game into an expiry',()=>{
  let now=0,i=0
  const h=new Host('Host',()=>now)
  const send=(who:string,c:Command)=>h.command(who,String(++i),h.rev,c)
  expect(send('host',{kind:'config',settings:{...h.settings,game:'blind',matchLimitSeconds:60}})).toBeNull()
  expect(h.join('guest','Guest')).not.toBeNull()
  expect(send('guest',{kind:'config',settings:{...h.settings,matchLimitSeconds:0}})).toMatch(/host/i)
  expect(send('guest',{kind:'ready'})).toBeNull()
  expect(send('host',{kind:'start'})).toBeNull()
  for(let x=0;x<4;x++){
   expect(send('host',{kind:'move',action:x})).toBeNull()
   expect(send('guest',{kind:'move',action:15+x})).toBeNull()
  }
  expect(send('host',{kind:'move',action:4})).toBeNull()
  now=90_000
  expect(h.tick()).toBe(false)
  expect(h.snapshot('guest')?.matchClock).toBeUndefined()
  expect(h.snapshot('guest')?.game?.winner).toBe(h.owner)
 })
})

it('lets Fragments set study and recall separately from the whole match',()=>{
 let now=0,request=0
 const h=new Host('Player',()=>now,true)
 const send=(c:Command)=>h.command('host',String(++request),h.rev,c)
 expect(send({kind:'config',settings:{...h.settings,game:'fragments',matchLimitSeconds:120,fragmentStudySeconds:60,fragmentRecallSeconds:15}})).toBeNull()
 expect(send({kind:'start'})).toBeNull()
 const read=()=>h.snapshot('host')!
 expect(read().game?.deadline).toBe(60_000)
 now=59_999
 expect(read().game?.fragments?.scene).not.toBeNull()
 now=60_000
 expect(read().game?.fragments?.scene).toBeNull()
 expect(h.tick()).toBe(true)
 expect(read().game?.fragments?.question).not.toBeNull()
 expect(read().game?.deadline).toBe(75_000)
 expect(read().matchClock?.deadline).toBe(120_000)
 now=75_000
 expect(h.tick()).toBe(true)
 expect(read().game?.deadline).toBe(90_000)
})

it('does not serialize a still-open study exhibit after the whole match closes',()=>{
 let now=0,request=0
 const h=new Host('Player',()=>now,true)
 const send=(c:Command)=>h.command('host',String(++request),h.rev,c)
 expect(send({kind:'config',settings:{...h.settings,game:'fragments',matchLimitSeconds:60,fragmentStudySeconds:90}})).toBeNull()
 expect(send({kind:'start'})).toBeNull()
 expect(h.snapshot('host')?.game?.fragments?.scene).not.toBeNull()
 now=60_000
 expect(h.snapshot('host')?.matchClock?.expired).toBe(true)
 expect(h.snapshot('host')?.game?.fragments?.scene??null).toBeNull()
 expect(h.tick()).toBe(true)
 expect(h.snapshot('host')?.game?.fragments?.scene??null).toBeNull()
})
