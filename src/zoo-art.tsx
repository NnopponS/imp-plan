import type {ZooAnimal} from './zoo'
import {zooAnimals} from './zoo'

const animal=[
 <path key="s" d="M11 24c-8-3-5-11 2-11 9 0 11 12 19 12 5 0 6-6 2-7-2 0-4-1-4-3m8 11 3 2M14 16h.2"/>,
 <path key="p" d="M14 27c-4-9 2-17 10-16 6 0 9 3 11 5l-6 3c1 8-4 10-8 10l-6 7 1-9Zm9-12h.2m-4 7c3 1 5 0 7-2"/>,
 <path key="e" d="M14 17c-6-5-9-1-9 4s3 7 8 5m13-9c5-5 9-1 9 4s-3 7-8 5m-13-9c4-4 9-4 12 0v10c0 6-8 7-8 2m-3-7h.2m8 0h.2"/>,
 <path key="l" d="m20 9 3 4 5-1 1 5 5 2-2 5 2 4-5 2-2 5-5-2-3 4-4-4-5 2-2-5-4-2 2-5-2-4 4-3 2-5 5 1zm-6 13h.2m10 0h.2m-7 5 3 2 3-2"/>,
 <path key="m" d="M11 18c-8-4-9 7-2 7m20-7c8-4 9 7 2 7M11 22c0-5 4-11 9-11s9 6 9 11-4 10-9 10-9-5-9-10Zm4-1h.2m9 0h.2m-8 5c3 3 5 3 8 0"/>,
]
export const zooPalette=['#7d9b79','#a98359','#76949a','#c59157','#a688a6'] as const
export function AnimalTile({animal:id,small=false}:{animal:ZooAnimal;small?:boolean}){
 return <svg viewBox="0 0 40 40" className="zoo-tile" data-animal={id} data-small={small||undefined} role="img" aria-label={zooAnimals[id]} focusable="false">
  <rect x="1" y="1" width="38" height="38" rx="7" fill={zooPalette[id]} stroke="#ffe7b0" strokeWidth=".75"/><rect x="4" y="4" width="32" height="32" rx="5" fill="none" stroke="#172722" strokeWidth=".65" opacity=".52"/>
  <g fill="none" stroke="#142721" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">{animal[id]}</g>
 </svg>
}
