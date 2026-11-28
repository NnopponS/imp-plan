export const wellRules={maxSeats:16,durationMs:300_000,turnMs:20_000,hintCostMs:30_000,start:12,finish:3} as const
export const wellGlyphs=['Reed','Ripple','Wing','Spark'] as const
export const channelMarks=['Pearl','Finch','Crescent'] as const
export const wellObjects=[
 ['Reed press','Bell lens','Wing stencil','Spark plate'],
 ['Brass gauge','Delta spool','Trim wheel','Calibration folio'],
 ['First tide slip','Second tide slip','Chart compass','Outlet marker'],
] as const
export type Glyph=0|1|2|3
type Mark=0|1|2
type Phase=0|1|2|3|4
type Channel={from:number;to:number;mark:Mark}
export type WellAction={kind:'inspect';object:number}|{kind:'order';order:Glyph[]}|{kind:'balance';level:number;flow:number}|{kind:'trace';cell:number}|{kind:'undo'}|{kind:'seal'}|{kind:'take'}|{kind:'hint'}|{kind:'pass'}
type Puzzle={order:Glyph[];balance:[number,number];channels:Channel[];marks:Mark[];route:number[];clues:string[][]}
type Dive={phase:Phase;step:number;seen:number;path:number[];wrong:boolean;closed:boolean;deadline:number;penalty:number;progressMs:number|null;reader:string|null}
type Standing={seat:string;stages:Phase;adjustedMs:number|null;rank:number}
export type Well={seats:readonly string[];puzzle:Puzzle;dives:readonly Dive[];coop:boolean;opened:number;turn:number;turnDeadline:number|null;results:Standing[]|null}

const digits=[0,1,2,3] as const
function random(seed:number){
 let x=seed|0
 return (upper:number)=>{
  x=(x+0x6d2b79f5)|0
  let m=Math.imul(x^(x>>>15),x|1)
  m^=m+Math.imul(m^(m>>>7),m|61)
  return ((m^(m>>>14))>>>0)%upper
 }
}
function mix<T>(list:readonly T[],pick:(upper:number)=>number){
 const out=[...list]
 for(let i=out.length-1;i>0;i--){
  const j=pick(i+1)
  ;[out[i],out[j]]=[out[j],out[i]]
 }
 return out
}

const network=Array.from({length:16},(_,from)=>[...(from>=4?[{from,to:from-4}]:[]),...(from%4<3?[{from,to:from+1}]:[])]).flat()
export function wellRoutes(channels:readonly Channel[],marks?:readonly Mark[]):number[][]{
 const paths:number[][]=[]
 const search=(path:number[])=>{
  const at=path.at(-1)!,steps=path.length-1
  if(at===wellRules.finish){if(!marks||steps===marks.length)paths.push(path);return}
  if(marks&&steps>=marks.length)return
  for(const {from,to,mark} of channels)if(from===at&&!path.includes(to)&&(!marks||mark===marks[steps]))search([...path,to])
 }
 search([wellRules.start])
 return paths
}
const routes=wellRoutes(network.map(link=>({...link,mark:0})))
const key=(a:number,b:number)=>16*a+b

export function createWell(seed:number):Puzzle{
 const pick=random(seed),order=mix(digits,pick),balance:[number,number]=[pick(9)+1,pick(9)+1]
 const route=routes[pick(routes.length)]
 const witness=new Set(route.slice(1).map((n,i)=>key(route[i],n)))
 let channels:Channel[]=[],marks:Mark[]=[]
 for(let attempt=0;attempt<=12;attempt++){
  channels=network.map(c=>({...c,mark:(attempt<12?pick(3):witness.has(key(c.from,c.to))?0:1+pick(2)) as Mark}))
  marks=route.slice(1).map((to,i)=>channels.find(c=>c.from===route[i]&&c.to===to)!.mark)
  if(wellRoutes(channels,marks).length===1)break
 }
 const [a,b,c,d]=order.map(i=>wellGlyphs[i])
 const clues=[
  mix([a+' sits immediately before '+b+'.',b+' sits immediately before '+c+'.',c+' sits immediately before '+d+'.',d+' occupies the final slot. Use each sigil once.'],pick),
  ['Level + Flow = '+(balance[0]+balance[1])+'.','Level − Flow = '+(balance[0]-balance[1])+'.','Both values are whole numbers from 1 to 9.','The labels matter: Level goes first; Flow goes second.'],
  ['First three channel marks: '+marks.slice(0,3).map(i=>channelMarks[i]).join(' · ')+'.','Last three channel marks: '+marks.slice(3).map(i=>channelMarks[i]).join(' · ')+'.','Each marked channel travels only North or East. Undo if you reach the wrong bend.','Start at A4 and reach D1. Seal exactly six steps.'],
 ]
 return {order,balance,route,channels,marks,clues}
}

export function wellStart(seats:readonly string[],seed:number,now:number,shared=false):Well{
 if(!seats.length||seats.length>wellRules.maxSeats||new Set(seats).size!==seats.length)throw new Error('Invalid well seats')
 const coop=shared&&seats.length>1
 const dives=(coop?seats.slice(0,1):seats).map(():Dive=>({phase:0,step:0,seen:0,path:[wellRules.start],wrong:false,closed:false,
  deadline:now+wellRules.durationMs,penalty:0,progressMs:null,reader:null}))
 return {seats:[...seats],puzzle:createWell(seed),dives,coop,opened:now,turn:0,turnDeadline:coop?now+wellRules.turnMs:null,results:null}
}

