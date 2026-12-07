import {FolioMark} from './folio-controls'
import {useI18n,type Locale} from './i18n'
import './quick-play.css'

const copy:Record<Locale,string>={
 en:'Play now',
 th:'เล่นเลย',
 ko:'바로 플레이',
 ja:'今すぐプレイ',
 zh:'立即游玩',
}
const recommended={1:'morris',2:'knight',3:'rectangles'} as const
export type QuickPlayGame=typeof recommended[keyof typeof recommended]

export function QuickPlay({season,open}:{season?:keyof typeof recommended,open:(game:QuickPlayGame,launcher:string)=>void}){
 const {locale,gameTitle}=useI18n()
 const game=recommended[season??1]
 const label=copy[locale]
 const title=gameTitle(game)
 return <button id="quick-play" type="button" className="primary front-cta quick-play" aria-label={label+': '+title}
  title={title} onClick={event=>open(game,event.currentTarget.id)}>
  <FolioMark kind="play"/><span>{label}</span>
 </button>
}
