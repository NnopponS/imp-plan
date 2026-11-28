import {AnimalTile} from './zoo-art'
import type {ZooAnimal} from './zoo'
import './zoo.css'
const frames=[
 {title:'Order your secret trail',caption:'Arrange three animals. Only one species is public; the order and count comparison stay private.'},
 {title:'Bid for the lower lot',caption:'A totals 8 from bids of 6 and 2; B totals 12. A wins. Its 6-credit bid places four tiles; all bidders pay.'},
 {title:'Pack from the bottom',caption:'Choose four drops before sealing. Each animal falls to the lowest empty space in its column.'},
 {title:'Count every straight trail',caption:'Read rows, columns and both diagonals in either direction. A physical line counts only once.'},
 {title:'Double or refill',caption:'A true private count comparison doubles your score. An auction tie refunds everyone; retry the same lots once.'},
]
function row(label:string,animals:readonly ZooAnimal[]){return <div className="zoo-lesson-row"><strong>{label}</strong>{animals.map((animal,i)=><AnimalTile key={i} animal={animal} small/>)}</div>}
export const extraLessons={zoo:{frames,render:(i:number)=><figure className="zoo-lesson" data-zoo-lesson={i}>
 {i===0?row('MY TRAIL',[1,3,4]):i===1?<>{row('A · 8',[0,1,3,4])}{row('B · 12',[2,0,3,4])}</>:i===2?<>{row('C4',[1])}{row('C3',[3])}{row('C2',[4])}{row('C1',[0])}</>:i===3?row('1 POINT',[4,3,1]):<>{row('×2 IF',[1,1,1])}{row('MORE THAN',[0,0])}</>}
 <figcaption>{frames[i].caption}</figcaption>
 </figure>}}
