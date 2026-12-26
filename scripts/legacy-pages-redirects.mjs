import {cpSync,existsSync,readFileSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {build} from 'vite'
import {appPaths,escapeHtml,guidePaths,locales} from './site-data.mjs'

const destination='https://imp-plan.pages.dev/'
const dist=new URL('../dist/',import.meta.url)
// Keep existing bookmarks on the canonical host. The explicit /play/ link runs
// on GitHub Pages, with its own asset base, localized routes and worker scope.
const mirror=new URL('play/',dist)
const base='/imp-plan/play/'
await build({base,build:{outDir:fileURLToPath(mirror),emptyOutDir:true}})
for(const locale of locales){
 const dir=locale.id==='en'?'games/':locale.id+'/games/'
 cpSync(new URL(dir,dist),new URL(dir,mirror),{recursive:true})
}
for(const path of [...appPaths,...guidePaths]){
 const copy=new URL(path+'index.html',mirror)
 const html=readFileSync(copy,'utf8')
 if(appPaths.includes(path)&&!html.includes('src="'+base+'assets/'))throw Error('Missing playable module at '+path)
 writeFileSync(copy,html.replace(/<meta name="robots"[^>]*>/,'<meta name="robots" content="noindex,follow">'))
}
execFileSync(process.execPath,[fileURLToPath(new URL('build-offline.mjs',import.meta.url)),'--pages-play'],{stdio:'inherit'})

for(const path of [...appPaths,...guidePaths]){
 const file=new URL(path+'index.html',dist)
 if(!existsSync(file))throw new Error('Missing built legacy page: '+path)
 const target=destination+path
 const href=escapeHtml(target)
 const locale=locales.find(item=>item.id!=='en'&&path.startsWith(item.id+'/'))??locales[0]
 writeFileSync(file,`<!doctype html>
<html lang="${locale.lang}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Imp Plan</title>
<link rel="canonical" href="${href}">
<script>location.replace(${JSON.stringify(target)}+location.search+location.hash)</script>
<meta http-equiv="refresh" content="0;url=${href}">
</head><body><main><h1>Imp Plan</h1><a href="${href}">imp-plan.pages.dev</a></main></body></html>
`)
}
console.log(`Prepared ${appPaths.length+guidePaths.length} same-route redirects for legacy GitHub Pages links.`)
