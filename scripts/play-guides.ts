import {createParser} from '@openuidev/lang-core'
import type {Plugin} from 'vite'
import {z} from 'zod'
import catalog from '../src/catalog.json'

// Resolve the authored OpenUI tree at build time. Only static, checked steps
// are shipped. No player data, dynamic expressions or remote queries are used.
const str={type:'string'}
const children=(type:string)=>({type:'array',items:{$ref:'#/$defs/'+type}})
const component=(properties:Record<string,object>)=>({type:'object',properties,required:Object.keys(properties)})
const schema={$defs:{
 Collection:component({guides:children('Guide')}),
 Guide:component({game:str,steps:children('Step')}),
 Step:component({icon:str,en:str,th:str}),
}}
const element=<T extends z.ZodType>(type:string,props:T)=>z.object({typeName:z.literal(type),partial:z.literal(false),props})
const label=z.string().trim().min(1)
const step=element('Step',z.object({icon:label,en:label,th:label}))
const guide=element('Guide',z.object({game:label,steps:z.array(step).length(3)}))
const collection=element('Collection',z.object({guides:z.array(guide)}))
export function compileGuides(source:string){
 const {root,meta}=createParser(schema,'Collection').parse(source)
 if(meta.errors.length||meta.incomplete||meta.orphaned.length||meta.unresolved.length)throw Error(JSON.stringify(meta))
 const expected=new Set([...catalog.map(row=>row.game),'hold','episode'])
 const tree=collection.parse(root).props
 const result=Object.fromEntries(tree.guides.map(({props:{game,steps}})=>{
  if(!expected.delete(game))throw Error('Unknown or repeated guide '+game)
  return [game,steps.map(s=>s.props)]
 }))
 if(expected.size)throw Error('Missing guides '+[...expected].join(', '))
 return result
}
export function playGuides():Plugin{
 return {name:'imp-plan-play-guides',enforce:'pre',transform(source,id){
  if(id.endsWith('/play-guides.openui'))return {code:'export default '+JSON.stringify(compileGuides(source)),map:null}
 }}
}
