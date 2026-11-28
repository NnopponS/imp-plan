export const chamberRules={width:5,pieces:3,area:15,attempts:5,wrongMs:10_000,window:300_000,min:1,max:16,maxStep:100_000} as const
export const chamberPieces=[
 {name:'Crown',cells:[[0,1],[1,0],[1,1],[1,2],[2,2]]},
 {name:'Bridge',cells:[[0,0],[0,1],[1,1],[2,0],[2,1]]},
 {name:'Latch',cells:[[0,0],[0,1],[0,2],[0,3],[1,2]]},
] as const
export const chamberOutlines=[
 [4,7,8,9,10,11,12,13,15,17,18,21,22,23,24],
 [0,1,2,3,6,7,11,12,13,14,17,18,19,23,24],
 [3,5,6,7,8,10,12,13,14,15,16,18,20,23,24],
 [0,1,2,3,5,6,8,10,11,12,15,16,17,18,21],
 [2,5,6,7,8,11,13,14,15,16,17,19,20,23,24],
] as const
export type ChamberClue={op:'+'|'−'|'÷'|'dial';a:number;b:number}
export const chamberClueAnswer=({op,a,b}:ChamberClue)=>op==='+'?a+b:op==='−'?a-b:op==='÷'?a/b:(a+b)%10
export type ChamberAction={kind:'place';piece:number;cell:number;turn:number}|{kind:'lift';piece:number}|{kind:'read'}|{kind:'guess';code:string}
export type ChamberPhase='assemble'|'clues'|'lock'|'opened'|'closed'
type Reason='time'|'attempts'|'match'
type Placement={piece:number;cell:number;turn:number;cells:number[]}
type Board={phase:ChamberPhase;placements:(Placement|null)[];clues:ChamberClue[];secret:string;wrong:number;step:number;deadline:number;
  opened:number|null;reason:Reason|null;rotations:number[]}
export type ChamberState={seats:string[];target:number[];boards:Board[];opened:number}

