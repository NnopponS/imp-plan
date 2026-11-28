export const prisonSizes=[5,6,7,8] as const
export type PrisonSize=typeof prisonSizes[number]
export type Rotation=0|1|2|3
type Cell=readonly [x:number,y:number]
export type PrisonLayout={size:PrisonSize;reflect:boolean;pieces:readonly (readonly Cell[])[];pins:readonly number[]}
export type PrisonPlace={kind:'place';piece:number;anchor:number;rotation:Rotation;flip:boolean}
export type PrisonAction=PrisonPlace|{kind:'remove';piece:number}|{kind:'pass'}
export const prisonRules={durationMs:180_000,turnMs:15_000,maxSeats:16,maxPieces:21} as const
export type PrisonBoard={layout:PrisonLayout;placements:readonly PrisonPlace[];solvedMs:number|null;step:number}
type Row={seat:string;cells:number;solvedMs:number|null;rank:number}
export type Prison={seats:readonly string[];boards:readonly PrisonBoard[];coop:boolean;turn:number;turnDeadline:number|null;openedAt:number;deadline:number;done:boolean;results:Row[]|null}

const rotations=[0,1,2,3] as const
const normalize=(cells:readonly Cell[]):Cell[]=>{
 const minX=Math.min(...cells.map(c=>c[0])),minY=Math.min(...cells.map(c=>c[1]))
 return cells.map(([x,y]):Cell=>[x-minX,y-minY]).sort(([x,y],[u,v])=>y-v||x-u)
}

export function prisonOrient(cells:readonly Cell[],rotation:Rotation,flip:boolean):Cell[]{
 return normalize(cells.map(([xx,y])=>{
  const x=flip?-xx:xx
  return rotation===0?[x,y]:rotation===1?[-y,x]:rotation===2?[-x,-y]:[y,-x]
 }))
}

export function shapeCells(layout:PrisonLayout,move:PrisonPlace):number[]|null{
 const {piece,anchor,rotation,flip}=move,{size}=layout
 if(!Number.isInteger(piece)||piece<0||piece>=layout.pieces.length||!Number.isInteger(anchor)||anchor<0||anchor>=size*size||
  !rotations.includes(rotation)||typeof flip!=='boolean'||flip&&!layout.reflect)return null
 const ax=anchor%size,ay=Math.floor(anchor/size)
 const cells=prisonOrient(layout.pieces[piece],rotation,flip)
 if(cells.some(([x,y])=>x+ax>=size||y+ay>=size))return null
 return cells.map(([x,y])=>x+ax+(y+ay)*size)
}

function pinFit(layout:PrisonLayout,piece:number,cells:readonly number[]){
 return cells.includes(layout.pins[piece])&&!layout.pins.some((pin,i)=>i!==piece&&cells.includes(pin))
}

export function prisonFit(board:PrisonBoard,move:PrisonPlace){
 if(board.placements.some(p=>p.piece===move.piece))return null
 const cells=shapeCells(board.layout,move)
 if(!cells||!pinFit(board.layout,move.piece,cells))return null
 const occupied=new Set(board.placements.flatMap(p=>shapeCells(board.layout,p)??[]))
 return cells.some(i=>occupied.has(i))?null:cells
}

export function solvePrisonLayout(layout:PrisonLayout):PrisonPlace[]|null{
 const {size,reflect,pieces,pins}=layout
 const choices=pieces.map((piece,i)=>{
  const paths:{move:PrisonPlace;mask:bigint}[]=[]
  const masks=new Set<bigint>(),px=pins[i]%size,py=Math.floor(pins[i]/size)
  for(const flip of reflect?[false,true]:[false])for(const rotation of rotations)for(const [x,y] of prisonOrient(piece,rotation,flip)){
   if(x>px||y>py)continue
   const move={kind:'place' as const,piece:i,anchor:px-x+(py-y)*size,rotation,flip}
   const cells=shapeCells(layout,move)
   if(!cells||!pinFit(layout,i,cells))continue
   const mask=cells.reduce((m,c)=>m|1n<<BigInt(c),0n)
   if(!masks.has(mask)){masks.add(mask);paths.push({move,mask})}
  }
  return paths
 })
 const target=(1n<<BigInt(size*size))-1n
 let budget=120_000
 function search(mask:bigint,remaining:number[]):PrisonPlace[]|null{
  if(--budget<0)return null
  if(!remaining.length)return mask===target?[]:null
  let pick=remaining[0],best=choices[pick].filter(c=>!(c.mask&mask))
  for(const i of remaining){
   if(!best.length)return null
   const available=choices[i].filter(c=>!(c.mask&mask))
   if(available.length<best.length){best=available;pick=i}
  }
  for(const {move,mask:part} of best){
   const next=search(mask|part,remaining.filter(i=>i!==pick))
   if(next)return [move,...next]
  }
  return null
 }
 return search(0n,choices.map((_,i)=>i))
}

