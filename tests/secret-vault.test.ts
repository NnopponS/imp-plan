import {expect,test} from 'vitest'
import {vaultStart,vaultStep,vaultView,vaultRules,type Vault} from '../src/secret-vault'
import {playSecretVault,start,timeout,view} from '../src/engine'

const t0=100_000
const open=(seed=432)=>vaultStart(['host','guest'],seed,t0)
const inspect=(s:Vault,seat='host')=>[0,1,2,3,4,5].reduce((state,object)=>vaultStep(state,seat,{kind:'inspect',object},t0+1)!,s)
function codeFromView(s:Vault){
 const v=vaultView(s,'host')
 return v.route.map(i=>(v.objects[i].digit!+v.shift)%10).join('')
}
function solveAlignment(s:Vault){
 const ref=vaultView(s,'host').alignment!.reference
 const targets=[ref,(ref+1)%4,(ref+3)%4]
 for(const [dial,target] of targets.entries()){
  while(vaultView(s,'host').alignment!.dials[dial]!==target)s=vaultStep(s,'guest',{kind:'rotate',dial},t0+2)!
 }
 return s
}

test('seeded visible evidence uniquely identifies a four-character code and a three-dial alignment',()=>{
 const codes=new Set<string>()
 for(let i=0;i<100;i++){
  const opened=open(i)
  expect(vaultView(opened,'host')).toEqual(vaultView(open(i),'host'))
  const seen=inspect(opened)
  const guess=codeFromView(seen)
  expect(guess).toMatch(/^\d{4}$/)
  codes.add(guess)
  const aligned=vaultStep(seen,'host',{kind:'code',guess},t0+2)!
  expect(aligned.phase).toBe('align')
  const result=vaultStep(solveAlignment(aligned),'host',{kind:'claim'},t0+3)!
  expect(vaultView(result,'guest')).toMatchObject({phase:'finished',result:'escaped',reward:1,finishedMs:3})
  expect(vaultStep(result,'guest',{kind:'claim'},t0+4)).toBeNull()
 }
 expect(codes.size).toBeGreaterThan(95)
 expect([...codes].some(c=>c.startsWith('0'))).toBe(true)
})

test('malformed, out-of-stage and duplicate actions never change attempts or shared state',()=>{
 const s=open()
 expect(vaultStep(s,'spectator',{kind:'inspect',object:0},t0+1)).toBeNull()
 expect(vaultStep(s,'host',{kind:'inspect',object:6},t0+1)).toBeNull()
 expect(vaultStep(s,'host',{kind:'claim'},t0+1)).toBeNull()
 expect(vaultStep(s,'host',{kind:'rotate',dial:0},t0+1)).toBeNull()
 expect(vaultStep(s,'host',{kind:'code',guess:'0000'},t0+1)).toBeNull()
 const seen=inspect(s)
 expect(vaultStep(seen,'host',{kind:'inspect',object:0},t0+1)).toBeNull()
 expect(vaultStep(seen,'host',{kind:'code',guess:'0e+5'},t0+1)).toBeNull()
 expect(vaultStep(seen,'host',{kind:'code',guess:'1'},t0+1)).toBeNull()
 const aligned=vaultStep(seen,'host',{kind:'code',guess:codeFromView(seen)},t0+1)!
 expect(vaultStep(aligned,'host',{kind:'rotate',dial:-1},t0+1)).toBeNull()
 expect(vaultStep(aligned,'host',{kind:'code',guess:'0000'},t0+1)).toBeNull()
 expect(vaultStep(aligned,'host',{kind:'claim'},t0+2)).toMatchObject({phase:'align',notice:'misaligned',triesLeft:5})
})

test('wrong four-digit submissions share a five-attempt budget and never leak digit-by-digit feedback',()=>{
 let s=inspect(open())
 const incorrect=codeFromView(s)==='0000'?'9999':'0000'
 for(let i=1;i<=5;i++){
  s=vaultStep(s,i%2?'host':'guest',{kind:'code',guess:incorrect},t0+i)!
  const v=vaultView(s,'guest')
  expect(v.triesLeft).toBe(5-i)
  expect(v.reward).toBe(0)
  expect(v.result).toBe(i===5?'attempts':null)
  expect(JSON.stringify(v)).not.toContain('"guess"')
 }
 expect(vaultStep(s,'host',{kind:'code',guess:codeFromView(s)},t0+6)).toBeNull()
})

test('private hints, unpublished data, terminal views and deadline boundaries stay narrow',()=>{
 const opened=open()
 const first=vaultView(opened,'host')
 expect(first.objects.every(o=>o.digit===null)).toBe(true)
 expect(first.alignment).toBeNull()
 const hinted=vaultStep(opened,'guest',{kind:'hint'},t0+1)!
 expect(vaultView(hinted,'guest').hint).toMatch(/ones digit/i)
 expect(vaultView(hinted,'host').hint).toBeNull()
 expect(vaultView(hinted,'spectator').hint).toBeNull()
 expect(vaultView(hinted,'host').deadline).toBe(t0+vaultRules.durationMs-vaultRules.hintCostMs)
 expect(vaultStep(hinted,'host',{kind:'hint'},t0+2)).toBeNull()
 const seen=inspect(hinted)
 const aligned=vaultStep(seen,'host',{kind:'code',guess:codeFromView(seen)},t0+3)!
 const hint2=vaultStep(aligned,'host',{kind:'hint'},t0+4)!
 expect(vaultView(hint2,'host').hint).toMatch(/clockwise/i)
 expect(vaultView(hint2,'guest').hint).toBeNull()
 expect(vaultView(hint2,'guest').deadline).toBe(t0+vaultRules.durationMs-2*vaultRules.hintCostMs)
 const g=start('secretVault',['host','guest'],30_000,t0,{seed:432})
 const projected=view(g,'guest',t0)
 expect(projected.deadline).toBe(t0+vaultRules.durationMs)
 expect(projected.secretVault).not.toHaveProperty('code')
 expect(projected.secretVault).not.toHaveProperty('solution')
 expect(projected.secretVault).not.toHaveProperty('hints')
 expect(projected).not.toHaveProperty('seed')
 expect(playSecretVault(g,'guest',{kind:'inspect',object:0},t0+vaultRules.durationMs)).toBeNull()
 expect(timeout(g,t0+vaultRules.durationMs-1)).toBe(g)
 expect(view(timeout(g,t0+vaultRules.durationMs),'guest',t0+vaultRules.durationMs).secretVault).toMatchObject({phase:'finished',result:'timeout',reward:0})
})
