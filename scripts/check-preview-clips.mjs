import {createHash} from 'node:crypto'
import {readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {entries} from './game-guides.mjs'

const write=process.argv.includes('--write')
const manifestPath='src/preview-clips.generated.json'
const dir='public/preview-clips/'
const art=readdirSync('public/art').filter(p=>p.endsWith('.svg')&&readFileSync('public/art/'+p,'utf8').includes('data-cover-at='))
const games=entries.flatMap(entry=>entry.game?[entry.game]:[])
if(art.length!==68||games.length!==64||new Set(games).size!==64)throw Error('Expected 64 games, 68 cover crops')
const stems=[...art.map(p=>p.slice(0,-4)),...games.map(game=>'rule-'+game)].sort()
const hash=bytes=>createHash('sha256').update(bytes).digest('hex')
const assets={}
let total=0,large=0
for(const stem of stems){
 const formats={}
 for(const ext of ['mp4','webm']){
  const file=stem+'.'+ext,bytes=readFileSync(dir+file)
  const valid=ext==='mp4'?bytes.subarray(4,8).toString()==='ftyp':bytes.subarray(0,4).readUInt32BE(0)===0x1a45dfa3
  if(!valid||bytes.length<1500||bytes.length>150000)throw Error('Bad clip or over budget: '+file)
  formats[ext]=hash(bytes).slice(0,16)
  total+=bytes.length
  large=Math.max(large,bytes.length)
 }
 assets[stem]=formats
}
if(total>12_000_000)throw Error('Total preview library is over budget')
if(readdirSync(dir).length!==stems.length*2)throw Error('Unexpected files in preview library')
const expected=JSON.stringify(assets,null,1)+'\n'
if(write)writeFileSync(manifestPath,expected)
else if(expected!==readFileSync(manifestPath,'utf8'))throw Error('Stale preview manifest. Run npm run previews:index after regenerating.')
console.log(stems.length+' variants ('+(stems.length*2)+' files), '+total+' total bytes; max clip '+large+' bytes')
