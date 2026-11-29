import catalog from './catalog.json'
import clips from './preview-clips.generated.json'
import {gameArtSources} from './art'
import {base} from './brand'
import {minSeats,type Game} from './engine'
import {seatRules} from './room'

/** These describe the implemented tables, never the television contestant count. */
export function gamePlayerInfo(game:Game){
 const {min,max,fixtureSize}=seatRules({game})
 return {min,max,fixtureSize,soloBots:minSeats(game,true)>1,label:min===max?String(min):min+'–'+max}
}

export function gameGuidePath(game:Game){
 const row=catalog.find(entry=>entry.game===game)
 if(!row)throw new Error('No guide entry for '+game)
 const slug=row.title.toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')
 return base+'games/'+slug+'/'
}

export type TrailerChapter='table'|'move'|'challenge'
export const trailerChapters:readonly TrailerChapter[]=['table','move','challenge']
export const trailerChapterMs=6500

/** Resolve only checked-in preview assets. No invented footage or remote media. */
export function trailerMedia(game:Game,chapter:TrailerChapter,format:'mp4'|'webm'){
 const cover=gameArtSources(game)
 const artStem=cover.src.slice(cover.src.lastIndexOf('/')+1).replace(/\.[^.]+$/,'')
 const stem=chapter==='move'?'rule-'+game:artStem
 const version=(clips as Record<string,Partial<Record<'mp4'|'webm',string>>>)[stem]?.[format]
 return {poster:cover.src,src:version?base+'preview-clips/'+stem+'.'+format+'?v='+version:undefined,stem}
}
