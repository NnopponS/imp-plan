import {writeFileSync,mkdirSync} from 'node:fs'
import {firstPaint,firstPaintStyle,firstPaintRecovery,orderedCards} from './first-paint.mjs'
import {fontHead} from './locale-fonts.mjs'
import {appPaths,favicon,entries,games,gameSlug,guidePaths,locales,localGame,localizedPath,metadata,seasonNames,site,textFor} from './site-data.mjs'

const seasons=seasonNames.map((title,i)=>[title,i+1])
const runtimeMetadata={}
for(const locale of locales){
 runtimeMetadata[locale.id]={}
 const t=(key,values)=>textFor(locale.id,key,values)
 for(const season of [undefined,1,2,3]){
  const path=season?'season/'+season+'/':''
  const data=season?entries.filter(game=>game.season===season):entries
  const count=data.filter(game=>game.game).length
  const title=season?t('seasonTitle',{n:season,title:seasonNames[season-1]}):t('homeTitle')
  const examples=orderedCards(data).slice(0,3).map(game=>localGame(game,locale.id).title).join(', ')
  const description=season?t('seasonDescription',{n:season,count,examples}):t('homeDescription',{count:games.length})
  const location=site+localizedPath(locale.id,path)
  runtimeMetadata[locale.id][path]={title,description,url:location,language:locale.lang,og:locale.og}
  const graph=[
   {'@type':'WebSite','@id':site+'#website',url:site,name:'Imp Plan',alternateName:'Imp Plan: The Devil’s Plan Fan Games',inLanguage:locales.map(item=>item.lang)},
   {'@type':'CollectionPage','@id':location+'#page',url:location,name:title,description,inLanguage:locale.lang,isPartOf:{'@id':site+'#website'},mainEntity:{'@id':location+'#games'}},
   {'@type':'ItemList','@id':location+'#games',name:t(season?'playSeason':'pickGame'),numberOfItems:count,itemListElement:orderedCards(data).map((game,i)=>({'@type':'ListItem',position:i+1,name:localGame(game,locale.id).title,url:site+localizedPath(locale.id,'games/'+gameSlug(game)+'/')}))},
  ]
  const content=firstPaint({data,description,season,seasons,entries,locale:locale.id})
  const html=`<!doctype html>
<html lang="${locale.lang}"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
${metadata({locale:locale.id,path,title,description,graph})}
<meta name="theme-color" content="#251d17"><link rel="icon" href="/${favicon}" type="image/png" sizes="96x96">
${fontHead(locale.id)}
<style id="imp-first-paint">
${firstPaintStyle}</style>
</head><body><div id="root">${content}</div><script>${firstPaintRecovery}</script><script type="module" src="/src/main.tsx"></script></body></html>
`
  const dir=new URL('../'+localizedPath(locale.id,path),import.meta.url)
  mkdirSync(dir,{recursive:true})
  writeFileSync(new URL('index.html',dir),html)
 }
}
writeFileSync(new URL('../src/locales/page-meta.json',import.meta.url),JSON.stringify(runtimeMetadata,null,2)+'\n')
// Only canonical, published pages belong here. Avoid fabricated lastmod dates:
// build time does not tell us when a page's substantive content last changed.
writeFileSync(new URL('../public/sitemap.xml',import.meta.url),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+[...appPaths,...guidePaths].map(path=>'  <url><loc>'+site+path+'</loc></url>').join('\n')+'\n</urlset>\n')
writeFileSync(new URL('../public/robots.txt',import.meta.url),'User-agent: *\nAllow: /\nSitemap: '+site+'sitemap.xml\n')
