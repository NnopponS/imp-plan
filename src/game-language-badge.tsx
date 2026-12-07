import type {Game} from './engine'
import {useI18n} from './i18n'
import {englishWordGames,englishWordsOnly} from './disclosure.json'
import './game-language-badge.css'

export function GameLanguageBadge({game}:{game:Game}){
 const {locale}=useI18n()
 if(!englishWordGames.includes(game))return null
 return <span className="game-language-badge" data-game-language="en">
  {englishWordsOnly[locale]}
 </span>
}
