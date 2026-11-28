import {lazy,Suspense} from 'react'
import {loadTable,TableLoadBoundary} from './lazy-table'
const Lesson=lazy(()=>loadTable(()=>import('./crooked-cops-ui')).then(m=>({default:m.CrookedCopsLesson})))
export const extraLessons={
 crookedCops:{
  frames:[
   {title:'Open your own dossier',caption:'A patrol badge never gives away a crooked officer. Open the curtain privately; close it before anyone looks at your screen.'},
   {title:'Plot a route',caption:'Thieves can move zero, one, or two links and collect any cache passed on the way. Routes and caches are hidden from ordinary officers.'},
   {title:'Choose your dispatch',caption:'Patrols either move one link and scan, scan where they are, or stay for an arrest. Scans show recent traces; only honest arrests catch thieves, before escape is checked.'},
   {title:'Close the case',caption:'At escape, capture, or the limit, each precinct secretly votes. A unique top vote exposes a suspect; tied votes expose nobody. Then see all roles and scores.'},
  ],
  render:(step:number)=><TableLoadBoundary title="Crooked Cops"><Suspense fallback={<span data-lesson-pending role="status">Opening the case file…</span>}><Lesson step={step}/></Suspense></TableLoadBoundary>,
 },
}
