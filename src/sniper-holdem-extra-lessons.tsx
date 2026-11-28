import type {LessonMap} from './lesson-book'
import {SniperFolio,SniperInstrument,SniperStrip} from './sniper-holdem-art'

const frames=[
 {title:'Read four numbers at first',caption:'You see two private numbers and two community numbers. The board is shared; your two cards stay hidden.'},
 {title:'Bring the board to four cards',caption:'After the first betting street, the last two community cards open a second street. The shortest active stack and the 3-chip street cap limit betting.'},
 {title:'Name a category and a number',caption:'An 8 Straight hits 4–5–6–7–8. To name a full house, use the number that appears three times. Your declaration is public.'},
 {title:'Reveal, then compare',caption:'A matching opponent falls to last without changing their hand. Here an 8 Straight is sniped, so a 7 Straight takes the pot.'},
] as const
export const extraLessons:LessonMap={sniperHoldem:{frames,render:step=><div className="sniper-lesson" data-sniper-example={step}><SniperFolio>
 {step===0?<><small>Two shared</small><SniperStrip values={[7,5]} total={4}/><small>Two private</small><SniperStrip values={[8,8]}/></>:
  step===1?<><small>Community · now all four</small><SniperStrip values={[7,5,6,4]}/><strong>Betting street II · max 3</strong></>:
  step===2?<><SniperInstrument/><small>Declare, then reveal</small><strong>8 Straight</strong><SniperStrip values={[4,5,6,7,8]}/></>:
  <div className="sniper-matchup"><div><small>Sniped</small><SniperStrip values={[4,5,6,7,8]}/><strong>8 Straight</strong></div><div><small>Wins</small><SniperStrip values={[3,4,5,6,7]}/><strong>7 Straight</strong></div></div>}
 </SniperFolio></div>}}
