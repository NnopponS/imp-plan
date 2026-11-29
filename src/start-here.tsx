import {gameArtSources} from './art'
import type {Game} from './engine'
import {CardMark} from './game-details'
import {useI18n} from './i18n'

const suggestions=[{game:'morris',label:'Strategy'},{game:'fence',label:'Quick puzzles'},{game:'fragments',label:'Memory'},{game:'knight',label:'Your move'}] as const

export function StartHere({play}:{play:(game:Game,launcher:string)=>void}){
 const {t,gameTitle}=useI18n()
 return <section className="start-here" aria-labelledby="start-here-title"><div className="start-here-heading"><h2 id="start-here-title">{t('Start here')}</h2><span>{t('No account needed')}</span></div>
  <div className="start-here-picks">{suggestions.map(({game,label})=><button key={game} id={'start-here-'+game} type="button" onClick={event=>play(game,event.currentTarget.id)} aria-label={t('Play {game}',{game:gameTitle(game)})}>
   <img src={gameArtSources(game).src} alt="" width="240" height="135" loading="lazy"/><span className="start-pick-copy"><small>{t(label)}</small><strong>{gameTitle(game)}</strong></span><CardMark kind="play"/>
  </button>)}</div>
 </section>
}
