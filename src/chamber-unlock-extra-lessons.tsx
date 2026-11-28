import type {LessonMap} from './lesson-book'
import {ChamberDial,ChamberFragment,ChamberPlate,ChamberToken} from './chamber-unlock-art'

const frames=[
 {title:'Find the pins',caption:'Choose Crown, Bridge, or Latch. The little diamond is the square you pin to the board.'},
 {title:'Rotate and fit',caption:'Rotate a fragment until a socket lights up. Join all three pieces without overlap to fill the outline.'},
 {title:'Read the number tokens',caption:'Each token gives one digit. Read I to IV. On the dial, 9 wraps to 0.'},
 {title:'Open the safe',caption:'Enter all four digits. A wrong code costs ten seconds. Opening the door offers separate Blind Gomoku practice in solo.'},
] as const
export const extraLessons:LessonMap={chamberUnlock:{frames,render:i=><div className="unlock-lesson" data-unlock-example={i}><ChamberPlate>
 {i===0?<div className="unlock-lesson-pieces"><ChamberFragment piece={0}/><ChamberFragment piece={1}/><ChamberFragment piece={2}/></div>:
  i===1?<div className="unlock-lesson-pieces"><ChamberFragment piece={0}/><b aria-hidden="true">↻</b><ChamberFragment piece={0} turn={1}/></div>:
  i===2?<ol className="unlock-clues unlock-clues-wide"><ChamberToken index={0} clue={{op:'−',a:10,b:7}}/>
   <ChamberToken index={1} clue={{op:'+',a:2,b:6}}/><ChamberToken index={2} clue={{op:'÷',a:24,b:4}}/>
   <ChamberToken index={3} clue={{op:'dial',a:9,b:2}}/></ol>:
  <><ChamberDial open/><strong className="unlock-token-head">3861 opens the example</strong></>}
 </ChamberPlate></div>}}
