import {useI18n,LocalizedText} from './i18n'
import {useEffect,useState} from 'react'
import {zooAnimals,zooDrop,zooRounds,type ZooAction,type ZooAnimal,type ZooView} from './zoo'
import {AnimalTile} from './zoo-art'
import {formatMatchTime} from './match-limit'
import './zoo.css'

type Props={view:ZooView;you:string;name:(seat:string)=>string;active:boolean;preview?:boolean;hostNow:number;receivedAt?:number;submit:(a:ZooAction)=>void}
const animalTH=['งู','นกแก้ว','ช้าง','สิงโต','ลิง']
const columns=['A','B','C','D','E']
const positions=[0,1,2,3] as const
const prompt={placed:'The lower lot filled the preserve. Submitted bids were spent.','total-tie':'Equal lot totals. Credits refunded.','high-tie':'Highest bids on the lower lot tied. Credits refunded.','unfilled-lot':'The lower lot received no bid. Credits refunded.'}
function Clock({view,active,preview,hostNow,receivedAt}:Props){
 const [origin]=useState(()=>performance.now())
 const [now,setNow]=useState(origin)
 useEffect(()=>{
  if(!active||preview||view.deadline===null)return
  const timer=setInterval(()=>setNow(performance.now()),240)
  return()=>clearInterval(timer)
 },[active,preview,view.deadline])
 if(view.deadline===null)return null
 const left=Math.max(0,Math.ceil((view.deadline-hostNow-(preview?0:Math.max(0,now-(receivedAt??origin))))/1000))
 return <span className="zoo-clock" role="timer" aria-label="Phase time remaining">{active||preview?formatMatchTime(left):'Paused'}</span>
}
function Trail({tiles}:{tiles:readonly ZooAnimal[]}){
 return <span className="zoo-trail">{tiles.map((a,i)=><span key={i}><AnimalTile animal={a} small/>{i<tiles.length-1&&<small aria-hidden="true">›</small>}</span>)}</span>
}
function GoalControls({v,active,submit}:{v:ZooView;active:boolean;submit:Props['submit']}){
 const [order,setOrder]=useState([0,1,2])
 const th=useI18n().locale==='th'
 const [hint,setHint]=useState(0)
 const goal=v.mine?.goal
 if(!goal||goal.hint!==null)return null
 return <fieldset className="zoo-goal-form" disabled={!active}><legend><LocalizedText source="Your secret trail"/></legend>
  <p>{th?'เรียงสัตว์แล้วแตะ 1 ตัวที่จะเปิดให้คนอื่นเห็น':'Set the order, then tap the one animal to reveal.'}</p>
  <div className="zoo-inline"><button type="button" onClick={()=>setOrder(([a,b,c])=>[b,c,a])}><LocalizedText source="Rotate trail"/></button>
   <button type="button" onClick={()=>setOrder(prev=>[...prev].reverse())}><LocalizedText source="Reverse"/></button></div>
  <div className="zoo-inline zoo-choices" role="group" aria-label={th?'สัตว์ที่จะเปิดเผย':'Animal to reveal'}>{order.map((i,seq)=><button type="button" key={i} aria-pressed={hint===i} onClick={()=>setHint(i)}>
   <span aria-hidden="true"><AnimalTile animal={goal.pattern[i]}/></span>
   {seq+1}. {(th?animalTH:zooAnimals)[goal.pattern[i]]}
  </button>)}</div>
  <button type="button" className="primary" onClick={()=>submit({type:'goal',order,hint})}><LocalizedText source="Seal trail"/></button>
 </fieldset>
}
function Lots({v,lot,setLot,active}:{v:ZooView;lot:0|1;setLot:(lot:0|1)=>void;active:boolean}){
 return <div className="zoo-lots" role="group" aria-label="Auction lots">{([0,1] as const).map(i=><button type="button" key={i} disabled={!active} aria-pressed={lot===i} onClick={()=>setLot(i)}>
  <span>LOT {i===0?'A':'B'}</span><Trail tiles={v.lots[i]}/>
 </button>)}</div>
}
function Habitat({board,ghost=[],latest=[],lit=[]}:{board:ZooView['board'];ghost?:readonly number[];latest?:readonly number[];lit?:readonly number[]}){
 return <div className="zoo-grid" role="group" aria-label="Shared reserve, 5 columns by 5 levels" data-zoo-grid>
  {board.map((animal,n)=><div key={n} data-zoo-cell={n} data-ghost={ghost.includes(n)||undefined} data-fresh={latest.includes(n)||undefined} data-line={lit.includes(n)||undefined}
   data-animal={animal??undefined} aria-label={columns[n%5]+String(5-Math.floor(n/5))+(animal===null?', empty':', '+zooAnimals[animal])}>
    <small aria-hidden="true">{columns[n%5]}{5-Math.floor(n/5)}</small>{animal!==null&&<AnimalTile animal={animal}/>}
  </div>)}
 </div>
}

