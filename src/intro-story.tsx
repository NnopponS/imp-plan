import {useId} from 'react'
import {PlayerFigure} from './player-wardrobe'
import {useI18n} from './i18n'
import {introStoryCopy,introUiCopy,type StoryScene,type StorySpeaker} from './intro-story-copy'
import './intro-story.css'

export const storyLength=30000
export const storyBeats=[
 {at:0,id:'gather',speaker:'keeper'},
 {at:5500,id:'blind',speaker:'ash'},
 {at:9800,id:'reveal',speaker:'keeper'},
 {at:13500,id:'auction',speaker:'rook'},
 {at:19000,id:'exchange',speaker:'rook'},
 {at:23300,id:'truce',speaker:'rook'},
 {at:27700,id:'seal',speaker:'keeper'},
] as const satisfies readonly {at:number;id:StoryScene;speaker:StorySpeaker}[]

type RivalName='ash'|'rook'
const colors={ash:'#a34f41',rook:'#466e68'} as const
const iron='#211918'

function Imp({who,x,y,scale=1,mirror=false,number}:{who:RivalName;x:number;y:number;scale?:number;mirror?:boolean;number?:number}){
 const ash=who==='ash'
 const cloak=colors[who]
 return <g transform={`translate(${x} ${y}) scale(${mirror?-scale:scale} ${scale})`} data-story-rival={number===undefined?who:undefined} data-story-player={number}>
  <ellipse cy="73" rx="47" ry="9" fill="#110c0b" opacity=".69"/>
  <g className="intro-imp">
   <path d="M-26 45q-33 17-35-9-7 12-1 22 15 18 39-1" fill={cloak} stroke={iron} strokeWidth="3"/>
   <path d="m-62 37-12 2 10-17 6 13Z" fill="#bf8865" stroke={iron} strokeWidth="2"/>
   <path d="m-25 45-7 22-12 3q-6 2-3 8l27 1 11-25m12-3 7 27h32q4-6-4-8l-12-3-4-24" fill="#302320" stroke={iron} strokeWidth="3" strokeLinejoin="round"/>
   <path d="M-28-23q31-14 55 0l11 31-8 18-9-21 9 49q-35 12-68-1l11-47-12 25-11-9 14-35Z" fill={cloak} stroke={iron} strokeWidth="3"/>
   <path d="M-29-21 0 0l26-22M0 1l-2 55m-25-49-8 42m56-43 5 40M-24 37q11 4 16 0m18 0q7 2 15-4" stroke="#ffe4ab" strokeOpacity=".63" fill="none" strokeWidth="1.4"/>
   {ash?<path d="M-22-23 0-2l24-22-18 2-7 10-7-11Z" fill="#e0a85f" stroke="#573e29"/>:<path d="M-24-23q22 6 47-2l-13 16-20 2Z" fill="#c8ad75" stroke="#3c3540"/>}
   <path d="m-5 10 5-5 5 5-5 5Z" fill="#ffda9b"/>
   <g className="intro-imp-face">
    <path d={ash?'M-19-49q-18-8-18-31 15 11 24 22m30 2q11-14 20-24 2 20-13 33':'M-19-47q-22-9-17-31 6 12 18 12l7 10m29 10q21-10 17-30-9 11-20 12l-6 9'} fill="#bc9871" stroke={iron} strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M-19-43-39-48l11 16 10 1m37-12 18-7-9 17-10 3" fill={ash?'#bb775a':'#81a39a'} stroke={iron} strokeWidth="2.5"/>
    <path d="M-23-48q4-13 23-12 20 0 24 15l-4 15-9 11-15 3-15-11Z" fill={ash?'#ba7859':'#7f9e92'} stroke={iron} strokeWidth="2.7"/>
    {ash?<path d="M-22-45q8 2 13-11 3 12 12 3 7 8 18 6l-3-11-13-6-16 3Z" fill="#422520" stroke={iron} strokeWidth="1.5"/>:<path d="M-23-47q9 2 17-8 9 10 29 11l-7-14-15-6-17 6Z" fill="#2a3534" stroke={iron} strokeWidth="1.5"/>}
    <path d="m-16-41 10-2m12 1 11-1M-11-36h2m19 0h2M-2-35l-2 7 5 1m-8 4q8 4 14-1" fill="none" stroke={iron} strokeWidth="2" strokeLinecap="round"/>
    <path d="m-12-36 2-.2m20 .1h2" stroke="#ffe6a7" strokeWidth="1.6"/>
   </g>
   <g className="intro-imp-arm">
    <path d="M25-10q11-1 16 18l5 12 13-7 5 8-19 14q-7 2-10-6l-11-22" fill={cloak} stroke={iron} strokeWidth="2.5" strokeLinejoin="round"/>
    <path d="m55 16 8-6 9 3 3 5-6 6-6-1-4 1" fill={ash?'#bc805e':'#82a797'} stroke={iron} strokeWidth="1.7" strokeLinejoin="round"/>
    <path d="m35 20 8-3m-4 9 8-3" stroke="#f0cf97" strokeOpacity=".7"/>
   </g>
  </g>
 </g>
}

