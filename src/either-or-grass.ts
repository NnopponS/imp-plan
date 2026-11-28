import {orientCells} from './grass'

export const parkWidth=12,parkHeight=10
export const park=Array.from({length:parkWidth*parkHeight},(_,i)=>![0,1,11,108,118,119].includes(i))
export const parkValues=[3,4,6,7,9,11,13] as const
const designs=[['##','#.'],['###','.#.'],['##.','###','..#'],['###','#.#','##.'],['####','#..#','###.'],['####','##.#','.###','..#.'],['.####','##..#','###.#','.##..']]
export const parkTiles=designs.map(rows=>rows.flatMap((row,y)=>Array.from(row).flatMap((value,x)=>value==='#'?[[x,y] as const]:[])))
export const parkShape=(tile:number,rotation:number,trim:number=0)=>{
 const form=parkTiles[tile]
 if(!form||!Number.isInteger(rotation)||rotation<0||rotation>3||!Number.isInteger(trim)||trim<0||trim>2)return []
 // Only trim non-hinge perimeter tips; tile value is unchanged.
 const cells=[...form]
 for(let i=0;i<trim;i++){
  const tip=cells.findIndex(([x,y],p)=>p>0&&cells.filter(([xx,yy])=>Math.abs(xx-x)+Math.abs(yy-y)===1).length===1)
  if(tip<0)break
  cells.splice(tip,1)
 }
 return orientCells(cells,rotation)
}
export const parkCells=(tile:number,rotation:number,anchor:number,trim:number|boolean=0)=>{
 if(!Number.isInteger(anchor)||anchor<0||anchor>=park.length)return []
 const x=anchor%parkWidth,y=Math.floor(anchor/parkWidth)
 const form=parkShape(tile,rotation,typeof trim==='boolean'?Number(trim):trim)
 const cells=form.map(([dx,dy])=>x+dx>=parkWidth||y+dy>=parkHeight?-1:(y+dy)*parkWidth+x+dx)
 return cells.every(i=>park[i])?cells:[]
}
export type ParkMarker={cell:number;kind:'tree'|'plus'|'minus';seat:number}
export const validParkCells=(cells:readonly number[],board:readonly (number|null)[],markers:readonly ParkMarker[])=>
 cells.length>0&&cells.every(i=>board[i]===null&&!markers.some(m=>m.kind==='tree'&&m.cell===i))
export const parkContact=(board:readonly (number|null)[],a:number,b:number)=>board.reduce<number>((sum,owner,i)=>{
 if(owner!==a)return sum
 return sum+[i%parkWidth>0?i-1:-1,i%parkWidth<parkWidth-1?i+1:-1,i-parkWidth,i+parkWidth].filter(j=>board[j]===b).length
},0)
