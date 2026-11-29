import {LocalizedText} from './i18n'
import {useId,useState} from 'react'
import {MatchCountdown} from './match-countdown'
import {monsterNames,monsterRules,type MonsterAction,type MonsterCard,type MonsterView,type Weapon} from './halloween-monster'
import './halloween-monster.css'

const bodies=[
 'M16 52c-3-10 2-18 10-22l-6-13c9 1 16 7 17 11l8 0c2-7 9-11 17-11l-6 13c8 4 14 11 10 22-3 8-13 12-25 12S19 60 16 52Z',
 'M16 47c0-12 10-20 20-19l4-10 9 2-4 7c11-2 23 7 23 20s-12 18-26 18-26-6-26-18Z',
 'M17 52c3-13 9-20 25-22 4-5 11-10 14-17 4 5 3 10 1 14 8 2 13 8 12 18-2 13-16 19-27 19-19 0-28 2-25-12Z',
 'M11 29c9 0 17 4 25 12l5-10 7 3 7-3 6 10c7-8 15-12 24-12l-5 21-16-3-4 13H37l-6-13-16 3Z',
 'M24 55c10-6 5-20 21-27 13 6 12 19 21 27l-3 8H27Zm19-27v-8h6v8',
 'M20 57v-25l13 4 10-24 9 24 14-4v25l-14 9H33Z',
]
const tones=['#dc9570','#e2a755','#a3b88e','#b594bb','#d9b67d','#92b4a1']
function Beast({card}:{card:MonsterCard}){
 const i=card.kind%6
 return <svg viewBox="0 0 96 76" width="96" height="76" aria-hidden="true">
  <path d="M48 4 77 13 91 34 87 54 68 71H28L9 54 5 34l14-21Z" fill="none" stroke={tones[i]} strokeOpacity=".4"/>
  <path d={bodies[i]} transform="translate(2 0)" fill={tones[i]} fillOpacity=".25" stroke={tones[i]} strokeWidth="1.6" strokeLinejoin="round"/>
  {i===2?<><path d="M30 47q14-16 28 0-14 12-28 0Z" fill={tones[i]}/><circle cx="44" cy="46" r="4" fill="#25242e"/></>:<path d="m34 44 5 3-5 3-4-3Zm20 0 5 3-5 3-4-3Z" fill={tones[i]}/>}
  <path d="m36 56 8 3 8-3M12 57l-4 3m77-4 4 3M19 13l4 5m54-5-4 5" stroke={tones[i]} fill="none"/>
 </svg>
}
const title={alliance:'Register your alliance',offers:'Offer an allied gift',accept:'Review gifts',attack:'Seal an attack',review:'Battle report',done:'Final standings'}
const score=(n:number)=>Number.isInteger(n)?String(n):n.toFixed(1)
function MonsterDecisions({v,name,active,host,submit}:{v:MonsterView;name:(id:string)=>string;active:boolean;host:boolean;submit:(a:MonsterAction)=>void}){
 const m=v.mine
 const [invite,setInvite]=useState<string[]>([]),[giftTo,setGiftTo]=useState(''),[gift,setGift]=useState('1')
 const [accepted,setAccepted]=useState<string[]>([]),[lane,setLane]=useState<number|null>(null),[weapon,setWeapon]=useState<Weapon>('dagger')
 const toggle=(id:string,list:string[])=>list.includes(id)?list.filter(t=>t!==id):[...list,id]
 const targetId=useId(),amountId=useId()
 const locked=v.phase==='attack'&&!!m?.strike
 return <div className="monster-arena">
  <div className="monster-field">
   <div className="monster-lanes" role="group" aria-label="Monster lanes">
    {v.lanes.map((card,i)=>card?<button type="button" key={i} data-monster-lane={i} aria-pressed={v.phase==='attack'&&lane===i} disabled={!active||v.phase!=='attack'||locked||!m} onClick={()=>setLane(i)}>
     <span className="monster-tag">Lane {i+1}</span><Beast card={card}/><strong>{monsterNames[card.kind]}</strong>
     <span className="monster-health">HP {card.hp} / {card.max}</span><span className="monster-gold">+{card.max} VP{card.loot?' · Moonblade':''}</span>
     <span className="monster-bar" aria-hidden="true"><i style={{width:card.hp/card.max*100+'%'}}/></span>
    </button>:<div className="monster-empty" key={i} data-empty>Lane {i+1} · Empty</div>)}
   </div>
   <div className="monster-points" role="group" aria-label="Current points">{v.roster.map(r=><span key={r.id} data-me={r.id===m?.id}>{name(r.id)} <b>{r.points} VP</b></span>)}</div>
   {v.order.length>0&&<details className="monster-order"><summary>Attack priority</summary><ol>{v.order.map(id=><li key={id}>{name(id)}</li>)}</ol></details>}
  </div>
  <div className="monster-controls">
   <h3>{title[v.phase]}</h3>
   {m&&<p className="monster-supply">Your supply <strong>{m.points} VP</strong> · <strong>{m.blades} Moonblade{m.blades===1?'':'s'}</strong></p>}
   {v.alliance&&v.alliance.length>1&&<p className="monster-supply">Allies: {v.alliance.filter(id=>id!==m?.id).map(name).join(', ')}</p>}
   {v.phase==='alliance'&&m&&<>
    <p>Pick up to two allies. A team forms only if everyone picks the same group. Your choice is private until settlement.</p>
    {!m.proposal?<><div className="monster-people">{v.roster.filter(s=>s.id!==m.id).map(s=><button type="button" key={s.id} disabled={!active||invite.length===2&&!invite.includes(s.id)}
     aria-pressed={invite.includes(s.id)} onClick={()=>setInvite(prev=>toggle(s.id,prev))}>{name(s.id)}</button>)}</div>
     <button type="button" className="monster-primary" disabled={!active} onClick={()=>submit({kind:'alliance',others:invite})}>Lock alliance</button>
    </>:<p role="status">{m.proposal.length===1?'Playing solo.':'Alliance request sealed.'} Waiting for the table.</p>}
   </>}
   {v.phase==='offers'&&m&&((v.alliance?.length??0)>1?!m.offer?<>
    <label htmlFor={targetId}><LocalizedText source="Teammate"/></label><select id={targetId} value={giftTo} onChange={event=>setGiftTo(event.target.value)} disabled={!active}>
     <option value="">Choose ally</option>{v.alliance!.filter(id=>id!==m.id).map(id=><option value={id} key={id}>{name(id)}</option>)}
    </select>
    <label htmlFor={amountId}>Victory points to offer</label><input id={amountId} type="number" min={1} max={m.points-1} value={gift} onChange={event=>setGift(event.target.value)} disabled={!active}/>
    <div className="monster-actions">
     <button type="button" disabled={!active} onClick={()=>submit({kind:'offer',to:null,points:0})}>Pass gift</button>
     <button type="button" className="monster-primary" disabled={!active||!giftTo||!/^[1-9]\d*$/.test(gift)||Number(gift)>=m.points} onClick={()=>submit({kind:'offer',to:giftTo,points:Number(gift)})}>Offer points</button>
    </div>
   </>:<p role="status">Gift decision sealed.</p>:<p>Alliances are preparing gifts. No gifts needed from a solo seat.</p>)}
   {v.phase==='accept'&&m&&<>
    {v.incoming.length&&!m.accepted?<><p>Choose the gifts to accept. Leave an offer unchecked to decline it.</p>
     <div className="monster-people">{v.incoming.map(g=><button type="button" key={g.from} disabled={!active} aria-pressed={accepted.includes(g.from)} onClick={()=>setAccepted(ids=>toggle(g.from,ids))}>{name(g.from)} · +{g.points} VP</button>)}</div>
     <button className="monster-primary" type="button" disabled={!active} onClick={()=>submit({kind:'accept',from:accepted})}>Confirm gifts</button>
    </>:<p role="status">{m.accepted?'Gift decisions sealed.':'No incoming gifts.'} Waiting for settlement.</p>}
   </>}
   {v.phase==='attack'&&m&&(!locked?<>
    <p>Select one lane and card. The card follows the lane, even if an earlier hunter clears its monster.</p>
    <div className="monster-weapons" role="group" aria-label="Weapon cards">
     <button type="button" disabled={!active} aria-pressed={weapon==='dagger'} onClick={()=>setWeapon('dagger')}>Dagger <small>1 · Reusable</small></button>
     <button type="button" disabled={!active||m.blades<1} aria-pressed={weapon==='blade'} onClick={()=>setWeapon('blade')}>Moonblade <small>3 · Single use</small></button>
    </div>
    <button className="monster-primary" type="button" disabled={!active||lane===null} onClick={()=>{if(lane!==null)submit({kind:'strike',lane,weapon})}}>Seal attack</button>
   </>:<p role="status">Attack sealed. Your lane and card stay private while the table locks.</p>)}
   {v.phase==='review'&&<>
    {!v.finals.length?<p>No finishing hits this round.</p>:<ol className="monster-report">{v.finals.map(r=><li key={r.target.id}><b>{name(r.seat)} · +{r.points} VP</b>
     <span>Lane {r.lane+1}: {monsterNames[r.target.kind]} cleared.</span>
     <small>{r.replacement?monsterNames[r.replacement.kind]+' arrived.':'Lane emptied.'}{r.loot?' Moonblade earned.':''}</small>
    </li>)}</ol>}
    {m?.move&&<p>Your report: {m.move.outcome==='empty'?'Lane emptied before your turn.':m.move.damage+' damage in lane '+(m.move.lane+1)+'.'}</p>}
    {host&&<button className="monster-primary" type="button" disabled={!active} onClick={()=>submit({kind:'advance'})}>Continue match</button>}
   </>}
   {v.phase==='done'&&v.results&&<div role="group" aria-label="Final monster standings"><p>Allies share the exact average of their victory points.</p><ol className="monster-results">
    {v.results.map(r=><li key={r.seat}><b>#{r.rank} {name(r.seat)}</b><span>{score(r.score)} VP{r.groupSize>1?' · Alliance average':''}</span></li>)}
   </ol></div>}
  </div>
 </div>
}

export function HalloweenMonsterBoard({view,name,active,host,preview,hostNow,receivedAt,submit}:{view:MonsterView;name:(id:string)=>string;active:boolean;host:boolean;preview?:boolean;hostNow:number;receivedAt?:number;submit:(a:MonsterAction)=>void}){
 const id=useId()
 return <section className="monster-table" aria-labelledby={id} data-monster-phase={view.phase}>
  <header className="monster-head"><div><p className="monster-kicker">Fan rules <span aria-hidden="true">◆</span> All Hallows table</p><h2 id={id}>Halloween Monster battlefield</h2></div>
   {!preview&&view.deadline!==null&&<MatchCountdown deadline={view.deadline} hostNow={hostNow} receivedAt={receivedAt} active={active}/>}</header>
  <div className="monster-round"><span><LocalizedText source="Round"/> <b>{view.round} / {monsterRules.rounds}</b></span><span>Reserve <b>{view.reserveCount}</b></span><span>{title[view.phase]}</span></div>
  <MonsterDecisions key={view.step} v={view} name={name} active={active&&!preview} host={host&&!preview} submit={submit}/>
 </section>
}
