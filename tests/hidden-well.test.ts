import {expect,test} from 'vitest'
import {createWell,wellRoutes,wellStart,wellPlay,wellTick,wellView,wellRules,type Well,type WellAction} from '../src/hidden-well'
const now=1000
const start=(seed=42,coop=false)=>wellStart(['a','b'],seed,now,coop)
const inspect=(s:Well,seat='a')=>[0,1,2,3].reduce((state,object)=>wellPlay(state,seat,{kind:'inspect',object},now+50)!,s)
const act=(s:Well,action:WellAction,seat='a')=>wellPlay(s,seat,action,now+100)!

test('every sampled seed yields one trace solution as well as a unique order and balance',()=>{
 const layouts=new Set<string>()
 for(let seed=0;seed<100;seed++){
  const p=createWell(seed)
  expect(p).toEqual(createWell(seed))
  const found=wellRoutes(p.channels,p.marks)
  expect(found).toHaveLength(1)
  expect(found[0]).toEqual(p.route)
  expect(new Set(p.order).size).toBe(4)
  const [a,b]=p.balance
  const pairs=[]
  for(let x=1;x<=9;x++)for(let y=1;y<=9;y++)if(x+y===a+b&&x-y===a-b)pairs.push([x,y])
  expect(pairs).toEqual([p.balance])
  layouts.add(p.route.join(','))
 }
 expect(layouts.size).toBeGreaterThan(12)
})

test('locks require inspections, validate actual answers in order, and yield one reward',()=>{
 const p=createWell(42),s=start()
 expect(wellPlay(s,'a',{kind:'take'},now+1)).toBeNull()
 expect(wellPlay(s,'a',{kind:'order',order:p.order},now+1)).toBeNull()
 expect(wellPlay(s,'outsider',{kind:'inspect',object:0},now+1)).toBeNull()
 const seen=inspect(s)
 expect(wellPlay(seen,'a',{kind:'inspect',object:1},now+100)).toBeNull()
 const bad=act(seen,{kind:'order',order:[...p.order].reverse()})
 expect(wellView(bad,'a')).toMatchObject({phase:0,wrong:true,reward:0})
 const phase1=act(bad,{kind:'order',order:p.order})
 expect(wellView(phase1,'a')).toMatchObject({phase:1,wrong:false,reward:0})
 const phase2=act(inspect(phase1),{kind:'balance',level:p.balance[0],flow:p.balance[1]})
 expect(wellView(phase2,'a')).toMatchObject({phase:2,route:{path:[12]}})
 const scouted=inspect(phase2)
 expect(wellPlay(scouted,'a',{kind:'trace',cell:11},now+100)).toBeNull()
 expect(wellPlay(scouted,'a',{kind:'undo'},now+100)).toBeNull()
 const first=act(scouted,{kind:'trace',cell:p.route[1]})
 expect(wellView(act(first,{kind:'undo'}),'a').route?.path).toEqual([12])
 const trace=p.route.slice(1).reduce((state,cell)=>act(state,{kind:'trace',cell}),scouted)
 const key=act(trace,{kind:'seal'})
 expect(wellView(key,'a')).toMatchObject({phase:3,reward:0})
 const final=act(key,{kind:'take'})
 expect(wellView(final,'a')).toMatchObject({phase:4,reward:1,closed:true})
 expect(wellPlay(final,'a',{kind:'take'},now+101)).toBeNull()
 expect(wellView(final,'b')).toMatchObject({phase:0,reward:0,results:null})
 expect(wellTick(final,now+wellRules.durationMs).results?.[0]).toMatchObject({seat:'a',stages:4,adjustedMs:100,rank:1})
})

test('hints cost 30 seconds, remain private, and never reveal raw witnesses',()=>{
 const s=start(),peek=act(s,{kind:'hint'})
 expect(wellView(peek,'a').hint).toMatch(/chain/i)
 expect(wellView(peek,'b').hint).toBeNull()
 expect(wellView(peek,'a').deadline).toBe(now+270_000)
 expect(wellView(peek,'b').deadline).toBe(now+300_000)
 expect(wellPlay(peek,'a',{kind:'hint'},now+120)).toBeNull()
 expect(wellPlay(s,'a',{kind:'hint'},now+wellRules.durationMs-wellRules.hintCostMs)).toBeNull()
 const expired=wellTick(peek,now+270_000)
 expect(wellView(expired,'a')).toMatchObject({closed:true,phase:0,results:null})
 const publicView=JSON.stringify(wellView(peek,'b'))
 expect(publicView).not.toMatch(/"puzzle"|"marks"|"balance"|"order"|"readers"/)
 expect(wellView(s,'observer').objects).toEqual([])
})

test('shared inspections rotate, share progress but keep each hint text with its owner',()=>{
 const s=start(42,true)
 expect(wellView(s,'b').actor).toBe('a')
 expect(wellPlay(s,'b',{kind:'hint'},now+100)).toBeNull()
 const a=act(s,{kind:'hint'})
 expect(wellView(a,'b')).toMatchObject({actor:'b',hint:null,deadline:now+270_000})
 const b=act(a,{kind:'inspect',object:1},'b')
 expect(wellView(b,'a').objects[1].clue).toBeTruthy()
 expect(wellView(b,'a').hint).toBeTruthy()
 expect(wellView(wellTick(b,now+100+wellRules.turnMs),'a').actor).toBe('b')
})

test('a shared descent rejects a complete decoy canal and records one key after all three hints',()=>{
 const seed=117,p=createWell(seed),all=wellRoutes(p.channels)
 let s=start(seed,true)
 const advance=(a:WellAction)=>{s=act(s,a,s.seats[s.turn])}
 const collect=()=>{advance({kind:'hint'});for(let object=0;object<4;object++)advance({kind:'inspect',object})}
 collect();advance({kind:'order',order:p.order})
 collect();advance({kind:'balance',level:p.balance[0],flow:p.balance[1]})
 collect()
 expect(wellView(s,'a').deadline).toBe(now+210_000)
 const decoy=all.find(path=>path.join(',')!==p.route.join(','))!
 for(const cell of decoy.slice(1))advance({kind:'trace',cell})
 advance({kind:'seal'})
 expect(wellView(s,'a')).toMatchObject({phase:2,wrong:true,reward:0})
 for(let i=0;i<6;i++)advance({kind:'undo'})
 for(const cell of p.route.slice(1))advance({kind:'trace',cell})
 advance({kind:'seal'});advance({kind:'take'})
 for(const player of s.seats)expect(wellView(s,player)).toMatchObject({phase:4,coop:true,reward:1,closed:true})
 expect(s.dives).toHaveLength(1)
 expect(s.results).toEqual(s.seats.map(seat=>({seat,stages:4,adjustedMs:90_100,rank:1})))
})
