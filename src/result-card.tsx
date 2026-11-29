import {LocalizedText,useI18n as useActionI18n} from './i18n'
import {useEffect,useRef,useState} from 'react'
import {base,seasonHref} from './brand'
import catalog from './catalog.json'
import type {GameView} from './engine'
import {anonymousOutcome,resultBoardAlt,resultBoardSvg,resultCardSvg,resultPrint,resultText,svgUrl} from './result-card-art'
import './result-card.css'

const seasonByGame=new Map(catalog.filter(row=>row.game).map(row=>[row.game,row.season]))

function localDownload(blob:Blob,name:string){
 const url=URL.createObjectURL(blob)
 const link=document.createElement('a')
 link.href=url;link.download=name
 document.body.append(link);link.click();link.remove()
 window.setTimeout(()=>URL.revokeObjectURL(url),2000)
}
async function toPng(source:string){
 const image=new Image()
 await new Promise<void>((resolve,reject)=>{image.onload=()=>resolve();image.onerror=()=>reject(Error('Result image unavailable'));image.src=source})
 const canvas=document.createElement('canvas')
 canvas.width=image.naturalWidth*2;canvas.height=image.naturalHeight*2
 const ctx=canvas.getContext('2d')
 if(!ctx)throw Error('Canvas unavailable')
 ctx.drawImage(image,0,0,canvas.width,canvas.height)
 return await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('PNG unavailable')),'image/png'))
}

export function ResultPresentation({game,name,label,expired=false}:{game:GameView;name:(seat:string)=>string;label:string;expired?:boolean}){
 const {text:_actionText,t,gameTitle,href}=useActionI18n()
 const result=resultPrint(game,label,expired)
 const art=result?resultCardSvg(result):''
 const url=art?svgUrl(art):''
 const nameBase='imp-plan-'+game.game.replace(/[A-Z]/g,c=>'-'+c.toLowerCase())+'-result'
 const [prepared,setPrepared]=useState<{url:string;blob:Blob;file:File|null}>()
 const [status,setStatus]=useState('')
 const [manual,setManual]=useState('')
 const [sharing,setSharing]=useState(false)
 const field=useRef<HTMLTextAreaElement>(null)
 const card=useRef<HTMLElement>(null)
 useEffect(()=>{
  const record=card.current?.closest<HTMLElement>('[data-board-result]')
  const active=document.activeElement
  if(!record||record.contains(active))return
  // A just-played control can disappear or become inert. Bring its result
  // into view without pulling focus out of chat, settings, or the Knight print.
  if(active===document.body||active instanceof HTMLButtonElement&&(active.disabled||active.getAttribute('aria-disabled')==='true')&&record.closest('[data-rendered-table]')?.contains(active))record.focus()
 },[])
 useEffect(()=>{if(manual){field.current?.focus();field.current?.select()}},[manual])
 useEffect(()=>{
  if(!url)return
  let cancelled=false
  // Prepare outside the click so native file sharing keeps the user gesture.
  void toPng(url).then(blob=>{
   if(cancelled)return
   let file:File|null=null
   try{file=new File([blob],nameBase+'.png',{type:'image/png'})}catch{/* save local Blob even without File support */}
   setPrepared({url,blob,file})
  },()=>{/* text and SVG are always available */})
  return ()=>{cancelled=true}
 },[url,nameBase])
 if(!result)return null
 const image=prepared?.url===url?prepared:undefined
 const season=seasonByGame.get(game.game)
 const landing=(season?seasonHref(season):base)+'#play'
 const title=result.winner<0?_actionText(anonymousOutcome(result)):t('{name} wins',{name:name(game.seats[result.winner])})
 async function share(){
  if(!result)return
  const text=resultText(result), publicUrl=new URL(landing,window.location.origin).href
  setStatus('');setManual('')
  if(typeof navigator.share==='function'){
   setSharing(true)
   try{
    const data:ShareData={title:result.title+' · Imp Plan',text,url:publicUrl}
    if(image?.file&&typeof navigator.canShare==='function'){
     const files=[image.file]
     try{if(navigator.canShare({...data,files}))data.files=files}catch{/* supported text and link still work */}
    }
    await navigator.share(data)
    setStatus('Result shared.')
    return
   }catch(error){
    if(typeof error==='object'&&error!==null&&'name' in error&&error.name==='AbortError')return
   }finally{setSharing(false)}
  }
  const copy=text+'\n'+publicUrl
  try{await navigator.clipboard.writeText(copy);setStatus('Result and public game link copied.')}
  catch{
   setManual(copy)
   if(manual===copy){field.current?.focus();field.current?.select()}
   setStatus('Select and copy this result.')
  }
 }
 function save(){
  if(image){localDownload(image.blob,nameBase+'.png');setStatus('PNG download started.')}
  else{localDownload(new Blob([art],{type:'image/svg+xml'}),nameBase+'.svg');setStatus('SVG download started.')}
 }
 return <article className="result-card" aria-label={_actionText("Result card")} ref={card}>
  <div className="result-card-body">
   <div className="result-card-verdict">
    <p className="result-card-game">{gameTitle(game.game)}</p>
    <p className="result-card-headline">{title}</p>
    {result.scores.length>0&&<ul className="result-card-scores" role="list" aria-label={_actionText("Final scores")}>{result.scores.map(({side,value})=>
     <li key={side} data-leading={side===result.winner||undefined} data-side={side%3}><span>{name(game.seats[side])}</span><strong>{value}</strong></li>)}</ul>}
   </div>
   {result.board?<img data-result-board className="result-card-board" src={svgUrl(resultBoardSvg(result.board))} width="280" height="280" alt={resultBoardAlt(result)}/>:<p className="result-card-private"><LocalizedText source="No public board snapshot for this game."/></p>}
  </div>
  <div className="result-card-tools">
   <button type="button" className="match-action" onClick={()=>void share()} disabled={sharing}><Icon kind="share"/><LocalizedText source="Share result"/></button>
   <button type="button" className="match-action" onClick={save}><Icon kind="save"/><LocalizedText source="Save result image"/></button>
   <a className="result-card-browse" href={href(base+'#play')} target="_blank" rel="noopener noreferrer"><Icon kind="shelf"/><LocalizedText source="Browse games"/><span className="sr"> <LocalizedText source="(opens in a new tab)"/></span></a>
  </div>
  <small className="result-card-note"><LocalizedText source="Shared cards use seat numbers, not nicknames."/></small>
  <p className="result-card-status" role="status">{_actionText(status)}</p>
  {manual&&<textarea className="result-card-copy" rows={5} readOnly aria-label={_actionText("Copy public match result")} value={manual} ref={field} onFocus={e=>e.currentTarget.select()}/>}
 </article>
}
function Icon({kind}:{kind:'share'|'save'|'shelf'}){
 const d=kind==='share'?'M12 16V3m-4 4 4-4 4 4M6 11H4v9h16v-9h-2':kind==='save'?'M12 3v13m-4-4 4 4 4-4M4 17v4h16v-4':'M5 5h14v14H5zM5 10h14M10 5v14'
 return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d}/></svg>
}
