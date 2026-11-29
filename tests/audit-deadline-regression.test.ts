import {expect,it} from 'vitest'
import {start,view} from '../src/engine'

it('does not project expired Memory Poker study faces while waiting for the host clock tick',()=>{
 const seats=['a','b','c'],now=200_000
 const state=start('memoryPoker',seats,0,now,{seed:29})
 const deadline=state.memoryPoker!.deadline
 expect(state.memoryPoker?.phase).toBe('study')
 for(const seat of seats){
  expect(view(state,seat,deadline-1).memoryPoker?.cards.filter(face=>face!==null)).toHaveLength(20)
  expect(view(state,seat,deadline).memoryPoker?.cards).toEqual(Array(20).fill(null))
 }
})
