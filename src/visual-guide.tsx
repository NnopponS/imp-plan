import {useEffect,useRef} from 'react'
import {gsap} from 'gsap'
import {gameGoal} from './game-goals'
import {useI18n} from './i18n'
import type {Game} from './engine'
import {GuideArt} from './guide-art'
import guides from './play-guides.openui'
import './visual-guide.css'

type Variant='episode'|'hold'|'practice'
export function VisualGuide({game,variant,live=false,motionOff}:{game:Game;variant?:Variant;live?:boolean;motionOff?:boolean}){
 const {locale,t}=useI18n()
 const frames=guides[variant==='practice'?game:variant??game]
 const row=useRef<HTMLOListElement>(null)
 useEffect(()=>{
  if(!row.current||motionOff)return
  const media=gsap.matchMedia()
  const items=row.current.querySelectorAll('.guide-object')
  media.add('(prefers-reduced-motion: no-preference)',()=>{
   gsap.from(items,{y:4,scale:.83,rotation:-8,stagger:.16,duration:.42,ease:'back.out(2)',clearProps:'transform'})
  })
  return ()=>media.revert()
 },[game,variant,motionOff])
 return <div className="visual-guide" data-quick-guide={game} id={live?'table-quick-guide':undefined}>
  <ol ref={row} aria-label={t('How to play')}>
   {frames.map(({icon,en,th},i)=><li key={i}>
    <span className="guide-object" data-piece={icon}><GuideArt icon={icon}/></span>
    {locale==='th'?th:locale==='en'?en:null}
   </li>)}
  </ol>
  <p className="table-goal">{gameGoal(game,locale,variant)}</p>
 </div>
}
