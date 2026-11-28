import {expect,test} from 'vitest'
import {Host,decode,seatRules,type Command} from '../src/room'
import {vaultRules,type VaultAction} from '../src/secret-vault'

function openRoom(count=2){
 let now=5000,n=0
 const host=new Host('Keeper',()=>now)
 const at=(ms:number)=>{now=ms}
 const wire=(who:string,c:Command,request='req'+(++n))=>host.command(who,request,host.rev,c)
 expect(wire('host',{kind:'config',settings:{...host.settings,game:'secretVault'}})).toBeNull()
 for(let i=1;i<count;i++){
  expect(host.join('guest'+i,'Solver '+i)).toBeTruthy()
  expect(wire('guest'+i,{kind:'ready'})).toBeNull()
 }
 expect(wire('host',{kind:'start'})).toBeNull()
 const view=(who='host')=>host.snapshot(who)!.game!.secretVault!
 const envelope=(action:VaultAction,step=view().step,match=host.match)=>({kind:'secret-vault' as const,match,step,action})
 return {host,at,wire,view,envelope}
}

test('one to sixteen humans share one clue trail and virtual seal; seat 16 can finish',()=>{
 expect(seatRules({game:'secretVault'})).toEqual({min:1,max:16})
 expect(seatRules({game:'secretVault'},true)).toEqual({min:1,max:1})
 const solo=openRoom(1)
 expect(solo.view().deadline).toBe(5000+vaultRules.durationMs)
 const {host,wire,view,envelope}=openRoom(16)
 expect(host.join('overflow','Too many')).toBeNull()
 const stale=view().step
 expect(wire('guest15',envelope({kind:'inspect',object:1}))).toBeNull()
 expect(wire('guest1',envelope({kind:'inspect',object:2},stale))).toBeNull()
 expect(wire('guest1',envelope({kind:'inspect',object:2},stale))).toBeTruthy()
 for(const i of [0,3,4,5])expect(wire('host',envelope({kind:'inspect',object:i}))).toBeNull()
 const v=view(),code=v.route.map(i=>(v.objects[i].digit!+v.shift)%10).join('')
 const wrong=envelope({kind:'code',guess:code==='0000'?'9999':'0000'})
 expect(wire('guest15',wrong,'repeat')).toBeNull()
 expect(wire('guest15',wrong,'repeat')).toBeNull()
 expect(wire('guest15',wrong)).toBeTruthy()
 expect(view().triesLeft).toBe(4)
 expect(wire('guest15',envelope({kind:'code',guess:code}))).toBeNull()
 const ref=view().alignment!.reference
 for(const [dial,dir] of [ref,(ref+1)%4,(ref+3)%4].entries()){
  while(view('guest15').alignment!.dials[dial]!==dir)expect(wire('guest15',envelope({kind:'rotate',dial}))).toBeNull()
 }
 expect(wire('guest15',envelope({kind:'claim'}))).toBeNull()
 expect(view()).toMatchObject({result:'escaped',reward:1})
 expect(view('guest15')).toEqual(view())
 expect(wire('guest15',envelope({kind:'claim'}))).toBeTruthy()
 expect(host.snapshot('host')!.game!.winner).toBeNull()
})

test('wire validation, match authentication, private hint delivery and peer disconnect',()=>{
 const {host,wire,at,view,envelope}=openRoom()
 const c=envelope({kind:'hint'})
 const serialize=(command:unknown)=>JSON.stringify({version:1,type:'command',epoch:host.epoch,match:host.match,seq:1,request:host.epoch,rev:host.rev,command})
 expect(decode(serialize(c))).toBeTruthy()
 for(const invalid of [{...c,action:{kind:'code',guess:'1234\n'}},{...c,action:{kind:'inspect',object:6}},{...c,action:{kind:'rotate',dial:3}},{...c,seat:host.owner}])expect(decode(serialize(invalid))).toBeNull()
 expect(wire('fake',c)).toBe('No active seat.')
 expect(wire('guest1',{...c,match:host.epoch})).toBeTruthy()
 expect(wire('guest1',c)).toBeNull()
 expect(view('guest1').hint).toContain('leading zero')
 const publicView=JSON.stringify(host.snapshot('host'))
 expect(publicView).not.toMatch(/leading zero|"code"|"solution"|"readers"|"seed"|"digits"/)
 const expires=view().deadline!
 host.disconnect('guest1')
 expect(wire('guest1',envelope({kind:'inspect',object:0}))).toBeTruthy()
 at(expires-1);expect(host.tick()).toBe(false)
 at(expires);expect(host.tick()).toBe(true)
 expect(view()).toMatchObject({result:'timeout',reward:0,hint:null})
})