function rng(seed:number){
 let n=seed|0
 return (upper:number)=>{
  n=(n+0x6d2b79f5)|0
  let mixed=Math.imul(n^(n>>>15),n|1)
  mixed^=mixed+Math.imul(mixed^(mixed>>>7),mixed|61)
  return ((mixed^(mixed>>>14))>>>0)%upper
 }
}

function generate(size:PrisonSize,seed:number,reflect:boolean,fallback=false):PrisonLayout{
 const pick=rng(seed), area=size*size
 const path=Array.from({length:area},(_,i)=>Math.floor(i/size)%2?Math.floor(i/size)*size+size-1-i%size:i)
 const around=(i:number)=>[i%size?i-1:-1,i%size<size-1?i+1:-1,i>=size?i-size:-1,i+size<area?i+size:-1]
 // Backbite a Hamiltonian path. Reversing the prefix preserves its connected traversal.
 if(!fallback)for(let j=0;j<area*2;j++){
  if(pick(2))path.reverse()
  const choices=around(path[0]).filter(i=>i>=0&&i!==path[1])
  if(!choices.length)continue
  const stop=path.indexOf(choices[pick(choices.length)])
  path.splice(0,stop,...path.slice(0,stop).reverse())
 }
 const parts:number[][]=[],rowCut={5:5,6:3,7:4,8:4}[size]
 for(let at=0;at<area;){
  const left=area-at,permitted=[3,4,5].filter(n=>n===left||n<=left-3)
  const width=fallback?Math.min(rowCut,size-at%size):permitted[pick(permitted.length)]
  parts.push(path.slice(at,at+width));at+=width
 }
 for(let i=parts.length-1;i>0;i--){
  const j=pick(i+1)
  ;[parts[i],parts[j]]=[parts[j],parts[i]]
 }
 return {size,reflect,pins:parts.map(part=>part[pick(part.length)]),pieces:parts.map(part=>prisonOrient(part.map(i=>[i%size,Math.floor(i/size)]),rotations[pick(4)],reflect&&pick(2)===1))}
}

export function makePrisonLayout(size:PrisonSize,seed:number,reflect:boolean):PrisonLayout{
 if(!prisonSizes.includes(size))throw new Error('Invalid prison size')
 for(let k=0;k<3;k++){
  const layout=generate(size,seed+Math.imul(k,0x9e3779b1),reflect)
  if(solvePrisonLayout(layout))return layout
 }
 // This deterministic fallback is one straight three-to-five-cell brick per partition.
 const fallback=generate(size,seed,reflect,true)
 if(!solvePrisonLayout(fallback))throw new Error('Unable to verify prison layout')
 return fallback
}

function equivalent(layout:PrisonLayout,seatIndex:number){
 const n=layout.size-1,turn=rotations[seatIndex%4],reflect=layout.reflect&&seatIndex%8>=4
 const offset=Math.floor(seatIndex/(layout.reflect?8:4)), order=layout.pieces.map((_,i)=>(i+offset)%layout.pieces.length)
 return {...layout,pieces:order.map(id=>layout.pieces[id]),pins:order.map(id=>{
  const pin=layout.pins[id]
  const raw=pin%layout.size,y=Math.floor(pin/layout.size),x=reflect?n-raw:raw
  return turn===0?x+y*layout.size:turn===1?n-y+x*layout.size:turn===2?n-x+(n-y)*layout.size:y+(n-x)*layout.size
 })}
}

