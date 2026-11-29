import {LocalizedText,useI18n as useActionI18n} from './i18n'
import {useEffect,useRef,useState} from 'react'
import type {EitherAction,eitherView} from './either-or'
import {park,parkCells,parkShape,parkValues,parkWidth,validParkCells} from './either-or-grass'
import {memoryDuelPack} from './memory-duel'
import {cardName,Face,MemoryBack} from './memory-poker-ui'
import {CubeView} from './cube-view'
import './puzzle-instruments.css'
import './either-or.css'

type View=ReturnType<typeof eitherView>
type Props={view:View;you:string;name:(s:string)=>string;active:boolean;hostNow:number;receivedAt?:number;preview?:boolean;send:(a:EitherAction)=>void}
const phaseNames:Record<View['phase'],string>={
 choice:'Decision',cubes:'Count the Cubes',rectangles:'Count the Rectangles',challenge:'Extra Rectangle Race',
 draft:'Draft a Grass Tile',markers:'Prepare the Park',grass:'Lay the Grass',nominate:'Nominate a Challenger',poker:'Memory Poker',review:'Table update',done:'Final standings',
}
function Chip({children}:{children:React.ReactNode}){return <span className="either-chip">{children}</span>}

export function EitherOrBoard(props:Props){
 const {view:v,hostNow,receivedAt,preview,active}=props
 const first=useRef(typeof performance==='undefined'?0:performance.now())
 const [real,setReal]=useState(()=>performance.now())
 useEffect(()=>{
  if(preview||v.deadline===null)return
  function tick(){setReal(performance.now())}
  tick()
  const id=setInterval(tick,180)
  return()=>clearInterval(id)
 },[preview,v.deadline,hostNow])
 const clock=hostNow+(preview?0:Math.max(0,real-(receivedAt??first.current)))
 const left=v.deadline===null?null:Math.max(0,Math.ceil((v.deadline-clock)/1000))
 const live=active&&!preview&&(left===null||left>0)
 const title=v.phase==='choice'?v.prompt!.name:v.phase==='review'?v.history.at(-1)?.title??phaseNames[v.phase]:phaseNames[v.phase]
 return <section className="either-shell" aria-label="Either Or table" data-either-step={v.step} data-either-phase={v.phase}>
  <header className="either-head">
   <div className="either-lockup"><svg viewBox="0 0 42 44" fill="none" aria-hidden="true"><path d="M21 1 40 11v22L21 43 2 33V11zM21 7 34 14v16L21 37 8 30V14z"/><path d="M21 32V21m0 0-8-8m8 8 8-8m-16 6v-6h6m10 6v-6h-6"/></svg>
    <div><p className="eyebrow">{v.phase==='choice'?'SEALED DECISION '+v.choice+' / 10':v.phase==='done'?'DAY 01 · MATCH COMPLETE':'DAY 01 · '+phaseNames[v.phase].toUpperCase()}</p><h3>{title}</h3></div>
   </div>
   {left!==null&&<div className="either-clock" role="timer" aria-label="Phase time remaining" data-urgent={left<=5||undefined}><b>{String(Math.floor(left/60)).padStart(2,'0')}:{String(left%60).padStart(2,'0')}</b><small>Remaining</small></div>}
  </header>
  <div className="either-body">
   <div className="either-instrument">
    <PhaseControls key={v.step} {...props} active={live} clock={clock}/>
   </div>
   <aside className="either-ledger" aria-label={v.phase==='done'?'Final standings ledger':'Live standings ledger'}>
    <div className="either-ledger-head"><h4>{v.phase==='done'?'Final register':'Standing ledger'}</h4>{v.publicSeal&&<Chip>Prize Seal</Chip>}</div>
    <div className="either-ledger-scroll">
    <table><thead><tr><th scope="col">#</th><th scope="col"><LocalizedText source="Seat"/></th><th scope="col">Pts</th><th scope="col"><abbr title="Pieces">PC</abbr></th></tr></thead>
     <tbody>{v.standings.map(row=><tr key={row.seat} data-mine={row.seat===props.you||undefined}><td>{row.place}</td><th scope="row">{props.name(row.seat)}{row.seat===props.you&&<small> <LocalizedText source="You"/></small>}{v.phase==='done'&&<em>{row.venue}</em>}</th><td>{row.points}</td><td>{row.pieces}</td></tr>)}</tbody></table>
    </div>
    {v.phase!=='done'&&<p>Tied points follow cube priority. Poker changes rank, not points.</p>}
   </aside>
  </div>
 </section>
}

