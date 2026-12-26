import {useEffect,useLayoutEffect,useRef} from 'react'
import {gsap} from 'gsap'

// Only animate illustrations and non-interactive layers. A moving hit box is
// especially frustrating on a timed board, or when tapping two cells quickly.
export function useTableMotion(disabled:boolean,scene:string|undefined,identity?:string){
 useEffect(()=>{
  if(disabled)return
  const media=gsap.matchMedia()
  media.add('(prefers-reduced-motion: no-preference)',()=>{
   const main=document.querySelector('main')
   if(!main)return
   const cover=main.querySelector('.party-cover .game-art')
   const seal=main.querySelector('.match-seal')
   const dial=main.querySelector('.table-dial')
   if(cover)gsap.from(cover,{scale:1.07,duration:.82,ease:'power3.out',clearProps:'transform'})
   if(dial)gsap.from(dial,{rotation:-34,duration:1.05,ease:'power3.out',transformOrigin:'50% 50%',clearProps:'transform,transformOrigin'})
   if(seal)gsap.from(seal,{scale:.55,rotation:-15,duration:.46,ease:'back.out(1.6)',clearProps:'transform'})
   const figures=main.querySelectorAll('.match-seat-character')
   if(figures.length)gsap.from(figures,{y:5,opacity:.55,stagger:.016,duration:.24,clearProps:'transform,opacity'})
   // Reuse one effect even during rapid taps. Never read a private card or
   // infer whether an answer was correct from the animation.
   const burst=document.createElement('div')
   burst.className='table-flash'
   burst.setAttribute('aria-hidden','true')
   for(let i=0;i<6;i++)burst.append(document.createElement('i'))
   const rays=Array.from(burst.children)
   const pulse=gsap.timeline({paused:true})
    .fromTo(burst,{scale:.45,opacity:.95},{scale:1,opacity:0,duration:.42,ease:'power2.out'})
    .fromTo(rays,{x:0,y:0},{x:i=>Math.cos(i*Math.PI/3)*26,y:i=>Math.sin(i*Math.PI/3)*26,duration:.35},0)
   function play(event:MouseEvent){
    const button=event.target instanceof Element?event.target.closest('button'):null
    if(!button||button.disabled||button.getAttribute('aria-disabled')==='true'||!button.closest('[data-rendered-table],.party-pick-actions,.game-card-actions,.start-here-picks'))return
    const rect=button.getBoundingClientRect()
    if(!rect.width||!rect.height)return
    const x=event.detail?event.clientX:rect.left+rect.width/2
    const y=event.detail?event.clientY:rect.top+rect.height/2
    if(!burst.isConnected)document.body.append(burst)
    burst.style.left=x+'px'
    burst.style.top=y+'px'
    pulse.restart()
   }
   main.addEventListener('click',play,true)
   return ()=>{main.removeEventListener('click',play,true);burst.remove()}
  })
  return ()=>media.revert()
 },[disabled,scene,identity])
}

export function useLessonMotion(reader:React.RefObject<HTMLElement|null>,page:number,disabled:boolean){
 useEffect(()=>{
  if(disabled||!reader.current)return
  const media=gsap.matchMedia()
  media.add('(prefers-reduced-motion: no-preference)',()=>{
   const scene=reader.current?.querySelector('.brief-scene-object')
   if(scene)gsap.from(scene,{opacity:.58,y:6,duration:.28,ease:'power2.out',clearProps:'opacity,transform'})
  })
  return ()=>media.revert()
 },[reader,page,disabled])
}

// Read the two square positions after layout. Rotating the device, changing
// board size and undoing a jump all use the same on-screen coordinates.
export function useKnightJump(cells:React.RefObject<Array<HTMLButtonElement|null>>,current:number){
 const previous=useRef(current)
 useLayoutEffect(()=>{
  const origin=cells.current[previous.current],target=cells.current[current]
  previous.current=current
  const horse=target?.querySelector('.knight-carving')
  if(!origin||!target||!horse||origin===target||document.documentElement.dataset.gameMotion==='off')return
  const media=gsap.matchMedia()
  media.add('(prefers-reduced-motion: no-preference)',()=>{
   const a=origin.getBoundingClientRect(),b=target.getBoundingClientRect()
   const dx=a.left-b.left,dy=a.top-b.top
   gsap.timeline()
    .set(horse,{x:dx,y:dy,transformOrigin:'50% 80%'})
    .to(horse,{x:dx*.5,y:dy*.5-b.height*.45,scale:1.17,rotation:dx>0?-7:7,duration:.13,ease:'power1.out'})
    .to(horse,{x:0,y:0,scale:1,rotation:0,duration:.16,ease:'power1.in',clearProps:'transform,transformOrigin'})
  })
  return ()=>media.revert()
 },[cells,current])
}