export function prisonStart(seats:readonly string[],seed:number,now:number,options:{size?:PrisonSize;reflect?:boolean;coop?:boolean}={}):Prison{
 if(!seats.length||seats.length>prisonRules.maxSeats||new Set(seats).size!==seats.length)throw new Error('Invalid prison seats')
 const coop=!!options.coop&&seats.length>1, layout=makePrisonLayout(options.size??5,seed,!!options.reflect)
 const boards=(coop?seats.slice(0,1):seats).map((_,i)=>({
  layout:i?equivalent(layout,i):layout,placements:[],solvedMs:null,step:0,
 }))
 return {seats:[...seats],boards,coop,turn:0,turnDeadline:coop?now+prisonRules.turnMs:null,openedAt:now,deadline:now+prisonRules.durationMs,done:false,results:null}
}

const coverage=(board:PrisonBoard)=>board.placements.reduce((n,p)=>n+board.layout.pieces[p.piece].length,0)
const compare=(a:Omit<Row,'rank'>,b:Omit<Row,'rank'>)=>Number(a.solvedMs===null)-Number(b.solvedMs===null)||b.cells-a.cells||(a.solvedMs??0)-(b.solvedMs??0)
function finish(s:Prison):Prison{
 const rows=s.seats.map((seat,i)=>({seat,cells:coverage(s.boards[s.coop?0:i]),solvedMs:s.boards[s.coop?0:i].solvedMs})).sort(compare)
 return {...s,done:true,turnDeadline:null,results:rows.map(row=>({...row,rank:rows.findIndex(other=>compare(row,other)===0)+1}))}
}

function advance(s:Prison,now:number,turns=1):Prison{
 return {...s,turn:(s.turn+turns)%s.seats.length,turnDeadline:Math.min(s.deadline,now+prisonRules.turnMs)}
}

export function prisonPlay(s:Prison,seat:string,action:PrisonAction,now:number):Prison|null{
 const index=s.seats.indexOf(seat)
 if(index<0||s.done||now>=s.deadline||s.coop&&(index!==s.turn||now>=s.turnDeadline!))return null
 const b=s.coop?0:index,current=s.boards[b]
 if(current.solvedMs!==null)return null
 let list:readonly PrisonPlace[]=current.placements
 if(action.kind==='place'){
  if(!prisonFit(current,action))return null
  list=[...list,{...action}]
 }else if(action.kind==='remove'){
  if(!list.some(p=>p.piece===action.piece))return null
  list=list.filter(p=>p.piece!==action.piece)
 }else if(action.kind!=='pass'||!s.coop)return null
 const solvedMs=list.length===current.layout.pieces.length?Math.max(0,now-s.openedAt):null
 const boards=s.boards.map((board,i)=>b===i?{...current,placements:list,solvedMs,step:current.step+1}:board)
 const next={...s,boards}
 return boards.every(board=>board.solvedMs!==null)?finish(next):s.coop?advance(next,now):next
}

export function prisonTick(s:Prison,now:number):Prison{
 if(s.done)return s
 if(now>=s.deadline)return finish(s)
 if(s.turnDeadline===null||now<s.turnDeadline)return s
 const count=Math.floor((now-s.turnDeadline)/prisonRules.turnMs)+1
 return advance({...s,boards:s.boards.map(b=>({...b,step:b.step+count}))},s.turnDeadline+(count-1)*prisonRules.turnMs,count)
}

export function prisonView(s:Prison,seat:string){
 const index=s.seats.indexOf(seat)
 const board=index<0?null:s.boards[s.coop?0:index]
 return {board,coop:s.coop,actor:s.coop&&!s.done?s.seats[s.turn]:null,turnDeadline:s.turnDeadline,deadline:s.done?null:s.deadline,
  done:s.done,results:s.results,reward:board?.solvedMs!=null?1:0,cells:board?coverage(board):0}
}
export type PrisonView=ReturnType<typeof prisonView>
