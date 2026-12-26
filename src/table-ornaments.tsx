import {useI18n} from './i18n'

export function CoverDial(){
 return <svg className="table-dial" viewBox="-110 -110 220 220" aria-hidden="true" fill="none" stroke="currentColor">
  <circle r="96"/><circle r="91" strokeDasharray="1 4"/><circle r="80"/>
  {Array.from({length:12},(_,i)=><g key={i} transform={'rotate('+i*30+')'}>
   <path d="M0 -105 4 -96 0 -88 -4 -96Z" fill={i%3?'none':'currentColor'}/>
   <path d="M0 -86v14M-20 -77Q-5 -73 0 -56Q5 -73 20 -77"/>
  </g>)}
  <path d="M0 -80 69 40H-69ZM0 80 69 -40H-69Z"/>
 </svg>
}

export function GoalToggle({show,toggle}:{show:boolean;toggle:()=>void}){
 const {locale}=useI18n()
 const label={en:'Game objectives',th:'เป้าหมายของเกม',ja:'ゲームの目標',ko:'게임 목표',zh:'游戏目标'}[locale]
 return <button type="button" className="shelf-toggle" title={label} aria-label={label} aria-pressed={show} onClick={toggle}>
  <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" fill="none" aria-hidden="true">
   {show?<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>:<path d="M3 4h5v5H3zM3 15h5v5H3zM12 5h9M12 9h6M12 16h9M12 20h6"/>}
  </svg>
 </button>
}
