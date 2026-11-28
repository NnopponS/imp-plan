// All quantities and credits belong only to this game. The host owns the rule assignments.
export const marketStocks=[{code:'A',name:'Aster Glass'},{code:'B',name:'Brassworks'},{code:'C',name:'Cinder Rail'},{code:'D',name:'Dusk Loom'},{code:'E',name:'Echo Press'}] as const
export const marketRounds=8,marketFamilyRound=4,marketRuleRound=7,marketClueCost=5,marketOrderLimit=5,marketReviewMs=3500
export const marketFamilies={trend:'Round trend',signal:'Lagged signal',cycle:'Odd / even',anchor:'Price anchor',crowd:'Crowd flow'} as const
type Family=keyof typeof marketFamilies
type Tick={round:number;indicator:number;previousIndicator:number;net:number;seatCount:number}
const crowdStep=({net,seatCount}:Tick)=>Math.sign(net)*Math.min(4,Math.ceil(Math.abs(net)/seatCount))
const anchor=(price:number,target:number)=>Math.max(-2,Math.min(2,target-price))
const rule=(family:Family,title:string,detail:string,delta:(price:number,tick:Tick)=>number)=>({family,title,detail,delta})
export const marketRules={
 build:rule('trend','Slow build','+1 through round 4, then +3.',(_,{round})=>round<=4?1:3),
 reverse:rule('trend','Trend reversal','+1 through round 4, then −3.',(_,{round})=>round<=4?1:-3),
 signal:rule('signal','Echo the signal','Add 3 × the previous round’s signal.',(_,{previousIndicator})=>3*previousIndicator),
 'signal-inverse':rule('signal','Invert the signal','Subtract 3 × the previous round’s signal.',(_,{previousIndicator})=>-3*previousIndicator),
 odd:rule('cycle','Odd round lift','+3 in odd rounds and −2 in even rounds.',(_,{round})=>round%2!==0?3:-2),
 even:rule('cycle','Even round lift','+3 in even rounds and −2 in odd rounds.',(_,{round})=>round%2===0?3:-2),
 'anchor-12':rule('anchor','Home at 12','Move up to 2 chips toward 12.',price=>anchor(price,12)),
 'anchor-18':rule('anchor','Home at 18','Move up to 2 chips toward 18.',price=>anchor(price,18)),
 crowd:rule('crowd','Follow the crowd','Move with net buys minus sells, by 1 chip per seat’s worth of shares (rounded up, max 4).',(_,tick)=>crowdStep(tick)),
 'crowd-inverse':rule('crowd','Fade the crowd','Move against net buys minus sells, by 1 chip per seat’s worth of shares (rounded up, max 4).',(_,tick)=>-crowdStep(tick)),
} as const
export type MarketRule=keyof typeof marketRules
const keys=Object.keys(marketRules) as MarketRule[]
export type MarketAction={kind:'lock';orders:readonly number[]}|{kind:'clue';stock:number}
type Portfolio={cash:number;holdings:readonly number[]}
type Step={round:number;indicator:number;previousIndicator:number;net:readonly number[];open:readonly number[];close:readonly number[]}
type Clue={stock:number;rule:MarketRule}
type Result={seat:string;worth:number;rank:number}
type Phase='trade'|'review'|'done'
export type MarketState=Readonly<{
 phase:Phase;round:number;opened:number;deadline:number|null;window:number;seats:readonly string[]
 rules:readonly MarketRule[];indicators:readonly number[];prices:readonly number[];sample:readonly Step[];history:readonly Step[]
 portfolios:readonly Portfolio[];orders:readonly (readonly number[]|null)[];clues:readonly (Clue|null)[]
 results:readonly Result[]|null
}>
export type MarketView={
 phase:Phase;round:number;deadline:number|null;seatCount:number;prices:readonly number[];indicator:number;previousIndicator:number
 sample:readonly Step[];history:readonly Step[];disclosures:({family?:Family;rule?:MarketRule})[]
 mine:(Portfolio&{worth:number;clue:Clue|null;orders:readonly number[]|null})|null;results:Result[]|null;leaders:string[]
}
export const marketPrice=(r:MarketRule,price:number,tick:Tick)=>Math.min(30,Math.max(1,price+marketRules[r].delta(price,tick)))
const five=(n=0)=>marketStocks.map(()=>n)
const validClock=(clock:number)=>Number.isSafeInteger(clock)&&clock>=0&&clock<Number.MAX_SAFE_INTEGER-1_000_000
const worth=(p:Portfolio,prices:readonly number[])=>p.cash+prices.reduce((sum,price,i)=>sum+price*p.holdings[i],0)
function stream(seed:number){
 let x=(seed>>>0)||0x79dbb420
 return (n:number)=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)%n}
}
function closeStep(rules:readonly MarketRule[],seatCount:number,round:number,open:readonly number[],indicator:number,previousIndicator:number,net:readonly number[]):Step{
 return {round,indicator,previousIndicator,net:[...net],open:[...open],close:rules.map((r,i)=>marketPrice(r,open[i],{round,indicator,previousIndicator,net:net[i],seatCount}))}
}
export function marketStart(seats:readonly string[],now:number,window:number,seed:number):MarketState{
 if(seats.length<2||seats.length>16||new Set(seats).size!==seats.length||seats.some(s=>!s.trim()))throw new RangeError('Expected 2–16 distinct Mystery Stock Market seats.')
 if(!validClock(now)||!Number.isInteger(window)||window<1||window>900_000)throw new RangeError('Invalid Mystery Stock Market clock.')
 const pickRule=stream(seed),pickSignal=stream(Math.imul(seed,0x21f0aaad)^0x6a09e667),pairs=Object.keys(marketFamilies) as Family[]
 for(let i=pairs.length-1;i>0;i--){const j=pickRule(i+1);[pairs[i],pairs[j]]=[pairs[j],pairs[i]]}
 const rules=pairs.map(family=>keys.filter(k=>marketRules[k].family===family)[pickRule(2)])
 // In the opening tape some models naturally overlap. Exactly the same rule
 // and public inputs as a real clear produce every value on the practice tape.
 const sample:Step[]=[]
 for(const round of [-2,-1,0]){
  const net=five(round===-2?0:round===-1?seats.length:-seats.length)
  sample.push(closeStep(rules,seats.length,round,sample.at(-1)?.close??five(10),0,0,net))
 }
 const indicators=Array.from({length:marketRounds},()=>pickSignal(3)-1)
 return {phase:'trade',round:1,opened:now,deadline:now+window,window,seats:[...seats],rules,indicators,prices:five(10),sample,history:[],
  portfolios:seats.map(()=>({cash:100,holdings:five()})),orders:seats.map(()=>null),clues:seats.map(()=>null),results:null}
}

