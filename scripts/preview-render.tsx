// Local Vite-only render entry. Not part of the production build.
import React from 'react'
import {createRoot} from 'react-dom/client'
import {flushSync} from 'react-dom'
import {ArenaGamePreview,gamePreviewPlaybackTime} from '../src/arena-preview'
import {titles,type Game} from '../src/engine'

const root=createRoot(document.getElementById('capture')!)
document.body.style.cssText='margin:0;overflow:hidden;background:radial-gradient(ellipse at 50% 50%,#503929,#281c17 80%)'
Object.assign(window,{
 previewGames:Object.keys(titles),
 renderRulesClip(game:Game){
  flushSync(()=>root.render(<ArenaGamePreview key={game} game={game}/>))
  const svg=document.querySelector('#capture>svg')!
  const animations=svg.getAnimations({subtree:true})
  for(const animation of animations){animation.pause();animation.currentTime=0}
  return gamePreviewPlaybackTime(game)+650
 },
 seekRulesClip(ms:number){
  for(const animation of document.querySelector('#capture>svg')!.getAnimations({subtree:true}))animation.currentTime=ms
 },
})