function KeyArt(){
 return <g fill="none" strokeLinecap="round" strokeLinejoin="round">
  <path d="M-18-1a10 10 0 1 0 13-9 10 10 0 0 0-13 9Zm19 0h23v10h-7V4h-5v5H6V-1" fill="#b87838" stroke="#291b17" strokeWidth="3"/>
  <path d="M-17-2a9 9 0 1 0 12-8m7 7h21" stroke="#ffe8a0" strokeWidth="2.2"/>
  <circle cx="-8" r="3.6" fill="#3a291c" stroke="#f1c876" strokeWidth="1.5"/>
 </g>
}
function GearArt(){
 return <g>
  <path d="m-6-21 12 0 2 6 5 3 7-1 5 10-5 5-1 6 4 5-7 9-6-2-6 2-3 6-11-2-1-7-5-4-7 0-4-11 6-4 1-6-4-6 7-8 6 2 5-2Z" fill="#a9764c" stroke="#342022" strokeWidth="2.4" transform="translate(0 -3) scale(.8)"/>
  <circle r="12.5" fill="#e1b27a" stroke="#795032" strokeWidth="2"/>
  <circle r="5.2" fill="#362828" stroke="#f8cb82" strokeWidth="1.4"/>
  <path d="M-8-8l3-3m12 2 3 4M8 8l-4 3m-11-2-4-4" fill="none" stroke="#f7d18c" strokeWidth="1.5" strokeLinecap="round"/>
 </g>
}
type PropOwner=RivalName|'gate'
function Talisman({kind,owner,x,y}:{kind:'key'|'gear';owner:PropOwner;x:number;y:number}){
 return <g data-story-prop={kind} data-story-owner={owner} transform={`translate(${x} ${y})`}>
  <g className="intro-talisman">
   <path d="m0-28 25 13 3 22-16 19H-12L-28 7l3-22Z" fill="#271d1a" stroke={owner==='gate'?'#f3c77d':colors[owner]} strokeWidth="2.4"/>
   <path d="m0-24 22 12 2 18-14 15h-20L-24 6l2-18Z" fill="none" stroke="#e9b875" strokeWidth=".8" opacity=".7"/>
   {kind==='key'?<KeyArt/>:<GearArt/>}
  </g>
 </g>
}

