import {LocalizedText,useI18n as useActionI18n} from './i18n'
import {useEffect,useState} from 'react'
import {virusActionNames,virusRoleNames,virusRoleRules,virusRules,type VirusAction,type VirusView} from './virus-game'
import {CouncilPortrait,OrderIcon} from './council-art'
import './virus-game.css'

const roleTH={
 citizen:['พลเมือง','อาสาช่วยนักวิจัย','ช่วยให้การวิจัยสำเร็จหรือกำจัดผู้ก่อกวนให้หมด พลเมืองหนึ่งคนถือกุญแจลับโดยไม่รู้ตัว'],
 saboteur:['ผู้ก่อกวน','เลือกเป้าหมายเพื่อวางตรา','ทีมใช้ตราเปิดร่วมกัน มีโล่และสิทธิ์คัดคนออกอย่างละครั้ง ชนะเมื่อเหลือแต่ฝ่ายคุณกับผู้ถือกุญแจ'],
 marshal:['ผู้พิทักษ์','คัดคนออกได้รอบละ 1 คน','ยิ่งกำจัดผู้ก่อกวนได้ครบเร็ว ยิ่งได้รางวัลสูง'],
 reporter:['ผู้สื่อข่าว','ตรวจบทบาทได้รอบละ 1 คน','ชนะร่วมกับพลเมือง ผลตรวจไม่เปิดเผยว่าใครถือกุญแจ'],
 researcher:['นักวิจัย','เลือกตรวจพลเมืองที่อาสา','ตรวจพบผู้ถือกุญแจในสองรอบเพื่อฟื้นฟูคลังข้อมูล หากมีนักวิจัยอีกคน คุณจะรู้ว่าเป็นใคร'],
 wildcard:['ตัวป่วน','ล่อให้คนอื่นคัดคุณออก','ยิ่งถูกคัดออกเร็ว ยิ่งได้รางวัลสูง การหมดเวลาเพราะตราไม่นับ'],
}
const actionTH={pass:'ผ่าน',scan:'ตรวจตัวเอง',assist:'อาสาช่วย',start:'วางตรา',eject:'คัดออก',study:'ตรวจอาสา',inspect:'ดูบทบาท',shield:'ป้องกัน'}
const phaseTH={setup:'วางตราแรก',orders:'เลือกคำสั่งลับ',review:'ผลรอบนี้',done:'จบเกม'}


const title={setup:'One opening marker',orders:'Choose a sealed order',review:'Council update',done:'Final register'} as const
type Props={table:VirusView;you:string;name:(s:string)=>string;active:boolean;hostNow:number;receivedAt?:number;preview?:boolean;send:(a:VirusAction)=>void}

