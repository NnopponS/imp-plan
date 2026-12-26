import {fileURLToPath} from 'node:url'
import {playGuides} from './scripts/play-guides'
import {defineConfig} from 'vite'
const entry=(p:string)=>fileURLToPath(new URL(p,import.meta.url))
const languagePaths=['','th/','ko/','ja/','zh/']
const inputs=Object.fromEntries(languagePaths.flatMap((locale,i)=>[
 ['home-'+i,entry('./'+locale+'index.html')],
 ...[1,2,3].map(season=>['season-'+i+'-'+season,entry('./'+locale+'season/'+season+'/index.html')]),
]))
export default defineConfig({
 // Worktrees can share installed dependencies without sharing Vite's dev optimizer.
 plugins:[playGuides()],
 cacheDir:'.vite-local-cache',
 base:process.env.PAGES_BASE || '/imp-plan/',
 build:{rollupOptions:{input:inputs}}
})
