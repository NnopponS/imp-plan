import {LocalizedText,useI18n as useActionI18n} from './i18n'
import {useEffect,useId,useState,type CSSProperties} from 'react'
import {MatchCountdown} from './match-countdown'
import {prisonFit,prisonOrient,shapeCells,type PrisonAction,type PrisonPlace,type PrisonView,type Rotation} from './prison-puzzle'
import './prison-puzzle.css'

const hues=[36,183,16,107,284,48,222,336,149,9,66,257,194,25,319,132,205,52,275,173,6]
const glass=(i:number)=>({'--pane-hue':hues[i%hues.length]} as CSSProperties)

function TileSketch({shape}:{shape:readonly (readonly [number,number])[]}){
 const w=Math.max(...shape.map(([x])=>x))+1,h=Math.max(...shape.map(([,y])=>y))+1
 return <svg aria-hidden="true" viewBox="0 0 54 45" width="54" height="45">
  <g transform={'translate('+(27-w*5)+' '+(22.5-h*5)+')'} fill="currentColor" stroke="#31281c" strokeWidth=".6">
   {shape.map(([x,y])=><g key={x+','+y}><rect x={x*10} y={y*10} width={10} height={10} rx="1"/><path d={'M'+(x*10+1.4)+' '+(y*10+8.2)+'l6.7-6.7'} stroke="#fff4cf" opacity=".56"/></g>)}
  </g>
 </svg>
}

function TurnClock({deadline,hostNow,receivedAt}:{deadline:number;hostNow:number;receivedAt?:number}){
 const [opened]=useState(()=>performance.now())
 const [now,setNow]=useState(opened)
 useEffect(()=>{const timer=setInterval(()=>setNow(performance.now()),250);return()=>clearInterval(timer)},[])
 return <span role="timer" aria-label="Shared turn time" className="prison-turn-clock">{Math.max(0,Math.ceil((deadline-hostNow-Math.max(0,now-(receivedAt??opened)))/1000))} s</span>
}