/** A signed ticket is atomic: sell owned shares at the posted quote, then pay
 * for all buys from cash plus those sales. An invalid ticket fills nothing. */
export function marketCashAfter(p:Portfolio,prices:readonly number[],orders:readonly number[]):number|null{
 if(!Array.isArray(orders)||orders.length!==marketStocks.length)return null
 let remaining=p.cash
 for(let i=0;i<marketStocks.length;i++){
  const n=orders[i]
  if(!Number.isSafeInteger(n)||Math.abs(n)>marketOrderLimit||n < -p.holdings[i])return null
  remaining-=n*prices[i]
 }
 return remaining>=0?remaining:null
}
function reveal(s:MarketState,now:number):MarketState{
 const net=five()
 const portfolios=s.portfolios.map((p,i)=>{
  const orders=s.orders[i]
  if(!orders)return p
  const cash=marketCashAfter(p,s.prices,orders)
  if(cash===null)throw new Error('Invalid locked ticket in authoritative market state.')
  return {cash,holdings:p.holdings.map((holding,k)=>{net[k]+=orders[k];return holding+orders[k]})}
 })
 const step=closeStep(s.rules,s.seats.length,s.round,s.prices,...signals(s),net)
 return {...s,phase:'review',opened:now,deadline:now+marketReviewMs,portfolios,prices:step.close,history:[...s.history,step]}
}
const signals=(s:MarketState):[number,number]=>[s.indicators[s.round-1],s.indicators[s.round-2]??0]
export function marketApply(s:MarketState,seat:string,action:MarketAction,now:number):MarketState|null{
 const i=s.seats.indexOf(seat)
 if(i<0||s.phase!=='trade'||s.deadline===null||!validClock(now)||now<s.opened||now>=s.deadline||s.orders[i]!==null)return null
 const p=s.portfolios[i]
 if(action.kind==='clue'){
  const {stock}=action
  if(s.clues[i]||s.round>=marketRuleRound||p.cash<marketClueCost||!Number.isInteger(stock)||stock<0||stock>=marketStocks.length)return null
  return {...s,portfolios:s.portfolios.map((current,j)=>i===j?{...current,cash:current.cash-marketClueCost}:current),
   clues:s.clues.map((clue,j)=>i===j?{stock,rule:s.rules[stock]}:clue)}
 }
 if(action.kind!=='lock'||marketCashAfter(p,s.prices,action.orders)===null)return null
 const next={...s,orders:s.orders.map((ticket,j)=>i===j?[...action.orders]:ticket)}
 return next.orders.every(ticket=>ticket!==null)?reveal(next,now):next
}
export function marketAdvance(s:MarketState,now:number):MarketState{
 if(s.deadline===null||!validClock(now)||now<s.deadline)return s
 if(s.phase==='trade')return reveal(s,now)
 if(s.round===marketRounds){
  let rank=1
  const rows=s.portfolios.map((p,i)=>({seat:s.seats[i],worth:worth(p,s.prices)})).sort((a,b)=>b.worth-a.worth)
  const results=rows.map((row,i)=>{if(i&&row.worth!==rows[i-1].worth)rank=i+1;return {...row,rank}})
  return {...s,phase:'done',deadline:null,results}
 }
 return {...s,phase:'trade',round:s.round+1,deadline:now+s.window,opened:now,orders:s.seats.map(()=>null)}
}
const copyStep=(s:Step)=>({...s,net:[...s.net],open:[...s.open],close:[...s.close]})
export function marketView(s:MarketState,seat:string):MarketView{
 const i=s.seats.indexOf(seat),p=s.portfolios[i],clue=s.clues[i],orders=s.orders[i]
 const [indicator,previousIndicator]=signals(s)
 return {phase:s.phase,round:s.round,deadline:s.deadline,seatCount:s.seats.length,prices:[...s.prices],indicator,previousIndicator,
  history:s.history.map(copyStep),sample:s.sample.map(copyStep),
  disclosures:s.rules.map(r=>({...((s.round>=marketFamilyRound)?{family:marketRules[r].family}:{}),...(s.round>=marketRuleRound?{rule:r}:{})})),
  mine:p?{cash:p.cash,holdings:[...p.holdings],worth:worth(p,s.prices),clue:clue?{...clue}:null,orders:orders?[...orders]:null}:null,
  results:s.results?.map(row=>({...row}))??null,leaders:s.results?.filter(row=>row.rank===1).map(row=>row.seat)??[]}
}