function City({id,lit=false}:{id:string;lit?:boolean}){
 const skyline='M0 329v-43l31-12v-37l19-18 18 18v55l18-7v-36l14-6v-35l20-10 17 12v67l27-8v-67l17-8v-19l22-18 21 16v28l15 12v-62l21-33 26 26v55l26-16v-67l18-10V99l24-28 22 30v56l19-11 20 8v53l30 15v-41l18-26 20 24v32l22-11v75l21 11v-49l20-12 19 12v-38l19-10v-25l17-22 23 23v58l32 10v-31l14-12 16 10v51l32 7v-38l24-10 19 15v22l23 7v62Z'
 return <g>
  <circle cx="381" cy="126" r="83" fill={lit?'#efb66a':'#b78a6c'} opacity=".13"/>
  <circle cx="381" cy="126" r="57" fill={lit?'#f0ad65':'#bb8b64'} opacity=".11"/>
  <path d="M0 275 125 158l36 28 80-67 47 52 57-99 50 81 63-61 52 72 59-42 48 51 70-29 73 68v213H0Z" fill="#433036" stroke="#835d55" strokeWidth="1.4" opacity=".66"/>
  <path d={skyline} fill={lit?'#633f32':'#312226'} stroke="#b08a72" strokeWidth="1.2" strokeLinejoin="round"/>
  <path d={skyline} fill={`url(#${id}-grain)`}/>
  {[[35,254],[109,229],[123,245],[180,195],[194,214],[253,174],[267,179],[334,151],[351,124],[405,176],[474,185],[484,200],[570,246],[611,202],[635,231],[717,257]].map(([x,y],i)=><path key={i} d={`M${x} ${y}v-9l3-5 3 5v9Z`} fill={lit?'#ffc989':'#aa8a75'} opacity={i%3===0?.76:.31}/>)}
  <g transform="translate(373 192)" className={lit?'intro-furnace-on':undefined}>
   <path d="M-41 19V-48l13-18h56l13 18v67Z" fill="#5b3930" stroke="#c28c5d" strokeWidth="2.1"/>
   <path d="M-33 20v-61l7-13h52l7 13v61Z" fill="none" stroke="#c28c5d" strokeWidth="1.2"/>
   <path d="M-16 19V-9c0-20 32-20 32 0v28Z" fill={lit?'#f2b363':'#17151a'} stroke="#bf8e62" strokeWidth="1.4"/>
   <path d="M-45 24h90m-82-64h74m-71-9h68m-49 62h30m-37-59v27m44-27v27" fill="none" stroke="#ddb178" strokeWidth="1.4" opacity=".69"/>
   {lit&&<path d="M0 15C-11 8-7-2-3-8q2 10 5 6 5-6 4-12 12 13 4 22Z" fill="#ffe6a0"/>}
  </g>
  <path d="M0 425V326l108-39 86 10 179-51 190 49 70-10 127 41v99Z" fill="#281e1e" stroke="#8a644d" strokeWidth="1.5"/>
  <path d="M0 339l113-42 82 9 178-51 187 49 70-10 130 44M38 403l335-145 320 145m-574 22 254-165 248 165m-460-2 211-157 219 158m-440-68 448 3m-478 28 510 1" fill="none" stroke="#d8aa74" strokeOpacity=".29" strokeWidth="1.2"/>
 </g>
}

