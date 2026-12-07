import {existsSync,readFileSync} from 'node:fs'
import {escapeHtml,gameSlug,languageLinks,localGame,localizedPath,repository,textFor} from './site-data.mjs'

export {escapeHtml} from './site-data.mjs'
export const firstPaintStyle=readFileSync(new URL('./first-paint.css',import.meta.url),'utf8')+'\n'+readFileSync(new URL('../src/typography.css',import.meta.url),'utf8')

const artDirectory=new URL('../public/art/',import.meta.url)
// Vite rewrites public media paths to the configured deployment base.
const artUrl='/art/'
const featured=['blind','morris','auction','point','remove','knight','hex','rectangles','cubes','exile']
const customCovers={
 blind:'secret-chamber.svg',colorLink:'color-link-board.svg',wallGo:'wall-go-chamber.svg',wallGo2:'wall-go2-chamber.svg',
 flags:'season-three-flags.svg',threeRow:'season-one-three-row.svg',montage:'montage-chamber.svg',heavy13:'heavy13-chamber.svg',
}
const venueCopy={
 'S1-13':['Secret Chamber','secret'],'S2-16':['Secret Chamber','secret'],'S2-17':['Secret Chamber','secret'],
 'S3-02':['Main Match','main'],'S3-03':['Main Match','main'],'S3-04':['Main Match','main'],'S3-05':['Main Match','main'],
 'S3-24':['Hidden Stage','secret'],'S3-25':['Hidden Stage','secret'],'S3-26':['Exile Showdown','exile'],
}
const year={1:2023,2:2025,3:2026}
const tones=['copper','jade','gold']
const numeral=['I','II','III']
const priority=game=>featured.includes(game)?featured.indexOf(game):featured.length
export const orderedCards=data=>data.filter(entry=>entry.game).sort((a,b)=>priority(a.game)-priority(b.game))
const button=(url,label)=>'<a class="boot-button" href="'+url+'">'+escapeHtml(label)+'</a>'
export const cover=entry=>{
 const illustration='seasonal-'+entry.game+'.svg'
 const asset=customCovers[entry.game]??(existsSync(new URL(illustration,artDirectory))?illustration:entry.game+'.webp')
 if(!existsSync(new URL(asset,artDirectory)))throw Error('Missing first-paint cover for '+entry.game+': '+asset)
 return artUrl+asset
}
export function venue(entry){
 const override=venueCopy[entry.id]
 if(override)return override
 const type=entry.category.split(' ')[0]
 return {
  Main:['Main Match','main'],Prize:['Prize Match','prize'],Prison:['Prison Match','prison'],
  Final:['Final Match','final'],Exile:['Exile Match','exile'],Hidden:['Hidden Stage','secret'],Secret:['Secret Chamber','secret'],
 }[type]??[entry.category,'other']
}
const venueLabels={
 th:{'Main Match':'เกมหลัก','Prize Match':'เกมชิงรางวัล','Prison Match':'เกมในคุก','Final Match':'รอบชิงชนะเลิศ','Exile Match':'เกมแดนเนรเทศ','Exile Showdown':'การประลองแดนเนรเทศ','Hidden Stage':'ด่านลับ','Secret Chamber':'ห้องลับ'},
 ko:{'Main Match':'메인 매치','Prize Match':'상금 매치','Prison Match':'감옥 매치','Final Match':'결승전','Exile Match':'유배지 매치','Exile Showdown':'유배지 대결','Hidden Stage':'히든 스테이지','Secret Chamber':'비밀의 방'},
 ja:{'Main Match':'メインマッチ','Prize Match':'賞金マッチ','Prison Match':'監獄マッチ','Final Match':'決勝戦','Exile Match':'追放マッチ','Exile Showdown':'追放対決','Hidden Stage':'隠しステージ','Secret Chamber':'秘密の部屋'},
 zh:{'Main Match':'主赛','Prize Match':'奖金赛','Prison Match':'监狱赛','Final Match':'决赛','Exile Match':'流放赛','Exile Showdown':'流放对决','Hidden Stage':'隐藏关卡','Secret Chamber':'秘密房间'},
}
export const localVenue=(entry,locale='en')=>venueLabels[locale]?.[venue(entry)[0]]??venue(entry)[0]
export function firstPaint({data,description,season,seasons,entries,locale='en'}){
 const t=(key,values)=>textFor(locale,key,values)
 const link=path=>'%BASE_URL%'+localizedPath(locale,path)+(locale==='en'&&(path===''||/^season\/[123]\/$/.test(path))?'?lang=en':'')
 const href=n=>link('season/'+n+'/')
 const cards=orderedCards(data)
 const nav=seasons.map(([title,n],i)=>'<a class="boot-tab boot-'+tones[i]+'" href="'+href(n)+'"'+(season===n?' aria-current="page"':'')+'><span aria-hidden="true">'+numeral[i]+'</span>'+escapeHtml(title)+'</a>').join('')
 const hero=season
  ?'<section class="boot-season boot-rule"><p class="boot-kicker">'+t('season',{n:season})+' · '+year[season]+'</p><h1>'+escapeHtml(seasons[season-1][0])+'</h1><p class="boot-season-summary">'+escapeHtml(description)+'</p>'+button('#room-entry',t('createRoom'))+'</section>'
  :'<section class="boot-hero"><picture><source media="(max-width:685px)" srcset="'+artUrl+'landing-hero-mobile.svg"><img src="'+artUrl+'landing-hero.svg" width="1200" height="660" alt="" fetchpriority="high"></picture><div><p class="boot-kicker">'+t('strategy')+'</p><h1>Imp Plan</h1><p>'+escapeHtml(description)+'</p>'+button('#play',t('browseGames'))+'</div></section>'
 const chapters=season?'':'<section class="boot-chapters" aria-label="'+t('browseSeason')+'">'+seasons.map(([title,n],i)=>{
  const total=entries.filter(g=>g.season===n), playable=total.filter(g=>g.game).length
  return '<a href="'+href(n)+'" class="boot-chapter boot-'+tones[i]+'"><img src="'+artUrl+'landing-season-'+n+'.svg" width="640" height="390" alt="" loading="lazy"><span><small>'+t('season',{n})+' · '+t('playable',{count:playable})+'</small><strong>'+escapeHtml(title)+'</strong></span></a>'
 }).join('')+'</section>'
 const gallery=cards.map((entry,index)=>{
  const [,style]=venue(entry)
  const game=localGame(entry,locale)
  return '<li class="boot-card"><article><a class="boot-card-link" data-game-guide href="'+link('games/'+gameSlug(entry)+'/')+'"><div class="boot-cover"><img src="'+cover(entry)+'" width="960" height="540" alt=""'+(index>=4?' loading="lazy"':'')+' decoding="async"><span class="boot-venue boot-venue-'+style+'">'+escapeHtml(localVenue(entry,locale))+'</span></div><h3>'+escapeHtml(game.title)+'</h3><span class="boot-guide-label">'+t('guideLink')+'</span></a><p class="boot-summary">'+escapeHtml(game.summary)+'</p></article></li>'
 }).join('')
 return '<div class="boot-shell" data-first-paint><header class="boot-header"><div class="boot-wrap"><div class="boot-mast"><a class="boot-brand" href="'+link('')+'"><img src="'+artUrl+'imp-plan-logo-512.png" width="34" height="34" alt=""><span><strong>Imp Plan</strong><small>'+t('fanProject')+'</small></span></a><span class="boot-alpha">'+t('alpha')+'</span></div><nav aria-label="'+t('seasons')+'">'+nav+'</nav>'+languageLinks(locale,season?'season/'+season+'/':'')+'</div></header>'
  +'<main class="boot-wrap"><aside class="boot-recovery" data-boot-recovery hidden><p role="status">'+t('bootPending')+'</p>'+button('?view=full',t('bootRetry'))+'</aside>'+hero+chapters+'<section id="play"><div class="boot-gallery-head boot-rule"><h2>'+t(season?'playSeason':'pickGame')+'</h2><span>'+t('playable',{count:cards.length})+'</span></div>'
  +'<div class="boot-tools"><a href="#room-entry">'+t('gameControls')+'</a><a href="'+link('games/')+'">'+t('guides')+'</a></div><ul class="boot-cards">'+gallery+'</ul></section>'
  +'<section class="boot-entry boot-rule" id="room-entry"><h2>'+t('openControls')+'</h2><p>'+t('reloadHelp')+'</p>'+button('?view=full',t('reload'))+'<p>'+t('noScript')+'</p></section>'
  +'</main>'
  +'<footer class="boot-wrap boot-footer"><p>'+t('footer')+'</p><a href="'+repository+'">'+t('repository')+'</a></footer></div>'
}


