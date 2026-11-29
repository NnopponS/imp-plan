import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {stat} from 'node:fs/promises'
import {finished} from 'node:stream/promises'

export const clipDirectory='public/preview-clips'
export const fps=20
export async function encodeFrames(stem,frames,take){
 const common=['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','png','-i','pipe:0','-an','-pix_fmt','yuv420p','-threads','1','-vf','scale=out_color_matrix=bt709','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709']
 const formats={
  mp4:['-c:v','libx264','-preset','fast','-crf','23','-profile:v','baseline','-movflags','+faststart'],
  webm:['-c:v','libvpx','-deadline','good','-cpu-used','3','-crf','24','-b:v','250k'],
 }
 const paths=Object.keys(formats).map(ext=>clipDirectory+'/'+stem+'.'+ext)
 const encoders=Object.values(formats).map((args,i)=>spawn('ffmpeg',[...common,...args,paths[i]],{stdio:['pipe','ignore','inherit']}))
 const done=Promise.all(encoders.map(proc=>once(proc,'exit').then(([code])=>{if(code)throw Error('FFmpeg '+code+' for '+stem)})))
 try{
  for(let i=0;i<frames;i++){
   const bytes=await take(i)
   await Promise.all(encoders.map(async p=>{if(!p.stdin.write(bytes))await once(p.stdin,'drain')}))
  }
  for(const p of encoders)p.stdin.end()
  await Promise.all([done,...encoders.map(p=>finished(p.stdin))])
 }catch(error){
  for(const p of encoders)p.kill()
  await done.catch(()=>{})
  throw error
 }
 return Promise.all(paths.map(file=>stat(file).then(s=>s.size)))
}