const validPiece=(piece:number)=>Number.isInteger(piece)&&piece>=0&&piece<chamberPieces.length
const validTurn=(turn:number)=>Number.isInteger(turn)&&turn>=0&&turn<4
export function chamberShape(piece:number,turn:number):[number,number][]{
 if(!validPiece(piece)||!validTurn(turn))return []
 let coordinates=chamberPieces[piece].cells.map(([x,y])=>[x,y] as [number,number])
 for(let i=0;i<turn;i++)coordinates=coordinates.map(([x,y])=>[-y,x])
 const minX=Math.min(...coordinates.map(([x])=>x)),minY=Math.min(...coordinates.map(([,y])=>y))
 return coordinates.map(([x,y]):[number,number]=>[x-minX,y-minY]).sort((a,b)=>a[1]-b[1]||a[0]-b[0])
}
export function chamberFootprint(piece:number,cell:number,turn:number):number[]{
 if(!Number.isInteger(cell)||cell<0||cell>=chamberRules.width**2)return []
 const shape=chamberShape(piece,turn)
 if(!shape.length)return []
 const [pin]=shape
 const {width}=chamberRules
 const positioned=shape.map(([x,y])=>[x-pin[0]+cell%width,y+Math.floor(cell/width)])
 if(positioned.some(([x,y])=>x<0||y<0||x>=width||y>=width))return []
 return positioned.map(([x,y])=>y*width+x)
}
export function chamberCanFit(target:readonly number[],occupied:readonly number[],piece:number,cell:number,turn:number){
 const cells=chamberFootprint(piece,cell,turn)
 return cells.length===5&&cells.every(x=>target.includes(x)&&!occupied.includes(x))
}
function generator(seed:number){
 let n=seed|0
 return (bound:number)=>{
  n=(n+0x6d2b79f5)|0
  let x=Math.imul(n^n>>>15,n|1)
  x^=x+Math.imul(x^x>>>7,x|61)
  return ((x^x>>>14)>>>0)%bound
 }
}
export function chamberStart(seats:readonly string[],seed:number,now:number):ChamberState{
 if(seats.length<chamberRules.min||seats.length>chamberRules.max||new Set(seats).size!==seats.length||seats.some(id=>!id))throw new RangeError('The assembly requires 1–16 distinct seats.')
 const random=generator(seed),target=[...chamberOutlines[(seed>>>0)%chamberOutlines.length]]
 const boards=seats.map(():Board=>{
  const digits=[random(10),4+random(6),random(10),random(10)]
  const split=2+random(digits[1]-2),shift=2+random(7),factor=2+random(7),dial=1+random(9)
  const clues:ChamberClue[]=[
   {op:'−',a:digits[0]+shift,b:shift},
   {op:'+',a:split,b:digits[1]-split},
   {op:'÷',a:digits[2]*factor,b:factor},
   {op:'dial',a:(digits[3]+10-dial)%10,b:dial},
  ]
  return {phase:'assemble',placements:[null,null,null],step:0,clues,secret:digits.join(''),wrong:0,deadline:now+chamberRules.window,opened:null,reason:null,
   rotations:chamberPieces.map(()=>random(4))}
 })
 return {seats:[...seats],target,boards,opened:now}
}
export const chamberDone=(g:ChamberState)=>g.boards.every(b=>b.phase==='opened'||b.phase==='closed')
export function chamberApply(g:ChamberState,seat:string,action:ChamberAction,now:number):ChamberState|null{
 const i=g.seats.indexOf(seat),b=g.boards[i]
 if(!b||!action||typeof action!=='object'||b.phase==='opened'||b.phase==='closed'||now>=b.deadline||b.step>=chamberRules.maxStep)return null
 const update=(patch:Partial<Board>)=>({...g,boards:g.boards.map((old,k)=>k===i?{...old,...patch,step:old.step+1}:old)})
 if(action.kind==='place'){
  const {piece,cell,turn}=action
  if(b.phase!=='assemble'||!validPiece(piece)||b.placements[piece]||!chamberCanFit(g.target,b.placements.flatMap(x=>x?.cells??[]),piece,cell,turn))return null
  const placements=b.placements.map((p,k)=>k===piece?{piece,cell,turn,cells:chamberFootprint(piece,cell,turn)}:p)
  return update({placements,phase:placements.every(Boolean)?'clues':'assemble'})
 }
 if(action.kind==='lift'){
  if(b.phase!=='assemble'||!validPiece(action.piece)||!b.placements[action.piece])return null
  return update({placements:b.placements.map((p,k)=>k===action.piece?null:p)})
 }
 if(action.kind==='read')return b.phase==='clues'?update({phase:'lock'}):null
 if(action.kind!=='guess'||b.phase!=='lock'||typeof action.code!=='string'||!/^[0-9]{4}$/.test(action.code))return null
 if(action.code===b.secret)return update({phase:'opened',opened:now})
 const wrong=b.wrong+1,deadline=b.deadline-chamberRules.wrongMs
 const reason=wrong>=chamberRules.attempts?'attempts':now>=deadline?'time':null
 return update({wrong,deadline,phase:reason?'closed':'lock',reason})
}
export function chamberTick(g:ChamberState,now:number):ChamberState{
 if(!g.boards.some(b=>b.phase!=='opened'&&b.phase!=='closed'&&now>=b.deadline))return g
 return {...g,boards:g.boards.map(b=>b.phase!=='opened'&&b.phase!=='closed'&&now>=b.deadline?{...b,phase:'closed',reason:'time'}:b)}
}
export function chamberClose(g:ChamberState):ChamberState{
 return {...g,boards:g.boards.map(b=>b.phase==='opened'||b.phase==='closed'?b:{...b,phase:'closed',reason:'match'})}
}
export function chamberStandings(g:ChamberState){
 const rows=g.seats.map((id,i)=>{
  const b=g.boards[i]
  return {id,opened:b.opened!==null,wrong:b.wrong,adjustedMs:b.opened===null?null:Math.max(0,b.opened-g.opened)+b.wrong*chamberRules.wrongMs}
 })
 rows.sort((a,b)=>(a.adjustedMs??Infinity)-(b.adjustedMs??Infinity))
 return rows.map(row=>({...row,rank:row.adjustedMs===null?null:rows.findIndex(other=>other.adjustedMs===row.adjustedMs)+1}))
}
export function chamberView(g:ChamberState,seat?:string){
 const index=seat===undefined?-1:g.seats.indexOf(seat),b=g.boards[index],done=chamberDone(g)
 const mine=b?{phase:b.phase,wrong:b.wrong,step:b.step,deadline:b.phase==='closed'||b.phase==='opened'?null:b.deadline,reason:b.reason,
  placements:b.placements.map(p=>p?{...p,cells:[...p.cells]}:null),rotations:[...b.rotations],clues:b.phase==='clues'||b.phase==='lock'?b.clues.map(c=>({...c})):null,
  adjustedMs:b.opened===null?null:Math.max(0,b.opened-g.opened)+b.wrong*chamberRules.wrongMs}:null
 return {target:[...g.target],mine,done,standings:done?chamberStandings(g):[]}
}
export type ChamberView=ReturnType<typeof chamberView>
