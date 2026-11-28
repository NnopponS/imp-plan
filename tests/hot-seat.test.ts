import {describe,expect,it} from 'vitest'
import {createHotSeat,hotSeatGames,type LocalFrame} from '../src/hot-seat'
import {blindCoverAction} from '../src/engine'
import {wallGoEncode} from '../src/wall-go'

const handoff=(frame:LocalFrame)=>{
 if(frame.kind!=='handoff')throw Error('Expected the closed handoff curtain')
 return frame
}
const playing=(frame:LocalFrame)=>{
 if(frame.kind!=='playing')throw Error('Expected a projected active seat')
 return frame
}
const done=(frame:LocalFrame)=>{
 if(frame.kind!=='result')throw Error('Expected a completed result')
 return frame
}

describe('two-player same-device authority',()=>{
 it('does not project a board before readiness and ignores stale events from the outgoing seat',()=>{
  const match=createHotSeat('point',['Ash','River'])
  const first=handoff(match.read())
  expect(first).toMatchObject({kind:'handoff',name:'Ash',seatNumber:1})
  expect(Object.keys(first).sort()).toEqual(['kind','name','seatNumber','ticket'])
  expect(match.play(first.ticket,{kind:'move',action:0}).error).toBeTruthy()
  let a=playing(match.ready(first.ticket).frame)
  const firstID=a.snapshot.you
  expect(a.snapshot.seats.map(s=>[s.name,s.bot])).toEqual([['Ash',false],['River',false]])
  const second=handoff(match.play(a.ticket,{kind:'move',action:0}).frame)
  expect(second.name).toBe('River')
  expect(match.ready(first.ticket).error).toBeTruthy()
  const b=playing(match.ready(second.ticket).frame)
  expect(b.snapshot.you).not.toBe(firstID)
  expect(b.snapshot.game.turn).toBe(b.snapshot.you)
  expect(b.snapshot.game.board[0]).toBe(firstID)
  expect(b.snapshot.game.legal).not.toContain(0)
  expect(match.play(first.ticket,{kind:'move',action:1}).error).toBeTruthy()
  expect(match.play(b.ticket,{kind:'move',action:0}).error).toBeTruthy()
  const again=handoff(match.play(b.ticket,{kind:'move',action:1}).frame)
  a=playing(match.ready(again.ticket).frame)
  expect(a.snapshot.you).toBe(firstID)
  expect(a.snapshot.game.board.slice(0,3)).toEqual([firstID,b.snapshot.you,''])
  expect(match.play(first.ticket,{kind:'move',action:2}).error).toBeTruthy()
  expect(match.play(a.ticket,{kind:'bot'}).error).toBeTruthy()
 })

 it('lets one Morris player complete their mill capture before passing the device',()=>{
  const match=createHotSeat('morris',['Ash','River'])
  for(const index of [0,3,1,4]){
   const active=playing(match.ready(handoff(match.read()).ticket).frame)
   expect(match.play(active.ticket,{kind:'move',action:index}).error).toBeNull()
  }
  const active=playing(match.ready(handoff(match.read()).ticket).frame)
  const mill=playing(match.play(active.ticket,{kind:'move',action:2}).frame)
  expect(mill.ticket).toBe(active.ticket)
  expect(mill.snapshot).toMatchObject({you:active.snapshot.you,game:{capture:true,legal:[3,4]}})
  const passed=handoff(match.play(mill.ticket,{kind:'move',action:3}).frame)
  expect(passed.name).toBe('River')
  expect(playing(match.ready(passed.ticket).frame).snapshot.game.board[3]).toBe('')
 })

 it('preserves Blind Gomoku masking until the public result and uses a fresh curtain on rematch',()=>{
  const match=createHotSeat('blind',['Ash','River'])
  const moves=[105,120,106,121,107,122,108,123,109]
  let active=playing(match.ready(handoff(match.read()).ticket).frame)
  const winner=active.snapshot.you
  let closed:LocalFrame=active
  for(const index of moves){
   closed=match.play(active.ticket,{kind:'move',action:blindCoverAction(index,1)}).frame
   if(index!==109){
    expect(closed.kind).toBe('handoff')
    active=playing(match.ready(handoff(closed).ticket).frame)
    expect(active.snapshot.game.board[index]).toBe('?')
   }
  }
  const result=done(closed)
  expect(result.snapshot.game.winner).toBe(winner)
  expect(result.snapshot.game.board[105]).toBe(winner)
  const rematch=handoff(match.rematch(result.ticket).frame)
  expect(rematch.ticket).not.toBe(result.ticket)
  expect(playing(match.ready(rematch.ticket).frame).snapshot.game.board.every(cell=>!cell)).toBe(true)
 })

 it('pauses Wall Go time during the handoff and applies the native timeout only after ready',()=>{
  let now=10000
  const match=createHotSeat('wallGo',['Ash','River'],()=>now)
  const first=handoff(match.read())
  now+=120_000
  expect(match.tick(first.ticket)).toBeNull()
  const ash=playing(match.ready(first.ticket).frame)
  expect(ash.snapshot.game.deadline!-ash.snapshot.hostNow).toBe(25_000)
  now+=4000
  const river=handoff(match.play(ash.ticket,{kind:'move',action:wallGoEncode(0,0)}).frame)
  expect(river.name).toBe('River')
  now+=120_000
  expect(match.tick(river.ticket)).toBeNull()
  const active=playing(match.ready(river.ticket).frame)
  expect(active.snapshot.game.wallGo).toMatchObject({turns:1,walls:[0]})
  expect(active.snapshot.game.deadline!-active.snapshot.hostNow).toBe(25_000)
  now+=24_999
  expect(match.tick(active.ticket)).toBeNull()
  now++
  const passed=match.tick(active.ticket)!
  expect(handoff(passed.frame).name).toBe('Ash')
  expect(playing(match.ready(passed.frame.ticket).frame).snapshot.game.wallGo?.turns).toBe(2)
 })

 it('does not list simultaneous race or unsupported tables',()=>{
  expect(Object.keys(hotSeatGames)).toEqual(['morris','point','blind','wallGo'])
  expect(()=>createHotSeat('colorLink' as 'morris',['Ash','River'])).toThrow(/not available/i)
  expect(()=>createHotSeat('morris',['Ash','ash'])).toThrow(/different names/i)
 })
})
