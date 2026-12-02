import type {Peer as PeerType,DataConnection} from 'peerjs'
import type {TestPeer} from './test-transport'
type Endpoint=PeerType|TestPeer
type Channel=DataConnection|ReturnType<TestPeer['connect']>
import {Host,decode,id,roomCode,validCode,validPublicRoom,seatCapacity,rematchVersion,type Snapshot,type Command} from './room'
import {forgetGlobalGuest,readGlobalGuest,validRoomId,writeGlobalGuest,type GlobalGuest} from './global-resume'
import {appearancePreset,legacyAppearance,wardrobeVersion} from './wardrobe-look'
export type ConnectOptions={iceServers?:RTCIceServer[],appearance?:number;publicRoom?:boolean}
type JoinStage='signaling'|'peer'|'snapshot'
export type SessionState={phase:'connecting'|'online'|'offline',snapshot:Snapshot|null,error:string,joinStage?:JoinStage,receivedAt?:number,holdRejection?:string;publicResumeEnded?:boolean}
type Listener=(s:SessionState)=>void
export type Session={send:(c:Command,expectedMatch?:string)=>string|false;close:()=>void}
const namespace='imp-plan-v5-'
const capability='room-capabilities'
const capabilityWait=400
const scope=(options:ConnectOptions)=>options.publicRoom?'global-room-':''
const sessionKey=(code:string,options:ConnectOptions)=>'arena-resume-'+scope(options)+code
const defaultIce=[{urls:'stun:stun.l.google.com:19302'}]
const sleep=(n:number)=>new Promise(r=>setTimeout(r,n))
const initial:SessionState={phase:'connecting',snapshot:null,error:''}
const send=(c:Channel,o:object)=>{if(c.open)c.send(JSON.stringify(o))}
let openPeer=async(options:ConnectOptions,code?:string):Promise<Endpoint>=>{
 const local=import.meta.env.VITE_TEST_SIGNAL==='1'
 const mock=import.meta.env.VITE_TEST_SIGNAL==='mock'
 const {Peer}=await import('peerjs')
 const opts={debug:0,config:{iceServers:options.iceServers??(local?[]:defaultIce)},...(local?{host:'127.0.0.1',port:Number(import.meta.env.VITE_TEST_SIGNAL_PORT??9001),path:'/peer',secure:false}:{})}
 const peer:Endpoint=mock?new (await import('./test-transport')).TestPeer(code?namespace+code:undefined):code?new Peer(namespace+code,opts):new Peer(opts)
 return new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>fail(new Error('Signaling timed out.')),8000)
  const cleanup=()=>{clearTimeout(timer);peer.off('error',fail);peer.off('open',ready)}
  const fail=(e:unknown)=>{cleanup();peer.destroy();reject(e)}
  const ready=()=>{cleanup();resolve(peer)}
  peer.on('error',fail);peer.on('open',ready)
 })
}
const joinFailures:Record<JoinStage,string>={
 signaling:'Couldn’t reach signaling. Check your internet connection, then retry.',
 peer:'The direct connection didn’t open. Keep the host tab open and try a different network if retrying doesn’t help.',
 snapshot:'Connected, but the host didn’t send the room state. Ask the host to keep the room tab open, then retry.'
}
const signalErrors=new Set(['network','disconnected','socket-error','socket-closed','server-error','ssl-unavailable','invalid-key'])
const peerErrorType=(error:unknown)=>error&&typeof error==='object'&&'type' in error?String(error.type):''
export function practice(listener:Listener,appearance?:number):Session{
 const h=new Host('Player',()=>Math.floor(performance.timeOrigin+performance.now()),true,appearance)
 const update=(error='')=>listener({phase:'online',snapshot:h.snapshot('host'),error,receivedAt:performance.now()})
 h.command('host',id(),h.rev,{kind:'bot'})
 const timer=setInterval(()=>{if(h.tick())update()},200)
 update()
 return {send:c=>{const request=id();update(h.command('host',request,h.rev,c)??'');return request},close:()=>clearInterval(timer)}
}
export async function hostRoom(name:string,listener:Listener,options:ConnectOptions):Promise<Session&{code:string}>{
 listener(initial)
 let peer:Endpoint|undefined,code=''
 for(let i=0;i<3;i++){
  code=roomCode()
  try{peer=await openPeer(options,scope(options)+code);break}
  catch(e){if((e as {type?:unknown}).type!=='unavailable-id'||i===2)throw e}
 }
 if(!peer)throw Error('Could not reserve a code.')
 const service=peer
 const h=new Host(name,()=>Math.floor(performance.timeOrigin+performance.now()),false,options.appearance)
 const clients=new Map<string,{c:Channel,authorized:boolean,seq:number,seen:number,window:number,count:number,extendedWardrobe:boolean}>()
 let holdRejection:string|undefined
 const ownUpdate=(error='')=>listener({phase:'online',snapshot:h.snapshot('host'),error,receivedAt:performance.now(),holdRejection})
 const sendState=(key:string)=>{
  const info=clients.get(key)
  if(!info?.authorized)return
  const state=h.snapshot(key)
  if(state){
   // Older guests understand only the original 27 IDs; give them the equivalent silhouette.
   const projected=info.extendedWardrobe?state:{...state,seats:state.seats.map(seat=>seat.appearance===undefined?seat:{...seat,appearance:legacyAppearance(seat.appearance)})}
   send(info.c,{type:'snapshot',state:projected})
  }
  else{send(info.c,{type:'closed',reason:'The host removed this seat.'});setTimeout(()=>info.c.close(),200)}
 }
 const update=(error='')=>{
  ownUpdate(error)
  for(const key of clients.keys())sendState(key)
  h.takeTimeHoldUpdates()
 }
 service.on('error',()=>ownUpdate('Signaling reported an error. New joins may be unavailable.'))
 service.on('disconnected',()=>{if(!service.destroyed)try{service.reconnect()}catch{/* already reconnecting */}})
 service.on('connection',c=>{
  if(clients.size>=32){c.on('open',()=>c.close());return}
  const key=id(),now=performance.now(),info={c,authorized:false,seq:0,seen:now,window:now,count:0,extendedWardrobe:false}
  clients.set(key,info)
  // The existing capability stays valid for v1 guests; only v2 guests acknowledge wardrobe.
  c.on('open',()=>send(c,{type:capability,appearance:1,wardrobe:wardrobeVersion,rematch:rematchVersion,...(options.publicRoom?{epoch:h.epoch}:{})}))
  const drop=()=>{
   if(!clients.delete(key))return
   const before=h.rev;h.disconnect(key);if(h.rev!==before)update()
  }
  c.on('close',drop);c.on('error',()=>{c.close();drop()})
  c.on('data',(raw:unknown)=>{
   const now=performance.now()
   if(now-info.window>=1000){info.window=now;info.count=0}
   if(++info.count>35){c.close();drop();return}
   const m=decode(raw)
   if(!m){send(c,{type:'error',reason:'Unsupported or malformed message.'});return}
   info.seen=now
   if(m.type==='hello'){
    if(info.authorized)return
    const result=h.join(key,m.name,m.token,m.appearance,m.rematch===rematchVersion)
    if(!result){send(c,{type:'closed',reason:'Room is locked, full, playing, or this seat cannot be resumed.'});setTimeout(()=>c.close(),250);return}
    info.authorized=true
    info.extendedWardrobe=m.wardrobe===wardrobeVersion
    const previous=clients.get(result.old);if(previous){clients.delete(result.old);previous.c.close()}
    send(c,{type:'accepted',token:result.token});update();return
   }
   if(!info.authorized)return
   if(m.type==='ping'){send(c,{type:'pong'});return}
   const privateHold=m.command.kind==='time-hold'
   const rejected=(reason:string)=>{
    if(m.command.kind==='time-hold'&&m.command.action==='hold')send(c,{type:'error',reason,holdRejection:m.request})
    else if(m.command.kind!=='time-hold')send(c,{type:'error',reason})
   }
   if(m.epoch!==h.epoch||m.match!==h.match||m.seq<=info.seq){
    rejected('This action no longer matches the current game.');return
   }
   info.seq=m.seq
   const before=h.rev,err=h.command(key,m.request,m.rev,m.command)
   if(h.rev!==before&&(err||m.command.kind==='montage-buzz'||m.command.kind==='memory-lock')){
    // A rejected action can reach a public deadline before the next tick.
    if(err)rejected(err)
    update();return
   }
   if(privateHold||err||(m.command.kind==='sigil-deduction'||m.command.kind==='monster-table'||m.command.kind==='virus-act'||m.command.kind==='chamber-unlock'||m.command.kind==='hidden-well'||m.command.kind==='prison-tile'||m.command.kind==='memory-lock'||m.command.kind==='heavy-lock'||m.command.kind==='three-row'||m.command.kind==='flags-lock'||m.command.kind==='gradation-lock'||m.command.kind==='dice-lock'||m.command.kind==='market'||m.command.kind==='cops'||m.command.kind==='bingo-lock'||m.command.kind==='equation-high-low'||m.command.kind==='hidden-word'||m.command.kind==='dice-poker')&&h.rev===before){
    if(err)rejected(err)
    sendState(key)
   }else update()
  })
 })
 const timer=setInterval(()=>{
  for(const [k,v] of clients)if(performance.now()-v.seen>(v.authorized?30000:8000)){
   clients.delete(k);h.disconnect(k);v.c.close();update()
  }
  if(h.tick())update()
  else for(const key of h.takeTimeHoldUpdates()){
   if(key==='host')ownUpdate()
   else sendState(key)
  }
 },200)
 update()
 return {code,send:(c,expectedMatch)=>{
  if(expectedMatch!==undefined&&expectedMatch!==h.match)return false
  const request=id(),before=h.rev,error=h.command('host',request,h.rev,c)??''
  if(c.kind==='time-hold'){
   if(error&&c.action==='hold')holdRejection=request
   const notice=c.action==='hold'?error:''
   if(h.rev===before)ownUpdate(notice);else update(notice)
  }else if((c.kind==='sigil-deduction'||c.kind==='monster-table'||c.kind==='virus-act'||c.kind==='chamber-unlock'||c.kind==='hidden-well'||c.kind==='prison-tile'||c.kind==='memory-lock'||c.kind==='heavy-lock'||c.kind==='heavy-act'||c.kind==='three-row'||c.kind==='flags-lock'||c.kind==='gradation-lock'||c.kind==='dice-lock'||c.kind==='market'||c.kind==='cops'||c.kind==='bingo-lock'||c.kind==='equation-high-low'||c.kind==='hidden-word'||c.kind==='dice-poker')&&h.rev===before)ownUpdate(error)
  else update(error)
  return request
 },close:()=>{
  clearInterval(timer)
  for(const v of clients.values())send(v.c,{type:'closed',reason:'The host ended this room.'})
  setTimeout(()=>service.destroy(),100)
 }}
}
export function joinRoom(code:string,name:string,listener:Listener,options:ConnectOptions,resume?:GlobalGuest):Session{
 let peer:Endpoint|undefined,conn:Channel|undefined,closed=false,terminal=false,seq=0,seen=0,error=''
 let snapshot:Snapshot|null=null
 let receivedAt:number|undefined,holdRejection:string|undefined,authorized=false
 let token=resume?.token,publicEpoch=resume?.epoch,publicResumeEnded=false
 const endPublicResume=()=>{forgetGlobalGuest(code);publicResumeEnded=true}
 const remember=()=>{if(!publicEpoch||!token)return
  const previous=readGlobalGuest()
  writeGlobalGuest({code,name,epoch:publicEpoch,token,muted:previous?.epoch===publicEpoch?previous.muted:[]})
 }
 const appearance=appearancePreset(options.appearance)
 if(!options.publicRoom)try{const st=JSON.parse(sessionStorage.getItem(sessionKey(code,options))??'null');if(st?.name===name)token=st.token}catch{/* storage unavailable */}
 const tell=(phase:SessionState['phase'],err='',joinStage?:JoinStage)=>listener({phase,snapshot,error:err,joinStage,receivedAt,holdRejection,publicResumeEnded})
 const stop=()=>{const channel=conn,endpoint=peer;conn=undefined;peer=undefined;channel?.close();endpoint?.destroy()}
 async function attempt(){
  tell('connecting','','signaling')
  try{peer=await openPeer(options)}
  catch(e){throw new Error(peerErrorType(e)==='browser-incompatible'?'This browser can’t open a direct game connection. Try another browser.':joinFailures.signaling)}
  if(closed){peer.destroy();return}
  const p=peer
  await new Promise<void>((resolve,reject)=>{
   let c:Channel|undefined,timer:ReturnType<typeof setTimeout>|undefined,helloTimer:ReturnType<typeof setTimeout>|undefined
   let stage:'peer'|'snapshot'='peer',accepted=false,firstState=false,finished=false,helloSent=false,appearanceSupported=false,extendedWardrobe=false,rematchSupported=false
   const finish=(message?:string)=>{
    if(finished)return
    finished=true;authorized=false;clearTimeout(timer);clearTimeout(helloTimer)
    p.off('error',onPeerError);p.off('disconnected',onSignalingLost)
    if(message)reject(new Error(message));else resolve()
   }
   const connectionLost=()=>finish(firstState?'Host connection was lost. Play is frozen.':joinFailures[stage])
   const onSignalingLost=()=>{if(!c?.open)finish(joinFailures.signaling)}
   const onPeerError=(e:unknown)=>{
    const type=peerErrorType(e)
    if(signalErrors.has(type)){onSignalingLost();return}
    if(type==='peer-unavailable'&&stage==='peer'){
     if(options.publicRoom){if(publicEpoch)endPublicResume();terminal=true;finish();return}
     finish('Room not found. Check the invite code and ask the host to keep the room open.');return
    }
    connectionLost()
   }
   const waitFor=(next:'peer'|'snapshot')=>{
    stage=next;clearTimeout(timer);tell('connecting','',stage)
    timer=setTimeout(connectionLost,9000)
   }
   waitFor('peer')
   p.on('error',onPeerError);p.on('disconnected',onSignalingLost)
   try{c=p.connect(namespace+scope(options)+code,{reliable:true,serialization:'raw'})}
   catch{connectionLost();return}
   if(!c){connectionLost();return}
   const channel=c
   conn=channel;authorized=false;seq=0;seen=performance.now()
   const hello=()=>{
    if(finished||helloSent||!channel.open||(options.publicRoom&&!appearanceSupported))return
    helloSent=true;clearTimeout(helloTimer)
    send(channel,{version:1,type:'hello',name,token,
     ...(extendedWardrobe?{wardrobe:wardrobeVersion}:{}),
     ...(rematchSupported?{rematch:rematchVersion}:{}),
     ...(appearanceSupported&&appearance!==undefined?{appearance:extendedWardrobe?appearance:legacyAppearance(appearance)}:{})
    })
   }
   channel.on('open',()=>{
    if(finished)return
    waitFor('snapshot')
    // Negotiate even with the automatic look so newer guests receive other players' layers.
    // Hosts that predate capabilities get exactly the original, strict hello.
    if(appearanceSupported)hello()
    else helloTimer=setTimeout(hello,capabilityWait)
   })
   channel.on('error',connectionLost)
   channel.on('close',connectionLost)
   channel.on('data',(raw:unknown)=>{
    if(finished||typeof raw!=='string'||raw.length>128000)return
    try{
     const m=JSON.parse(raw)
     seen=performance.now()
     if(m.type===capability&&m.appearance===1&&!helloSent){
      if(options.publicRoom&&(!validRoomId(m.epoch)||(publicEpoch!==undefined&&publicEpoch!==m.epoch))){
      endPublicResume();terminal=true;finish();return
     }
     if(options.publicRoom)publicEpoch=m.epoch
     appearanceSupported=true
      extendedWardrobe=m.wardrobe===wardrobeVersion
      rematchSupported=m.rematch===rematchVersion
      if(stage==='snapshot')hello()
      return
     }
     if(m.type==='accepted'&&!accepted&&validRoomId(m.token)&&(!options.publicRoom||helloSent)){
      accepted=true;token=m.token
      if(options.publicRoom){if(resume||snapshot)remember()}
      else try{sessionStorage.setItem(sessionKey(code,options),JSON.stringify({name,token}))}catch{/* storage unavailable */}
     }
     if(m.type==='snapshot'&&accepted&&m.state&&typeof m.state.match==='string'){
      if(options.publicRoom&&(!validPublicRoom(m.state)||m.state.epoch!==publicEpoch)){endPublicResume();terminal=true;finish();return}
      const state=m.state as Snapshot
      if(!Array.isArray(state.seats)||!state.seats.every(s=>s&&typeof s==='object'&&!Array.isArray(s)))return
      const seats=state.seats.map(({appearance,...seat})=>{
       const preset=appearancePreset(appearance)
       return preset===undefined?seat:{...seat,appearance:preset}
      })
      if(options.publicRoom&&!firstState)remember()
      firstState=true;authorized=true;clearTimeout(timer)
      snapshot={...state,seats};receivedAt=performance.now();tell('online',error);error=''
     }
     if(m.type==='error'&&typeof m.reason==='string'){
      if(typeof m.holdRejection==='string'&&/^[a-f0-9]{32}$/.test(m.holdRejection))holdRejection=m.holdRejection
      error=m.reason;tell(firstState?'online':'connecting',error,firstState?undefined:stage)
     }
     if(m.type==='closed'&&typeof m.reason==='string'){terminal=true;error=m.reason;if(options.publicRoom&&publicEpoch)endPublicResume();finish()}
    }catch{/* ignore invalid host data */}
   })
  })
 }
 async function loop(){
  const resuming=!!token
  let err=''
  for(let i=0;i<4&&!closed&&!terminal;i++){
   error=''
   try{await attempt()}
   catch(e){err=e instanceof Error?e.message:'Connection failed.'}
   finally{stop()}
   // A new seat without an initial state reports the failure now. Its saved
   // token can still be reused by Retry, while active seats resume automatically.
   if(closed||terminal||(!resuming&&!snapshot))break
   if(i<3){tell('offline',err+' Reconnecting…');await sleep(Math.min(800*2**i,5000)+Math.random()*350)}
  }
  clearInterval(heartbeat)
  if(!closed)tell('offline',terminal?error||(options.publicRoom?'Could not join the public table.':'Could not join the room.'):err||'Could not join the room.')
 }
 const heartbeat=setInterval(()=>{
  if(conn?.open){
   if(performance.now()-seen>26000)conn.close()
   else send(conn,{version:1,type:'ping'})
  }
 },5000)
 void loop()
 return {send:(command,expectedMatch)=>{
  if(!snapshot||!conn?.open||!authorized||(expectedMatch!==undefined&&expectedMatch!==snapshot.match))return false
  const request=id()
  send(conn,{version:1,type:'command',epoch:snapshot.epoch,match:snapshot.match,seq:++seq,request,rev:snapshot.rev,command})
  return request
 },close:()=>{closed=true;clearInterval(heartbeat);stop()}}
}

