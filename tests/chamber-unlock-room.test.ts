import {expect,test} from 'vitest'
import {decode,Host,seatRules,type Command} from '../src/room'
import {chamberClueAnswer,chamberFootprint,chamberRules,type ChamberAction} from '../src/chamber-unlock'

function setup(solo=false,limit=0){
 let now=10_000,id=0
 const host=new Host('Ada',()=>now,solo)
 const send=(conn:string,cmd:Command,request='chamber-'+ ++id)=>host.command(conn,request,host.rev,cmd)
 expect(send('host',{kind:'config',settings:{...host.settings,game:'chamberUnlock',capacity:16,matchLimitSeconds:limit}})).toBeNull()
 if(!solo){
  expect(host.join('guest','Bo')).not.toBeNull()
  expect(send('guest',{kind:'ready'})).toBeNull()
 }
 expect(send('host',{kind:'start'})).toBeNull()
 const snapshot=(conn='host')=>host.snapshot(conn)!
 const view=(conn='host')=>snapshot(conn).game!.chamberUnlock!
 const act=(conn:string,action:ChamberAction,step=view(conn).mine!.step,match=host.match,request?:string)=>send(conn,{kind:'chamber-unlock',match,step,action},request)
 const tick=(later:number)=>{now+=later;return host.tick()}
 return {host,send,snapshot,view,act,tick}
}
function fit(target:readonly number[]){
 const choices=Array.from({length:3},(_,piece)=>Array.from({length:100},(_,i)=>{
  const cell=Math.floor(i/4),turn=i%4
  return {piece,cell,turn,cells:chamberFootprint(piece,cell,turn)}
 }).filter(({cells})=>cells.length===5&&cells.every(x=>target.includes(x))))
 for(const a of choices[0])for(const b of choices[1])for(const c of choices[2])if(new Set([...a.cells,...b.cells,...c.cells]).size===15)
  return [a,b,c].map(({piece,cell,turn})=>({kind:'place' as const,piece,cell,turn}))
 throw Error('Missing fixture solution')
}
test('private progress keeps separate stamps; solving one board does not disclose its clues or consume the other board',()=>{
 const {host,snapshot,view,act}=setup()
 expect(seatRules(host.settings)).toEqual({min:2,max:16})
 expect(seatRules(host.settings,true)).toEqual({min:1,max:1})
 const rev=host.rev
 const initial=view('guest')
 const path=fit(view().target)
 expect(act('host',path[0],0,'a'.repeat(32))).not.toBeNull()
 expect(act('host',path[0],0,host.match,'exact')).toBeNull()
 expect(act('host',path[0],0,host.match,'exact')).toBeNull()
 expect(act('host',path[1],0)).not.toBeNull()
 expect(act('host',path[1])).toBeNull()
 expect(act('host',path[2])).toBeNull()
 expect(host.rev).toBe(rev)
 expect(view().mine!.phase).toBe('clues')
 expect(view('guest')).toEqual(initial)
 expect(JSON.stringify(snapshot('guest').game!.chamberUnlock)).not.toMatch(/"secret"|"boards"|"seed"|"adjustedMs":[1-9]/)
 expect(act('guest',{kind:'guess',code:'0000'})).not.toBeNull()
 expect(act('guest',path[0])).toBeNull()
})
test('solo uses no bot; the result advances only when the four clue-derived digits match',()=>{
 const {snapshot,view,act,send}=setup(true)
 expect(snapshot().seats).toHaveLength(1)
 expect(send('host',{kind:'bot'})).not.toBeNull()
 for(const action of fit(view().target))expect(act('host',action)).toBeNull()
 expect(act('host',{kind:'read'})).toBeNull()
 const code=view().mine!.clues!.map(chamberClueAnswer).join('')
 expect(act('host',{kind:'guess',code})).toBeNull()
 expect(snapshot().seriesDone).toBe(true)
 expect(view().standings[0]).toMatchObject({opened:true,rank:1})
})
test('strict wire accepts valid rotation and zero-padded codes, rejects overlong codes, board writes and out-of-domain coordinates',()=>{
 const {host}=setup(true)
 const cmd={kind:'chamber-unlock',step:0,match:host.match,action:{kind:'place',piece:1,cell:4,turn:3}}
 const wire=(command:unknown)=>JSON.stringify({version:1,type:'command',epoch:host.epoch,match:host.match,seq:1,request:host.epoch,rev:host.rev,command})
 expect(decode(wire(cmd))).not.toBeNull()
 expect(decode(wire({...cmd,action:{kind:'guess',code:'0001'}}))).not.toBeNull()
 for(const action of [{...cmd.action,turn:4},{...cmd.action,cell:25},{...cmd.action,piece:3},{...cmd.action,cells:[1,2,3]},
  {kind:'guess',code:'00001'},{kind:'guess',code:'١٢٣٤'},{kind:'guess',code:1234}])expect(decode(wire({...cmd,action}))).toBeNull()
})
test('match cap and ordinary timeout close without any leaked answers',()=>{
 const personal=setup(true)
 expect(personal.tick(chamberRules.window)).toBe(true)
 expect(personal.view().mine?.phase).toBe('closed')
 expect(personal.view().mine?.clues).toBeNull()
 const whole=setup(false,60)
 expect(whole.tick(60_000)).toBe(true)
 expect(whole.snapshot().matchClock?.expired).toBe(true)
 expect(whole.view().done).toBe(true)
 expect(whole.view().mine).toBeNull()
 expect(whole.view().standings.every(s=>s.opened===false)).toBe(true)
})
