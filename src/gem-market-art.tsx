import {gemMarketDeck} from './gem-market'

export function gemCardLabel(id:number){const c=gemMarketDeck[id];return (c.kind==='bomb'?'Bomb':c.kind[0].toUpperCase()+c.kind.slice(1))+' '+String(c.value).replace('-','−')}
export function GemStone({kind}:{kind:'diamond'|'gold'|'silver'|'bronze'|'bomb'|'sealed'}){
 return <svg aria-hidden="true" viewBox="0 0 52 46" className="gem-stone" data-stone={kind}>
  {kind==='diamond'?<><path d="M5 16 15 6h22l10 10-21 24z"/><path d="m5 16 15 0-5-10m22 0-5 10h15M20 16l6 24 6-24M20 16l6-10 6 10z"/></>:
   kind==='gold'?<><path d="M7 33 17 10h21l9 23-8 6H13z"/><path d="M12 29h30m-29 10 3-10 5-15h13l5 15v10m-19-18h15"/></>:
   kind==='silver'?<><ellipse cx="26" cy="23" rx="18" ry="16"/><ellipse cx="26" cy="23" rx="12" ry="11"/><path d="m26 15 4 8-4 8-4-8zM8 23h4m28 0h4"/></>:
   kind==='bronze'?<><path d="m13 8 14-4 13 7 5 12-5 13-14 6-14-7-6-12z"/><path d="m13 8 8 8-4 13-5 6m9-19 12-2 7-3m-7 3 5 13 2 9m-2-9-13 7-8-5m8 5 1 8"/></>:
   kind==='bomb'?<><circle cx="25" cy="26" r="13"/><path d="m21 14 2-6h6l2 5m-4-5 6-5 5 3 4-4M20 25l5 5 5-7"/></>:
   <><path d="M26 5 44 23 26 41 8 23z"/><path d="M26 12 37 23 26 34 15 23zM26 18l5 5-5 5-5-5zm-22 5h4m36 0h4M26 1v4m0 36v4"/></>}
 </svg>
}
export function GemCard({id,known=false}:{id:number|null;known?:boolean}){
 const c=id===null?null:gemMarketDeck[id]
 return <span className="gem-card" data-face={c?.kind??'sealed'} data-known={known||undefined} role="img" aria-label={c?gemCardLabel(id!)+(known?' (tracked)':''):'Face-down card'}>
  <GemStone kind={c?.kind??'sealed'}/><b>{c?String(c.value).replace('-','−'):'✦'}</b>
 </span>
}
