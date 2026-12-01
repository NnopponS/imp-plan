import {useEffect,useState} from 'react'
import {useI18n} from './i18n'
import {UnknownCircuitArc,UnknownNoteGlyph,UnknownRollGlyph,UnknownSealSet,UnknownTimerGlyph} from './unknown-hud-art'
import {UnknownCubePreview,UnknownMosaic,tileNames} from './unknown-art'
import {lawText,rollCube,unknownDestination,unknownDistance,type UnknownMove,type UnknownView} from './unknown'

const directionName={north:'North',east:'East',south:'South',west:'West'} as const
type Props={view:UnknownView;you:string;name:(id:string)=>string;hostNow:number;receivedAt?:number;active:boolean;preview?:boolean;send:(action:UnknownMove)=>void}
export function UnknownBoard({view:v,you,name,hostNow,receivedAt,active,preview,send}:Props){
 const {locale,t,text}=useI18n()
 const tile=(face:keyof typeof tileNames)=>t(tileNames[face])
 const [local,setLocal]=useState(()=>performance.now())
 useEffect(()=>{
  if(!active||preview||v.end)return
  const sync=()=>setLocal(performance.now())
  sync()
  const timer=window.setInterval(sync,125)
  return ()=>window.clearInterval(timer)
 },[active,preview,v.end,v.step])
 const turn=v.cubes.find(c=>c.seat===v.turn)
 const mine=v.cubes.find(c=>c.seat===you)
 const choice=active&&!preview&&!v.end&&v.turn===you
 const timer=Math.max(0,Math.ceil((v.deadline-hostNow-Math.max(0,local-(receivedAt??local)))/1000))
 const last=v.trace.at(-1)
 const actions=v.allowed.flatMap(dir=>dir==='pass'||!turn?[]:[{dir,cell:unknownDestination(turn.cell,dir),top:rollCube(turn.faces,dir)[0]}])
 const currentStatus=v.end?(v.winner?t('{name} wins',{name:name(v.winner)}):t('Shared lead')):v.turn===you?t('Your roll'):t('{name} to roll',{name:name(v.turn)})
 return <section className="unknown-table" data-unknown-table="" data-stage={v.end?'finished':'race'} aria-label={t('Unknown cube race')}>
  <header className="unknown-dial">
   <div aria-live="polite"><strong>{currentStatus}</strong><small>{v.end?t(v.end==='center'?'Center reached':'Ten circuits complete'):t('Circuit {round} / 10',{round:v.round})+(v.bonus?' · '+t('Echo roll'):'')}</small></div>
   <UnknownCircuitArc round={v.round} finished={!!v.end}/>
   {!v.end&&<span className="unknown-clock" role="timer" aria-label={t('{count} seconds remaining',{count:timer})}><UnknownTimerGlyph/>{timer}<small>{t('s')}</small></span>}
  </header>
  <div className="unknown-tray">
   <UnknownMosaic board={v.board} cubes={v.cubes} trace={last}/>
   <div className="unknown-actions" aria-label={t('Roll your cube')}>
    {actions.map(({dir,cell,top})=><button key={dir} type="button" data-roll={dir} aria-label={t('Roll {direction} to {tile}, {face} on top',{direction:locale==='en'?dir:t(directionName[dir]),tile:tile(v.board[cell]),face:tile(top)})}
     title={t(directionName[dir])+' · '+t('{face} on top',{face:tile(top)})}
     style={{gridRow:Math.floor(cell/7)+1,gridColumn:cell%7+1}} disabled={!choice||timer===0} onClick={()=>send(dir)}><UnknownRollGlyph dir={dir}/></button>)}
   </div>
  </div>
  <div className="unknown-observation" aria-live="polite">
   <UnknownNoteGlyph/>
   {last?last.to===null?<span>{t('{name} passed.',{name:name(last.seat)})}</span>:<>
    <strong>{t('{name} rolled {face}.',{name:name(last.seat),face:tile(last.top)})}</strong>
    {last.exiled&&<span>{t('Returned home.')}</span>}
    {last.shifted&&<span>{t('Turned to {face}.',{face:tile(last.after)})}</span>}
    {last.pushed&&<span>{t(last.pushed.exiled?'{name} pushed home.':'{name} pushed.',{name:name(last.pushed.seat)})}</span>}
    {last.echo&&<span>{t('One more roll.')}</span>}
   </>:<span>{t('Follow the cube. The chamber will not explain an effect until its seal opens.')}</span>}
   {choice&&v.allowed.includes('pass')&&<button type="button" disabled={timer===0} onClick={()=>send('pass')}>{t('Pass blocked turn')}</button>}
  </div>
  <div className="unknown-rail">
   {mine&&<div className="unknown-yours"><UnknownCubePreview faces={mine.faces} serial={v.seats.indexOf(you)+1}/><div><strong>{t('Your cube')}</strong><small>{t('{face} on top',{face:tile(mine.faces[0])})} · {t('{count} from center',{count:unknownDistance(mine.cell)})}</small></div></div>}
   <details className="unknown-laws"><summary><UnknownSealSet opened={v.revealed.length}/>{t('Rule seals')} <span>{v.revealed.length} / 3</span></summary>
    {v.revealed.length?<ul>{v.revealed.map(law=><li key={law}>{text(lawText[law])}</li>)}</ul>:<p>{t('One seal opens after every two circuits. Observe where cubes roll, shift or return home.')}</p>}
   </details>
  </div>
  {v.trace.length>1&&<details className="unknown-history">
   <summary>{t('Observation log')} · {v.trace.length}</summary>
   <ol>{[...v.trace].reverse().map((event,i)=><li key={i}>{event.to===null?
    t('{name} passed',{name:name(event.seat)}):
    [name(event.seat),t('{face} on {tile}',{face:tile(event.top),tile:tile(v.board[event.to])}),
     event.exiled&&t('returned home'),event.shifted&&t('shifted to {face}',{face:tile(event.after)}),
     event.echo&&t('extra roll'),event.pushed&&t(event.pushed.exiled?'pushed {name} home':'pushed {name}',{name:name(event.pushed.seat)})].filter(Boolean).join(' · ')
   }</li>)}</ol>
  </details>}
  {v.end&&<ol className="unknown-standings" aria-label={t('Final cube positions')}>
   {[...v.cubes].sort((a,b)=>unknownDistance(a.cell)-unknownDistance(b.cell)).map(c=><li key={c.seat}>{name(c.seat)}{c.seat===v.winner?' · '+t('Winner'):''}<span>{t('{count} from center',{count:unknownDistance(c.cell)})}</span></li>)}
  </ol>}
 </section>
}
