import {lazy,Suspense,type ComponentType} from 'react'
import {loadTable,TableLoadBoundary} from './lazy-table'
import type {Lesson,LessonMap} from './lesson-book'

const Pyramid=lazy(()=>loadTable(()=>import('./pyramid-ui')).then(m=>({default:m.PyramidLesson})))
const Spot=lazy(()=>loadTable(()=>import('./spot-ui')).then(m=>({default:m.SpotLesson})))
const Scale=lazy(()=>loadTable(()=>import('./scale-ui')).then(m=>({default:m.ScaleLesson})))
const Memory=lazy(()=>loadTable(()=>import('./memory-poker-ui')).then(m=>({default:m.MemoryPokerLesson})))

function lesson(title:string,Scene:ComponentType<{step:number}>,frames:Lesson['frames']):Lesson{
 return {frames,render:step=><TableLoadBoundary title={title}><Suspense fallback={<span role="status" data-lesson-pending>Preparing the illustration…</span>}><Scene step={step}/></Suspense></TableLoadBoundary>}
}
export const extraLessons={
 pyramid:lesson('Equation Pyramid',Pyramid,[
  {title:'Choose three neighbours',caption:'Pick one stone; the two stones directly below it light up.'},
  {title:'Arrange the expression',caption:'Select those stones in the order you want to calculate.'},
  {title:'Make the target',caption:'Choose two operators and a grouping. Here (7 + 3) + 2 makes 12.'},
 ]),
 spot:lesson('Spot the Difference',Spot,[
  {title:'Compare the trays',caption:'Look at corresponding compartments, not just the whole scene.'},
  {title:'Mark the change',caption:'C4 changes from a moon to a cross. Select its region once.'},
  {title:'Avoid false marks',caption:'B2 is unchanged. A wrong mark costs five seconds.'},
 ]),
 scale:lesson('Scale Game',Scale,[
  {title:'Start with brass',caption:'Use the known brass weight to measure four unknown minerals.'},
  {title:'Compare the pans',caption:'Here one jade is lighter than a brass weight of six.'},
  {title:'Deduce the weight',caption:'Two jade balance six. Each jade weighs three.'},
 ]),
 memoryPoker:lesson('Memory Poker',Memory,[
  {title:'Study the layout',caption:'Memorize the ranks, suits and positions of the 20 cards.'},
  {title:'Lock five positions',caption:'After the cards turn over, choose five positions before time runs out.'},
  {title:'Reveal your hand',caption:'These five clubs make a straight flush. Poker rank decides the round; no betting.'},
 ]),
} satisfies LessonMap
