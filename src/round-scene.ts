import {isDuel,type Game,type State,type GameView} from './engine'
import type {Snapshot} from './room'
import {isPuzzle} from './puzzles'

type Label='Round'|'Leg'|'Deal'|'Voyage'|'Exchange'|'Tiebreak'
export type CountInScene={until:number;round:number;label:Label;seats:string[];cancellable?:true;between?:true}
// Only mechanics that open a new deal, draft, sealed window, or separate puzzle
// get the blocking scene. State.round is also used by engines to count moves.
const interludeGames=new Set<Game>([
 'auction','remove','memoryPoker','doubtBet','dicePoker','sniperHoldem','bigSmall','hitStay','cardJanggi',
 'gemMarket','zoo','mysteryMarket','auctionBingo','treasureIsland','grass1','grass3',
 'sigilDeduction','crookedCops','secret','heavy13','gradation','tripleDice','equationHighLow','hiddenWord',
 'pyramid','colorLink','equationTower',
])
// These still get the opening roster/countdown. Unknown's circuit is a lap of
// the same board; Piggy Bank's exchange ticks on the pass, before the claim.
// Both progress directly on their tables instead of pausing the match.
const openingOnlyGames=new Set<Game>(['unknown','piggyBank','virusGame','eitherOr','fence','bagh'])
export function opensWithRoundScene(game:Game,players:number){
 // Montage and Hold & Release have their own countdown; the caller excludes Hold.
 return openingOnlyGames.has(game)||interludeGames.has(game)||isPuzzle(game)||isDuel(game)&&players>2
}
export function roundMarker(g:State):{round:number;label:Label;key:string}|undefined{
 if(g.done||g.timeHold||g.montage||!(interludeGames.has(g.game)||isPuzzle(g.game)))return
 let round=g.round
 let label:Label='Round',section=''
 if(g.memoryDuel||g.sniperHoldem)label='Deal'
 if(g.bigSmall){section=g.bigSmall.set; if(section==='tiebreak')label='Tiebreak'}
 if(g.treasureIsland){
  const phase=g.treasureIsland.phase
  if(phase.kind==='auction'){section='market';label='Round';round=phase.lot}
  else if(phase.kind==='explore'){label='Voyage';round=phase.round}
 }
 return {round,label,key:[label,round,section].join(':')}
}
export function waitsBetweenRounds(g:GameView){
 return !g.done&&(
  g.montage?.phase==='ready'||g.montage?.phase==='between'||
  g.timeHold?.phase==='review'||g.timeHold?.phase==='arming'||
  g.memoryPoker?.phase==='reveal'||g.memoryDuel?.phase==='tie'||
  g.gemMarket?.phase==='review'||g.zoo?.phase==='review'||g.cardJanggi?.phase==='review'||g.colorLink?.phase==='review'||g.bigSmall?.phase==='reveal'||
  g.gradation?.phase==='reveal'||g.tripleDice?.phase==='review'||g.auctionBingo?.phase==='review'||g.crookedCops?.phase==='review'||g.mysteryMarket?.phase==='review'||
  g.equationHighLow?.phase==='review'||g.hiddenWord?.phase==='review'||
  g.sigilDeduction?.phase==='review'||g.dicePoker?.phase==='review'||g.sniperHoldem?.phase==='review'||g.doubtBet?.phase==='review'||g.equationTower?.phase==='review'||g.hitStay?.phase==='review'
 )
}
export function scenePlayers(snapshot:Pick<Snapshot,'seats'>,ids:readonly string[]){
 const seats=new Map(snapshot.seats.map(s=>[s.id,s]))
 return ids.flatMap(id=>{const s=seats.get(id);return s?[s]:[]})
}