// This tiny inline helper must run even if the main module never arrives.
export const firstPaintRecovery = `(() => {
 const shell = document.querySelector('[data-first-paint]');
 if (!shell) return;
 const retries = [...shell.querySelectorAll('a[href="?view=full"]')];
 const notice = shell.querySelector('[data-boot-recovery]');
 // Leave fast visits and non-scripted indexing unchanged. The fallback
 // stays navigable if the module hangs or fails to load.
 const showRecovery = () => { if (shell.isConnected && notice) notice.hidden = false; };
 const onBootError = ({target}) => {
  if (target instanceof HTMLScriptElement && target.type === 'module') showRecovery();
 };
 window.addEventListener('error', onBootError, true);
 window.setTimeout(() => {
  showRecovery();
  window.removeEventListener('error', onBootError, true);
 }, 4500);
 const syncRetry = () => {
  const target = new URL(location.href);
  target.searchParams.set('view', 'full');
  for (const retry of retries) retry.href = target.href;
 };
 syncRetry();
 shell.addEventListener('focusin', syncRetry);
 shell.addEventListener('pointerdown', syncRetry);
 shell.addEventListener('click', (event) => {
  const link = event.target.closest('a');
  if (!link || !shell.contains(link)) return;
  if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  if (retries.includes(link)) {
   syncRetry();
   // A link to the same URL with a fragment need not request a new document.
   if (link.href === location.href) {
    event.preventDefault();
    location.reload();
   }
   return;
  }
  if (!location.hash.slice(1).startsWith('/join?')) return;
  const href = link.getAttribute('href');
  if (!['#play', '#room-entry'].includes(href)) return;
  const section = document.getElementById(href.slice(1));
  if (!section) return;
  event.preventDefault();
  section.tabIndex = -1;
  section.focus({preventScroll: true});
  section.scrollIntoView();
 });
})();`
