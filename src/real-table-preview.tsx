import {useMemo} from 'react'
import {ArenaTable} from './arena-table'
import {blindCoverAction,isDuel,minSeats,move,playGemMarket,playZoo,playRulesRace,playQuestionTruth,playMysteryMarket,playCardJanggi,playPiggy,playUnknown,playDoubtBet,playTreasureIsland,openMontageRound,start,timeout,titles,view,type Game} from './engine'
import {defaults,isHoldAuction,type Settings,type Snapshot} from './room'
import {janggiCards} from './card-janggi'
import {memoryDuelDeal} from './memory-duel'
import {montageRules} from './montage'

const noCommand=()=>undefined
const sampleId=(index:number)=>'preview-seat-'+index
const sampleFixtures:Partial<Record<Game,readonly number[]>>={
 blind:[blindCoverAction(112,0),blindCoverAction(127,2),blindCoverAction(113,1),blindCoverAction(97,3)],
 morris:[0,3,6,12],point:[84,97,85,71],mancala:[0,4,0,5,3,5,6,7],
}
function previewSnapshot(game:Game,current?:Settings,party=false){
 const exact=current?.game===game?current:undefined
 const settings:Settings={...defaults,divineSide:3,...exact,game}
 const hold=isHoldAuction(settings)
 const episode=game==='memoryPoker'&&settings.memoryPokerMode==='episode'
 const partyExample=(game==='equationTower'||game==='treasureIsland'||game==='chamberUnlock'||game==='virusGame'||game==='crookedCops')&&party
 const solo=!hold&&!episode&&!partyExample&&!((game==='hitStay'||game==='dicePoker'||game==='sniperHoldem')&&party)&&!((game==='piggyBank'||game==='gemMarket')&&party)
 const sharedPrison=game==='prisonPuzzle'&&party&&!!settings.prisonCoop
 const sharedWell=game==='hiddenWell'&&party&&!!settings.wellCoop
 const count=hold||episode||sharedPrison||sharedWell||partyExample?Math.max(2,minSeats(game,solo)):minSeats(game,solo)
 const hostNow=1_800_000_000_000
 const options={
  solo,prisonCoop:sharedPrison,wellCoop:sharedWell,prisonSize:settings.prisonSize,prisonReflect:settings.prisonReflect,seed:game==='hitStay'||game==='sniperHoldem'?642:game==='cardJanggi'?31336:31337,holdAuction:hold,memoryDuelDeal:episode?memoryDuelDeal(bound=>Math.floor(bound/3)):undefined,
  size:settings.size,closed:settings.closed,divineSide:settings.divineSide,divineHard:settings.divineHard,
  fragmentStrict:settings.fragmentStrict,fragmentCount:settings.fragmentCount,memoryPokerPeek:settings.memoryPokerPeek,
  symmetryAxis:settings.symmetryAxis,flagsMode:settings.flagsMode,equationTowerMode:settings.equationTowerMode,coopReflect:settings.coopReflect,gradationMarked:settings.gradationMarked,
 }
 const seats:Snapshot['seats']=Array.from({length:count},(_,i)=>({
  id:sampleId(i),name:i===0?'Player':solo?'Bot '+i:'Guest '+i,ready:true,bot:solo&&i!==0,online:true,appearance:[0,4,12][i],
 }))
 const ids=seats.map(seat=>seat.id),you=ids[0]
 const opening=start(game,ids,settings.seconds*1000,hostNow,options)
 const seeded=(sampleFixtures[game]??[]).reduce((state,action)=>move(state,state.seats[state.turn],action,hostNow)??state,opening)
 const displayed=game==='montage'?hostNow+montageRules.countdownMs:hostNow
 const islandExample=game==='treasureIsland'?ids.reduce((state,id,i)=>playTreasureIsland(state,id,{kind:'bid',amount:i?0:4},hostNow)??state,seeded):seeded
 const truthExample=()=>{
  const arranged=ids.reduce((state,id,i)=>playQuestionTruth(state,id,{kind:'layout',cards:[0,15,5,40,25,30,50,37].map(card=>(card+13*i)%52)},hostNow)??state,seeded)
  const acting=ids.reduce((state,id,i)=>playQuestionTruth(state,id,{kind:'bid',amount:i?1:3},hostNow)??state,arranged)
  return playQuestionTruth(acting,you,{kind:'ask',query:{kind:'tripleSum',slots:[0,1,2]}},hostNow)??acting
 }
 const janggiExample=game==='cardJanggi'?ids.reduce((state,id,i)=>playCardJanggi(state,id,{type:'seal',cards:i===0?['horse','rat','monkey','elephant','giraffe']:[...janggiCards].reverse().slice(0,4)},hostNow)??state,seeded):seeded
 const rulesExample=()=>{
  const rule={subject:'other',trigger:'two',effect:'advance'} as const
  const drafted=ids.reduce((g,id)=>playRulesRace(g,id,{kind:'draft',rule},hostNow)??g,seeded)
  return ids.reduce((g,id)=>playRulesRace(g,id,{kind:'skip'},hostNow)??g,drafted)
 }
 const zooExample=game==='zoo'?ids.reduce((state,id)=>playZoo(state,id,{type:'goal',order:[0,1,2],hint:0},hostNow)??state,seeded):seeded
 const gemBid=game==='gemMarket'?ids.reduce((s,id,i)=>playGemMarket(s,id,{type:'bid',amount:i?0:1},hostNow)??s,seeded):seeded
 const gemExample=game==='gemMarket'?ids.reduce((s,id)=>playGemMarket(s,id,{type:'inspect'},hostNow)??s,gemBid):gemBid
 const example=game==='gemMarket'?gemExample:game==='zoo'?zooExample:game==='rulesRace'?rulesExample():game==='questionTruth'?truthExample():game==='mysteryMarket'?ids.reduce((state,id,i)=>playMysteryMarket(state,id,{kind:'lock',orders:i?[0,0,0,2,0]:[3,0,0,0,0]},hostNow)??state,seeded):game==='cardJanggi'?janggiExample:game==='treasureIsland'?islandExample:game==='piggyBank'?playPiggy(seeded,seeded.seats[seeded.turn],{kind:'pass-bank',black:2,white:1,to:(seeded.turn+1)%ids.length},hostNow)??seeded:game==='montage'?timeout(openMontageRound(seeded,1,hostNow),displayed):game==='unknown'?playUnknown(seeded,you,'south',hostNow)??seeded:game==='doubtBet'?playDoubtBet(seeded,seeded.seats[seeded.turn],{kind:'bid',color:'red',count:2,points:1,slots:0},hostNow)??seeded:seeded
 return {
  you,host:you,epoch:'preview',match:'preview-'+game,rev:0,hostNow:displayed,
  settings,seats,game:view(example,you,displayed),fixture:0,count:1,
  fixtures:isDuel(game)?[{sides:ids,winner:null}]:[],seriesDone:false,chat:[],
 } satisfies Snapshot
}

