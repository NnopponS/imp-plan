import {useLayoutEffect,type RefObject} from 'react'

export function useBoardFit(element:RefObject<HTMLElement|null>,enabled:boolean,minSize:number,position?:RefObject<HTMLElement|null>){
 // Measure only while this board is actively played. Use the document top, not the
 // scrolled rectangle, so opening rules or panning never changes the fit size.
 useLayoutEffect(()=>{
  const root=element.current,windowEl=position?.current??root
  const room=root?.closest('.room[data-live-match]:not([data-sample-table])')
  if(!enabled||!root||!windowEl||!room)return
  const screen=window.visualViewport
  let last=0
  let pending=0
  const measure=()=>{
   const available=(screen&&screen.scale===1?screen.height:document.documentElement.clientHeight)
   const inset=windowEl.getBoundingClientRect().top+window.scrollY
   // At 15 columns 220px still shows the full position; zoom and coordinate
   // entry stay available for larger targets. Truly short screens can scroll
   // rather than silently shrinking the board below a usable size.
   const fit=Math.max(minSize,Math.floor(available-inset-10))
   if(fit!==last){last=fit;root.style.setProperty('--live-board-fit',fit+'px')}
  }
  const queue=()=>{
   cancelAnimationFrame(pending)
   pending=requestAnimationFrame(measure)
  }
  const sizes=new ResizeObserver(queue)
  sizes.observe(room)
  if(position&&root.firstElementChild)sizes.observe(root.firstElementChild)
  const mast=document.querySelector('.playing-bar')
  if(mast)sizes.observe(mast)
  screen?.addEventListener('resize',queue)
  window.addEventListener('resize',queue)
  measure()
  return ()=>{
   sizes.disconnect()
   cancelAnimationFrame(pending)
   screen?.removeEventListener('resize',queue)
   window.removeEventListener('resize',queue)
   root.style.removeProperty('--live-board-fit')
  }
 },[element,enabled,minSize,position])
}