// Public peers rendezvous through bounded, transient beacons, never private room IDs.
// A beacon contains no roster, chat, seed, or resume token. Each actual room still
// gets a fresh random code in a separate namespace. Closing the host releases both IDs.
const publicSlots=8
const beaconId=(slot:number)=>'global-beacon-v1-'+slot
const cancelled=()=>new Error('Cancelled')
function current(signal:AbortSignal){if(signal.aborted)throw cancelled()}
function offer(endpoint:Endpoint,signal:AbortSignal,read:()=>Promise<string|null>){
 let count=0
 endpoint.on('connection',channel=>{
  if(signal.aborted||count>=12){channel.on('open',()=>channel.close());return}
  count++
  let done=false
  const stop=()=>{if(done)return;done=true;clearTimeout(expiry);count--}
  const expiry=setTimeout(()=>{stop();channel.close()},8000)
  channel.on('close',stop);channel.on('error',stop)
  channel.on('open',()=>{void read().then(room=>{if(!done&&!signal.aborted)send(channel,{v:1,room})})})
 })
}
async function findOffer(slot:number,options:ConnectOptions,signal:AbortSignal):Promise<string|null>{
 const peer=await openPeer(options)
 try{
  current(signal)
  return await new Promise<string|null>(resolve=>{
   let done=false
   const end=(code:string|null)=>{if(done)return;done=true;clearTimeout(timer);signal.removeEventListener('abort',abort);resolve(code)}
   const abort=()=>{end(null)}
   const timer=setTimeout(()=>end(null),8500)
   signal.addEventListener('abort',abort,{once:true})
   peer.on('error',()=>end(null))
   try{
    const c=peer.connect(namespace+beaconId(slot),{reliable:true,serialization:'raw'})
    c.on('data',(raw:unknown)=>{
     if(typeof raw!=='string'||raw.length>64)return end(null)
     try{const m=JSON.parse(raw);end(m?.v===1&&typeof m.room==='string'&&validCode(m.room)?m.room:null)}catch{end(null)}
    })
    c.on('error',()=>end(null));c.on('close',()=>end(null))
   }catch{end(null)}
  })
 }finally{peer.destroy()}
}
export async function globalTable(name:string,listener:Listener,options:ConnectOptions,signal:AbortSignal):Promise<Session&{code:string}>{
 options={...options,publicRoom:true}
 // Try the same slots in order so strangers arriving independently meet.
 const started=performance.now()
 for(let slot=0;slot<publicSlots&&performance.now()-started<25000;slot++){
  current(signal)
  let beacon:Endpoint
  try{beacon=await openPeer(options,beaconId(slot))}
  catch(e){
   current(signal)
   if(peerErrorType(e)!=='unavailable-id')throw e
   const code=await findOffer(slot,options,signal)
   current(signal)
   if(code)return {...joinRoom(code,name,listener,options),code}
   continue
  }
  let snapshot:Snapshot|null=null,joinCode:string|null=null
  let ready!:()=>void;const opening=new Promise<void>(resolve=>{ready=resolve})
  try{
   current(signal)
   offer(beacon,signal,async()=>{await opening;return snapshot&&!snapshot.settings.locked&&!snapshot.game&&!snapshot.countIn&&snapshot.seats.length<seatCapacity(snapshot.settings)?joinCode:null})
   const session=await hostRoom(name,state=>{snapshot=state.snapshot;listener(state)},options)
   if(signal.aborted){session.close();throw cancelled()}
   joinCode=session.code
   return {...session,close:()=>{joinCode=null;beacon.destroy();session.close()}}
  }catch(error){beacon.destroy();throw error}finally{ready()}
 }
 throw new Error('global-full')
}
