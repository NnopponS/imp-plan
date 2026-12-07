import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {cover,localVenue} from './first-paint.mjs'
import {fontHead} from './locale-fonts.mjs'
import {gameFacts} from './game-facts.mjs'
import {workedSearchExample} from './search-game-examples.mjs'
import {favicon,breadcrumbs,escapeHtml as e,games,languageLinks,locales,localGame,localizedPath,metadata,repository,seasonNames,site,stepsFor,textFor} from './site-data.mjs'

export {entries,guidePaths,site} from './site-data.mjs'
const {englishWordGames,englishWordsOnly}=JSON.parse(readFileSync(new URL('../src/disclosure.json',import.meta.url),'utf8'))
const rules=JSON.parse(readFileSync(new URL('../src/tutorials.json',import.meta.url),'utf8'))
if(games.some(game=>!Object.hasOwn(rules,game.game)))throw Error('Every game guide needs published rules.')
const guideCss=readFileSync(new URL('./game-guides.css',import.meta.url),'utf8')+'\n'+readFileSync(new URL('../src/typography.css',import.meta.url),'utf8')
const dist=new URL('../dist/',import.meta.url)
const coverFile=game=>cover(game).slice('/art/'.length)
function write(locale,path,{title,description,main,graph}){
 const published=localizedPath(locale.id,path)
 const root='../'.repeat(published.split('/').filter(Boolean).length)
 const t=(key,values)=>textFor(locale.id,key,values)
 const home=root+localizedPath(locale.id)+(locale.id==='en'?'?lang=en':'')
 const dir=new URL(published,dist)
 mkdirSync(dir,{recursive:true})
 writeFileSync(new URL('index.html',dir),`<!doctype html>
<html lang="${locale.lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
${metadata({locale:locale.id,path,title,description,graph})}
<meta name="theme-color" content="#251d17"><link rel="icon" href="${root}${favicon}" type="image/png" sizes="96x96">
${fontHead(locale.id,root)}
<link rel="stylesheet" href="${root}games/guide.css"></head>
<body><header><div class="wrap guide-mast"><a class="guide-brand" href="${home}"><img src="${root}art/imp-plan-mark.svg" alt="" width="34" height="34">Imp Plan</a>
<nav class="main-nav" aria-label="Imp Plan"><a href="${home}#play">${t('browseGames')}</a></nav>
<details class="guide-language"><summary>${e(locale.name)}</summary>${languageLinks(locale.id,path,root)}</details></div></header>
<main class="wrap">${main}</main><footer><div class="wrap"><p>${t('footer')}</p><a href="${repository}">${t('repository')}</a></div></footer></body></html>
`)
}
export function publishGuides(){
 for(const locale of locales){
  const t=(key,values)=>textFor(locale.id,key,values)
  const root=locale.id==='en'?'../../':'../../../'
  const local=path=>root+localizedPath(locale.id,path)
  const directoryUrl=site+localizedPath(locale.id,'games/')
  const directoryTitle=t('directoryTitle')
  const directoryDescription=t('directoryDescription',{count:games.length})
  const list=seasonNames.map((name,i)=>`<section><h2>${t('season',{n:i+1})}</h2><p lang="en">${name}</p><ul>${games.filter(game=>game.season===i+1).map(game=>`<li><a data-game-guide href="./${game.slug}/">${e(localGame(game,locale.id).title)}</a></li>`).join('')}</ul></section>`).join('')
  write(locale,'games/',{
   title:directoryTitle,description:directoryDescription,
   main:`<h1>${t('guides')}</h1><p class="intro">${e(directoryDescription)}</p><p>${t('directoryIntro')}</p>${locale.id==='en'?'':`<p class="language-note">${t('languageNote')}</p>`}<div class="season-list">${list}</div>`,
   graph:[
    {'@type':'CollectionPage','@id':directoryUrl+'#page',url:directoryUrl,name:directoryTitle,description:directoryDescription,inLanguage:locale.lang,mainEntity:{'@id':directoryUrl+'#games'}},
    {'@type':'ItemList','@id':directoryUrl+'#games',name:t('guides'),numberOfItems:games.length,itemListElement:games.map((game,i)=>({'@type':'ListItem',position:i+1,name:localGame(game,locale.id).title,url:directoryUrl+game.slug+'/'}))},
   ],
  })
  for(const game of games){
   const translated=localGame(game,locale.id)
   const facts=gameFacts(game,locale.id)
   const example=workedSearchExample(locale.id,game.slug)
   const path='games/'+game.slug+'/'
   const url=site+localizedPath(locale.id,path)
   const entry=local('season/'+game.season+'/')
   const explicitLocale=locale.id==='en'?'&amp;lang=en':''
   const title=t('guideTitle',{title:translated.title})
   const description=t('guideDescription',{title:translated.title,summary:translated.summary})
   const sameSeason=games.filter(other=>other.season===game.season&&other.slug!==game.slug)
   // Offer a genuinely related mechanic first, then the neighboring season games.
   const related=[...sameSeason].sort((a,b)=>Number(b.genre.split('/')[0]===game.genre.split('/')[0])-Number(a.genre.split('/')[0]===game.genre.split('/')[0])).slice(0,3)
   const trail=[['Imp Plan',site+localizedPath(locale.id)],[t('guides'),directoryUrl],[translated.title,url]]
   const graph=[
    {'@type':'WebPage','@id':url+'#page',url,name:title,description,inLanguage:locale.lang,breadcrumb:{'@id':url+'#breadcrumb'},mainEntity:{'@id':url+'#game'}},
    {...breadcrumbs(trail),'@id':url+'#breadcrumb'},
    {'@type':'VideoGame','@id':url+'#game',name:translated.title,...(translated.title===game.title?{}:{alternateName:game.title}),description:translated.summary,url,image:site+'art/'+coverFile(game),gamePlatform:'Web browser',isAccessibleForFree:true},
   ]
   write(locale,path,{title,description,graph,main:`
   <nav class="breadcrumbs" aria-label="${t('home')}"><ol><li><a href="${local('')}${locale.id==='en'?'?lang=en':''}">Imp Plan</a></li><li><a href="${local('games/')}">${t('guides')}</a></li><li aria-current="page">${e(translated.title)}</li></ol></nav>
   <section class="game-hero" aria-labelledby="guide-game-title"><div class="guide-hero-copy"><p class="kicker guide-label">${t('guideLink')} <span aria-hidden="true">·</span> ${t('season',{n:game.season})}</p>
   <h1 id="guide-game-title">${e(translated.title)}</h1>${translated.title===game.title?'':`<p class="original-title" lang="en">${e(game.title)}</p>`}
   <div class="guide-actions">
    <a class="play" href="${entry}?play=${game.game}${explicitLocale}"><svg width="17" height="17" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M6 3.5v13l10-6.5z"/></svg>${e(t('playNow'))}</a>
    <a class="guide-setup" href="${entry}?practice=${game.game}${explicitLocale}">${e(t('practiceSetup'))}</a>
   </div>
   ${englishWordGames.includes(game.game)?`<p class="language-badge" data-game-language="en">${e(englishWordsOnly[locale.id])}</p>`:''}
   <p class="guide-context">${e(localVenue(game,locale.id))} <span aria-hidden="true">·</span> ${t(game.original==='unaired'?'unaired':'fanRules')}</p></div>
   <img src="${root}art/${coverFile(game)}" alt="" width="960" height="540" fetchpriority="high"></section>
   <section class="guide-rules"><h2>${t('quickRules')}</h2><p>${e(translated.summary)}</p>
   <dl class="game-facts"><div><dt>${t('players')}</dt><dd>${e(facts.counts)}</dd></div><div><dt>${t('type')}</dt><dd>${e(facts.genre)}</dd></div></dl></section>
   ${locale.id==='en'?`<section class="guide-rules"><h2>${t('howToPlay')}</h2><p>${e(rules[game.game])}</p></section>`:`<p class="language-note">${t('languageNote')} <a href="${root}${path}" hreflang="en" lang="${locale.lang}">${t('englishRules')}</a></p>`}
   ${example?`<section class="guide-rules" data-worked-example><h2>${e(example[0])}</h2><p>${e(example[1])}</p></section>`:''}
   <section class="guide-rules"><h2>${t('gettingStarted')}</h2><ol>${stepsFor(locale.id).map(step=>`<li>${e(step)}</li>`).join('')}</ol></section>
   <section class="guide-rules"><h2>${t('source')}</h2><p>${t('sourceNote')}</p><p><a href="${repository}/blob/main/docs/rules/${game.id}.md" hreflang="en">${t('source')} <span lang="en">(${game.id} · English)</span></a></p></section>
   <section class="guide-rules"><h2>${t('related')}</h2><ul>${related.map(other=>`<li><a href="../${other.slug}/">${e(localGame(other,locale.id).title)}</a></li>`).join('')}<li><a href="${local('season/'+game.season+'/')}${locale.id==='en'?'?lang=en':''}">${t('seasonCollection',{n:game.season})}</a></li></ul></section>`})
  }
 }
 writeFileSync(new URL('games/guide.css',dist),guideCss)
}
if(process.argv.includes('--publish'))publishGuides()
