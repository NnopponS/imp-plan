import {expect,test} from 'vitest'
import {renderToStaticMarkup} from 'react-dom/server'
import {CrookedCopsBoard,CrookedCopsLesson} from '../src/crooked-cops-ui'
import {copsStart,copsView} from '../src/crooked-cops'

test('closed curtain removes private assignment controls and private map markers from the actual markup',()=>{
 const s=copsStart(['A','B','C','D','E','F'],0,1000,41)
 const thief=s.seats.find(p=>p.role==='thief')!.id
 const v=copsView(s,thief)
 const closed=renderToStaticMarkup(<CrookedCopsBoard view={v} name={id=>id} you={thief} active hostNow={0} send={()=>{}}/>)
 expect(closed).toContain('Open private dossier')
 expect(closed).toContain('City transit map')
 expect(closed).not.toContain('Your loot:')
 expect(closed).not.toContain('data-cache=')
 expect(closed).not.toContain('data-covert=')
 expect(closed).not.toContain('Seal stay')
 const demo=renderToStaticMarkup(<CrookedCopsBoard view={v} name={id=>id} you={thief} active preview hostNow={0} send={()=>{}}/>)
 expect(demo).toContain('Your loot:')
 expect(demo).toContain('data-cache=')
 expect(demo).toContain('data-covert=')
 const officer=s.seats.find(p=>p.role==='officer')!.id
 const publicDemo=renderToStaticMarkup(<CrookedCopsBoard view={copsView(s,officer)} name={id=>id} you={officer} active preview hostNow={0} send={()=>{}}/>)
 expect(publicDemo).toContain('Patrol officer')
 expect(publicDemo).not.toContain('data-cache=')
 expect(publicDemo).not.toContain('data-covert=')
 expect(publicDemo).not.toContain('Private network:')
})

test('case lesson distinguishes four phases visually and provides names independent of color',()=>{
 const frames=[0,1,2,3].map(step=>renderToStaticMarkup(<CrookedCopsLesson step={step}/>))
 expect(new Set(frames).size).toBe(4)
 expect(frames[0]).toContain('SAME PUBLIC BADGE')
 expect(frames[1]).toContain('TWO LINKS')
 expect(frames[2]).toContain('TRACE ≠ LIVE POSITION')
 expect(frames[3]).toContain('UNIQUE HIGH VOTE')
})