export function RealTablePreview({game,motionOff=false,settings,party}:{game:Game;motionOff?:boolean;settings?:Settings;party?:boolean}){
 const snap=useMemo(()=>previewSnapshot(game,settings,party),[game,settings,party])
 const variant=snap.game.timeHold?'hold':snap.game.memoryDuel?'episode':snap.game.equationTower&&party?snap.game.equationTower.mode:undefined
 const context=variant==='hold'?'Hold & release':variant==='episode'?'Episode-style duel':variant==='quick'?'Quick clock':variant==='standard'?'Standard clock':'Example position'
 const nameOf=(id:string)=>snap.seats.find(seat=>seat.id===id)?.name??'Unknown'
 return <figure className="real-table-preview" data-real-table-preview={game} data-sample-variant={variant} data-sample-motion={motionOff?'off':undefined}>
  <figcaption><strong>Game table</strong><span>{context} · read-only</span></figcaption>
  <div className="real-table-window" role="region" aria-label={titles[game]+' table preview, example only'} tabIndex={0}>
   <div inert className="room" data-playing data-live-match data-sample-table data-game={game} data-layout={game==='blind'?'chamber':undefined}>
    <ArenaTable snap={snap} active={true} motionOff={motionOff} practice={!variant} preview receivedAt={performance.now()} nameOf={nameOf} command={noCommand} send={noCommand}/>
   </div>
  </div>
 </figure>
}
