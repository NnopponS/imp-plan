import assert from 'node:assert/strict'
import {existsSync,readFileSync,statSync} from 'node:fs'
import {workedSearchExample} from './search-game-examples.mjs'
import {appPaths,brandLogo,favicon,shareCard,games,guidePaths,locales,localGame,localizedPath,site} from './site-data.mjs'

const dist=new URL('../dist/',import.meta.url)
const paths=[...appPaths,...guidePaths]
const expected=new Set(paths.map(path=>site+path))
const decode=text=>text.replaceAll('&quot;','"').replaceAll('&gt;','>').replaceAll('&lt;','<').replaceAll('&amp;','&')
const attributes=tag=>Object.fromEntries([...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map(([,name,value])=>[name,decode(value)]))
const tags=(html,name)=>[...html.matchAll(new RegExp('<'+name+'\\b[^>]*>','g'))].map(match=>attributes(match[0]))
const read=path=>readFileSync(new URL(path,dist),'utf8')
const byUrl=new Map()
assert(read('robots.txt').includes('Sitemap: '+site+'sitemap.xml'),'robots.txt must announce the same canonical sitemap')
for(const [file,size] of [[brandLogo,512],[favicon,96]]){
 const buffer=readFileSync(new URL(file,dist))
 assert.equal(buffer.toString('hex',0,8),'89504e470d0a1a0a',file+' PNG signature')
 assert.deepEqual([buffer.readUInt32BE(16),buffer.readUInt32BE(20)],[size,size],file+' dimensions')
}
const jpeg=readFileSync(new URL(shareCard,dist))
assert.equal(jpeg.readUInt16BE(0),0xffd8,'share card JPEG signature')
assert(jpeg.length<250_000,'share card exceeds 250 KB')
const fontStylesheets=JSON.parse(readFileSync(new URL('../src/locales/fonts.json',import.meta.url),'utf8'))
for(const path of Object.values(fontStylesheets)){
 const css=read(path)
 const references=[...css.matchAll(/url\((files\/[a-z0-9-]+\.woff2)\)/g)]
 assert(references.length,path+' must have local WOFF2 faces')
 for(const [,file] of references)assert(statSync(new URL('fonts/'+file,dist)).size>0,path+' missing '+file)
}
for(const path of paths){
 const html=read(path+'index.html')
 const body=html.split(/<body\b[^>]*>/)[1]?.split('</body>')[0]??''
 const locale=locales.find(item=>item.id!=='en'&&path.startsWith(item.id+'/'))??locales[0]
 const originalPath=locale.id==='en'?path:path.slice(locale.id.length+1)
 const url=site+path
 const label=locale.id+': '+originalPath
 const links=tags(html,'link')
 const metas=tags(html,'meta')
 const fonts=links.filter(link=>Object.hasOwn(link,'data-imp-locale-font'))
 assert.equal(fonts.length,1,label+' must load the selected language font once')
 assert.equal(fonts[0]['data-imp-locale-font'],locale.id,label+' font locale')
 const assetRoot=appPaths.includes(path)&&process.env.PAGES_BASE?new URL(process.env.PAGES_BASE,site).href:site
 assert.equal(new URL(fonts[0].href,url).href,new URL(fontStylesheets[locale.id],assetRoot).href,label+' must load the correct same-origin font')
 assert(!links.some(link=>/fonts\.(googleapis|gstatic)\.com/.test(link.href??'')),label+' must not contact font CDNs')
 const canonicals=links.filter(link=>link.rel==='canonical')
 assert.deepEqual(canonicals.map(link=>link.href),[url],label+' must have one self canonical')
 assert.equal(tags(html,'html')[0].lang,locale.lang,label+' language')
 assert.equal([...html.matchAll(/<h1\b/g)].length,1,label+' needs a single main heading')
 assert(!/<meta[^>]+(?:noindex|nofollow)/i.test(html),label+' must be indexable')
 assert(!/%BASE_URL%|\/src\/main\.tsx/.test(html),label+' contains unbuilt source paths')
 const title=decode(html.match(/<title>([^<]+)<\/title>/)?.[1]??'')
 const description=metas.find(meta=>meta.name==='description')?.content
 assert(title.length>8&&description?.length>30,label+' title and description')
 assert.equal(metas.find(meta=>meta.name==='robots')?.content,'max-image-preview:large',label+' image preview permission')
 assert.equal(metas.find(meta=>meta.property==='og:image')?.content,site+shareCard,label+' branded Open Graph card')
 assert.equal(metas.find(meta=>meta.name==='twitter:image')?.content,site+shareCard,label+' branded share card')
 const icon=links.find(link=>link.rel==='icon')
 assert.equal(icon?.sizes,'96x96',label+' favicon dimensions')
 assert.equal(new URL(icon.href,url).href,new URL(favicon,assetRoot).href,label+' favicon URL')
 assert.equal(metas.find(meta=>meta.property==='og:url')?.content,url,label+' share URL')
 assert.equal(metas.find(meta=>meta.property==='og:title')?.content,title,label+' share title')
 assert.equal(metas.find(meta=>meta.property==='og:description')?.content,description,label+' share description')
 assert.equal(metas.find(meta=>meta.name==='twitter:description')?.content,description,label+' Twitter description')
 const alternates=links.filter(link=>link.rel==='alternate')
 assert.deepEqual(new Map(alternates.map(link=>[link.hreflang,link.href])),new Map([
  ...locales.map(item=>[item.lang,site+localizedPath(item.id,originalPath)]),['x-default',site+originalPath],
 ]),label+' language alternates')
 assert.equal(alternates.length,locales.length+1,label+' duplicate language alternates')
 const languageNav=html.match(/<nav class="language-links"[^>]*>([\s\S]*?)<\/nav>/)?.[1]??''
 const languageChoices=tags(languageNav,'a')
 assert.equal(languageChoices.length,locales.length,label+' native language choices')
 for(const choice of locales){
  const target=languageChoices.find(link=>link.hreflang===choice.lang)?.href
  assert(target,label+' missing language choice '+choice.id)
  const resolved=new URL(target,url)
  assert.equal(resolved.origin+resolved.pathname,site+localizedPath(choice.id,originalPath),label+' equivalent language target')
  assert.deepEqual([...resolved.searchParams],choice.id==='en'?[['lang','en']]:[],label+' explicit language intent '+choice.id)
  assert.equal(resolved.hash,'',label+' language target should preserve the page, not an unrelated anchor')
 }
 const scripts=[...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
 assert.equal(scripts.length,1,label+' structured data block')
 const data=JSON.parse(scripts[0][1])
 assert.equal(data['@context'],'https://schema.org',label+' schema context')
 const page=data['@graph'].find(item=>['CollectionPage','WebPage'].includes(item['@type']))
 assert.equal(page?.url,url,label+' structured page URL')
 assert.equal(page?.inLanguage,locale.lang,label+' structured language')
 const preferred=data['@graph'].find(node=>node['@id']===page?.primaryImageOfPage?.['@id'])
 assert.equal(preferred?.['@type'],'ImageObject',label+' preferred image type')
 const gameNode=data['@graph'].find(node=>node['@type']==='VideoGame')
 assert.equal(preferred?.url,gameNode?.image??site+brandLogo,label+' preferred image')
 assert(existsSync(new URL(preferred.url.slice(site.length),dist)),label+' preferred image missing')
 assert(!/"(?:aggregateRating|review|ratingValue)"/.test(scripts[0][1]),label+' must not invent ratings')
 for(const node of data['@graph']){
  if(node['@type']==='ItemList'){
   assert.equal(node.numberOfItems,node.itemListElement.length,label+' list count')
   for(const item of node.itemListElement){
    assert(expected.has(item.url),label+' structured list URL missing: '+item.url)
    assert(body.includes(item.name.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')),label+' structured list name must be visible')
   }
  }
 }
 for(const tag of [...tags(html,'a'),...tags(html,'link'),...tags(html,'img'),...tags(html,'script')]){
  const target=tag.href??tag.src
  if(!target||target.startsWith('data:'))continue
  const resolved=new URL(target,url)
  if(!resolved.href.startsWith(site))continue
  const relative=decodeURIComponent(resolved.pathname.slice(new URL(site).pathname.length))
  const file=new URL(relative,dist)
  assert(existsSync(file),label+' broken internal URL: '+target)
  if(statSync(file).isDirectory())assert(existsSync(new URL('index.html',file.href.endsWith('/')?file:new URL(file.href+'/'))),label+' missing document: '+target)
 }
 byUrl.set(url,{alternates,html,body})
}
// Return links are required for language relationships to be meaningful.
for(const [url,{alternates}] of byUrl){
 for(const alternate of alternates){
  assert(byUrl.get(alternate.href)?.alternates.some(link=>link.href===url),'Missing return language link: '+url+' -> '+alternate.href)
 }
}
for(const locale of locales){
 for(const game of games){
  const path=localizedPath(locale.id,'games/'+game.slug+'/')
  const {html,body}=byUrl.get(site+path)
  const example=workedSearchExample(locale.id,game.slug)
  if(example){
   assert(body.includes('data-worked-example')&&example.every(text=>body.includes(text)),'Missing crawlable worked example: '+path)
  }
  const summary=localGame(game,locale.id).summary
  assert(body.includes(summary.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')),'Missing visible translated summary: '+path)
  for(const [linkClass,intent] of [['play','play'],['guide-setup','practice']]){
   const entry=tags(html,'a').find(link=>link.class===linkClass)?.href
   assert(entry,'Missing '+intent+' target: '+path)
   const entryUrl=new URL(entry,site+path)
   assert.equal(entryUrl.origin+entryUrl.pathname,site+localizedPath(locale.id,'season/'+game.season+'/'),'Wrong '+intent+' page: '+path)
   assert.deepEqual([...entryUrl.searchParams].sort(),[[intent,game.game],...(locale.id==='en'?[['lang','en']]:[])].sort(),'Wrong '+intent+' or explicit locale intent: '+path)
   assert.equal(entryUrl.hash,'','Unexpected '+intent+' fragment: '+path)
  }
  assert(!/<script\b(?![^>]*type="application\/ld\+json")/i.test(html),'Guide should not mount or redirect to the game automatically: '+path)
 }
 for(const path of ['',...['1','2','3'].map(season=>'season/'+season+'/')]){
  const html=byUrl.get(site+localizedPath(locale.id,path)).html
  const links=[...html.matchAll(/<a\b[^>]*data-game-guide[^>]*>/g)].map(match=>attributes(match[0]))
  const selected=path?Number(path.split('/')[1]):undefined
  assert.equal(links.length,games.filter(game=>!selected||game.season===selected).length,'Every static card needs a guide link')
 }
}
assert.match(read('index.html'),/<title>Imp Plan \| The Devil’s Plan Fan Games<\/title>/,'English search title should be concise and branded')
assert.match(read('th/index.html'),/<title>Imp Plan \| เล่นเกม The Devil’s Plan ออนไลน์ฟรี<\/title>/,'Thai search title should match the Thai landing page')
const sitemap=read('sitemap.xml')
const sitemapUrls=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([,url])=>decode(url))
assert.equal(sitemapUrls.length,expected.size,'Sitemap contains duplicate or missing pages')
assert.deepEqual(new Set(sitemapUrls),expected,'Sitemap must list exactly the canonical pages')
assert(!/<(?:priority|changefreq|lastmod)>/.test(sitemap),'Avoid unsupported or fabricated sitemap metadata')
assert.equal(read('google0eea308fa66955eb.html').trim(),'google-site-verification: google0eea308fa66955eb.html','Keep the existing Search Console verification file')
console.log('Discovery verified: '+paths.length+' canonical documents, '+locales.length+' languages, '+games.length+' games; reciprocal alternates, content, links, practice targets, metadata, JSON-LD and sitemap agree.')
