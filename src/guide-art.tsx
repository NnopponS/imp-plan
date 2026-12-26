import type {ReactNode} from 'react'

// Hand-drawn pieces, sized for a phone. Outlines carry the silhouette even
// when two pieces have the same enamel colour.
const gold='#ffce75',ivory='#ffefc6',jade='#60d5b0',blue='#83bcff',coral='#fa8978',ink='#122326'
const dot=(x:number,y:number,r=2,fill=ink)=><circle cx={x} cy={y} r={r} fill={fill} stroke="none"/>
const tile=<rect x="7" y="6" width="34" height="34" rx="7" fill={ivory}/>
const chart=<path d="M6 7H42V41H6Z" fill="#326963"/>
const arrow=<path d="M8 14H30V8L42 18 30 28V22H8Z" fill={jade}/>
function token(x:number,y:number,color=gold){
 return <g transform={'translate('+x+' '+y+')'}><ellipse cy="3" rx="7" ry="6" fill="#945333"/><ellipse rx="7" ry="6" fill={color}/><path d="M-4 0q1-4 6-3" stroke={ivory} fill="none"/></g>
}
const pieces:Record<string,ReactNode>={
 mask:<><path d="M5 12L15 5 24 10 33 5 43 12 38 31 24 44 10 31Z" fill={jade}/><path d="M24 10L38 14 32 32 24 44Z" fill="#368d82"/><path d="M10 18L21 22Q17 29 10 18M38 18L27 22Q31 29 38 18" fill={ink}/><path d="M24 12L20 18 24 23 28 18Z" fill={gold}/></>,
 seal:<><path d="M4 10H44V37H4Z" fill={ivory}/><path d="M4 10L24 28 44 10Z" fill={gold}/><circle cx="24" cy="28" r="10" fill={coral}/><path d="M19 28L23 32 30 24" stroke={ivory}/></>,
 shield:<><path d="M24 3Q30 10 42 10Q42 36 24 45Q6 36 6 10Q18 10 24 3Z" fill={gold}/><path d="M24 10L36 15Q35 30 24 38Q13 30 12 15Z" fill={jade}/><path d="M24 10V38Q35 30 36 15Z" fill="#338873"/></>,
 tile:<><path d="M6 7H19V28H42V42H6Z" fill={gold}/><path d="M6 18H19M6 28H19V42M30 28V42"/><path d="M24 6H42V23H24Z" fill={jade}/><path d="M28 10H38" stroke={ivory}/></>,
 turn:<><path d="M9 23A15 15 0 1 1 17 38" stroke={gold} strokeWidth="6"/><path d="M2 17L11 31 21 17Z" fill={gold}/><path d="M19 23L26 16 33 23 26 30Z" fill={jade}/></>,
 grid:<>{chart}<path d="M6 7H30V30H6Z" fill={jade}/><path d="M18 7V41M30 7V41M6 18H42M6 30H42"/><path d="M26 35L32 41 44 25" stroke={gold} strokeWidth="4"/></>,
 scroll:<><path d="M12 6H39L36 36Q36 42 30 42H8L12 32Z" fill={ivory}/><path d="M38 6Q44 6 44 14H33Q33 6 38 6ZM4 33H26Q26 42 31 42H10Q4 42 4 33Z" fill={gold}/><path d="M16 17H29M15 23H24M15 28H28" stroke="#955b38"/></>,
 dice:<g transform="rotate(-14 24 24)">{tile}{dot(15,14,3)}{dot(33,14,3)}{dot(15,32,3)}{dot(33,32,3)}{dot(24,23,4,coral)}</g>,
 flag:<><path d="M10 42V7" stroke={gold} strokeWidth="4"/><path d="M12 8Q20 2 29 8L43 6 36 16 43 26Q31 30 24 25Q19 23 12 27Z" fill={coral}/><path d="M20 9V23L30 17Z" fill={ivory}/><path d="M4 43L10 37 17 43Z" fill={gold}/></>,
 eye:<><path d="M2 24Q24-5 46 24Q24 53 2 24Z" fill={ivory}/><circle cx="24" cy="24" r="12" fill={jade}/>{dot(24,24,6)}{dot(20,19,3,ivory)}<path d="M24 3V7M9 7L12 11M39 7L36 11" stroke={gold}/></>,
 key:<><path d="M27 15L44 32V41H34V36H28V30L21 23Z" fill={gold}/><circle cx="16" cy="16" r="13" fill={gold}/><circle cx="14" cy="14" r="6" fill={jade}/><path d="M26 19L41 34" stroke={ivory}/></>,
 pair:<>{token(13,22,jade)}{token(35,22,coral)}<path d="M7 13Q24-2 41 13M7 33Q24 48 41 33" stroke={gold} strokeDasharray="3 5"/></>,
 swap:<><g transform="translate(0 -4)">{arrow}</g><g transform="rotate(180 24 26)">{arrow}</g></>,
 number:<>{tile}<path d="M14 14H33L21 34M17 24H31" stroke="#803734" strokeWidth="4"/></>,
 letter:<g transform="rotate(10 24 24)">{tile}<path d="M14 32L24 13 34 32M18 25H30" stroke="#6c3726" strokeWidth="4"/></g>,
 book:<><path d="M3 10Q13 5 24 12Q35 5 45 10V39Q35 34 24 41Q13 34 3 39Z" fill={ivory}/><path d="M24 12V41M9 16L18 18M9 23L18 25M9 30L15 31" stroke="#864532"/><path d="M31 9L38 8V27L34 23 31 27Z" fill={coral}/></>,
 tower:<><path d="M6 30H42V42H6Z" fill={coral}/><path d="M11 18H37V30H11Z" fill={gold}/><path d="M17 6H31V18H17Z" fill={jade}/><path d="M24 30V42M20 18V30M29 18V30"/></>,
 paw:<><path d="M9 35Q9 28 18 23Q24 17 30 23Q39 28 39 35Q39 45 24 40Q9 45 9 35" fill={gold}/>{dot(8,20,5,gold)}{dot(18,11,5,gold)}{dot(30,11,5,gold)}{dot(40,20,5,gold)}</>,
 coins:<>{token(13,34)}{token(13,27)}{token(13,20)}{token(31,32)}<circle cx="31" cy="18" r="13" fill={gold}/><path d="M31 10L37 18 31 26 25 18Z" fill="#bf703c"/></>,
 line:<><path d="M6 40L42 4" stroke={ivory} strokeWidth="3"/>{token(10,35)}{token(24,22)}{token(38,9)}</>,
 gem:<><path d="M3 17L12 7H36L45 17 24 43Z" fill={jade}/><path d="M3 17H45L24 43 32 17 24 7 16 17 24 43Z" fill="#379589"/><path d="M12 7L16 17 24 7Z" fill={ivory}/></>,
 scale:<><path d="M24 5V41M6 14L42 9M14 42H34" stroke={gold} strokeWidth="3"/><path d="M4 28L11 14 18 28M30 24L37 10 44 24" stroke={ivory}/><path d="M2 28H20Q11 45 2 28ZM28 24H46Q37 41 28 24Z" fill={jade}/></>,
 leaf:<><path d="M10 37Q0 7 41 5Q43 42 10 37Z" fill={jade}/><path d="M6 43L35 12M15 33L14 20M22 26L34 25" stroke="#185245"/></>,
 bell:<>{dot(24,37,6,coral)}<path d="M9 33Q14 29 14 18A10 10 0 0 1 34 18Q34 29 39 33V36H9Z" fill={gold}/><path d="M19 23Q18 14 25 14" stroke={ivory} strokeWidth="3"/><path d="M4 20Q4 10 11 6M44 20Q44 10 37 6" stroke={coral}/></>,
 math:<>{tile}<path d="M11 16H21M16 11V21M27 16H37M12 27L20 35M20 27L12 35M27 29H37M27 34H37" stroke="#854034" strokeWidth="3"/></>,
 target:<><circle cx="22" cy="26" r="19" fill={coral}/><circle cx="22" cy="26" r="12" fill={ivory}/>{dot(22,26,6,coral)}<path d="M22 26L39 9" strokeWidth="3"/><path d="M31 16V9L40 2V9H46L39 16Z" fill={jade}/></>,
 lens:<><path d="M26 31L39 44 45 38 32 25" fill={gold}/><circle cx="20" cy="19" r="16" fill={gold}/><circle cx="20" cy="19" r="11" fill="#468d9d"/><path d="M14 18Q15 13 20 13" stroke={ivory} strokeWidth="3"/></>,
 stone:<><ellipse cx="24" cy="28" rx="19" ry="14" fill="#b7784a"/><ellipse cx="24" cy="22" rx="19" ry="14" fill={ivory}/><path d="M12 22Q13 15 24 14" stroke="white" strokeWidth="4"/></>,
 cross:<><path d="M8 6H35V40H8Z" fill={ivory}/><path d="M15 20L36 41M36 20L15 41" stroke="#cd564f" strokeWidth="7"/></>,
 cards:<><path d="M4 12L27 5 36 36 13 43Z" fill={blue}/><path d="M20 5L44 11 36 43 12 37Z" fill={ivory}/><path d="M30 14L35 25 26 34 21 22Z" fill={coral}/></>,
 cube:<><path d="M5 14L24 4 43 14V34L24 44 5 34Z" fill={gold}/><path d="M5 14L24 24 43 14 24 4Z" fill={ivory}/><path d="M24 24L43 14V34L24 44Z" fill="#c77543"/></>,
 clock:<><path d="M20 3H28V11H20Z" fill={gold}/><circle cx="24" cy="26" r="18" fill={gold}/><circle cx="24" cy="26" r="14" fill="#265052"/><path d="M24 16V26L31 31" stroke={ivory} strokeWidth="3"/></>,
 star:<><path d="M24 3L30 16 45 19 34 29 37 44 24 37 11 44 14 29 3 19 18 16Z" fill={gold}/><path d="M24 3V26L11 44 24 37 37 44 24 26 45 19 30 16Z" stroke="none" fill="#ec9645"/></>,
 hand:<path d="M16 24V8Q19 2 23 8V19Q27 14 30 20Q34 17 37 23Q44 20 42 31L37 43H19L6 26Q5 19 11 20Z" fill={ivory}/>,
 route:<><path d="M9 35H33Q46 35 38 23Q36 21 31 21H17Q5 21 11 10Q14 7 20 7H32" stroke={ivory} strokeDasharray="3 5" strokeWidth="3"/>{token(10,35,jade)}<path d="M29 2L42 8 29 15Z" fill={coral}/></>,
 sword:<><path d="M13 28L34 5 44 4 43 14 20 35Z" fill={ivory}/><path d="M8 25L23 40M5 43L16 32" stroke={gold} strokeWidth="6"/><path d="M21 27L38 10" stroke="#8b8475"/></>,
 chest:<><path d="M4 21Q4 9 13 9H35Q44 9 44 21V39H4Z" fill="#bf6445"/><path d="M10 10V38M38 10V38M5 22H43" stroke={gold} strokeWidth="4"/><rect x="18" y="18" width="12" height="13" fill={gold}/>{dot(24,24)}</>,
 wall:<><path d="M4 9H44V39H4Z" fill={coral}/><path d="M4 19H44M4 29H44M24 9V19M13 19V29M35 19V29M24 29V39"/></>,
 horse:<><path d="M7 25L18 11 17 4 27 8Q41 12 38 36H15L25 22 13 30Z" fill={ivory}/><path d="M24 9Q34 19 30 36H38Q41 13 24 9Z" fill={gold}/>{dot(20,16)}<path d="M12 36H40V43H12Z" fill={gold}/></>,
 jump:<>{chart}<path d="M16 34V15H32" stroke={ivory} strokeWidth="4"/>{token(15,34)}<path d="M27 8L38 15 27 22Z" fill={gold}/></>,
 chart:<><path d="M6 30H14V42H6ZM20 24H28V42H20ZM34 18H42V42H34Z" fill={jade}/><path d="M6 20L17 12 24 16 40 5M31 5H40V12" stroke={gold} strokeWidth="3"/></>,
 loop:<><path d="M8 8H40V22H26V40H8Z" stroke={jade} strokeWidth="5"/>{dot(8,8,4,gold)}{dot(26,22,4,gold)}{dot(8,40,4,gold)}</>,
}
export function GuideArt({icon}:{icon:string}){
 return <svg viewBox="0 0 48 48" width="44" height="44" fill="none" stroke={ink} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{pieces[icon]}</svg>
}
