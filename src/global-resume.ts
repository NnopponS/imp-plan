import {nickname,validCode} from './room'

const key='imp-plan-global-guest-v1'
export const validRoomId=(value:unknown):value is string=>typeof value==='string'&&/^[a-f0-9]{32}$/.test(value)
export type GlobalGuest={code:string,name:string,epoch:string,token:string,muted:string[]}
export function readGlobalGuest():GlobalGuest|null{
 try{
  const v=JSON.parse(sessionStorage.getItem(key)??'null')
  return v&&typeof v.code==='string'&&validCode(v.code)&&typeof v.name==='string'&&nickname(v.name)===v.name&&validRoomId(v.epoch)&&validRoomId(v.token)&&Array.isArray(v.muted)&&v.muted.length<=64&&v.muted.every(validRoomId)?v:null
 }catch{return null}
}
export function writeGlobalGuest(guest:GlobalGuest){
 try{sessionStorage.setItem(key,JSON.stringify(guest))}catch{/* storage unavailable */}
}
export function forgetGlobalGuest(code?:string){
 if(code&&readGlobalGuest()?.code!==code)return
 try{sessionStorage.removeItem(key)}catch{/* storage unavailable */}
}