export function PrisonPuzzleBoard({view,you,name,hostNow,receivedAt,active,preview,submit}:{view:PrisonView;you:string;name:(id:string)=>string;hostNow:number;receivedAt?:number;active:boolean;preview?:boolean;submit:(a:PrisonAction)=>void}){
 const {text:_actionText}=useActionI18n()
 const title=useId()
 const [piece,setPiece]=useState(0),[rotation,setRotation]=useState<Rotation>(0),[flip,setFlip]=useState(false),[anchor,setAnchor]=useState<number|null>(null)
 const board=view.board
 if(!board)return <p>Watching the stained windows.</p>
 const {layout,placements,solvedMs}=board,{pieces,pins,size,reflect}=layout
 const fitted=placements.some(p=>p.piece===piece)
 const allowed=active&&!preview&&!view.done&&solvedMs===null&&(!view.coop||view.actor===you)
 const proposal:PrisonPlace|null=anchor===null?null:{kind:'place',piece,anchor,rotation,flip}
 const trial=proposal&&!fitted?shapeCells(layout,proposal):null
 const fits=proposal&&!fitted?prisonFit(board,proposal):null
 const occupied=new Map(placements.flatMap(p=>(shapeCells(layout,p)??[]).map(cell=>[cell,p.piece] as const)))
 const choose=(p:number)=>{setPiece(p);setRotation(0);setFlip(false);setAnchor(null)}
 const turnDue=view.turnDeadline!==null?view.turnDeadline:0
 return <section className="stained-window" aria-labelledby={title} data-size={size} data-reflect={reflect} data-prison-done={view.done}>
  <header className="prison-head"><div><p className="prison-overline">Fan puzzle ◆ Prison workshop</p><h2 id={title}>Prison Puzzle window</h2></div>
   {view.deadline!==null&&!preview&&<MatchCountdown deadline={view.deadline} hostNow={hostNow} receivedAt={receivedAt} active={active}/>}</header>
  <div className="prison-desk">
   <div className="prison-window-well">
    <div className="prison-glass" role="group" aria-label={size+' × '+size+' stained window'} style={{'--panes':size} as CSSProperties}>
     {Array.from({length:size*size},(_,cell)=>{
      const pin=pins.indexOf(cell),owner=occupied.get(cell),ghost=!!trial?.includes(cell)
      const hue=owner??(ghost?piece:pin<0?undefined:pin)
      return <button key={cell} type="button" aria-label={'Row '+(Math.floor(cell/size)+1)+', column '+(cell%size+1)+(pin<0?'':', pin '+(pin+1))+(owner===undefined?'':', fitted piece '+(owner+1))}
       data-cell={cell} data-pin={pin<0?undefined:pin} data-owner={owner} data-ghost={ghost?(fits?'fit':'clash'):undefined} aria-pressed={anchor===cell}
       disabled={!allowed} style={hue===undefined?undefined:glass(hue)} onClick={()=>setAnchor(cell)}>
       {pin>=0&&<span>{pin+1}</span>}
      </button>
     })}
    </div>
    <p className="prison-caption"><span>{size} × {size} · enamel panes</span><strong>{view.cells} of {size*size} cells fitted</strong></p>
    {view.coop&&view.actor&&!preview&&<p className="prison-turn" role="status">{view.actor===you?'Your shared turn':name(view.actor)+' is placing'} <TurnClock deadline={turnDue} hostNow={hostNow} receivedAt={receivedAt}/></p>}
   </div>
   <aside className="prison-tray">
    <h3>The piece rack</h3>
    <div className="prison-rack" role="group" aria-label="Stained pieces">
     {pieces.map((shape,i)=>{
      const used=placements.some(p=>p.piece===i)
      return <button key={i} type="button" data-shape={JSON.stringify(shape)} data-used={used} aria-pressed={piece===i}
       aria-label={'Select piece '+(i+1)+(used?', fitted':'')} disabled={!allowed} style={glass(i)} onClick={()=>choose(i)}><TileSketch shape={shape}/><b>{String(i+1).padStart(2,'0')}</b></button>
     })}
    </div>
    {!view.done&&solvedMs===null&&<>
     <div className="prison-toolbox">
      <div className="prison-selection" style={glass(piece)}><TileSketch shape={prisonOrient(pieces[piece],rotation,flip)}/><b>Piece {piece+1}</b></div>
      <button type="button" disabled={!allowed||fitted} onClick={()=>setRotation(r=>(r+1)%4 as Rotation)}><LocalizedText source="Rotate clockwise"/></button>
      {reflect&&<button type="button" disabled={!allowed||fitted} onClick={()=>setFlip(f=>!f)} aria-pressed={flip}><LocalizedText source="Flip piece"/></button>}
     </div>
     <div className="prison-actions">
      {fitted?<button type="button" disabled={!allowed} onClick={()=>{submit({kind:'remove',piece});setAnchor(null)}}><LocalizedText source="Lift piece"/></button>:
       <button type="button" disabled={!allowed||!fits} onClick={()=>{if(proposal&&fits)submit(proposal)}}><LocalizedText source="Place piece"/></button>}
      {view.coop&&<button type="button" disabled={!allowed} onClick={()=>submit({kind:'pass'})}><LocalizedText source="Pass turn"/></button>}
     </div>
     <p className="prison-prompt" aria-live="polite">{fitted?'Lift this piece to try a different fit.':anchor===null?'Select a piece, then aim its top-left corner at the window.':fits?'Good fit. Place the piece to commit it.':trial?'It must cover its matching pin, and no other pin or tile.':'That orientation goes beyond the window.'}</p>
    </>}
    {solvedMs!==null&&<p className="prison-win"><strong>1 virtual Piece</strong>{view.coop?' for the team.':view.done?' for this restored window.':' · Waiting for the other windows.'}</p>}
    {view.done&&solvedMs===null&&<p className="prison-win">Time expired · {view.cells} cells recorded.</p>}
   </aside>
  </div>
  {view.results&&!view.coop&&view.results.length>1&&<div className="prison-standing" role="group" aria-label={_actionText("Final standings")}><h3><LocalizedText source="Final standings"/></h3><ol>
   {view.results.map(row=><li key={row.seat}><b>#{row.rank} {name(row.seat)}</b><span>{row.solvedMs===null?row.cells+' cells':'Restored · '+(row.solvedMs/1000).toFixed(2)+' s'}</span></li>)}
  </ol></div>}
 </section>
}