/** Compatible policies can be inferred using only the previously published tape. */
export function marketCandidates(v:MarketView,stock:number):MarketRule[]{
 const d=v.disclosures[stock],owned=v.mine?.clue
 if(!d)return []
 if(d.rule)return [d.rule]
 if(owned?.stock===stock)return [owned.rule]
 return keys.filter(r=>(!d.family||marketRules[r].family===d.family)&&[...v.sample,...v.history].every(s=>
  marketPrice(r,s.open[stock],{round:s.round,indicator:s.indicator,previousIndicator:s.previousIndicator,net:s.net[stock],seatCount:v.seatCount})===s.close[stock]))
}
export function marketBot(v:MarketView,seed:number,level:'easy'|'normal'|'hard'):MarketAction|null{
 const p=v.mine
 if(!p||p.orders!==null||v.phase!=='trade')return null
 const score=(stock:number)=>{
  const current=v.prices[stock],past=v.history.at(-1)??v.sample.at(-1)!
  if(level==='easy')return (past.close[stock]-past.open[stock])*.6+(stream(seed^Math.imul(stock+1,v.round*0x2c1b3c6d))(101)-50)/35
  const options=marketCandidates(v,stock)
  const expectedNet=level==='hard'?(past.net[stock]??0):0
  return options.length?options.reduce((sum,r)=>sum+marketPrice(r,current,{round:v.round,indicator:v.indicator,previousIndicator:v.previousIndicator,net:expectedNet,seatCount:v.seatCount})-current,0)/options.length:0
 }
 const picks=marketStocks.map((_,i)=>({i,gain:score(i),tie:stream(seed^Math.imul(i+1,0x19fdac45))(101)}))
 const orders=five()
 let cash=p.cash
 for(const {i,gain} of picks)if(gain<0){
  orders[i]=-Math.min(marketOrderLimit,p.holdings[i])
  cash-=orders[i]*v.prices[i]
 }
 for(const {i,gain} of picks.sort((a,b)=>b.gain-a.gain||b.tie-a.tie)){
  if(gain<.2)continue
  orders[i]=Math.min(level==='easy'?2:level==='normal'?4:marketOrderLimit,Math.floor(cash/v.prices[i]))
  cash-=orders[i]*v.prices[i]
 }
 return {kind:'lock',orders}
}
