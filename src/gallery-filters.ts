import type {Game} from './engine'
import {seatRules} from './room'

export const venueFilterIds=['main','prize','prison','secret','exile','final','other'] as const
export type GalleryVenue=typeof venueFilterIds[number]
export type GalleryFilters={query:string;season:number;venue?:GalleryVenue;players:number}
export const galleryQueryLimit=100
export const emptyGalleryFilters:GalleryFilters={query:'',season:0,players:0}
const galleryParams={query:'library-q',season:'library-season',venue:'library-venue',players:'library-players'} as const

/** A shared URL only describes the gallery, never room or practice settings. */
export function readGalleryFilters(params:URLSearchParams,chapter?:number):GalleryFilters{
 const season=params.get(galleryParams.season)??''
 const venue=params.get(galleryParams.venue)
 const players=params.get(galleryParams.players)??''
 return {
  query:(params.get(galleryParams.query)??'').slice(0,galleryQueryLimit),
  season:!chapter&&/^[1-3]$/.test(season)?Number(season):0,
  venue:venueFilterIds.find(id=>id===venue),
  players:/^(?:[1-9]|1[0-6])$/.test(players)?Number(players):0,
 }
}

export function galleryFilterUrl(href:string,filters:GalleryFilters){
 const url=new URL(href)
 const entries:Record<keyof GalleryFilters,string>={
  query:filters.query.slice(0,galleryQueryLimit),
  season:filters.season?String(filters.season):'',
  venue:filters.venue??'',
  players:filters.players?String(filters.players):'',
 }
 let changed=false
 for(const [name,value] of Object.entries(entries)){
  const key=galleryParams[name as keyof GalleryFilters]
  const present=url.searchParams.getAll(key)
  if(value?(present.length===1&&present[0]===value):present.length===0)continue
  if(value)url.searchParams.set(key,value)
  else url.searchParams.delete(key)
  changed=true
 }
 return changed?url.href:href
}

/** 1 means an actual solo practice table with no bots; larger sizes are online party sizes. */
export function fitsGalleryPlayers(game:Game,players:number):boolean{
 if(!players)return true
 const {min,max}=seatRules({game},players===1)
 return min<=players&&players<=max
}
