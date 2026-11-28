import {Host, defaults, id, nickname, type Command, type Snapshot} from './room'
import type {Game} from './engine'

/** Alternating tables only. The timed Wall Go turn pauses during private handoff. */
export const hotSeatGames={
 morris:'Nine Men’s Morris',
 point:'Point Gomoku',
 blind:'Blind Gomoku',
 wallGo:'Wall Go',
} as const satisfies Partial<Record<Game,string>>
export type HotSeatGame=keyof typeof hotSeatGames
type ActiveSnapshot=Snapshot&{game:NonNullable<Snapshot['game']>}
export type LocalFrame=
 | {kind:'handoff';ticket:number;name:string;seatNumber:1|2}
 | {kind:'playing'|'result';ticket:number;snapshot:ActiveSnapshot}
type Transition={frame:LocalFrame;error:string|null}

const sameDeviceGuest='local-player-two'
const staleMove='Wait for the current player to reveal their board.'

export function createHotSeat(game:HotSeatGame,names:readonly [string,string],clock=()=>Date.now(),firstAppearance?:number){
 if(!Object.hasOwn(hotSeatGames,game))throw Error('That game is not available on one device.')
 const [first,second]=names.map(nickname)
 if(!first||!second)throw Error('Use player names of 1–24 visible characters.')
 if(first.toLocaleLowerCase()===second.toLocaleLowerCase())throw Error('Choose two different names.')

 let pausedAt:number|undefined=clock(),pausedDuration=0
 const host=new Host(first,()=>(pausedAt??clock())-pausedDuration,false,firstAppearance,'same-device')
 const send=(connection:string,command:Command)=>host.command(connection,id(),host.rev,command)
 const setup=send('host',{kind:'config',settings:{...defaults,game,capacity:2}})
 if(setup)throw Error(setup)
 const joined=host.join(sameDeviceGuest,second)
 if(!joined)throw Error('Could not seat the second player.')
 const readyError=send(sameDeviceGuest,{kind:'ready'})
 if(readyError)throw Error(readyError)
 const startError=send('host',{kind:'start'})
 if(startError)throw Error(startError)

 const people=[{id:host.owner,name:first,connection:'host',number:1},{id:joined.id,name:second,connection:sameDeviceGuest,number:2}] as const
 let ticket=0,uncovered=false
 const board=()=>{if(!host.game)throw Error('Local table was not started.');return host.game}
 const actor=()=>board().seats[board().turn]===people[0].id?people[0]:people[1]
 const project=(connection:string):ActiveSnapshot=>{
  const snap=host.snapshot(connection)
  if(!snap?.game)throw Error('Local seat is unavailable.')
  return {...snap,game:snap.game}
 }
 const read=():LocalFrame=>{
  if(board().done)return {kind:'result',ticket,snapshot:project('host')}
  const next=actor()
  if(!uncovered)return {kind:'handoff',ticket,name:next.name,seatNumber:next.number}
  return {kind:'playing',ticket,snapshot:project(next.connection)}
 }
 const update=(error:string|null=null):Transition=>({frame:read(),error})
 const cover=()=>{pausedAt??=clock();uncovered=false;ticket++}
 const advance=(previous:typeof people[number])=>{if(board().done||actor()!==previous)cover()}
 return {
  read,
  ready(expected:number):Transition{
   if(expected!==ticket||uncovered||board().done)return update(staleMove)
   if(pausedAt!==undefined){pausedDuration+=clock()-pausedAt;pausedAt=undefined}
   uncovered=true;return update()
  },
  play(expected:number,command:Command):Transition{
   if(expected!==ticket||!uncovered||board().done)return update(staleMove)
   if(command.kind!=='move')return update('Only a move is allowed on this table.')
   const previous=actor(),error=send(previous.connection,command)
   if(!error)advance(previous)
   return update(error)
  },
  tick(expected:number):Transition|null{
   if(game!=='wallGo'||expected!==ticket||!uncovered||board().done)return null
   const previous=actor()
   if(!host.tick())return null
   advance(previous)
   return update()
  },
  rematch(expected:number):Transition{
   if(expected!==ticket||!board().done)return update('Finish this match before starting another.')
   const error=send('host',{kind:'next'})
   if(!error)cover()
   return update(error)
  }
 }
}
