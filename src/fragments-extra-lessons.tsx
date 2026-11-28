import {lazy,Suspense} from 'react'
import {loadTable,TableLoadBoundary} from './lazy-table'
import type {LessonMap} from './lesson-book'

const ExhibitLesson=lazy(()=>loadTable(()=>import('./fragments-ui')).then(m=>({default:m.FragmentsLesson})))

export const extraLessons={fragments:{
 frames:[
  {title:'Study the exhibit',caption:'Notice the objects, their shelf positions, the label and the clock.'},
  {title:'Recall without peeking',caption:'Once the exhibit is closed, answer one question on your turn.'},
  {title:'Check the answer',caption:'A correct answer adds a point to the team’s total.'},
 ],
 render:step=><TableLoadBoundary title="Fragments of Memory"><Suspense fallback={<span role="status" data-lesson-pending>Opening the cabinet…</span>}><ExhibitLesson step={step}/></Suspense></TableLoadBoundary>,
}} satisfies LessonMap
