import {expect,it} from 'vitest'
import {writeFileSync} from 'node:fs'
import {Host,type Settings} from '../../../../src/room'
import type {Game} from '../../../../src/engine'
import {memoryPokerPeekAction,packMemoryPoker} from '../../../../src/memory-poker'
import declarations from '../engine/seat-declarations.json'

// Independent review probe: ordinary Host commands and per-connection snapshots.
// No direct state mutation, transport, public room, or private implementation hook.
const output='docs/audit/evidence/independent'
function poker(){
 let clock=10_000
 const room=new Host('Host',()=>clock)
 expect(room.command('host','config',room.rev,{kind:'config',settings:{...room.settings,game:'memoryPoker',memoryPokerMode:'fan',memoryPokerPeek:true,capacity:3}})).toBeNull()
 for(const connection of ['guest-a','guest-b']){
  expect(room.join(connection,connection)).not.toBeNull()
  expect(room.command(connection,'ready',room.rev,{kind:'ready'})).toBeNull()
 }
 expect(room.command('host','start',room.rev,{kind:'start'})).toBeNull()
 return {room,time:(n:number)=>{clock=n}}
}
it('independent review: all ordinary seats lose study faces at the deadline without a ticker',()=>{
 const {room,time}=poker()
 const connections=['host','guest-a','guest-b']
 const observations=[]
 for(const at of [10_000,34_999,35_000,35_001,100_000]){
  time(at)
  const rev=room.rev
  const faces=connections.map(connection=>room.snapshot(connection)!.game!.memoryPoker!.cards.filter(card=>card!==null).length)
  observations.push({at,faces,storedPhase:room.game!.memoryPoker!.phase,revisionUnchanged:room.rev===rev})
  writeFileSync(`${output}/deadline-probe.json`,JSON.stringify(observations,null,2)+'\n')
  expect(faces).toEqual(Array(3).fill(at<35_000?20:0))
  expect(room.game!.memoryPoker!.phase).toBe('study')
  expect(room.rev).toBe(rev)
 }
 expect(room.snapshot('outsider')).toBeNull()
})
it('independent review: the fix preserves private peek, sealed hands, reveal, fresh deal and completion',()=>{
 const {room,time}=poker()
 time(35_000)
 expect(room.tick()).toBe(true)
 const faces=(connection:string)=>room.snapshot(connection)!.game!.memoryPoker!.cards.filter(card=>card!==null).length
 expect(room.snapshot('host')!.game!.memoryPoker!.phase).toBe('select')
 expect(room.command('host','peek',room.rev,{kind:'move',action:memoryPokerPeekAction(3)!})).toBeNull()
 expect(faces('host')).toBe(1)
 expect(faces('guest-a')).toBe(0)
 expect(faces('guest-b')).toBe(0)
 const seats=['host','guest-a','guest-b']
 const hands=[[0,1,2,3,4],[5,6,7,8,9],[10,11,12,13,14]]
 const phases=[]
 for(let round=1;round<=4;round++){
  const due=room.game!.memoryPoker!.deadline
  time(due-1)
  for(let index=0;index<3;index++){
   expect(room.command(seats[index],`pick-${round}`,room.rev,{kind:'move',action:packMemoryPoker(hands[index])!})).toBeNull()
   expect(faces(seats[index])).toBe(0)
   if(index<2){
    const waiting=room.snapshot(seats[index+1])!.game!.memoryPoker!
    expect(waiting.mine).toBeNull()
    expect(waiting.results).toHaveLength(round-1)
   }
  }
  for(const connection of seats){
   const shown=room.snapshot(connection)!.game!.memoryPoker!
   expect(shown.phase).toBe('reveal')
   expect(shown.results.at(-1)!.entries.map(entry=>entry.cards.length)).toEqual([5,5,5])
   expect(shown).not.toHaveProperty('layout')
   expect(shown).not.toHaveProperty('picks')
  }
  phases.push({round,reveal:true,results:room.snapshot('host')!.game!.memoryPoker!.results.length})
  time(room.game!.memoryPoker!.deadline)
  expect(room.tick()).toBe(true)
  if(round<4){
   expect(room.snapshot('host')!.game!.memoryPoker!.phase).toBe('study')
   expect(faces('guest-a')).toBe(20)
   time(room.game!.memoryPoker!.deadline)
   expect(faces('guest-b')).toBe(0)
   expect(room.tick()).toBe(true)
  }
 }
 expect(room.snapshot('guest-a')!.game!.memoryPoker!.phase).toBe('finished')
 expect(room.snapshot('guest-b')!.game!.done).toBe(true)
 expect(room.command('host','late-pick',room.rev,{kind:'move',action:packMemoryPoker(hands[0])!})).toMatch(/not available/)
 writeFileSync(`${output}/round-privacy-probe.json`,JSON.stringify({rounds:phases,completed:true,transport:'local Host, no network'},null,2)+'\n')
})
it('independent review: every declared catalog row matches real Host party boundaries and practice start',()=>{
 const observations=[]
 for(const row of declarations.rows){
  const game=row.game as Game
  const settings=(room:Host):Settings=>({...room.settings,game,capacity:16,memoryPokerMode:game==='memoryPoker'?'fan':undefined,auctionMode:game==='auction'?'sealed':undefined})
  const room=new Host('Host',()=>10_000)
  expect(room.command('host','config',room.rev,{kind:'config',settings:settings(room)}),row.id).toBeNull()
  expect(room.settings.capacity,row.id).toBe(row.party.max)
  for(let i=1;i<row.party.max;i++){
   if(i===row.party.min-1)expect(room.command('host','under-min',room.rev,{kind:'start'}),row.id).toMatch(/More connected/)
   expect(room.join(`guest-${i}`,`Guest ${i}`),row.id).not.toBeNull()
   expect(room.command(`guest-${i}`,'ready',room.rev,{kind:'ready'}),row.id).toBeNull()
  }
  expect(room.join('overflow','Extra'),row.id).toBeNull()
  expect(room.command('host','start',room.rev,{kind:'start'}),row.id).toBeNull()
  const party=room.snapshot('host')!
  const solo=new Host('Player',()=>10_000,true)
  expect(solo.command('host','config',solo.rev,{kind:'config',settings:settings(solo)}),row.id).toBeNull()
  expect(solo.command('host','start',solo.rev,{kind:'start'}),row.id).toBeNull()
  const practice=solo.snapshot('host')!
  expect(practice.seats.length,row.id).toBe(row.practice.min)
  expect(practice.seats.filter(seat=>!seat.bot),row.id).toHaveLength(1)
  observations.push({id:row.id,game,declaredParty:row.party,actualPartyRoster:party.seats.length,firstFixtureActors:party.game!.seats.length,practiceRoster:practice.seats.length,practiceHumanSeats:1,overflowRejected:true,started:true})
 }
 expect(observations).toHaveLength(64)
 writeFileSync(`${output}/host-seat-probe.json`,JSON.stringify({rows:observations,limitation:'Starting a full roster and a first fixture is not proof that every party seat receives a meaningful action.'},null,2)+'\n')
},15_000)