const same=<T>(a:readonly T[],b:readonly T[])=>a.length===b.length&&a.every((x,i)=>x===b[i])
const compare=(a:Omit<Standing,'rank'>,b:Omit<Standing,'rank'>)=>b.stages-a.stages||(a.adjustedMs??0)-(b.adjustedMs??0)
function settle(s:Well):Well{
 if(s.results||!s.dives.every(d=>d.closed))return s
 const rows=s.seats.map((seat,i)=>{
  const d=s.dives[s.coop?0:i]
  return {seat,stages:d.phase,adjustedMs:d.progressMs===null?null:d.progressMs+d.penalty}
 }).sort(compare)
 return {...s,turnDeadline:null,results:rows.map(row=>({...row,rank:rows.findIndex(other=>compare(row,other)===0)+1}))}
}

function markProgress(d:Dive,phase:Phase,elapsed:number):Dive{
 return {...d,phase,seen:0,wrong:false,reader:null,progressMs:elapsed,closed:phase===4}
}

export function wellPlay(s:Well,seat:string,action:WellAction,now:number):Well|null{
 const index=s.seats.indexOf(seat)
 if(index<0||s.results||s.coop&&(index!==s.turn||now>=s.turnDeadline!))return null
 const k=s.coop?0:index,d=s.dives[k],{phase}=d
 if(d.closed||now>=d.deadline)return null
 const ready=d.seen===15, progress=(p:Phase)=>markProgress(d,p,Math.max(0,now-s.opened))
 let next:Dive
 switch(action.kind){
 case 'inspect':{
  if(phase>2||!Number.isInteger(action.object)||action.object<0||action.object>3||(d.seen&1<<action.object))return null
  next={...d,seen:d.seen|1<<action.object};break
 }
 case 'order':
  if(phase!==0||!ready||action.order.length!==4||!action.order.every(g=>digits.includes(g))||new Set(action.order).size!==4)return null
  next=same(action.order,s.puzzle.order)?progress(1):{...d,wrong:true};break
 case 'balance':
  if(phase!==1||!ready||[action.level,action.flow].some(n=>!Number.isInteger(n)||n<1||n>9))return null
  next=same([action.level,action.flow],s.puzzle.balance)?progress(2):{...d,wrong:true};break
 case 'trace':
  if(phase!==2||!ready||!s.puzzle.channels.some(c=>c.from===d.path.at(-1)&&c.to===action.cell)||d.path.includes(action.cell))return null
  next={...d,path:[...d.path,action.cell],wrong:false};break
 case 'undo':
  if(phase!==2||d.path.length<2)return null
  next={...d,path:d.path.slice(0,-1),wrong:false};break
 case 'seal':
  if(phase!==2||!ready||d.path.length!==7||d.path.at(-1)!==wellRules.finish)return null
  next=same(d.path,s.puzzle.route)?progress(3):{...d,wrong:true};break
 case 'take':
  if(phase!==3)return null
  next=progress(4);break
 case 'hint':
  if(phase>2||d.reader!==null||d.deadline-now<=wellRules.hintCostMs)return null
  next={...d,reader:seat,penalty:d.penalty+wellRules.hintCostMs,deadline:d.deadline-wellRules.hintCostMs};break
 case 'pass':
  if(!s.coop)return null
  next=d;break
 }
 const dives=s.dives.map((old,i)=>i===k?{...next,step:d.step+1}:old)
 const turn=s.coop?(s.turn+1)%s.seats.length:s.turn
 return settle({...s,dives,turn,turnDeadline:s.coop?Math.min(next.deadline,now+wellRules.turnMs):null})
}
export function wellTick(s:Well,now:number):Well{
 if(s.results)return s
 let dives=s.dives
 if(dives.some(d=>!d.closed&&now>=d.deadline))dives=dives.map(d=>!d.closed&&now>=d.deadline?{...d,closed:true,wrong:false,reader:null,step:d.step+1}:d)
 const updated=dives===s.dives?s:{...s,dives}
 if(dives.every(d=>d.closed))return settle(updated)
 if(s.turnDeadline===null||now<s.turnDeadline)return updated
 const count=Math.floor((now-s.turnDeadline)/wellRules.turnMs)+1
 return {...updated,dives:dives.map(d=>({...d,step:d.step+count})),turn:(s.turn+count)%s.seats.length,turnDeadline:Math.min(dives[0].deadline,s.turnDeadline+count*wellRules.turnMs)}
}
const hints=['Put each “immediately before” pair next to each other; the overlapping pairs make one chain.','Adding the sum and the difference removes Flow. Divide that total by two to find Level.','Read the six tide marks in order. If two open channels share a mark, try one and undo if the later marks do not fit.']
export function wellView(s:Well,seat:string){
 const i=s.seats.indexOf(seat),d=i<0?null:s.dives[s.coop?0:i],phase=d?.phase??0
 return {phase,eligible:d!==null,closed:d?.closed??true,step:d?.step??0,deadline:d?.closed?null:d?.deadline??null,penalty:d?.penalty??0,wrong:d?.wrong??false,
  objects:d&&!d.closed&&phase<3?wellObjects[phase as 0|1|2].map((label,j)=>({label,clue:d.seen&1<<j?s.puzzle.clues[phase][j]:null})):[],
  route:d&&!d.closed&&phase===2?{channels:s.puzzle.channels,path:[...d.path],start:wellRules.start,finish:wellRules.finish}:null,
  hint:d&&!d.closed&&phase<3&&d.reader===seat?hints[phase]:null,hintAvailable:d!==null&&!d.closed&&phase<3&&d.reader===null,
  coop:s.coop,actor:s.coop&&!s.results?s.seats[s.turn]:null,turnDeadline:s.turnDeadline,results:s.results,
  reward:phase===4?1:0,
 }
}
export type WellView=ReturnType<typeof wellView>
