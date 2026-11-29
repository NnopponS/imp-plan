// Keep a bounded set of native decoders. On constrained devices the two
// covers nearest the viewport centre animate; other covers keep their art.
type Slot={element:HTMLElement;eligible:boolean;selected:boolean;change:(selected:boolean)=>void}
const slots=new Set<Slot>()
let frame=0

function previewLimit(){
 const {hardwareConcurrency:cores,deviceMemory:memory}=navigator as Navigator&{deviceMemory?:number}
 return cores>0&&cores<=4||memory!==undefined&&memory<=2?2:8
}
function recalculate(){
 frame=0
 const centre=window.innerHeight/2
 const candidates:Array<{slot:Slot;distance:number}>=[]
 for(const slot of slots){
  if(!slot.eligible)continue
  const box=slot.element.getBoundingClientRect()
  const visible=Math.min(box.bottom,window.innerHeight)-Math.max(box.top,0)
  if(box.height>0&&visible>=box.height/2)
   candidates.push({slot,distance:Math.abs(box.top+box.height/2-centre)})
 }
 candidates.sort((a,b)=>a.distance-b.distance)
 const selected=new Set(candidates.slice(0,previewLimit()).map(({slot})=>slot))
 // Shut down the old decoders before activating the new set.
 for(const slot of slots)if(slot.selected&&!selected.has(slot)){slot.selected=false;slot.change(false)}
 for(const slot of selected)if(!slot.selected){slot.selected=true;slot.change(true)}
}
function schedule(){
 if(!frame)frame=window.requestAnimationFrame(recalculate)
}
export function watchCoverBudget(element:HTMLElement,change:Slot['change']){
 const slot:Slot={element,change,eligible:false,selected:false}
 if(!slots.size){
  window.addEventListener('scroll',schedule,{passive:true,capture:true})
  window.addEventListener('resize',schedule,{passive:true})
 }
 slots.add(slot)
 return {
  update(eligible:boolean){
   if(eligible===slot.eligible)return
   slot.eligible=eligible
   if(!eligible&&slot.selected){slot.selected=false;slot.change(false)}
   schedule()
  },
  release(){
   slots.delete(slot)
   if(slots.size)schedule()
   else{
    window.cancelAnimationFrame(frame);frame=0
    window.removeEventListener('scroll',schedule,true)
    window.removeEventListener('resize',schedule)
   }
  },
 }
}