function Auction({v,active,submit}:{v:ZooView;active:boolean;submit:Props['submit']}){
 const [lot,setLot]=useState<0|1>(0)
 const [order,setOrder]=useState<number[]>([])
 const [drops,setDrops]=useState<number[]>([])
 const [tile,setTile]=useState<number|null>(null)
 const [amount,setAmount]=useState(1)
 const current=v.lots[lot], options=positions.filter(i=>!order.includes(i))
 const th=useI18n().locale==='th'
 const next=tile??options[0]
 const plan=zooDrop(v.board,current,order,drops)
 const credits=v.mine?.credits??0
 const engaged=active&&v.phase==='bid'&&!!v.mine&&!v.mine.bid&&credits>0
 const full=drops.length===4
 const legal=(col:number)=>engaged&&!full&&next!==undefined&&!!zooDrop(v.board,current,[...order,next],[...drops,col])
 const change=(position:0|1)=>{setLot(position);setOrder([]);setDrops([]);setTile(null)}
 const queue=(col:number)=>{if(!legal(col))return;setOrder(prev=>[...prev,next]);setDrops(prev=>[...prev,col]);setTile(null)}
 return <><Lots v={v} lot={lot} setLot={change} active={engaged}/><div className="zoo-layout">
  <div className="zoo-habitat">
   {engaged&&<div className="zoo-inline zoo-next-tile" role="group" aria-label="Tile to place next">
    <small>{th?'วางตัวถัดไป':'DROP NEXT'}</small>{options.map(i=><button type="button" key={i} aria-label={'Place '+zooAnimals[current[i]]+' tile '+(i+1)+' next'} aria-pressed={next===i} onClick={()=>setTile(i)}><AnimalTile animal={current[i]} small/></button>)}
   </div>}
   <div className="zoo-column-picks" role="group" aria-label="Drop next planned tile into a column">
    {columns.map((col,i)=><button type="button" key={col} disabled={!legal(i)} aria-label={'Plan drop in column '+col} onClick={()=>queue(i)}>{col}<small aria-hidden="true"> ↓</small></button>)}
   </div>
   <Habitat board={plan?.board??v.board} ghost={plan?.cells} latest={v.latest?.drops} />
   {plan?.cells.length?<p>{plan.cells.length}/4 {th?'แผนนี้เห็นเฉพาะคุณ':'ghost tiles. Only you can see this draft.'}</p>:<p>{th?'สัตว์จะตกลงช่องว่างล่างสุด':'Tiles fall to the lowest open space in each column.'}</p>}
  </div>
  <div className="zoo-action">
   {engaged?<fieldset className="zoo-bid-form"><legend>{th?'วางครบ 4 ตัวก่อนยืนยันราคา':'Seal one bid + four drops'}</legend>
    <label>{th?'ราคา':'Credits to bid'} <input type="number" min="1" max={credits} value={amount||''} onChange={e=>setAmount(Number(e.target.value))}/></label>
    <p>{th?'เลือกสัตว์แล้วแตะคอลัมน์ A–E':'Choose an animal, then tap a column.'}</p>
    <div className="zoo-inline">
     <button type="button" disabled={drops.length===0} onClick={()=>{setOrder(prev=>prev.slice(0,-1));setDrops(prev=>prev.slice(0,-1));setTile(null)}}><LocalizedText source="Undo drop"/></button>
     <button type="button" className="primary" disabled={!full||amount<1||amount>credits||!Number.isInteger(amount)} onClick={()=>submit({type:'bid',lot,amount,order,columns:drops})}><LocalizedText source="Seal bid"/></button>
    </div>
   </fieldset>:v.phase==='bid'&&v.mine&&!v.mine.bid&&credits===0?<button type="button" className="primary" disabled={!active} onClick={()=>submit({type:'pass'})}>Pass (no credits)</button>:v.phase==='bid'&&v.mine?.bid&&<p><LocalizedText source="Bid sealed. Waiting for the table."/></p>}
  </div>
 </div></>
}
export function ZooBoard(props:Props){
 const th=useI18n().locale==='th'
 const animals=th?animalTH:zooAnimals
 const {view:v,you,name,active,preview,submit}=props
 const privateGoal=v.mine?.goal
 const [inspect,setInspect]=useState<string|null>(null)
 const row=v.results?.find(r=>r.seat===(inspect??you))
 const results=v.phase==='finished'
 const title=th?(results?'ผลคะแนน':v.phase==='goals'?'เรียงสัตว์สามตัว':v.phase==='bid'?'เลือกชุดที่ยอดประมูลรวมต่ำกว่า':'ผลประมูล'):results?v.winner?name(v.winner)+' wins the reserve':'Shared lead':v.phase==='goals'?'Arrange a private trail':v.phase==='bid'?'Choose the lower lot':'Auction receipt'
 return <section className="zoo" aria-label="Zoo table" data-zoo-phase={v.phase} data-zoo-round={v.round}>
  <header className="zoo-head"><div><small>{th?'รอบ':'THE WILDLIFE RESERVE · ROUND'} {v.round} / {zooRounds}{v.attempt===2?' · RETRY':''}</small><h2>{title}</h2></div><Clock {...props}/></header>
  {privateGoal&&<div className="zoo-private"><span><strong>{th?'ลำดับลับ':'YOUR TRAIL'}</strong><Trail tiles={privateGoal.pattern}/></span>
   <span><strong>{th?'ได้สองเท่าเมื่อ':'DOUBLE IF'}</strong>{animals[privateGoal.greater[0]]} &gt; {animals[privateGoal.greater[1]]}</span><span><strong>{th?'เครดิต':'YOUR CREDITS'}</strong>{v.mine!.credits}</span></div>}
  {v.phase==='goals'?<div className="zoo-layout"><Habitat board={v.board}/><GoalControls key={v.step} v={v} active={active&&!preview} submit={submit}/></div>:v.phase==='bid'?<Auction key={v.step} v={v} active={active&&!preview} submit={submit}/>:
   <div className="zoo-layout">
    <Habitat board={v.board} latest={v.latest?.drops} lit={row?.lines.flat()}/>
    <div>{v.latest&&<div className="zoo-receipt"><strong>Lot A {v.latest.totals[0]} · Lot B {v.latest.totals[1]}</strong><p>{prompt[v.latest.reason]}</p>{v.mine?.won&&<p>Your plan was placed.</p>}</div>}
     {results&&<ol className="zoo-results" aria-label="Reserve standings">{v.results?.map(result=><li key={result.seat}><button type="button" aria-pressed={(inspect??you)===result.seat} onClick={()=>setInspect(result.seat)}>{name(result.seat)} · {result.score} <LocalizedText source="pts"/></button><Trail tiles={result.goal.pattern}/><small>{result.lines.length} {result.lines.length===1?'trail':'trails'} × {result.doubled?2:1}</small></li>)}</ol>}
    </div>
   </div>}
  {(v.phase==='goals'||v.phase==='bid')&&<p className="zoo-locked" role="status">{v.locked} / {v.seats.length} {th?'ยืนยันแล้ว':v.phase==='goals'?'trails sealed':'bids sealed'}</p>}
  <details className="zoo-public-hints"><summary>{th?'สัตว์ที่ทุกคนเปิดให้เห็น':'Public animal clues'}</summary><ul>{v.seats.map((seat,i)=><li key={seat}>{name(seat)} · {v.hints[i]===null?'Not selected':zooAnimals[v.hints[i]!]}</li>)}</ul></details>
  <small className="zoo-disclaimer">FAN RECREATION · NO REAL CREDITS</small>
 </section>
}
