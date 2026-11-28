import {dealTruth,seededTruthIndex,type TruthAction,type TruthEntry,type TruthView} from './question-truth'

export const truthSumPlan=[[0,1,2],[0,1,3],[0,2,3],[1,2,3],[0,1,4],[0,1,5],[0,1,6],[0,1,7]] as const
export function truthDeductions(history:readonly TruthEntry[],seat:string){
 const sums=new Map(history.flatMap(entry=>entry.kind==='clue'&&entry.seat===seat&&entry.query.kind==='tripleSum'&&typeof entry.answer==='number'
  ?[[entry.query.slots.join(','),entry.answer] as const]:[]))
 const known=truthSumPlan.map(slots=>sums.get(slots.join(',')))
 if(known.slice(0,4).some(x=>x===undefined))return {known,ranks:null}
 const first=known.slice(0,4) as number[]
 const four=first.reduce((sum,val)=>sum+val,0)/3
 const prefix=first.reverse().map(val=>four-val)
 const ranks=[...prefix,...known.slice(4).map(value=>value===undefined?null:value-prefix[0]-prefix[1])]
 return {known,ranks:ranks.every(rank=>rank===null||Number.isInteger(rank)&&rank>=1&&rank<=13)?ranks:null}
}
export function truthBot(v:TruthView,seat:string,seed:number,level:'easy'|'normal'|'hard'):TruthAction|null{
 const i=v.seats.indexOf(seat)
 if(i<0||v.ownTokens===null)return null
 const next=seededTruthIndex(seed^Math.imul(v.round,0x85ebca6b))
 if(v.phase==='setup')return v.ready[i]?null:{kind:'layout',cards:dealTruth(next)}
 const deduction=()=>truthDeductions(v.history,seat)
 if(v.phase==='bid'&&!v.bidLocked[i]){
  const solved=deduction().ranks?.every(rank=>rank!==null)
  // Vary public tempo; never read the opponent's current bid, hand or exact reserve.
  const base=level==='easy'?next(3):level==='normal'?1+next(3):1+next(4)
  return {kind:'bid',amount:Math.min(v.ownTokens,solved?v.ownTokens:base)}
 }
 if(v.phase!=='action'||seat!==v.actor)return null
 const {known,ranks}=deduction()
 if(ranks?.every((rank):rank is number=>rank!==null))return {kind:'guess',ranks}
 const count=v.history.filter(entry=>entry.kind==='clue'&&entry.seat===seat).length
 if(level==='easy'&&count===0)return {kind:'ask',query:{kind:'faceCount'}}
 if(level==='easy'&&count===1)return {kind:'ask',query:{kind:'duplicatePositions'}}
 const missing=known.findIndex(value=>value===undefined)
 return missing<0?null:{kind:'ask',query:{kind:'tripleSum',slots:[...truthSumPlan[missing]]}}
}