function Court({id}:{id:string}){
 return <g>
  <path d="M26 420V223q2-162 179-162h350q177 0 179 162v197M56 420V226q3-136 152-136h345q148 0 151 136v194" fill="none" stroke="#aa7953" strokeOpacity=".7" strokeWidth="2"/>
  <path d="M89 420V243q0-127 122-127h336q124 0 124 127v177M15 290l365-137 365 136m-716 62 351-163 354 163m-717 53 363-164 363 165" fill="none" stroke="#c99868" strokeOpacity=".19"/>
  <rect width="760" height="425" fill={`url(#${id}-grain)`} opacity=".38"/>
  {[72,688].map(x=><g key={x} transform={`translate(${x} 201)`}>
    <path d="M-29 15h58l-13 8-8 43H-8l-8-43Z" fill="#87603c" stroke="#ceb07a" strokeWidth="1.5"/>
    <path d="M0 16q-19-10-1-31-4 12 2 14 8-9 4-22 20 28-5 39Z" fill="#f9bf75" stroke="#bd8051" strokeWidth="1.2"/>
    <path d="M-20 66h40m-44 6h48" stroke="#977354" strokeWidth="2"/>
  </g>)}
 </g>
}
const stones=[
 [5,7,'clay'],[5,6,'blue'],[6,7,'ivory'],[9,5,'clay'],[7,7,'olive'],
 [6,8,'olive'],[8,7,'blue'],[9,8,'ivory'],[9,7,'clay'],
] as const
const lid={clay:'#a65c4b',ivory:'#c7aa75',blue:'#648487',olive:'#81926d'}
function Gomoku({reveal,id}:{reveal:boolean;id:string}){
 const coords=(i:number)=>-147+i*21
 return <g transform="translate(380 228)" className="intro-game-prop">
  <path d="M-173-162h346v331l-16 16h-317l-14-16Z" fill="#452e24" stroke="#251c18" strokeWidth="3"/>
  <rect x="-165" y="-165" width="330" height="330" rx="7" fill={`url(#${id}-parchment)`} stroke="#e7ba7b" strokeWidth="2"/>
  <rect x="-160" y="-160" width="320" height="320" rx="4" fill={`url(#${id}-grain)`} stroke="#80583a" strokeWidth="1"/>
  {Array.from({length:15},(_,i)=><path key={i} d={`M-147 ${coords(i)}h294M${coords(i)} -147v294`} fill="none" stroke="#61402e" strokeWidth=".9"/>)}
  {[[3,3],[3,11],[7,7],[11,3],[11,11]].map(([x,y])=><circle key={x+':'+y} cx={coords(x)} cy={coords(y)} r="2.5" fill="#65402a"/>)}
  {reveal&&<path className="intro-win-line" d={`M${coords(5)-12} ${coords(7)}H${coords(9)+12}`} stroke="#ffeac4" strokeWidth="15" strokeLinecap="round"/>}
  {stones.map(([c,r,tone],index)=>{
   const ash=index%2===0
   return <g key={index} transform={`translate(${coords(c)} ${coords(r)})`} data-story-stone="" data-story-side={reveal?(ash?'ash':'rook'):undefined} data-story-winning={reveal&&ash?true:undefined}>
    <ellipse cy="2" rx="9.6" ry="8" fill="#5b3929" opacity=".64"/>
    <g className={reveal?'intro-disc-open':index===8?'intro-last-stone':undefined}>
     <ellipse rx="9" ry="7.6" fill={reveal?(ash?'#492c24':'#f3deb2'):lid[tone]} stroke={reveal&&ash?'#f0c170':'#56392a'} strokeWidth="1.2"/>
     <path d="M-5-2q3-4 8-1" stroke={reveal&&ash?'#ebc187':'#f8e3b0'} strokeWidth="1.3" strokeLinecap="round" opacity=".79"/>
     {!reveal&&<path d="m-2 1 2-2 2 2-2 2Z" fill="#f6d6a2" opacity=".76"/>}
    </g>
   </g>
  })}
 </g>
}
function Hourglass(){
 return <g transform="scale(1.0)" fill="none">
  <path d="M-42-72h84v9H-42Zm0 130h84v9H-42Z" fill="#976f49" stroke="#e3b482" strokeWidth="2"/>
  <path d="M-31-61c0 33 12 43 29 58-17 10-29 24-29 59h62c0-35-12-49-29-59 17-15 29-25 29-58Z" fill="#65716a55" stroke="#e6c291" strokeWidth="3"/>
  <path className="intro-clock-sand" d="M-26-43h52q-8 14-26 33-14-12-26-33ZM-25 53 0 27l25 26Z" fill="#e8b165"/>
  <path d="M0-11v40" stroke="#ffcf87" strokeWidth="1.4" strokeDasharray="2 4"/>
  <path d="M-41-58V55m82-113V55" stroke="#ad835a" strokeWidth="3"/>
 </g>
}
function Auction({reveal,locale,id}:{reveal:boolean;locale:keyof typeof introUiCopy;id:string}){
 const {actors,bank}=introUiCopy[locale]
 return <g transform="translate(380 219)" className="intro-game-prop">
  <path d="M-208 15h416l-30 92H-179Z" fill="#3e2924" stroke="#d3a172" strokeWidth="2.2"/>
  <path d="m-208 15 38-43h339l39 43-30 68h-357Z" fill={`url(#${id}-parchment)`} stroke="#dcad73" strokeWidth="2"/>
  <path d="M-173 76h346M-186 22h372" stroke="#855a3d" strokeWidth="1.1"/>
  <Hourglass/>
  {(['ash','rook'] as const).map((who,i)=><g key={who} transform={`translate(${i?116:-116} -8)`}>
   <path d="M-62-9h124v87h-124Z" fill="#52382b" stroke="#b68b62" strokeWidth="1.8"/>
   <path d="M-54-1h108v69H-54Z" fill={reveal?'#c09968':'#775748'} stroke="#d1a37a" strokeWidth="1.2"/>
   {reveal?<g className="intro-bid-face">
    <path d="m0 7 34 14-34 24-34-24Z" fill={i?'#e6bb77':'#bb9066'} stroke={colors[who]} strokeWidth="2.5"/>
    <text data-story-bid="" y="31" textAnchor="middle" fontSize="25" fontWeight="800" fill="#2c2119">{i?'13':'9'}</text>
   </g>:<g fill="none" stroke="#e1b58a" strokeWidth="1.6"><path d="M-45 13h90v27h-90Zl45 17 45-17"/><circle cy="30" r="7.5" fill={colors[who]}/><path d="m-3 29 3-3 3 3-3 3Z"/></g>}
   <text y="-16" textAnchor="middle" fontSize="16" fontWeight="700" fill="#f6d8a6">{actors[who]}</text>
   <text y="59" textAnchor="middle" fontSize="13" fontWeight="700" fill={reveal?'#35241e':'#f9ddba'}>
    {bank}{' · '}<tspan data-story-bank="">{reveal?(i?'47':'51'):'60'}</tspan>
   </text>
  </g>)}
 </g>
}
function Gate({open,id}:{open:boolean;id:string}){
 return <g transform="translate(380 235)" data-story-door={open?'open':'locked'}>
  <path d="M-144 146V-10c0-89 66-150 144-150S144-99 144-10v156Z" fill="#624136" stroke="#b88863" strokeWidth="2"/>
  <path d="M-124 144V-10c0-78 59-132 124-132S124-88 124-10v154Z" fill={open?`url(#${id}-dawn)`:'#211a1c'} stroke="#ca9767" strokeWidth="2"/>
  <path d="M-138 132V-8c0-84 63-141 138-141S138-92 138-8v140m-15-75 15-5m-15 28 15-3M-139 57l16 4m-16 19 16 4m-137-33 6-15m15-12 19-5m24-9 3 14m27-4-5 12m36-3-9 13m33 3-12 13" fill="none" stroke="#dab183" strokeOpacity=".62"/>
  {open&&<path className="intro-gate-light" d="M-43 136h86l86 53h-258Z" fill="#ffcb7b" opacity=".65"/>}
  <g className={open?'intro-gate-left':undefined}>
   <path d="M-116 137V-8q0-122 116-129v274Z" fill="#4d312b" stroke="#bd865d" strokeWidth="2"/>
   <path d="M-103 128V-7q0-101 90-116v251Zm14-3V-7q0-71 26-93v224m14 0v-234m17 233v-236" fill="none" stroke="#a57755" strokeWidth="1.2" opacity=".8"/>
   <path d="M-112 16-9 8m-101 86 101-7" stroke="#d1a274" opacity=".6" strokeWidth="4"/>
  </g>
  <g className={open?'intro-gate-right':undefined}>
   <path d="M116 137V-8q0-122-116-129v274Z" fill="#4d312b" stroke="#bd865d" strokeWidth="2"/>
   <path d="M103 128V-7q0-101-90-116v251ZM89 125V-7q0-71-26-93v224m-14 0v-234m-17 233v-236" fill="none" stroke="#a57755" strokeWidth="1.2" opacity=".8"/>
   <path d="M112 16 9 8m101 86L9 87" stroke="#d1a274" opacity=".6" strokeWidth="4"/>
  </g>
  {!open&&<g fill="#332421" stroke="#e3b078" strokeWidth="1.7"><circle cy="37" r="44"/><circle cy="37" r="37" fill="none" strokeDasharray="2 4"/><path d="M-8 24a8 8 0 0 1 16 0q0 5-5 7l4 13H-7l4-13q-5-2-5-7Z"/></g>}
 </g>
}

