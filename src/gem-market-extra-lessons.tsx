import type {LessonMap} from './lesson-book'
import {GemCard} from './gem-market-art'
import './gem-market.css'

const frames=[
 {title:'Seal a Piece bid',caption:'Start with 3 fictional Pieces. The highest bid opens the round and pays; others keep their Pieces.'},
 {title:'Trade in both directions',caption:'Everyone must swap once forward and once reverse. Take a rival’s card, a buyer card or the discard.'},
 {title:'Read the buyer’s tray',caption:'Spend 1 Piece to privately peek once per match. A Silver 3 against two silver buyer cards earns 6 points.'},
 {title:'Pass a bomb',caption:'A bomb in hand can only go to another seat. When a rival takes a bomb from you on their turn, you earn +3. End with it, and lose its face value.'},
 {title:'Multiply at the close',caption:'The dealer tells you whose result uses your total. Your own friend is only named at the end. With three seats, you can infer the missing link. −4 × −3 is +12.'},
]
const trays=[[null,null,null],[5,null,null],[5,4,6,8],[11,null],[12,5]]
const equations=['3 sealed vs 2 sealed → winner pays 3','Forward → then ← reverse','Silver 3 × 2 buyers = +6','Bomb taken: +3 · Bomb held: −6','−4 × (−3) = +12']
export const extraLessons:LessonMap={gemMarket:{frames,render:i=><figure className="gem-lesson" aria-label={frames[i].title} data-gem-lesson={i}>
 <div className="gem-lesson-cards">{trays[i].map((id,j)=><GemCard key={j} id={id}/>)}</div>
 <p className="gem-equation">{equations[i]}</p>
 </figure>}}
