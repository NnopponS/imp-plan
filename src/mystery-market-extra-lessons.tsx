import {lazy,Suspense} from 'react'
import {loadTable,TableLoadBoundary} from './lazy-table'
const Lesson=lazy(()=>loadTable(()=>import('./mystery-market-ui')).then(m=>({default:m.MysteryMarketLesson})))
export const extraLessons={
 mysteryMarket:{
  frames:[
   {title:'Read the tape',caption:'All five stocks open at 10 chips. Compare the three-step sample, current signal and earlier closes with the possible rules in your notebook.'},
   {title:'Seal a ticket',caption:'Buy three shares at 10 chips each and keep 70 cash. Sell only shares you own; sales can fund buys on the same ticket. Your draft stays private.'},
   {title:'Clear, then move',caption:'Orders clear together at the posted price. Then prices move. Your three shares bought at 10 are now worth 36 if the close is 12.'},
   {title:'Count the last chips',caption:'After eight rounds, add cash and holdings at the final prices. Here, 70 cash + 36 in shares = 106 fictional chips. Higher net worth ranks first.'},
  ],
  render:(step:number)=><TableLoadBoundary title="Mystery Stock Market"><Suspense fallback={<span data-lesson-pending role="status">Opening the exchange…</span>}><Lesson step={step}/></Suspense></TableLoadBoundary>
 },
}
