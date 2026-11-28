export const sigilRules={columns:4,rows:3,tiles:12,echoes:3,rounds:6,influence:16,crestGain:2,suspicion:1,min:3,max:16,reviewMs:16_000} as const
export const sigilCosts={inspect:1,survey:1,exchange:2,pass:0} as const
export const sigilSlotMax=sigilRules.rounds*3-1
type Glyph='crest'|'echo'
type Research={kind:'inspect';tile:number}|{kind:'survey'|'exchange';first:number;second:number}|{kind:'pass'}
export type SigilAction=Research|{kind:'nominate';tile:number}|{kind:'abstain'}|{kind:'next'}
type Phase={kind:'research'|'nominate';deadline:number}|{kind:'review';nextAt:number}|{kind:'finished'}
type Survey={id:string;folios:[number,number];echoes:number}
type Exchange={id:string;first:number;second:number}
type Reveal={tiles:{tile:number;glyph:Glyph}[];seats:{id:string;tile:number|null;glyph:Glyph|null}[]}
export type SigilState={
 seats:string[];influence:number[];suspicion:number[];openingInfluence:number[];round:number;opener:number;
 phase:Phase;window:number;deal:readonly (readonly number[])[];mapping:number[];research:(Research|null)[];
 nominees:(number|null|undefined)[];notes:(number|null)[];survey:Survey[];exchanges:Exchange[];reveal:Reveal|null;end:'rounds'|'clock'|null
}
const validTile=(n:number)=>Number.isInteger(n)&&n>=0&&n<sigilRules.tiles
export function sigilAdjacent(a:number,b:number){
 const {columns}=sigilRules
 return validTile(a)&&validTile(b)&&Math.abs(a%columns-b%columns)+Math.abs(Math.floor(a/columns)-Math.floor(b/columns))===1
}
function rng(seed:number){
 let n=seed|0
 return (bound:number)=>{
  n=(n+0x6d2b79f5)|0
  let x=Math.imul(n^n>>>15,n|1)
  x^=x+Math.imul(x^x>>>7,x|61)
  return ((x^x>>>14)>>>0)%bound
 }
}
export function sigilDeal(random:(bound:number)=>number):number[][]{
 return Array.from({length:sigilRules.rounds},()=>{
  const ids=Array.from({length:sigilRules.tiles},(_,i)=>i)
  for(let i=ids.length-1;i>0;i--){const j=random(i+1);[ids[i],ids[j]]=[ids[j],ids[i]]}
  return ids.slice(0,sigilRules.echoes)
 })
}
const stamp=(array:number[])=>[...array]
export const sigilSlot=(g:SigilState)=>(g.round-1)*3+(g.phase.kind==='research'?0:g.phase.kind==='nominate'?1:2)
const glyph=(g:SigilState,folio:number):Glyph=>g.deal[g.round-1].includes(folio)?'echo':'crest'
function begin(g:SigilState,now:number):SigilState{
 return {...g,round:g.round+1,opener:g.round?(g.opener+1)%g.seats.length:g.opener,openingInfluence:stamp(g.influence),
  phase:{kind:'research',deadline:now+g.window},mapping:Array.from({length:sigilRules.tiles},(_,i)=>i),
  research:g.seats.map(()=>null),nominees:g.seats.map(()=>undefined),notes:g.seats.map(()=>null),survey:[],exchanges:[],reveal:null}
}
export function sigilStart(seats:readonly string[],seed:number,now:number,window:number,deal:readonly (readonly number[])[]=sigilDeal(rng(seed))):SigilState{
 if(seats.length<sigilRules.min||seats.length>sigilRules.max||new Set(seats).size!==seats.length||seats.some(s=>!s))throw RangeError('Sigil Deduction requires 3–16 distinct seats.')
 return begin({seats:[...seats],influence:seats.map(()=>sigilRules.influence),suspicion:seats.map(()=>0),openingInfluence:[],round:0,opener:(seed>>>0)%seats.length,
  phase:{kind:'finished'},window,deal,mapping:[],research:[],nominees:[],notes:[],survey:[],exchanges:[],reveal:null,end:null},now)
}
function submitResearch(g:SigilState,now:number):SigilState{
 const mapping=[...g.mapping],notes=[...g.notes],influence=[...g.influence]
 const survey:Survey[]=[],exchanges:Exchange[]=[]
 for(let offset=0;offset<g.seats.length;offset++){
  const i=(g.opener+offset)%g.seats.length,choice=g.research[i]
  if(!choice)continue
  influence[i]-=sigilCosts[choice.kind]
  if(choice.kind==='inspect')notes[i]=mapping[choice.tile]
  else if(choice.kind==='survey'){
   const folios:[number,number]=[mapping[choice.first],mapping[choice.second]]
   survey.push({id:g.seats[i],folios,echoes:folios.filter(id=>glyph(g,id)==='echo').length})
  }else if(choice.kind==='exchange'){
   const {first,second}=choice
   ;[mapping[first],mapping[second]]=[mapping[second],mapping[first]]
   exchanges.push({id:g.seats[i],first,second})
  }
 }
 return {...g,mapping,notes,influence,survey,exchanges,phase:{kind:'nominate',deadline:now+g.window}}
}
function settle(g:SigilState,now:number):SigilState{
 const seats=g.seats.map((id,i)=>{
  const tile=g.nominees[i]??null
  return {id,tile,glyph:tile===null?null:glyph(g,g.mapping[tile])}
 })
 const reveals=Array.from(new Set(seats.flatMap(s=>s.tile===null?[]:[s.tile]))).sort((a,b)=>a-b)
 const tiles=reveals.map(tile=>({tile,glyph:glyph(g,g.mapping[tile])}))
 const influence=g.influence.map((points,i)=>points+(seats[i].glyph==='crest'?sigilRules.crestGain:0))
 const suspicion=g.suspicion.map((points,i)=>points+(seats[i].glyph==='crest'?0:sigilRules.suspicion))
 const done=g.round===sigilRules.rounds
 return {...g,influence,suspicion,reveal:{tiles,seats},phase:done?{kind:'finished'}:{kind:'review',nextAt:now+sigilRules.reviewMs},end:done?'rounds':null}
}
function legalResearch(action:SigilAction,influence:number):action is Research{
 if(action.kind==='pass')return true
 if(action.kind==='inspect')return influence>=sigilCosts.inspect&&validTile(action.tile)
 if(action.kind==='survey')return influence>=sigilCosts.survey&&sigilAdjacent(action.first,action.second)
 return action.kind==='exchange'&&influence>=sigilCosts.exchange&&validTile(action.first)&&validTile(action.second)&&action.first!==action.second
}
export function sigilApply(g:SigilState,seat:string,action:SigilAction,now:number):SigilState|null{
 const i=g.seats.indexOf(seat),p=g.phase
 if(i<0||!action||typeof action!=='object'||('deadline' in p&&now>=p.deadline)||('nextAt' in p&&now>=p.nextAt))return null
 if(p.kind==='review')return action.kind==='next'?begin(g,now):null
 if(p.kind==='research'){
  if(g.research[i]||!legalResearch(action,g.influence[i]))return null
  const next={...g,research:g.research.map((choice,k)=>k===i?{...action}:choice)}
  return next.research.every(Boolean)?submitResearch(next,now):next
 }
 if(p.kind!=='nominate'||g.nominees[i]!==undefined||action.kind!=='abstain'&&(action.kind!=='nominate'||!validTile(action.tile)))return null
 const next={...g,nominees:g.nominees.map((tile,k)=>k===i?action.kind==='abstain'?null:action.tile:tile)}
 return next.nominees.every(t=>t!==undefined)?settle(next,now):next
}
export function sigilTick(g:SigilState,now:number):SigilState{
 const p=g.phase
 if(p.kind==='research'&&now>=p.deadline)return submitResearch(g,now)
 if(p.kind==='nominate'&&now>=p.deadline)return settle(g,now)
 if(p.kind==='review'&&now>=p.nextAt)return begin(g,now)
 return g
}
export function sigilClose(g:SigilState):SigilState{
 const canceled=g.phase.kind==='research'||g.phase.kind==='nominate'
 return {...g,phase:{kind:'finished'},end:'clock',influence:canceled?[...g.openingInfluence]:g.influence,notes:g.notes.map(()=>null),
  survey:canceled?[]:g.survey,exchanges:canceled?[]:g.exchanges,reveal:canceled?null:g.reveal}
}
export function sigilStandings(g:SigilState){
 const order=g.seats.map((id,i)=>({id,influence:g.influence[i],suspicion:g.suspicion[i]}))
 order.sort((a,b)=>a.suspicion-b.suspicion||b.influence-a.influence)
 return order.map(r=>({...r,rank:order.findIndex(p=>p.suspicion===r.suspicion&&p.influence===r.influence)+1}))
}
export function sigilView(g:SigilState,seat?:string,host=false){
 const i=seat===undefined?-1:g.seats.indexOf(seat),p=g.phase,own=i>=0&&(p.kind==='research'||p.kind==='nominate')
 const known=g.notes[i]
 const mine=own?{id:seat!,influence:g.influence[i],committed:p.kind==='research'?g.research[i]!==null:g.nominees[i]!==undefined,
   nomination:g.nominees[i]??null,notes:known===null?[]:[{tile:g.mapping.indexOf(known),glyph:glyph(g,known)}]}:null
 const scores=g.seats.map((id,k)=>({id,influence:g.influence[k],suspicion:g.suspicion[k]}))
 const standings=p.kind==='finished'?sigilStandings(g):[]
 return {scores,standings,mine,phase:p.kind,round:g.round,slot:sigilSlot(g),opener:g.seats[g.opener],end:g.end,canNext:host&&i>=0&&p.kind==='review',
  deadline:'deadline' in p?p.deadline:null,surveys:g.survey.map(s=>({id:s.id,tiles:s.folios.map(f=>g.mapping.indexOf(f)),echoes:s.echoes})),
  exchanges:g.exchanges.map(s=>({...s})),
  reveal:g.reveal?{tiles:g.reveal.tiles.map(r=>({...r})),seats:g.reveal.seats.map(r=>({...r}))}:null}
}
export type SigilView=ReturnType<typeof sigilView>
function deduction(v:SigilView){
 const risk=Array<number>(sigilRules.tiles).fill(0)
 let total=0
 for(let a=0;a<sigilRules.tiles;a++)for(let b=a+1;b<sigilRules.tiles;b++)for(let c=b+1;c<sigilRules.tiles;c++){
  const echoes=[a,b,c]
  if(v.mine?.notes.some(n=>(n.glyph==='echo')!==echoes.includes(n.tile)))continue
  if(v.surveys.some(s=>s.tiles.filter(tile=>echoes.includes(tile)).length!==s.echoes))continue
  for(const i of echoes)risk[i]++
  total++
 }
 return total?risk.map(v=>v/total):risk
}
export function sigilBot(v:SigilView,seat:string,seed:number,level:'easy'|'normal'|'hard'='normal'):SigilAction|null{
 if(!v.mine||v.mine.id!==seat||v.mine.committed)return null
 const random=rng(seed^Math.imul(v.round+1,0x85ebca6b))
 const tile=random(sigilRules.tiles)
 if(v.phase==='research'){
  if(v.mine.influence<sigilCosts.inspect||level==='easy')return {kind:'pass'}
  if(level==='normal'&&random(3)===0){
   const second=tile%sigilRules.columns===sigilRules.columns-1?tile-1:tile+1
   return {kind:'survey',first:tile,second}
  }
  return {kind:'inspect',tile}
 }
 if(v.phase==='nominate'){
  const risk=deduction(v)
  const least=Math.min(...risk)
  const eligible=risk.flatMap((value,i)=>value===least?[i]:[])
  return {kind:'nominate',tile:eligible[random(eligible.length)]}
 }
 return null
}
