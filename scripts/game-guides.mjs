import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {escapeHtml as e,cover,venue} from './first-paint.mjs'

export const site='https://nnoppons.github.io/imp-plan/'
const read=path=>JSON.parse(readFileSync(new URL(path,import.meta.url),'utf8'))
export const entries=read('../src/catalog.json')
const rules=read('../src/tutorials.json')
const dirs=entries.filter(g=>g.game).map(g=>({...g,slug:g.title.toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')}))
if(new Set(dirs.map(g=>g.slug)).size!==dirs.length||dirs.some(g=>!g.slug||!Object.hasOwn(rules,g.game)))throw Error('Game guides need unique slugs and published rules.')
export const guidePaths=['games/',...dirs.map(g=>'games/'+g.slug+'/')]
const guideCss=readFileSync(new URL('./game-guides.css',import.meta.url),'utf8')
const dist=new URL('../dist/',import.meta.url)
const coverFile=g=>cover(g).slice('/art/'.length)
const guideTitle='Game guides | Imp Plan'
const directoryDescription='Browse '+dirs.length+' game guides for Imp Plan, a free, unofficial browser collection inspired by The Devil’s Plan Seasons 1–3.'
const seasonNames=['The First Plan','Death Room','Dead Again']
function write(path,{root,title,description,main}){
 const url=site+path
 const dir=new URL(path,dist)
 mkdirSync(dir,{recursive:true})
 writeFileSync(new URL('index.html',dir),`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${e(title)}</title><meta name="description" content="${e(description)}"><link rel="canonical" href="${url}">
<link rel="icon" href="${root}art/imp-plan-mark.svg" type="image/svg+xml">
<meta property="og:site_name" content="Imp Plan"><meta property="og:type" content="website"><meta property="og:title" content="${e(title)}">
<meta property="og:description" content="${e(description)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${site}art/imp-plan-social-v1.jpg"><meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="${root}games/guide.css"></head>
<body><header><nav class="wrap" aria-label="Imp Plan"><a href="${root}"><img src="${root}art/imp-plan-mark.svg" alt="" width="32" height="32">Imp Plan</a><a href="${root}games/">Game guides</a></nav></header>
<main class="wrap">${main}</main><footer><div class="wrap">Imp Plan is an unofficial fan project, not affiliated with Netflix. No real stakes.</div></footer></body></html>
`)
}
export function publishGuides(){
 const list=seasonNames.map((name,i)=>`<section><h2>Season ${i+1}</h2><p>${name}</p><ul>${dirs.filter(g=>g.season===i+1).map(g=>`<li><a data-game-guide href="./${g.slug}/">${e(g.title)}</a></li>`).join('')}</ul></section>`).join('')
 write('games/',{root:'../',title:guideTitle,description:directoryDescription,main:`<h1>Game guides</h1><p class="intro">${e(directoryDescription)} Read the rules, then open solo practice without an account.</p><div class="season-list">${list}</div>`})
 writeFileSync(new URL('games/guide.css',dist),guideCss)
 for(const g of dirs){
  const description=`${g.title}: ${g.genre.toLowerCase()} game guide and free browser practice on Imp Plan. Unofficial fan rules, Season ${g.season} collection.`
  const related=dirs.filter(other=>other.season===g.season&&other.slug!==g.slug)
  const offset=dirs.filter(other=>other.season===g.season).findIndex(other=>other.slug===g.slug)
  const next=[related[offset%related.length],related[(offset+1)%related.length]]
  write('games/'+g.slug+'/',{root:'../../',title:g.title+' rules and online practice | Imp Plan',description,main:`
  <div class="game-hero"><div><p class="kicker">Season ${g.season} · ${e(venue(g)[0])}</p>
  <h1>${e(g.title)}</h1><p class="intro">${e(g.genre)} · ${g.original==='unaired'?'Unaired slot, original fan game':'Unofficial fan rules'}</p>
  <a class="play" href="../../season/${g.season}/?practice=${g.game}">Practice ${e(g.title)}</a></div>
  <img src="../../art/${coverFile(g)}" alt="" width="960" height="540"></div>
  <section class="guide-rules"><h2>How to play</h2><p>${e(rules[g.game])}</p></section>
  <section class="guide-rules"><h2>More from Season ${g.season}</h2><ul>${next.map(other=>`<li><a href="../${other.slug}/">${e(other.title)}</a></li>`).join('')}<li><a href="../../season/${g.season}/">Play the Season ${g.season} collection</a></li></ul></section>`})
 }
}
if(process.argv.includes('--publish'))publishGuides()
