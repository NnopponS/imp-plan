import {renderToStaticMarkup} from 'react-dom/server'
import {expect,it} from 'vitest'
import {extraLessons} from '../src/archive-extra-lessons'
import {countRectangles} from '../src/puzzles'
import {equationMarks,equationValid} from '../src/equations'
import {magicCheck,magicSolution} from '../src/divine'
import {rankPokerHand} from '../src/memory-poker'
import {FragmentsLesson} from '../src/fragments-ui'
import {PyramidLesson} from '../src/pyramid-ui'
import {MemoryPokerLesson} from '../src/memory-poker-ui'
import {ScaleLesson} from '../src/scale-ui'
import {SpotLesson} from '../src/spot-ui'

it.each(Object.entries(extraLessons))('%s changes its illustration, not just its caption',(key,lesson)=>{
 const scenes=lesson.frames.map((_,i)=>{
  const html=renderToStaticMarkup(lesson.render(i))
  expect(html).toContain('role="img"')
  // Exclude both the slide index and its text: graphical geometry or ink must change.
  return html.replace(/<svg[^>]*>/,'<svg>').replace(/<text\b[^>]*>[\s\S]*?<\/text>/g,'')
 })
 expect(new Set(scenes).size,key).toBe(scenes.length)
})
it('uses valid rectangle totals, magic square, equations and five-card hand',()=>{
 expect(countRectangles([3,2,1,1],2,2,3)).toBe(2)
 expect(countRectangles([2,-2,5,-5],2,2,0)).toBe(3)
 expect(magicCheck(magicSolution(3,0),3)).toBe(true)
 expect(magicSolution(3,0).slice(0,3)).toEqual([8,1,6])
 for(const expression of ['12+13=25','10+12=22'])expect(equationValid(expression)).toBe(true)
 expect(new Set(equationMarks('12+13=25','10+12=22'))).toEqual(new Set(['exact','present','absent']))
 expect(rankPokerHand([8,9,10,11,12])?.name).toBe('Straight flush')
})


it('the Fragments example conceals the cabinet before the recall and marks only the answer page',()=>{
 const study=renderToStaticMarkup(<FragmentsLesson step={0}/>),recall=renderToStaticMarkup(<FragmentsLesson step={1}/>),answer=renderToStaticMarkup(<FragmentsLesson step={2}/>)
 expect(study.match(/class="cabinet-artifact"/g)).toHaveLength(9)
 expect(recall).not.toContain('cabinet-artifact')
 expect(recall.match(/<button\b/g)).toHaveLength(4)
 expect(recall).not.toContain('data-example-correct')
 expect(answer.match(/data-example-correct="true"/g)).toHaveLength(1)
})
it('the Pyramid example lights exactly two supports, then tracks a legal expression',()=>{
 const study=renderToStaticMarkup(<PyramidLesson step={0}/>),result=renderToStaticMarkup(<PyramidLesson step={2}/>)
 expect(study.match(/class="pyramid-stone"/g)).toHaveLength(15)
 expect(study.match(/data-support="true"/g)).toHaveLength(2)
 expect(result.match(/aria-pressed="true"/g)).toHaveLength(3)
 expect(result).toContain('(7 + 3) + 2 = 12')
})
it('the classic Memory Poker example seals every card and reveals only the five-card hand',()=>{
 const study=renderToStaticMarkup(<MemoryPokerLesson step={0}/>),recall=renderToStaticMarkup(<MemoryPokerLesson step={1}/>),result=renderToStaticMarkup(<MemoryPokerLesson step={2}/>)
 expect(study.match(/class="memory-card memory-up"/g)).toHaveLength(20)
 expect(recall.match(/class="memory-card memory-down"/g)).toHaveLength(20)
 expect(recall).not.toContain('class="memory-face')
 expect(result.match(/class="memory-card memory-up"/g)).toHaveLength(5)
 expect(result).toContain('Straight flush')
})
it('the scale example weighs progressively more actual jade until the pans balance',()=>{
 const scenes=[0,1,2].map(step=>renderToStaticMarkup(<ScaleLesson step={step}/>))
 expect(scenes.map(html=>html.match(/data-mineral="jade"/g)?.length??0)).toEqual([0,1,2])
 expect(scenes.map(html=>html.match(/data-reading="([^"]+)"/)?.[1])).toEqual(['unweighed','heavier','balanced'])
})
it('the spot example draws both trays and distinguishes correct and false marks',()=>{
 const scenes=[0,1,2].map(step=>renderToStaticMarkup(<SpotLesson step={step}/>))
 expect(scenes.every(html=>html.match(/class="spot-tray"/g)?.length===2)).toBe(true)
 expect(scenes.map(html=>html.match(/class="spot-mark"/g)?.length??0)).toEqual([0,2,4])
 expect(scenes[2]).toContain('−5 seconds')
})