function PhaseControls({view:v,you,name,active,clock,send}:Props&{clock:number}){
 const {text:_actionText}=useActionI18n()
 const [ballot,setBallot]=useState<0|1|null>(null)
 const [answer,setAnswer]=useState('')
 const [rotation,setRotation]=useState(0)
 const [trim,setTrim]=useState(0)
 const [negative,setNegative]=useState(false)
 const [square,setSquare]=useState<number|null>(null)
 const [scratch,setScratch]=useState<number[]>([])
 const [picks,setPicks]=useState<number[]>([])
 const actor=v.actor===you
 const p=v.park
 const canUsePark=active&&actor&&(v.phase==='grass'||v.phase==='markers')
 const footprint=p?.mine!==null&&p&&square!==null?parkCells(p.mine,rotation,square,trim):[]
 const canFit=!!p&&validParkCells(footprint,p.board,p.markers)
 const prompt=v.prompt
 const q=v.puzzle
 const cooldown=Math.max(0,Math.ceil(((v.cooldown??clock)-clock)/1000))
 if(v.phase==='choice'&&prompt)return <div>
  <p className="either-caption">{v.choice===3&&v.myTeam?.teammates.length===3?'Representative: '+name(v.myTeam.representative)+(v.myTeam.won?' · Majority of this trio decides.':' · Only this seat votes.'):'Choose one contract. Other seats cannot see your vote.'}</p>
  <div className="either-options" role="group" aria-label="Decision options">
   {prompt.options.map((o,i)=><button key={o.name} type="button" disabled={!active||!v.canVote||v.ownVote!==null||v.choice===9&&i===0&&!v.canPledge} aria-pressed={(v.ownVote??ballot)===i} data-letter={i===0?'A':'B'} onClick={()=>setBallot(i as 0|1)}>
    <small>{i===0?'A':'B'}</small><b>{o.name}</b><span>{o.detail}</span>
   </button>)}
  </div>
  <div className="either-actions">
   {v.canVote&&v.ownVote===null&&<button className="primary" type="button" disabled={!active||ballot===null} onClick={()=>{if(ballot!==null)send({kind:'vote',option:ballot})}}>Seal choice</button>}
   <p role="status">{v.ownVote!==null?'Sealed. Waiting for the table.':!v.canVote?'Watching your representative.':''}</p>
  </div>
  {v.privateInfo&&<details className="either-intel"><summary><LocalizedText source="Private briefing"/></summary>{v.privateInfo.map(({name,options},i)=><p key={name}><b>Decision {i+6}: {name}</b><br/>{options.map(o=>o.name+': '+o.detail).join(' / ')}</p>)}</details>}
 </div>
 if(v.phase==='review'||v.phase==='done'){
  const h=v.history.at(-1)
  return <div className="either-summary" role="status"><span aria-hidden="true">{v.phase==='done'?'♜':'◆'}</span><h4>{v.phase==='done'?name(v.standings[0].seat)+' leads the table':h?.title}</h4>
    <p>{v.phase==='done'?'Wing assignments are shown in the final register. No seat is removed from this room.':h?.detail}</p>
    {v.phase==='done'&&<Chip>Alliance leader</Chip>}
   </div>
 }
 if(q&&(v.phase==='cubes'||v.phase==='rectangles'||v.phase==='challenge')){
  const quiz=v.phase!=='cubes',canAnswer=quiz?v.canAnswer:!v.solved.includes(you)&&cooldown===0
  return <div className="either-quiz">
   {quiz?<><p className="either-caption">Count every axis-aligned rectangle that sums to <b>{q.target}</b>. Singles and squares count. Tap cells to mark your working.</p>
    <div className="either-number-grid" style={{gridTemplateColumns:'repeat('+q.cols+',1fr)'}} role="group" aria-label="Rectangle number board">
     {q.values.map((n,i)=><button type="button" key={i} aria-pressed={scratch.includes(i)} aria-label={'Row '+(Math.floor(i/q.cols)+1)+', column '+(i%q.cols+1)+': '+n} onClick={()=>setScratch(s=>s.includes(i)?s.filter(x=>x!==i):[...s,i])}>{n}</button>)}</div>
    {v.teams.length>0&&v.phase!=='challenge'&&<div className="either-team-register" aria-label="Rectangle teams">{v.teams.map(team=><Chip key={team.members[0]}>{team.members.map(name).join(' + ')} · {team.solved}/2</Chip>)}</div>}
   </>:<><p className="either-caption">Count every unit cube. Use another angle or inspect Layers for hidden supports. A wrong answer locks you for 20 seconds.</p><CubeView heights={q.values} side={q.cols}/></>}
   {quiz&&!canAnswer&&<div className="either-actions"><button className="primary" type="button" disabled={!active||!v.canBuzz} onClick={()=>send({kind:'buzz'})}>Buzz in</button>{v.buzzer&&<Chip>{name(v.buzzer)} has the buzzer</Chip>}</div>}
   {(!quiz||canAnswer)&&<form className="either-actions" onSubmit={e=>{e.preventDefault();if(active&&cooldown===0&&canAnswer&&/^\d+$/.test(answer)&&Number(answer)<2000){send({kind:'answer',total:Number(answer)});setAnswer('')}}}>
     <label>Count <input aria-label="Your count" inputMode="numeric" maxLength={4} pattern="[0-9]+" value={answer} disabled={!active||cooldown>0||!canAnswer} onChange={e=>setAnswer(e.target.value.replace(/\D/g,''))}/></label>
     <button className="primary" type="submit" disabled={!active||cooldown>0||!canAnswer||!answer}>Submit count</button>
     {cooldown>0&&<Chip>Try again in {cooldown}s</Chip>}
    </form>}
   {!quiz&&<p className="either-caption" role="status">{v.solved.includes(you)?'Correct. Your priority is '+(v.solved.indexOf(you)+1)+'.':v.solved.length+' / '+(v.standings.length-1)+' solved'}</p>}
  </div>
 }
 if(p&&v.phase==='draft')return <div><p className="either-caption">Low scores draft first. You can choose a tile already in use. Smaller values place earlier.</p>
  <p role="status">{actor?'Choose your tile.':name(v.actor??'')+' is drafting.'}</p>
  <div className="either-tiles" role="group" aria-label="Draft tiles">{parkValues.map((value,i)=><button key={value} type="button" disabled={!active||!actor} aria-label={'Draft tile '+value} onClick={()=>send({kind:'tile',index:i})}><TileGlyph index={i}/><b>{value}</b></button>)}</div>
  <div className="either-team-register">{p.tiles.flatMap((tile,i)=>tile===null?[]:[<Chip key={i}>{name(v.standings.find(r=>r.index===i)!.seat)} · {parkValues[tile]}</Chip>])}</div>
  {v.privateInfo&&<details className="either-intel"><summary><LocalizedText source="Private briefing"/></summary>{v.privateInfo.map(({name,options},i)=><p key={name}><b>Decision {i+6}: {name}</b><br/>{options.map(o=>o.name+': '+o.detail).join(' / ')}</p>)}</details>}
 </div>
 if(p&&(v.phase==='markers'||v.phase==='grass')){
  const markers=v.phase==='markers', occupied=square!==null&&p.markers.some(m=>m.cell===square)
  return <div>
   <p className="either-caption" role="status">{!actor?name(v.actor??'')+' is at the park.':markers?p.tree?'Select an open square for your tree.':'Choose +1 or −1, then select an open square.':'Pick an anchor square. The gold outline previews your footprint.'}</p>
   {actor&&markers&&!p.tree&&<div className="either-actions" role="group" aria-label="Manhole value"><button type="button" aria-pressed={!negative} onClick={()=>setNegative(false)}>+1 manhole</button><button type="button" aria-pressed={negative} onClick={()=>setNegative(true)}>−1 manhole</button></div>}
   {!markers&&p.mine!==null&&<div className="either-fit">
    <TileGlyph index={p.mine} rotation={rotation} trim={trim}/>
    <div><strong>Tile {parkValues[p.mine]}</strong>{p.partner&&<p>Partner: {name(p.partner)}</p>}</div>
    {actor&&<div className="either-actions"><button type="button" onClick={()=>setRotation(x=>(x+1)%4)}>Rotate ↻</button>
     {p.canTrim&&<label>Trim <select aria-label="Trim tile" value={trim} onChange={e=>setTrim(Number(e.target.value))}>{[0,1,2].map(n=><option key={n} value={n}>{n}</option>)}</select></label>}</div>}
   </div>}
   <div className="either-park" role="group" aria-label="Grass park">
    {park.map((valid,i)=>{
     const owner=p.board[i],marker=p.markers.find(m=>m.cell===i)
     const state=owner!==null?name(v.standings.find(r=>r.index===owner)!.seat)+' tile':marker?marker.kind:'open'
     return valid?<button type="button" key={i} aria-label={'Park row '+(Math.floor(i/parkWidth)+1)+', column '+(i%parkWidth+1)+': '+state} aria-pressed={i===square}
      data-owner={owner===null?undefined:owner%6} data-preview={footprint.includes(i)||undefined} data-marker={marker?.kind}
      disabled={!canUsePark} onClick={()=>setSquare(i)}>{owner!==null?owner+1:marker?.kind==='tree'?'♣':marker?.kind==='plus'?'+':marker?.kind==='minus'?'−':''}</button>:<span aria-hidden="true" key={i}/>
    })}
   </div>
   {actor&&<div className="either-actions"><button className="primary" type="button" disabled={!canUsePark||square===null||(markers?occupied:!canFit)} onClick={()=>{if(square!==null)send(markers?{kind:'mark',cell:square,negative}:{kind:'place',cell:square,rotation,trim})}}>{markers?'Place marker':'Lock placement'}</button>
    <button type="button" onClick={()=>send({kind:'pass'})} disabled={!canUsePark}><LocalizedText source="Pass"/></button>
    {!markers&&square!==null&&!canFit&&<small>Choose a clear footprint within the park.</small>}
   </div>}
  </div>
 }
 if(v.phase==='nominate')return <div><p className="either-caption">{v.nominee?name(v.nominee)+' may challenge any eligible higher-ranked seat.':'Waiting for a challenger.'}</p>
  <div className="either-actions">{v.opponents.map(o=><button type="button" key={o.seat} disabled={!active} onClick={()=>send({kind:'nominate',seat:o.index})}>Challenge {name(o.seat)}</button>)}</div>
 </div>
 if(v.duel&&v.phase==='poker'){
  const d=v.duel,duelist=v.duelSeats?.includes(you),select=d.phase==='select',study=d.phase==='study'
  const allowed=active&&duelist&&select&&d.ownPicks===null,chosen=d.ownPicks??picks
  const hint=study?(duelist?'Remember the rank and suit at each position.':'Only duelists can see the study cards.'):select?(duelist?(d.ownPicks?'Pair sealed. Waiting for the reveal.':'Choose two positions to combine with the shared cards.'):'The duelists are choosing in private.'):d.phase==='tie'?'Exact tie. Redealing if the tie cap is not reached.':d.result?.winner?name(d.result.winner)+' wins the duel.':'No completed hand. The defender holds.'
  return <div>
   <div className="either-pair"><Chip>{v.duelSeats?.map(name).join(' vs ')}</Chip><Chip>{study?'Study':select?'Choose two':'Reveal'} · Deal {d.dealNumber}</Chip></div>
   <p role="status" className="either-caption">{hint}</p>
   {!!d.community.length&&<div className="either-shared" aria-label={_actionText("Shared cards")}><b><LocalizedText source="Shared cards"/></b>{d.community.map(card=><span key={card} aria-label={cardName(card)} role="img"><Face card={card}/></span>)}</div>}
   {(study||select)&&<div className="either-poker-grid" role="group" aria-label="Memory Poker grid">{d.cards.map((card,i)=>{
    const label=String.fromCharCode(65+i),face=study&&active?card:null
    return <button type="button" key={i} disabled={!allowed} aria-label={'Position '+label+(face===null?', face down':', '+cardName(face))} aria-pressed={select?chosen.includes(i):undefined}
     onClick={()=>setPicks(prev=>prev.includes(i)?prev.filter(x=>x!==i):prev.length<2?[...prev,i]:prev)}>{face===null?<MemoryBack label={label}/>:<><Face card={face}/><small>{label}</small></>}</button>
   })}</div>}
   {select&&duelist&&<div className="either-actions"><button type="button" className="primary" disabled={!allowed||chosen.length!==2} onClick={()=>{const code=memoryDuelPack(chosen);if(code!==null)send({kind:'hand',code})}}>Lock poker pair</button></div>}
   {d.result?.hands.every(Boolean)&&<div className="either-team-register">{d.result.hands.map(hand=>hand&&<Chip key={hand.seat}>{name(hand.seat)} · {hand.rank.name}</Chip>)}</div>}
  </div>
 }
 return null
}

export function TileGlyph({index,rotation=0,trim=0}:{index:number;rotation?:number;trim?:number}){
 const shape=parkShape(index,rotation,trim)
 return <svg className="either-tile-glyph" viewBox="0 0 60 60" aria-hidden="true"><g transform={'translate('+((60-(Math.max(...shape.map(c=>c[0]))+1)*10)/2)+','+((60-(Math.max(...shape.map(c=>c[1]))+1)*10)/2)+')'}>
   {shape.map(([x,y])=><rect key={x+':'+y} x={x*10} y={y*10} width="9" height="9" rx="1"/>)}
  </g></svg>
}
