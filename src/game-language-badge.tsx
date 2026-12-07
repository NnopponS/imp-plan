import type {Game} from './engine'
import {LocalizedText} from './i18n'
import './game-language-badge.css'

export function GameLanguageBadge({game}:{game:Game}){
 if(game!=='hiddenWord')return null
 return <span className="game-language-badge" data-game-language="en">
  <LocalizedText source="English words only"/>
 </span>
}
