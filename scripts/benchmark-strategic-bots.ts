/** Paired, reproducible comparisons against the previous hard policies.
 * Run: node_modules/.bin/vite-node scripts/benchmark-strategic-bots.ts [game|all] [first-seed] [seed-count]
 * Each seed is played twice with the new policy assigned to opposite seats.
 * This is a small regression sample, not a statistical strength rating.
 */
import {execFileSync} from 'node:child_process'
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {dirname,join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {start,move,view,botAction} from '../src/engine'
import {wallGo2Start,wallGo2Play,wallGo2View,wallGo2Bot} from '../src/wall-go2'
import {unknownStart,unknownAct,unknownView,unknownBot} from '../src/unknown'

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..')
const baseline='d8a5e769'
const temporary=mkdtempSync(join(tmpdir(),'imp-plan-bot-benchmark-'))
async function previous(file:string){
 const source=execFileSync('git',['show',baseline+':src/'+file+'.ts'],{cwd:root,encoding:'utf8'})
 const localized=source.replace(/from '\.\/([^']+)'/g,(_,module:string)=>"from '"+join(root,'src',module).replaceAll('\\','/')+"'")
 const path=join(temporary,file+'.ts')
 writeFileSync(path,localized)
 return import(path)
}
try{
 const oldMorris=await previous('engine'),oldWall=await previous('wall-go2'),oldUnknown=await previous('unknown')
 const firstSeed=Number(process.argv[3]??0),seedCount=Number(process.argv[4]??8)
 if(!Number.isSafeInteger(firstSeed)||firstSeed<0||!Number.isSafeInteger(seedCount)||seedCount<1||seedCount>100)throw Error('Use a nonnegative seed and 1–100 paired seeds.')
 const selection=process.argv[2]??'all',games=selection==='all'?['morris','wallGo2','unknown']:[selection]
 for(const game of games){
  if(!['morris','wallGo2','unknown'].includes(game))throw Error('Choose morris, wallGo2, unknown, or all.')
  const result={game,baseline,firstSeed,seedCount,newWins:0,oldWins:0,draws:0,matches:0,policyMs:0,maxDecisionMs:0}
  const measured=<T>(seat:string,action:()=>T):T=>{
   const opened=performance.now(),value=action()
   if(seat==='new'){
    const elapsed=performance.now()-opened
    result.policyMs+=elapsed;result.maxDecisionMs=Math.max(result.maxDecisionMs,elapsed)
   }
   return value
  }
  for(let seed=firstSeed;seed<firstSeed+seedCount;seed++)for(const reverse of [false,true]){
   const seats=reverse?['old','new']:['new','old']
   let winner:string|null=null
   if(game==='morris'){
    let state=start('morris',seats,25_000,0)
    state=move(state,seats[0],seed%24,0)!
    for(let ply=0;!state.done&&ply<1200;ply++){
     const seat=state.seats[state.turn],projection=view(state,seat)
     const action=measured(seat,()=>(seat==='new'?botAction:oldMorris.botAction)(projection,seat,[],37,'hard'))
     state=move(state,seat,action!,0)!
    }
    if(!state.done)throw Error('Unfinished Morris match')
    winner=state.winner
   }else if(game==='wallGo2'){
    let state=wallGo2Start(seats)
    for(let ply=0;!state.result&&ply<100;ply++){
     const seat=state.seats[state.turn],projection=wallGo2View(state,seat)
     const action=measured(seat,()=>(seat==='new'?wallGo2Bot:oldWall.wallGo2Bot)(projection,seat,seed*73,'hard'))
     state=wallGo2Play(state,seat,action)!
    }
    if(!state.result)throw Error('Unfinished Wall Go II match')
    winner=state.result.winners.length===1?state.result.winners[0]:null
   }else{
    let selector=0
    // Eight consecutive seeds cover every combination of the three fan laws.
    let state=unknownStart(seats,seed,0,25_000,n=>(seed>>>selector++)%n)
    for(let ply=0;!state.end&&ply<200;ply++){
     const seat=state.seats[state.turn],projection=unknownView(state,seat)
     const action=measured(seat,()=>(seat==='new'?unknownBot:oldUnknown.unknownBot)(projection,seed*73,'hard'))
     state=unknownAct(state,seat,action,0)!
    }
    if(!state.end)throw Error('Unfinished Unknown match')
    winner=state.winner
   }
   result.matches++
   if(winner==='new')result.newWins++;else if(winner==='old')result.oldWins++;else result.draws++
  }
  result.policyMs=Math.round(result.policyMs);result.maxDecisionMs=Math.round(result.maxDecisionMs)
  process.stdout.write(JSON.stringify(result)+'\n')
 }
}finally{rmSync(temporary,{recursive:true,force:true})}
