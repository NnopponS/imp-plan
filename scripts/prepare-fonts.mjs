import {copyFileSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs'

const root=new URL('../',import.meta.url)
const output=new URL('public/fonts/',root)
const files=new URL('files/',output)
const licenses=new URL('licenses/',output)
for(const dir of [files,licenses])mkdirSync(dir,{recursive:true})

// The dependency lock pins Fontsource's subset data. CSS references only local
// WOFF2 subsets; browsers fetch the unicode ranges needed by the current locale.
const families={
 en:[['@fontsource-variable/manrope','index','Manrope'],['@fontsource-variable/outfit','index','Outfit']],
 th:[['@fontsource/kanit',[400,500,600,700]]],
 ko:[['@fontsource/ibm-plex-sans-kr',[400,500,600,700]]],
 ja:[['@fontsource/zen-kaku-gothic-new',[400,500,700]]],
 zh:[['@fontsource-variable/noto-sans-sc','index','Noto Sans SC']],
}
for(const [locale,fonts] of Object.entries(families)){
 const css=fonts.flatMap(([name,weights,alias])=>{
  const source=new URL('node_modules/'+name+'/',root)
  copyFileSync(new URL('LICENSE',source),new URL(name.split('/')[1]+'.txt',licenses))
  return (Array.isArray(weights)?weights:[weights]).map(weight=>{
   let sheet=readFileSync(new URL(weight+'.css',source),'utf8')
   if(alias)sheet=sheet.replaceAll(`font-family: '${alias} Variable';`,`font-family: '${alias}';`)
   const seen=new Set()
   sheet=sheet.replaceAll(/, url\(\.\/files\/[a-z0-9-]+\.woff\) format\('woff'\)/g,'')
    .replaceAll(/url\(\.\/files\/([a-z0-9-]+\.woff2)\)/g,(_,file)=>{
     if(!seen.has(file))copyFileSync(new URL('files/'+file,source),new URL(file,files))
     seen.add(file)
     return 'url(files/'+file+')'
    })
   if(!seen.size||sheet.includes('url(./files/'))throw Error('Unexpected Fontsource format: '+name+' '+weight)
   return sheet
  })
 }).join('\n')
 writeFileSync(new URL(locale+'.css',output),css)
}