export function VirusBoard(props:Props){
 const th=useActionI18n().locale==='th'
 const {table:t,you,name,active,preview,receivedAt,hostNow}=props
 const [now,setNow]=useState(()=>performance.now())
 const [starting]=useState(()=>performance.now())
 useEffect(()=>{
  if(preview||t.deadline===null)return
  const refresh=()=>setNow(performance.now())
  refresh()
  const timer=setInterval(refresh,200)
  return()=>clearInterval(timer)
 },[preview,t.deadline,hostNow])
 const left=t.deadline===null?null:Math.max(0,Math.ceil((t.deadline-hostNow-(preview?0:Math.max(0,now-(receivedAt??starting))))/1000))
 const me=t.board.find(r=>r.id===you)
 const outcome=t.result==='takeover'?'The Saboteurs take the ring':'The Citizens hold the ring'
 return <section className="virus-table" aria-label="The Virus Game table" data-virus-phase={t.phase} data-virus-round={t.round} data-virus-step={t.step}>
  <header className="virus-head">
   <div><p className="eyebrow">{th?(t.phase==='setup'?'เปิดเกม':t.phase==='done'?'จบเกม':'รอบ '+t.round+' / '+virusRules.rounds):t.phase==='setup'?'SEALED COUNCIL · OPENING':t.phase==='done'?'DAY 01 · MATCH COMPLETE':'SEALED COUNCIL · ROUND '+t.round+' / '+virusRules.rounds}</p>
   <h3>{th?t.phase==='done'?t.result==='takeover'?'ผู้ก่อกวนชนะ':'พลเมืองชนะ':phaseTH[t.phase]:t.phase==='done'?outcome:title[t.phase]}</h3></div>
   {left!==null&&<div className="virus-clock" role="timer" aria-label="Order time remaining" data-urgent={left<=5||undefined}>{String(Math.floor(left/60)).padStart(2,'0')}:{String(left%60).padStart(2,'0')}</div>}
  </header>
  {t.phase==='done'?<section className="virus-results" aria-label="Result and Pieces"><p role="status">{t.report.at(-1)?.detail}</p>
   <h4><LocalizedText source="Fictional Pieces"/></h4>
   <table><thead><tr><th scope="col"><LocalizedText source="Seat"/></th><th scope="col"><LocalizedText source="Role revealed"/></th><th scope="col">Pieces</th></tr></thead>
    <tbody>{t.results?.map(r=><tr key={r.seat} data-you={r.seat===you||undefined}><th scope="row">{r.number}. {name(r.seat)}</th><td>{th?roleTH[r.role][0]:virusRoleNames[r.role]}{r.key?(th?' · กุญแจ':' · Key'):''}</td><td>{r.pieces}</td></tr>)}</tbody>
   </table>
  </section>:<div className="virus-columns">
   <Orders key={t.step} {...props} active={active&&!preview&&left!==0}/>
   <section className="virus-public" aria-label="Public numbered board">
    <Ring t={t} you={you} name={name}/>
    <div className="virus-ring-keys"><span>◇ {th?'คุณ':'Your number'}</span><span>× {th?'ออกแล้ว':'Retired seat'}</span></div>
    {t.report.length>0&&<div className="virus-report"><h4>{t.report.at(-1)?.heading}</h4><p>{t.report.at(-1)?.detail}</p></div>}
    <ul className="virus-roster" aria-label="Public roster">{t.board.map(r=><li key={r.id} data-you={r.id===you||undefined} data-out={!!r.exit||undefined}><b>{r.number}</b><span>{name(r.id)}</span><small>{r.revealed?virusRoleNames[r.revealed]+' · Retired':r.id===you?'You':''}</small></li>)}</ul>
   </section>
  </div>}
  {me&&t.phase==='done'&&<p className="virus-endnote">You occupied seat {me.number}. Role info is visible to the whole table only now or when a seat retires.</p>}
 </section>
}
function Ring({t,you,name}:{t:VirusView;you:string;name:Props['name']}){
 const th=useActionI18n().locale==='th'
 const coord=(i:number)=>{const a=i/ t.board.length*Math.PI*2-Math.PI/2;return [180+134*Math.cos(a),153+114*Math.sin(a)]}
 return <svg className="virus-ring" role="img" aria-label="Numbered ring, active and retired seats, public marker count and workshop progress" viewBox="0 0 360 305" focusable="false">
  <defs><radialGradient id="virus-ring-field"><stop stopColor="#494337"/><stop offset="1" stopColor="#24221d"/></radialGradient></defs>
  <ellipse cx="180" cy="153" rx="145" ry="123" fill="url(#virus-ring-field)" stroke="#826c4d"/>
  <ellipse cx="180" cy="153" rx="134" ry="114" fill="none" stroke="#a08660" strokeWidth="2" strokeDasharray="3 5"/>
  <ellipse cx="180" cy="153" rx="84" ry="72" fill="#2a2922" stroke="#746448"/>
  <path d="M41 151 33 146v10zM319 155l8-5v10z" fill="#ccad79"/>
  <g fontFamily="Georgia" textAnchor="middle">
   <text x="180" y="121" fill="#e6c79a" fontSize="13" letterSpacing="1">{th?'กระดานกลาง':'PUBLIC LEDGER'}</text>
   <text x="180" y="150" fill="#fff0ce" fontSize="25">{t.marked}</text>
   <text x="180" y="169" fill="#d6c5a7" fontSize="12">{th?'ตราบนวงแหวน':'markers on the ring'}</text>
   <path d="M143 180h74" stroke="#765e42"/>
   <text x="180" y="199" fill="#cbd8b0" fontSize="13">{th?'วิจัย':'Workshop'} {t.research} / 2</text>
  </g>
  {t.board.map((r,i)=>{
   const [x,y]=coord(i)
   return <g key={r.id} transform={'translate('+x+' '+y+')'} data-ring-seat={r.number}>
    <title>{'Seat '+r.number+': '+name(r.id)+(r.exit?', retired':'')}</title>
    {r.id===you&&<path d="M0-21 21 0 0 21-21 0Z" fill="none" stroke="#ffd48f" strokeWidth="1.5"/>}
    <circle r="14" fill={r.exit?'#2e2927':r.id===you?'#637859':'#4a3a2a'} stroke={r.exit?'#7a675f':'#d1ab77'}/>
    <text x="0" y="4" textAnchor="middle" fill={r.exit?'#d6b0a3':'#fff0ce'} fontSize="12" fontWeight="bold">{r.exit?'×':r.number}</text>
   </g>
  })}
 </svg>
}
function Orders({table:t,you,name,send,active}:Props){
 const {text:_actionText,locale}=useActionI18n()
 const th=locale==='th'
 const actions=th?actionTH:virusActionNames
 const [mode,setMode]=useState<VirusAction['kind']|null>(null)
 const [target,setTarget]=useState<number|null>(null)
 const mine=t.mine
 if(!mine)return <section className="virus-private"><h4>Watch the council</h4><p>Only seated players see role cards.</p></section>
 const option=mine.options.find(a=>a.kind===mode),needs=!!option?.targets.length
 const canSend=!!option&&active&&(!needs||target!==null)
 const myNumber=t.board.find(r=>r.id===you)?.number
 const alias=mine.allies.map(name).join(', ')
 const lock=()=>{
  if(!canSend||!mode)return
  if(mode==='pass'||mode==='scan'||mode==='assist')send({kind:mode})
  else if(target!==null)send({kind:mode,target})
 }
 return <section className="virus-private" aria-label="Private role and orders">
  <div className="virus-role">
   <CouncilPortrait role={mine.role}/>
   <div><small>{th?'บทบาทลับ':'PRIVATE ROLE'} · #{myNumber}</small>
    <h4>{th?roleTH[mine.role][0]:virusRoleNames[mine.role]}</h4>
    {alias&&<p>{th?'พวกเดียวกัน':'Ally'} · <b>{alias}</b></p>}
    <details><summary>{th?'หน้าที่ของคุณ':'Role details'}</summary>
     <p>{th?roleTH[mine.role][1]+' '+roleTH[mine.role][2]:virusRoleRules[mine.role]}</p>
    </details>
   </div>
  </div>
  {!mine.order&&mine.options.length>0&&<p className="virus-guide">{t.phase==='setup'?
   mine.role==='saboteur'?(th?'เลือกที่นั่งเพื่อวางตรา':'Pick a seat for the opening marker.'):
   (th?'รอบนี้กดผ่าน แล้วยืนยันคำสั่ง':'Pass, then seal your order.'):
   (th?roleTH[mine.role][1]:'Choose one private order.')}</p>}
  {mine.options.length>0&&<div className="virus-controls">
   <div className="virus-options" role="group" aria-label="Available orders">{mine.options.map(({kind})=><button type="button" key={kind} aria-pressed={mode===kind} disabled={!active}
    onClick={()=>{setMode(kind);setTarget(null)}}><OrderIcon kind={kind}/>{actions[kind]}</button>)}</div>
   {option&&needs&&<fieldset><legend>{th?'เลือกหมายเลขที่นั่ง':'Choose a numbered seat'}</legend><div className="virus-targets">{option.targets.map(({seat,index})=><button type="button" key={seat} aria-pressed={index===target} disabled={!active}
    aria-label={'Seat '+(index+1)+': '+name(seat)} onClick={()=>setTarget(index)}><b>{index+1}</b> {name(seat)}</button>)}</div></fieldset>}
   <button type="button" className="primary" disabled={!canSend} onClick={lock}><LocalizedText source="Seal order"/></button>
  </div>}
  {mine.order&&<p className="virus-status" role="status">{th?'ยืนยันแล้ว · '+actions[mine.order.kind]+' · รอผู้เล่นอื่น':'Sealed: '+actions[mine.order.kind]+'. Waiting for the table.'}</p>}
  {!mine.options.length&&!mine.order&&<p className="virus-status" role="status">{t.board.find(r=>r.id===you)?.exit?(th?'ออกจากเกมแล้ว ชมต่อได้':'Your seat retired. Watch the rest of the match.'):(th?'กำลังสรุปผล':'The council is resolving orders.')}</p>}
  {(mine.check||mine.leads.length>0)&&<div className="virus-findings" aria-label={_actionText("Private findings")}><h4><LocalizedText source="Private findings"/></h4>
   {mine.check&&<p><LocalizedText source="Round"/> {mine.check.round} · {th?'ผลตรวจ':'Status check:'} <b>{mine.check.marked?(th?'มีตรา':'Marked'):(th?'ปลอดภัย':'Clear')}</b></p>}
   {mine.leads.slice().reverse().map(({seat,role,round})=><p key={round}><LocalizedText source="Round"/> {round} · {name(seat)}: <b>{th?roleTH[role][0]:virusRoleNames[role]}</b></p>)}</div>}
 </section>
}
