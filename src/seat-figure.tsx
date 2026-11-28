import {memo} from 'react'
import type {Seat} from './room'
import {PlayerFigure} from './player-wardrobe'
import {legacyAppearanceCount} from './wardrobe-look'

/** Stage figures are never generated independently of the match roster. */
export const SeatFigure=memo(function SeatFigure({seat,ordinal=0}:{seat:Pick<Seat,'id'|'appearance'>;ordinal?:number}){
 const appearance=seat.appearance??ordinal%legacyAppearanceCount
 return <span className="seat-figure-art" data-character-seat={seat.id} aria-hidden="true">
  <PlayerFigure look={appearance}/>
 </span>
})
