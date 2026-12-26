import {useId} from 'react'
import type {VirusAction,VirusRole} from './virus-game'

const masks:Record<VirusRole,[string,string,string,string]>={
 citizen:['#418778','#133b39','#fece89','M35 35 41 28 47 35 41 41Z'],
 researcher:['#658eaf','#162b49','#a7f0f7','M38 28h6m-5 0v5l-4 6h12l-4-6v-5'],
 reporter:['#a9674c','#491f23','#ffdb86','M33 35q8-10 16 0-8 9-16 0Z M39 35a2 2 0 1 0 4 0 2 2 0 1 0-4 0'],
 marshal:['#626993','#24203c','#ffdf90','M41 27l3 5 5 1-4 4 1 5-5-2-5 2 1-5-4-4 5-1Z'],
 wildcard:['#a96991','#481d43','#ffe298','M34 31l3 8h8l3-8-4 4-3-6-3 6Z'],
 saboteur:['#b45248','#431c28','#ffb166','M35 30l12 10m-12 0 12-10'],
}

export function CouncilPortrait({role}:{role:VirusRole}){
 const id=useId()
 const [bright,dark,trim,sign]=masks[role]
 return <svg viewBox="0 0 82 98" className="council-portrait" aria-hidden="true" fill="none">
  <defs>
   <linearGradient id={id+'cloak'} x1="0" y1="0" x2=".85" y2=".45"><stop stopColor={bright}/><stop offset="1" stopColor={dark}/></linearGradient>
   <linearGradient id={id+'face'} x1="0" y1="0" x2="1" y2=".9"><stop stopColor="#fff0c0"/><stop offset=".55" stopColor="#d4a46d"/><stop offset="1" stopColor="#8e5d40"/></linearGradient>
  </defs>
  <path d="M3 90V40a38 38 0 0 1 76 0v50l-38 6Z" fill={dark} stroke={trim}/>
  <circle cx="41" cy="43" r="33" stroke={trim} strokeDasharray="1 3"/>
  <path d="M41 6v8M9 44h7m51 0h6M17 21l5 5m43-5-5 5" stroke={trim}/>
  <path d="M7 89q0-16 13-24l-5-8q0-33 26-44 26 11 26 44l-5 8q13 8 13 24l-34 6Z" fill={'url(#'+id+'cloak)'} stroke={trim}/>
  <path d="M19 59q2-27 22-36 20 9 22 36L41 78Z" fill="#141920" stroke={trim}/>
  <path d="M22 43q5-12 19-15 14 3 19 15l-4 15-15 11-15-11Z" fill={'url(#'+id+'face)'}/>
  <path d="M41 40 37 54l5 1-1-8M24 43q10 0 14 8-10-1-14-8m34 0q-10 0-14 8 10-1 14-8" fill={dark}/>
  <path d="M27 53l5 6 6 2m17-8-5 6-6 2" stroke="#83432e"/>
  <path d={sign} stroke={dark} strokeWidth="1.6" strokeLinejoin="round"/>
  <path d="M20 65 41 78 62 65M11 80l30 8 30-8M24 71 13 84m45-13 11 13" stroke={trim}/>
  <path d="M41 72l7 9-7 10-7-10Z" fill={trim}/><path d="M41 76l4 5-4 6-4-6Z" fill={bright}/>
 </svg>
}
const orders:Record<VirusAction['kind'],string>={
 pass:'M4 5l9 7-9 7zM14 5l7 7-7 7z',scan:'M4 8V4h4m8 0h4v4m0 8v4h-4m-8 0H4v-4M2 12h20m-13-3 3-3 3 3m-6 6 3 3 3-3',
 assist:'M4 12h5v-5h6v5h5v5h-5v5H9v-5H4zM4 4h16',start:'M12 22 5 12a8 8 0 1 1 14 0ZM9 9a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
 eject:'M12 3H4v18h8m-2-9h12m-5-5 5 5-5 5',study:'M8 3h8m-6 0v7l-6 10h16l-6-10V3M8 15h8',
 inspect:'M2 12Q12-3 22 12 12 27 2 12ZM9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
 shield:'M12 2 3 6q0 12 9 16 9-4 9-16ZM8 11l3 3 5-5',
}
export function OrderIcon({kind}:{kind:VirusAction['kind']}){
 return <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" fill="none" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round"><path d={orders[kind]}/></svg>
}
