import React from 'react'
import {expect,test} from 'vitest'
import {renderToStaticMarkup} from 'react-dom/server'
import {start,timeout,view,move} from '../src/engine'
import {resultPrint,resultText,resultCardSvg} from '../src/result-card-art'
import {MatchRecord,RoundHeading} from '../src/match-record'
import {Host} from '../src/room'
import {fenceCheck,fenceGeometry} from '../src/fence'

for(const game of ['knight','fence'] as const){
 test(`${game}: an incomplete solo timeout is recorded without a competitive victory`,()=>{
  let now=0,request=0
  const host=new Host('Player',()=>now,true)
  expect(host.command('host',String(++request),host.rev,{kind:'config',settings:{...host.settings,game}})).toBeNull()
  expect(host.command('host',String(++request),host.rev,{kind:'start'})).toBeNull()
  if(game==='fence'){
   const clues=host.game!.fence!.deal.clues
   const edge=fenceGeometry.edges.findIndex((_,i)=>fenceCheck(fenceGeometry.edges.map((_,j)=>Number(i===j)),clues).score>0)
   expect(edge).toBeGreaterThanOrEqual(0)
   expect(host.command('host',String(++request),host.rev,{kind:'move',action:edge*3+1})).toBeNull()
  }
  now=300_000;host.tick()
  const snapshot=host.snapshot('host')!
  expect(snapshot.game?.done).toBe(true)
  const label=game==='knight'?'Time expired · tour incomplete':'Time expired · loop incomplete'
  const heading=renderToStaticMarkup(<RoundHeading game={snapshot.game!} you="host" active={true}>Player wins</RoundHeading>)
  expect(heading).toBe('<h2>'+label+'</h2>')
  const markup=renderToStaticMarkup(<MatchRecord snap={snapshot} name={()=>'Player'} active={true}/>)
  expect(markup).toContain(label)
  expect(markup).not.toContain('Player wins')
  const print=resultPrint(snapshot.game!,label)!
  expect(print.winner).toBe(-1)
  expect(resultText(print)).toContain(label)
  expect(resultText(print)).not.toContain('wins')
  expect(resultCardSvg(print)).not.toContain('Seat 1 wins')
 })
}

test('a completed solo tour keeps its success label without inventing an opponent',()=>{
 let game=start('knight',['a'],180_000,0,{size:5,seed:42})
 for(const [i,cell] of game.tour.slice(1).entries())game=move(game,'a',cell,i+1)!
 const visible=view(game,'a')
 expect(renderToStaticMarkup(<RoundHeading game={visible} you="a" active={true}>Player wins</RoundHeading>)).toBe('<h2>Tour complete</h2>')
 const print=resultPrint(visible,'Tour complete')!
 expect(print.winner).toBe(-1)
 expect(resultText(print)).toContain('Tour complete')
})

test('multiplayer ranking and winner wording remain intact',()=>{
 const game=timeout(start('knight',['a','b'],180_000,0,{size:5,seed:42}),180_000)
 expect(resultPrint(view(game,'a'),'Draw')!.winner).toBe(-1)
 const ranked={...game,winner:'b'}
 expect(resultText(resultPrint(view(ranked,'a'),'Victory')!)).toContain('Seat 2 wins')
 expect(renderToStaticMarkup(<RoundHeading game={view(ranked,'a')} you="a" active={true}>Guest wins</RoundHeading>)).toBe('<h2>Guest wins</h2>')
 expect(renderToStaticMarkup(<RoundHeading game={view(game,'a')} you="a" active={true}>Shared result</RoundHeading>)).toBe('<h2>Shared result</h2>')
})
