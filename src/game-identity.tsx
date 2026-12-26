import {useI18n,localizeVenueCaption} from './i18n'
import type {JSX} from 'react'
import {titles,type Game} from './engine'
import {glyphsA} from './game-glyphs-a'
import {glyphsB} from './game-glyphs-b'
import {getGameVenue} from './game-venues'
import './game-identity.css'

type VenueEntry=Parameters<typeof getGameVenue>[0]
const engravings={...glyphsA,...glyphsB,gemMarket:<path d="M6 15l6-6h15l6 6-13.5 17zM6 15h27m-21-6 3 6 4.5 17L24 15l3-6m-12 6 4.5-6 4.5 6"/>,zoo:<path d="M7 29h26M10 28V12h8v16m4 0V9h8v19m-19-7h7m4-5h8m-15-11v3m11 22v4"/>,crookedCops:<path d="M7 9h26v22H7zM11 16h18M11 24h18m-12-8v8m7-8v8m-13 0h.1"/>,virusGame:<path d="M20 6a14 14 0 1 1 0 28 14 14 0 1 1 0-28zm0 6 8 8-8 8-8-8zM8 15l3 1m18 8 3 1"/>,rulesRace:<path d="M7 8h24v8H14v8h17v8H7m6-21v2m11-2v2m-5 6v2m4 6v2m-10-2v2"/>,chamberUnlock:<path d="M9 10h22v21H9zM15 19v-3a5 5 0 0 1 10 0v3m-12 0h14v8H13zm7 2v3"/>,hiddenWell:<path d="m20 7 10 5 3 8-5 11H12L7 20l3-8zm-7 18h6v-6h7v-6"/>,questionTruth:<path d="M7 11h26v18H7zm0 0 13 12 13-12m-26 18 9-9m17 9-9-9m-7-4 3-4 3 4-3 3z"/>,mysteryMarket:<path d="M6 8h28v24H6zM10 26l5-6 4 2 5-6 6 1M10 12h7m8 14h5"/>,eitherOr:<path d="M20 32v-8m0 0L9 13m11 11 11-11M9 20v-7h7m15 7v-7h-7M7 33h26"/>,sniperHoldem:<path d="M9 9h21v22H9zM12 12h15v16H12zM16 20h8m-4-4v8m0-11v.1m0 13.9v.1m-7-7h.1m13.9 0h.1"/>,prisonPuzzle:<path d="M8 31V13l7-5h10l7 5v18Zm0-7h24M8 18h24m-16-10v23m8-23v23"/>,cardJanggi:<path d="M8 11h14v21H8zm15-1 7 2-3 18-4-1M12 20l3-4 3 4-3 4zm-2 6h10m-5 0v3"/>,dicePoker:<path d="M8 9h23v22H8zM12 13h15v14H12zM15 16h.1m8 0h.1m-4 4h.1m-4 4h.1m8 0h.1"/>,secretVault:<path d="M8 31V14l7-5h10l7 5v17Zm12-18v12m-5-6h10m-8 9h6"/>,halloweenMonster:<path d="M9 23q0-9 9-10l3-5 2 5q9 1 9 10 0 8-11 8T9 23Zm7-2 2 2m8-2-2 2m-7 4h8"/>,sigilDeduction:<path d="M10 8h20v24H10zM13 12h14m-14 16h14m-7-13 5 5-5 5-5-5z"/>,hitStay:<path d="M8 9h15v22H8zM24 10l8 3-5 18-3-1M15.5 15l4 6-4 6-4-6z"/>,treasureIsland:<path d="m7 30 9-17 8 4 7-9m-7 0h7v7M8 10h6m-3-3v6m17 13h5v6h-5z"/>,piggyBank:<path d="M8 21c-4 1-5-4-2-4m2 4c0-6 6-10 16-9l4-3 4 4v5h3v6h-5l-2 6h-4l-1-4h-8l-2 4H9v-5c-1-1-1-2-1-4Zm7-6h8m7 4h.1"/>,doubtBet:<path d="m9 9 14 2-3 20-14-2zm15 4 8 4-8 15-3-2m-9-11 4-4 3 5-4 4zm14 5 2-3"/>,wallGo2:<path d="M7 8h26v24H7zM15 8v24m9-24v24M7 16h26M7 24h26m-23-6h3v4h-3zM27 12h3m-3 0v8h3"/>,auctionBingo:<path d="M7 8h26v24H7zM7 16h26M7 24h26M16 8v24M24 8v24m-14-4 19-16"/>,equationHighLow:<path d="M6 10h11v20H6zM23 10h11v20H23zM9 21h5m-2.5-2.5v5m14-4h6m-6 4h6"/>,coopPuzzle:<path d="M7 8h23v23H7zM8 19h9v-5h6v-6m-6 11v12m0-7h13m-7-10v10"/>,gradation:<><path d="M8 28h24M10 26v-6h4v6m3 0V15h4v11m3 0V9h5v17M10 13l5-3m15 23H12"/></>,bigSmall:<path d="m12 8 13 4-5 19-13-4zm15 3 7 2-5 19-7-2m-11-9 5-5 2 6z"/>,tripleDice:<path d="m10 14 10-6 10 6v12l-10 6-10-6zm0 0 10 6 10-6m-10 6v12m-5-13v1m10 1v1m2 2v1m-7-12v1"/>,flags:<path d="M11 32V8m0 2q5-4 10 0t9 0v13q-4 4-9 0t-10 0M8 32h7"/>,threeRow:<><path d="M10 10h20v20H10zM10 16h20M10 24h20M16 10v20m8-20v20m-12-3 16-15"/><path d="m13 26 1.5-5 3 1m3.5-4 1.5-5 3 1"/></>,equationTower:<path d="M6 31h28M9 30v-5h9v5m-8-6v-5h7v5m4 6v-7h9v7m-8-8v-6h7v6m-6-7V9h5v6M13 19v4m-2-2h4m9-1h4"/>,hiddenWord:<path d="M7 12h21v15H7zm0 1 10.5 7.5L28 13m-21 13 7.3-6m13.7 6-6.5-6m6.5 1a5.4 5.4 0 1 0 0-10.8m3.7 9 4.7 4.7"/> ,unknown:<path d="M8 15 20 8l12 7v12l-12 7-12-7zM8 15l12 7 12-7M20 22v12m-6-20h.5m12 7h.5m-12 6h.5"/>} satisfies Record<Game,JSX.Element>
const tokenEnamel:Record<Game,'wood'|'green'|'red'|'blue'|'teal'>={
 gemMarket:'teal',zoo:'green',virusGame:'teal',crookedCops:'teal',
 fragments:'wood',secret:'red',tower:'green',scale:'wood',grass1:'green',
 montage:'blue',blind:'red',morris:'wood',hex:'blue',remove:'red',auction:'wood',
 mancala:'green',wallGo:'blue',wallGo2:'teal',pyramid:'wood',bagh:'red',knight:'blue',cubes:'blue',
 rectangles:'wood',grass3:'green',memoryPoker:'red',heavy13:'red',piece:'wood',
 rulesRace:'green',chamberUnlock:'wood',hiddenWell:'blue',questionTruth:'blue',mysteryMarket:'teal',eitherOr:'wood',sniperHoldem:'teal',prisonPuzzle:'teal',cardJanggi:'wood',dicePoker:'red',secretVault:'teal',halloweenMonster:'red',sigilDeduction:'blue',hitStay:'green',treasureIsland:'teal',doubtBet:'red',spot:'blue',codeLock:'red',fence:'green',exile:'green',divine:'red',point:'wood',equations:'blue',colorLink:'teal',symmetry:'teal',threeRow:'red',coopPuzzle:'wood',flags:'teal',gradation:'wood',bigSmall:'green',tripleDice:'teal',auctionBingo:'red',equationHighLow:'red',hiddenWord:'teal',unknown:'wood',equationTower:'wood',piggyBank:'wood',
}
export function GameToken({game}:{game:Game}){
 return <svg className="game-token" data-enamel={tokenEnamel[game]} viewBox="0 0 40 40" width="40" height="40" aria-hidden="true" focusable="false">
  <path className="token-rim" d="M11 2h18l9 9v18l-9 9H11l-9-9V11z"/>
  <path className="token-inlay" d="M12 5h16l7 7v16l-7 7H12l-7-7V12z"/>
  <g data-token-engraving fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{engravings[game]}</g>
 </svg>
}
export function GameVenue({entry,compact=false}:{entry:VenueEntry;compact?:boolean}){
 const {locale,text}=useI18n()
 const venue=getGameVenue(entry)
 const caption=localizeVenueCaption(venue.caption,locale)
 return <span className="game-venue" title={compact?caption:undefined}><span className="game-venue-badge" data-venue={venue.kind}>{text(venue.label)}</span>{' '}<span className="game-venue-place" hidden={compact}>{caption}</span></span>
}
export function GameCardIdentity({game,entry}:{game:Game;entry?:VenueEntry}){
 const {gameTitle}=useI18n()
 return <>
  <div className="game-card-title"><GameToken game={game}/><h3>{gameTitle(game)}</h3></div>
  {entry&&<div className="game-card-provenance"><GameVenue entry={entry} compact/></div>}
 </>
}
