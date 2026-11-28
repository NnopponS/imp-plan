import type {LessonMap} from './lesson-book'
import {SigilFrame,SigilGlyph} from './sigil-deduction-art'
const frames=[
 {title:'Read a covered folio',caption:'Spend one influence to read a folio privately. The rest of the table does not see its glyph.'},
 {title:'Survey or exchange',caption:'One influence surveys neighboring folios and shares their Echo count. Two influence exchanges any two folios. Notes follow the folios.'},
 {title:'Nominate together',caption:'Choose a folio in secret. Multiple players can nominate the same folio. Unclaimed folios stay closed.'},
 {title:'Read the ledger',caption:'Crests give two influence; Echoes and abstention add one suspicion. Lowest suspicion wins after six rounds, then highest influence. Nobody is removed.'},
] as const
export const extraLessons:LessonMap={sigilDeduction:{frames,render:i=><div className="sigil-lesson" data-sigil-example={i}><SigilFrame>
 <div className="sigil-lesson-icons">{i===0?<><SigilGlyph/><b>→</b><SigilGlyph glyph="echo"/></>:i===1?<><SigilGlyph/><b>↔</b><SigilGlyph/></>:
  i===2?<><small>A2</small><SigilGlyph/><small>A2</small></>:<><SigilGlyph glyph="crest"/><SigilGlyph glyph="echo"/></>}</div>
 <strong>{['Inspect · private','Survey count: 1 Echo','Two players nominate A2','+2 influence · +1 suspicion'][i]}</strong>
 </SigilFrame></div>}}