export function IntroStory({beat}:{beat:(typeof storyBeats)[number]}){
 const id=useId()
 const {locale}=useI18n()
 const caption=introStoryCopy[locale][beat.id]
 const {actors}=introUiCopy[locale]
 const gather=beat.id==='gather'
 const blind=beat.id==='blind'||beat.id==='reveal'
 const auction=beat.id==='auction'||beat.id==='exchange'
 const truce=beat.id==='truce'
 const open=beat.id==='seal'
 const city=gather||open
 return <div className="intro-story" data-act={beat.id}>
  <div className="intro-story-frame">
   <div className="intro-engraving">
    <svg viewBox="0 0 760 425" role="img" aria-label={caption.title} className="intro-stage">
     <defs>
      <radialGradient id={id+'-light'} cx=".50" cy=".48" r=".68"><stop stopColor={blind?'#775343':auction?'#4b685c':open?'#ae7549':'#775049'}/><stop offset=".59" stopColor="#352526"/><stop offset="1" stopColor="#18151a"/></radialGradient>
      <linearGradient id={id+'-parchment'} x2=".7" y2="1"><stop stopColor="#d9ac77"/><stop offset=".46" stopColor="#bd915c"/><stop offset="1" stopColor="#a57951"/></linearGradient>
      <radialGradient id={id+'-dawn'}><stop stopColor="#fff3c4"/><stop offset=".6" stopColor="#f5c886"/><stop offset="1" stopColor="#d98a58"/></radialGradient>
      <pattern id={id+'-grain'} width="9" height="9" patternUnits="userSpaceOnUse"><path d="M-1 1 1-1M0 9l9-9m-1 10 2-2m-6 0 4-4" stroke="#f5d497" strokeOpacity=".23" strokeWidth=".8"/><path d="M0 3l3-3m4 9 2-2" stroke="#21181b" strokeOpacity=".41" strokeWidth=".55"/></pattern>
     </defs>
     <rect width="760" height="425" fill={`url(#${id}-light)`}/>
     <g className="intro-act-scene" key={beat.id}>
      {city?<City id={id} lit={open}/>:<Court id={id}/>}
      {(gather||truce||open)&&<Gate id={id} open={open}/>}
      {gather?<>
       {Array.from({length:14},(_,i)=><Imp key={i} who={i%2===0?'ash':'rook'} x={(i<7?29:512)+i%7*36} y={i%2?349:356} scale={i%2?.4:.47} number={i+3}/>)}
       <Imp who="ash" x={180} y={350} scale={.88} number={1}/><Imp who="rook" x={580} y={350} scale={.88} mirror number={2}/>
      </>:<>
       {blind&&<Gomoku reveal={beat.id==='reveal'} id={id}/>}
       {auction&&<Auction reveal={beat.id==='exchange'} id={id} locale={locale}/>}
       <Imp who="ash" x={blind?132:auction?104:184} y={286} scale={1.09}/>
       <Imp who="rook" x={blind?628:auction?656:576} y={286} scale={1.09} mirror/>
       {beat.id!=='blind'&&<Talisman kind="key" owner={truce||open?'gate':'ash'} x={truce||open?339:146} y={truce||open?264:125}/>}
       {(beat.id==='exchange'||truce||open)&&<Talisman kind="gear" owner={truce||open?'gate':'rook'} x={truce||open?421:615} y={truce||open?264:125}/>}
      </>}
     </g>
     <path d="M11 46V11h35m668 0h35v35m0 333v35h-35m-668 0H11v-35M17 32V17h16m694 0h16v15m0 361v15h-16m-694 0H17v-15" fill="none" stroke="#f4ca90" strokeWidth="1.6"/>
     <path d="M367 12h26m-13-5 6 5-6 5-6-5 6-5ZM367 413h26m-13-5 6 5-6 5-6-5 6-5Z" fill="none" stroke="#f0c387" strokeWidth="1.4"/>
    </svg>
    {gather&&<div className="intro-character-gallery" aria-hidden="true" data-story-portrait-lineup>
     {[0,12,24,39].map((look,index)=><div className="intro-featured-actor" key={look} style={{'--intro-cast-index':index} as React.CSSProperties} data-featured-look={look}>
      <PlayerFigure look={look}/>
     </div>)}
    </div>}
   </div>
   <div className="intro-story-copy" key={beat.id}>
    <p>{caption.chapter}</p>
    <strong>{caption.title}</strong>
    <span><b style={{color:beat.speaker==='rook'?'#a5d1c2':beat.speaker==='ash'?'#edaa8e':'#efd294'}}>{actors[beat.speaker]}:</b> {caption.line}</span>
   </div>
  </div>
 </div>
}
