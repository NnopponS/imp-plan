import {LocalizedText,useI18n} from './i18n'
import {useEffect,useRef,useState} from 'react'
import {chamberCanFit,chamberFootprint,chamberPieces,chamberRules,type ChamberAction,type ChamberView} from './chamber-unlock'
import {ChamberDial,ChamberFragment,ChamberPlate,ChamberToken,chamberMotifs} from './chamber-unlock-art'

type Props={view:ChamberView;name:(id:string)=>string;active:boolean;preview?:boolean;hostNow:number;receivedAt?:number;submit:(a:ChamberAction)=>void;openBlind?:()=>void}
type Mine=NonNullable<ChamberView['mine']>
const plateLabel=(i:number)=>'Row '+(Math.floor(i/5)+1)+', column '+(i%5+1)
function useCountdown(deadline:number|null,sample:number,received:number|undefined,running:boolean){
 const [clock,setClock]=useState(()=>performance.now())
 useEffect(()=>{
  if(deadline===null||!running||received===undefined)return
  const sample=()=>setClock(performance.now());sample()
  const timer=window.setInterval(sample,200)
  return ()=>window.clearInterval(timer)
 },[deadline,received,running])
 return Math.max(0,Math.ceil(((deadline??sample)-sample-(received===undefined?0:Math.max(0,clock-received)))/1000))
}
const time=(n:number)=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0')
function Assembly({v,mine,enabled,preview,submit}:{v:ChamberView;mine:Mine;enabled:boolean;preview:boolean;submit:Props['submit']}){
 const [preferred,setPreferred]=useState(0)
 const [turns,setTurns]=useState([...mine.rotations])
 const [over,setOver]=useState<number|null>(null)
 const selected=!mine.placements[preferred]?preferred:mine.placements.findIndex(p=>!p)
 const angle=turns[selected]??0
 const taken=mine.placements.flatMap(p=>p?.cells??[])
 const fit=(i:number)=>enabled&&selected>=0&&chamberCanFit(v.target,taken,selected,i,angle)
 const ghost=over!==null&&fit(over)?chamberFootprint(selected,over,angle):[]
 const filled=mine.placements.filter(Boolean).length
 const rotate=(direction:number)=>setTurns(old=>old.map((t,i)=>i===selected?(t+direction+4)%4:t))
 return <div className="unlock-assembly">
  <ChamberPlate>
   <div className="unlock-board" role="group" aria-label="Assembly board" onPointerLeave={()=>setOver(null)}>
    {Array.from({length:25},(_,i)=>{
     const piece=mine.placements.find(p=>p?.cells.includes(i))
     const isTarget=v.target.includes(i)
     if(!isTarget)return <span key={i} className="unlock-void" data-void={i} aria-hidden="true"/>
     return <button key={i} type="button" className="unlock-cell" data-cell={i} data-target={true} data-fit={fit(i)||undefined}
      data-piece={piece?.piece} data-preview-tile={ghost.includes(i)?selected:undefined}
      disabled={!fit(i)} aria-label={plateLabel(i)+(piece?', '+chamberPieces[piece.piece].name:', target')}
      onFocus={()=>setOver(i)} onBlur={()=>setOver(null)} onPointerEnter={()=>setOver(i)} onClick={()=>{setOver(null);submit({kind:'place',piece:selected,cell:i,turn:angle})}}>
      {piece?chamberMotifs[piece.piece]:<span aria-hidden="true"/>}
     </button>
    })}
   </div>
   <small className="unlock-caption">{filled} / {chamberRules.pieces} fragments placed</small>
  </ChamberPlate>
  <aside className="unlock-tray" aria-label="Fragment tray">
   <p className="unlock-caption">Three-piece tray</p>
   <div className="unlock-inventory">{chamberPieces.map((p,i)=>{
    const placed=mine.placements[i]
    return <button className="unlock-piece" key={p.name} type="button" data-piece={i} data-placed={!!placed||undefined} data-turn={turns[i]}
     aria-label={(placed?'Lift ':'Choose ')+p.name} aria-pressed={placed?undefined:i===selected} disabled={!enabled}
     onClick={()=>{setPreferred(i);setOver(null);if(placed)submit({kind:'lift',piece:i})}}>
     <ChamberFragment piece={i} turn={placed?.turn??turns[i]}/><strong>{p.name}</strong><small>{placed?'Lift':chamberMotifs[i]}</small>
    </button>
   })}</div>
   <div className="unlock-actions" role="group" aria-label="Rotate selected fragment">
    <button type="button" className="unlock-alt" disabled={!enabled} onClick={()=>rotate(-1)} aria-label="Rotate left"><span aria-hidden="true">↺</span> <LocalizedText source="Left"/></button>
    <button type="button" className="unlock-alt" disabled={!enabled} onClick={()=>rotate(1)} aria-label="Rotate right"><span aria-hidden="true">↻</span> <LocalizedText source="Right"/></button>
   </div>
   <p>{preview?'Example tray, read-only.':<><strong>{chamberPieces[selected]?.name??'Fragment'} selected.</strong> Rotate it, then tap a lit socket. The diamond on the piece shows which square pins to the board.</>}</p>
  </aside>
 </div>
}
function Lock({mine,enabled,submit}:{mine:Mine;enabled:boolean;submit:Props['submit']}){
 const [digits,setDigits]=useState('')
 return <div className="unlock-lock">
  <ChamberPlate><ChamberDial/>
   <form onSubmit={e=>{e.preventDefault();if(enabled&&digits.length===4){submit({kind:'guess',code:digits});setDigits('')}}}>
    <label htmlFor="chamber-unlock-digits"><LocalizedText source="Four-digit code"/></label>
    <input id="chamber-unlock-digits" type="text" inputMode="numeric" autoComplete="off" maxLength={4} pattern="[0-9]{4}"
     disabled={!enabled} value={digits} onChange={e=>setDigits(e.currentTarget.value.replace(/[^0-9]/g,'').slice(0,4))}/>
    <div className="unlock-keypad" role="group" aria-label="Numeric keypad">
     {[1,2,3,4,5,6,7,8,9].map(n=><button key={n} type="button" disabled={!enabled||digits.length>=4} onClick={()=>setDigits(v=>v+String(n))}>{n}</button>)}
     <button type="button" disabled={!enabled||!digits.length} onClick={()=>setDigits(v=>v.slice(0,-1))} aria-label="Erase one digit">⌫</button>
     <button type="button" disabled={!enabled||digits.length>=4} onClick={()=>setDigits(v=>v+'0')}>0</button>
     <button type="submit" className="unlock-primary" disabled={!enabled||digits.length!==4}><LocalizedText source="Unlock"/></button>
    </div>
    <p role="status">{mine.wrong>0?'Wrong code. Ten seconds removed. ':''}{chamberRules.attempts-mine.wrong} of {chamberRules.attempts} tries remain.</p>
   </form>
  </ChamberPlate>
  <ol className="unlock-clues" aria-label="Number clue tokens">{mine.clues?.map((c,i)=><ChamberToken clue={c} index={i} key={i}/>)}</ol>
 </div>
}
export function ChamberUnlockBoard({view:v,name,active,preview=false,hostNow,receivedAt,submit,openBlind}:Props){
 const {text,t,gameTitle}=useI18n()
 const mine=v.mine,phase=mine?.phase??'closed'
 const seconds=useCountdown(mine?.deadline??null,hostNow,receivedAt,active&&!preview)
 const enabled=active&&!preview&&seconds>0
 const activeStage=phase==='assemble'?0:phase==='clues'?1:phase==='lock'?2:3
 const heading=useRef<HTMLHeadingElement>(null),last=useRef(phase)
 useEffect(()=>{if(last.current!==phase&&!preview){heading.current?.focus();last.current=phase}},[phase,preview])
 const heads=['Fit the fragments','Read the tokens','Try the lock','Chamber result']
 return <section className="unlock-table" aria-label="Secret Chamber Unlock table" data-unlock-phase={phase}>
  <header className="unlock-mast"><div><p>Season 1 · Side challenge · Fan adaptation</p><h2>{gameTitle('chamberUnlock')}</h2></div>
   {mine?.deadline!==null&&mine?.deadline!==undefined&&active&&!preview&&<span className="unlock-clock" data-urgent={seconds<=30||undefined} role="timer" aria-label="Chamber time remaining">{time(seconds)}</span>}</header>
  <ol className="unlock-progress" aria-label="Puzzle stages">{['Assemble','Clues','Lock','Result'].map((x,i)=><li key={x} aria-current={i===activeStage?'step':undefined}><span>{chamberMotifs[i]}</span>{text(x)}</li>)}</ol>
  {mine&&<><h3 ref={heading} tabIndex={-1}>{text(heads[activeStage])}</h3>
   {phase==='assemble'?<Assembly v={v} mine={mine} enabled={enabled} preview={preview} submit={submit}/>:
    phase==='clues'?<ChamberPlate><strong className="unlock-token-head">Four tokens revealed</strong><p>Read the tokens from I to IV. Each gives one digit. Keep a zero if it comes first.</p>
     <ol className="unlock-clues unlock-clues-wide" aria-label="Number clue tokens">{mine.clues?.map((c,i)=><ChamberToken clue={c} index={i} key={i}/>)}</ol>
     <button type="button" className="unlock-primary" disabled={!enabled} onClick={()=>submit({kind:'read'})}><LocalizedText source="Continue to lock"/></button></ChamberPlate>:
    phase==='lock'?<Lock mine={mine} enabled={enabled} submit={submit}/>:
    <ChamberPlate><ChamberDial open={phase==='opened'}/><strong className="unlock-token-head">{text(phase==='opened'?'Chamber opened':'The safe remains sealed')}</strong>
     <p>{phase==='opened'?(mine.adjustedMs===null?'':t('{seconds} s including penalties.',{seconds:(mine.adjustedMs/1000).toFixed(1)}))
      :text(mine.reason==='attempts'?'All five attempts were used.':'The chamber clock ran out.')}</p>
     {!v.done&&<p>{t('Waiting for the other independent trays to finish.')}</p>}
     {phase==='opened'&&openBlind&&<><button type="button" className="unlock-primary" disabled={!active||preview} onClick={openBlind}>Enter Blind Gomoku practice</button>
      <small className="unlock-caption">Optional separate game. No Pieces or stakes.</small></>}
    </ChamberPlate>}
  </>}
  {v.done&&v.standings.length>1&&<section className="unlock-standings" aria-label="Unlock standings"><h3>Fastest unlocks</h3><ol>{v.standings.map(s=><li key={s.id}>
   <span>{s.rank===null?'—':'#'+s.rank}</span><strong>{name(s.id)}</strong><small>{s.adjustedMs===null?'Did not open':(s.adjustedMs/1000).toFixed(1)+' s adjusted'}</small></li>)}</ol></section>}
 </section>
}
