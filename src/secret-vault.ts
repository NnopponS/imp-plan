export const vaultRules={durationMs:300_000,hintCostMs:20_000,attempts:5,maxSeats:16} as const
export const vaultObjects=['Lantern','Key','Moth','Shell','Hourglass','Quill'] as const
export const vaultDials=['Sun','Moon','Star'] as const
export const skyMarks=['North','East','South','West'] as const

type Phase='search'|'align'|'finished'
type Result='escaped'|'attempts'|'timeout'
type Notice='wrong'|'misaligned'|null
type Dials=[number,number,number]
export type VaultAction={kind:'inspect';object:number}|{kind:'code';guess:string}|{kind:'rotate';dial:number}|{kind:'hint'}|{kind:'claim'}
export type Vault={
 seats:readonly string[]; openedAt:number; deadline:number; step:number; phase:Phase; triesLeft:number; notice:Notice;
 result:Result|null; finishedMs:number|null; visited:readonly boolean[]; digits:readonly number[]; route:readonly number[];
 shift:number; code:string; reference:number; dials:Dials; solution:Dials; readers:[string|null,string|null]; unlocked:boolean;
}

function random(seed:number){
 let n=seed|0
 return (upper:number)=>{
  n=(n+0x6d2b79f5)|0
  let mixed=Math.imul(n^(n>>>15),n|1)
  mixed^=mixed+Math.imul(mixed^(mixed>>>7),mixed|61)
  return ((mixed^(mixed>>>14))>>>0)%upper
 }
}

export function vaultStart(seats:readonly string[],seed:number,now:number):Vault{
 if(!seats.length||seats.length>vaultRules.maxSeats||new Set(seats).size!==seats.length)throw new Error('Invalid vault seats')
 const pick=random(seed)
 const digits=vaultObjects.map(()=>pick(10))
 const order=vaultObjects.map((_,i)=>i)
 for(let i=order.length-1;i>0;i--){
  const j=pick(i+1)
  ;[order[i],order[j]]=[order[j],order[i]]
 }
 const route=order.slice(0,4),shift=pick(8)+2,reference=pick(4)
 const dials:Dials=[pick(4),pick(4),pick(4)],solution:Dials=[reference,(reference+1)%4,(reference+3)%4]
 if(dials.every((d,i)=>d===solution[i]))dials[2]=(dials[2]+1)%4
 return {seats:[...seats],openedAt:now,deadline:now+vaultRules.durationMs,step:0,phase:'search',triesLeft:vaultRules.attempts,
  notice:null,result:null,finishedMs:null,visited:digits.map(()=>false),digits,route,shift,
  code:route.map(object=>(digits[object]+shift)%10).join(''),reference,dials,solution,readers:[null,null],unlocked:false}
}

function finish(s:Vault,result:Result,now:number):Vault{
 return {...s,phase:'finished',result,finishedMs:Math.max(0,now-s.openedAt),notice:null,step:s.step+1}
}

export function vaultStep(s:Vault,seat:string,action:VaultAction,now:number):Vault|null{
 if(s.phase==='finished'||now>=s.deadline||!s.seats.includes(seat))return null
 switch(action.kind){
 case 'inspect':
  if(s.phase!=='search'||!Number.isInteger(action.object)||action.object<0||action.object>=vaultObjects.length||s.visited[action.object])return null
  return {...s,step:s.step+1,visited:s.visited.map((old,i)=>old||i===action.object)}
 case 'code':
  if(s.phase!=='search'||typeof action.guess!=='string'||action.guess.length!==4||!/^[0-9]{4}$/.test(action.guess)||!s.route.every(i=>s.visited[i]))return null
  if(action.guess===s.code)return {...s,phase:'align',unlocked:true,notice:null,step:s.step+1}
  return s.triesLeft===1?finish({...s,triesLeft:0},'attempts',now):{...s,triesLeft:s.triesLeft-1,notice:'wrong',step:s.step+1}
 case 'rotate': {
  if(s.phase!=='align'||!Number.isInteger(action.dial)||action.dial<0||action.dial>=vaultDials.length)return null
  const dials:Dials=[...s.dials]
  dials[action.dial]=(dials[action.dial]+1)%4
  return {...s,dials,notice:null,step:s.step+1}
 }
 case 'claim':
  if(s.phase!=='align')return null
  return s.dials.every((d,i)=>d===s.solution[i])?finish(s,'escaped',now):{...s,notice:'misaligned',step:s.step+1}
 case 'hint': {
  const stage=s.phase==='search'?0:1
  if(s.readers[stage]!==null||s.deadline-now<=vaultRules.hintCostMs)return null
  const readers:Vault['readers']=[...s.readers]
  readers[stage]=seat
  return {...s,readers,deadline:s.deadline-vaultRules.hintCostMs,step:s.step+1}
 }
 }
 return null
}

export function vaultTick(s:Vault,now:number):Vault{
 return s.phase!=='finished'&&now>=s.deadline?finish(s,'timeout',s.deadline):s
}

export function vaultView(s:Vault,seat:string){
 const stage=s.phase==='search'?0:1
 const eligible=s.seats.includes(seat)&&s.phase!=='finished'
 return {
  step:s.step,phase:s.phase,deadline:s.phase==='finished'?null:s.deadline,
  triesLeft:s.triesLeft,result:s.result,notice:s.notice,finishedMs:s.finishedMs,reward:s.result==='escaped'?1:0,
  objects:vaultObjects.map((label,i)=>({label,digit:s.visited[i]?s.digits[i]:null})),route:[...s.route],shift:s.shift,
  alignment:s.unlocked?{reference:s.reference,dials:[...s.dials]}:null,
  eligible,hintAvailable:eligible&&s.readers[stage]===null,
  hint:eligible&&s.readers[stage]===seat?(stage===0?'Add the shift to each mark separately. If a sum is 10 or more, keep only its ones digit. A leading zero still counts.':'Clockwise order is North, East, South, West, then back to North. Start with Sun; read the Moon and Star clues after it.'):null,
 }
}

export type VaultView=ReturnType<typeof vaultView>
