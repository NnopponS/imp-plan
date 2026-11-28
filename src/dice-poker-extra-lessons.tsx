import type {LessonMap} from './lesson-book'
import {PokerChip,PokerExampleDice,PokerFelt,PokerSeal} from './dice-poker-art'

const first=[4,4,4,1,6] as const
const second=[4,4,4,6,6] as const
const rival=[3,3,3,2,2] as const
const frames=[
 {title:'Read your five dice',caption:'Both seats pay 1 fictional chip. Your first roll stays private. This roll is three fours.'},
 {title:'One optional reroll',caption:'Select the 1 and reroll it. Here it becomes a 6, giving you a full house. Lock to keep this result.'},
 {title:'Make a sealed choice',caption:'After all hands lock, wager 2 chips to reveal or fold and keep your hand private. A short stack can play for its ante.'},
 {title:'Compare the repeated values',caption:'Both seats wagered 2. Three fours beat three threes, so the first hand takes 6 chips. The largest stack after ten rounds wins.'},
] as const
export const extraLessons:LessonMap={dicePoker:{frames,render:step=><div className="poker-lesson" data-poker-example={step}><PokerFelt>
 <span className="poker-engraving">Dice Poker · Field sample</span>
 {step===0?<><PokerExampleDice dice={first}/><strong>Three of a kind</strong></>:
  step===1?<><PokerExampleDice dice={first} mark={0b01000}/><span aria-hidden="true">↓</span><PokerExampleDice dice={second}/><strong>Full house</strong></>:
  step===2?<><PokerSeal/><div className="poker-lesson-choice"><span><PokerChip/> Wager 2</span><span>Fold · stay hidden</span></div></>:
  <div className="poker-lesson-comparison"><div><PokerExampleDice dice={second}/><small>Full house · fours over sixes</small></div>
   <div><PokerExampleDice dice={rival}/><small>Full house · threes over twos</small></div><strong><PokerChip/> +6 chips</strong></div>}
 </PokerFelt></div>}}
