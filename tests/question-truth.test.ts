import {expect,test} from 'vitest'
import {truthStart,truthApply,truthTick,truthView,truthAnswer,validTruthLayout,dealTruth,truthRules,type TruthState,type TruthAction} from '../src/question-truth'
import {truthBot,truthSumPlan} from '../src/question-truth-bot'
const a=[0,14,2,41,16,6,25,51],b=[29,39,7,15,16,35,44,17]
const start=()=>truthStart(['ada','ben'],100,[b,a])
const apply=(s:TruthState,seat:string,action:TruthAction,now=s.opened+1)=>truthApply(s,seat,action,now)!
const layout=(s=start())=>apply(apply(s,'ada',{kind:'layout',cards:a}),'ben',{kind:'layout',cards:b})
const winAuction=(s:TruthState)=>apply(apply(s,'ada',{kind:'bid',amount:0}),'ben',{kind:'bid',amount:1})

test('a hand is eight distinct cards ascending only within a suit; quick arrangement is always legal',()=>{
 expect(validTruthLayout(a)).toBe(true)
 expect(validTruthLayout(b)).toBe(true)
 expect(validTruthLayout([2,14,0,41,16,6,25,51])).toBe(false)
 expect(validTruthLayout([0,14,2,41,16,6,25,25])).toBe(false)
 expect(validTruthLayout([0,14,2,41,16,6,25,52])).toBe(false)
 expect(validTruthLayout(a.slice(1))).toBe(false)
 for(let k=0;k<52;k++)expect(validTruthLayout(dealTruth(max=>k%max))).toBe(true)
})

test('all eleven supported clues return deterministic aggregates or positions',()=>{
 expect(truthAnswer(a,{kind:'tripleSum',slots:[0,2,5]})).toBe(11)
 expect(truthAnswer(a,{kind:'suitSum',suit:1})).toBe(19)
 expect(truthAnswer(a,{kind:'faceSum'})).toBe(27)
 expect(truthAnswer(a,{kind:'numberSum'})).toBe(19)
 expect(truthAnswer(a,{kind:'faceCount'})).toBe(3)
 expect(truthAnswer(a,{kind:'numberCount'})).toBe(5)
 expect(truthAnswer(a,{kind:'rankCount',rank:3})).toBe(2)
 expect(truthAnswer(a,{kind:'suitPositions',suit:3})).toEqual([4,8])
 expect(truthAnswer(a,{kind:'duplicatePositions'})).toEqual([3,4,7,8])
 expect(truthAnswer(a,{kind:'consecutivePositions'})).toEqual([1,2,3,4,5])
 expect(truthAnswer(a,{kind:'extremePositions',order:'highest'})).toEqual([7,8])
 expect(truthAnswer(a,{kind:'extremePositions',order:'lowest'})).toEqual([1])
 expect(truthAnswer(a,{kind:'suitPositions',suit:2})).toEqual([])
})

test('simultaneous seat locks isolate hands and reserves, hide both bids, and ties charge both and grant two',()=>{
 const initial=start()
 let s=apply(initial,'ada',{kind:'layout',cards:a})
 expect(truthView(s,'ben').ownCards).toBeNull()
 expect(truthView(s,'spectator')).toMatchObject({ownCards:null,ownTokens:null,ownBid:null,revealed:null})
 expect(truthView(s,'ada').ownCards).toEqual(a)
 expect(s.step).toBe(initial.step)
 expect(truthApply(s,'ada',{kind:'layout',cards:b},s.opened+1)).toBeNull()
 s=apply(s,'ben',{kind:'layout',cards:b})
 expect(truthView(s,'ben').ownTokens).toBe(10)
 const first=apply(s,'ada',{kind:'bid',amount:7})
 expect(truthView(first,'ben')).toMatchObject({ownBid:null,ownTokens:10,warning:[false,false],revealed:null})
 expect(truthView(first,'ada').ownBid).toBe(7)
 expect(first.step).toBe(s.step)
 const tied=apply(first,'ben',{kind:'bid',amount:7})
 expect(truthView(tied,'ben')).toMatchObject({round:2,phase:'bid',ownTokens:5,ownBid:null,warning:[true,true],actor:null,revealed:null,history:[{kind:'tie',round:1}]})
})

test('only higher bidder may ask or guess, clues are honest, wrong guess does not reveal, exact ranks unlock the result',()=>{
 let s=winAuction(layout())
 expect(truthView(s,'ada')).toMatchObject({phase:'action',actor:'ben',ownTokens:10})
 expect(truthApply(s,'ada',{kind:'ask',query:{kind:'faceCount'}},s.opened+1)).toBeNull()
 expect(truthApply(s,'ben',{kind:'ask',query:{kind:'tripleSum',slots:[1,1,2]}},s.opened+1)).toBeNull()
 s=apply(s,'ben',{kind:'ask',query:{kind:'tripleSum',slots:[5,2,0]}})
 expect(truthView(s,'ada').history).toEqual([{round:1,kind:'clue',seat:'ben',query:{kind:'tripleSum',slots:[0,2,5]},answer:11}])
 s=apply(winAuction(s),'ben',{kind:'guess',ranks:[1,2,3,3,4,7,13,12]})
 expect(truthView(s,'ada')).toMatchObject({phase:'bid',revealed:null,round:3})
 expect(truthView(s,'ben').history[1]).toEqual({round:2,kind:'truth',seat:'ben',correct:false})
 s=apply(winAuction(s),'ben',{kind:'guess',ranks:[1,2,3,3,4,7,13,13]})
 expect(truthView(s,'spectator')).toMatchObject({phase:'finished',winner:'ben',end:'solved',revealed:[a,b]})
})

test('host clock handles partial setup, resets each phase, rejects exact-boundary submissions, and ends abandoned play',()=>{
 let s=apply(start(),'ada',{kind:'layout',cards:a})
 expect(truthApply(s,'ben',{kind:'layout',cards:b},s.deadline!)).toBeNull()
 s=truthTick(s,s.deadline!)
 expect(truthView(s,'ben')).toMatchObject({phase:'bid',ownCards:a})
 expect(s.deadline!-s.opened).toBe(truthRules.bidMs)
 s=apply(s,'ada',{kind:'bid',amount:1})
 s=truthTick(s,s.deadline!)
 expect(truthView(s,'ben')).toMatchObject({phase:'action',actor:'ada'})
 s=truthTick(s,s.deadline!)
 expect(truthView(s,'ben').history[0]).toEqual({round:1,kind:'skip',seat:'ada'})
 for(let i=1;i<truthRules.rounds;i++)s=truthTick(s,s.deadline!)
 expect(truthView(s,'ada')).toMatchObject({phase:'finished',winner:null,end:'round-limit'})
 expect(truthTick(s,999_999_999)).toBe(s)
})

test('the solo bot can call the exact order after eight of its own clues, never by reading a hidden line',()=>{
 let s=layout()
 for(const slots of truthSumPlan)s=apply(winAuction(s),'ben',{kind:'ask',query:{kind:'tripleSum',slots:[...slots]}})
 const deciding=winAuction(s)
 const observed=truthView(deciding,'ben')
 const expected={kind:'guess',ranks:[1,2,3,3,4,7,13,13]}
 expect(truthBot(observed,'ben',14,'normal')).toEqual(expected)
 expect(truthBot({...observed,history:[]},'ben',14,'normal')).toMatchObject({kind:'ask'})
 expect(truthBot({...observed,history:observed.history.map(item=>item.kind==='clue'?{...item,seat:'ada'}:item)},'ben',14,'normal')).toMatchObject({kind:'ask'})
})
