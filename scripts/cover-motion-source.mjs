const SVG_NS='http://www.w3.org/2000/svg'
const animationTags=['animate','animateTransform','animateMotion']
const coverCycle=2.2

export function activateArtwork(contents){
 const parsed=new DOMParser().parseFromString(contents,'image/svg+xml')
 const svg=parsed.documentElement
 if(svg.namespaceURI!==SVG_NS||svg.localName!=='svg')return
 let activated=false
 for(const tag of animationTags){
  for(const cue of svg.getElementsByTagNameNS(SVG_NS,tag)){
   const at=cue.getAttribute('data-cover-at')
   const duration=cue.getAttribute('dur')
   const times=cue.getAttribute('keyTimes')?.split(';').map(Number)
   const valueAttr=tag==='animateMotion'?'keyPoints':'values'
   const values=cue.getAttribute(valueAttr)?.split(';')
   if(!at||!/^0\.\d{1,3}s$/.test(at)||cue.getAttribute('begin')!=='indefinite'||
    !duration||!/^\d+(?:\.\d+)?s$/.test(duration)||!times||!values||
    values.length!==times.length||times[0]!==0||times.at(-1)!==1||
    !times.every((time,i)=>Number.isFinite(time)&&time>=0&&time<=1&&(i===0||time>times[i-1])))continue
   const original=Number.parseFloat(duration)
   if(original<=0||original>=coverCycle)continue
   // Preserve all authored movements and their staggered starts. Extend each
   // layer's final still pose so native SMIL can repeat them on one shared beat.
   cue.setAttribute('keyTimes',[...times.map(time=>(time*original/coverCycle).toFixed(6)),'1'].join(';'))
   cue.setAttribute(valueAttr,[...values,values.at(-1)].join(';'))
   if(cue.getAttribute('calcMode')==='spline'){
    const splines=cue.getAttribute('keySplines')
    if(splines)cue.setAttribute('keySplines',splines+';0 0 1 1')
   }
   cue.setAttribute('begin',at)
   cue.setAttribute('dur',coverCycle+'s')
   cue.setAttribute('repeatCount','indefinite')
   activated=true
  }
 }
 // Assigned to an <img>, never imported into the app document or run as markup.
 if(activated)return new XMLSerializer().serializeToString(svg)
}
