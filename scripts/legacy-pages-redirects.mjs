import {existsSync,writeFileSync} from 'node:fs'
import {appPaths,escapeHtml,guidePaths,locales} from './site-data.mjs'

const destination='https://imp-plan.pages.dev/'
const dist=new URL('../dist/',import.meta.url)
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
