import type {Game} from './engine'
import type {Locale} from './i18n'
import type {LessonFrame} from './lesson-book'
import localized from './locales/th-lessons.json'

type LessonKey=Game|'auctionHold'|'memoryPokerEpisode'
const thai:Record<LessonKey,{source:string;steps:string[][]}>=localized
export function lessonKey(game:Game,hold:boolean,episode:boolean):LessonKey{
 return game==='auction'&&hold?'auctionHold':game==='memoryPoker'&&episode?'memoryPokerEpisode':game
}

export function lessonSourceId(frames:readonly LessonFrame[]){
 const source=frames.map(({title,caption})=>title+'\x1f'+caption).join('\x1e')
 let hash=2166136261
 for(let i=0;i<source.length;i++)hash=Math.imul(hash^source.charCodeAt(i),16777619)
 return (hash>>>0).toString(16).padStart(8,'0')
}
export function thaiLessonFrames(key:LessonKey,locale:Locale,source:readonly LessonFrame[]){
 if(locale!=='th'||thai[key].source!==lessonSourceId(source))return
 return thai[key].steps.map(([title,caption])=>({title,caption}))
}

// Full Thai references are independently maintained; the other games retain a
// Thai illustrated lesson and the clearly labeled detailed English reference.
export const thaiRuleReferences:Partial<Record<LessonKey,string>>={
 morris:'แต่ละฝ่ายมีหมาก 9 ตัว ผลัดกันวางบนจุดว่างที่ทำเครื่องหมายไว้ ทุกครั้งที่เรียงหมากสามตัวตามเส้นที่ลากไว้ ให้เอาหมากคู่แข่งออกหนึ่งตัว เมื่อทั้งสองฝ่ายวางครบ ให้เลื่อนตามเส้นไปยังจุดว่างข้างเคียง หากฝ่ายหนึ่งเหลือ 3 ตัวพอดี ให้กระโดดไปยังจุดว่างใดก็ได้ ฝ่ายที่เหลือหมากน้อยกว่า 3 ตัวหรือไม่มีทางเดินที่ถูกต้องเป็นฝ่ายแพ้',
 crookedCops:'เปิดแฟ้มส่วนตัวเพื่อดูบทบาท โจรเดินตามรางแบบลับได้ไม่เกินสองช่วงและเก็บของที่ซ่อนไว้ ตำรวจเดินได้หนึ่งช่วงแล้วตรวจร่องรอย หรืออยู่กับที่เพื่อพยายามจับกุม ผลตรวจบอกเพียงร่องรอยล่าสุด ไม่ใช่ตำแหน่งจริง ตำรวจทุจริตเห็นตำแหน่งโจรในแฟ้มส่วนตัว แต่จับกุมไม่สำเร็จ เกมตัดสินการจับก่อนการหลบหนี เมื่อจบการไล่ล่า แต่ละเขตล็อกคะแนนกล่าวหา ถ้าคะแนนสูงสุดเสมอกันจะไม่มีใครถูกเปิดเผย ของที่เก็บและคะแนนทั้งหมดเป็นของสมมติ',
 blind:'ผลัดกันวางหมากหนึ่งตัวบนกระดาน 15 × 15 เลือกฝาครอบได้ทุกสี สีบนฝาไม่บอกฝ่ายของหมาก เมื่อฝ่ายใดเรียงหมากของตนได้ห้าตัว เกมจะพลิกหมากเพื่อเปิดเผยฝ่ายและตัดสินผู้ชนะ',
 chamberUnlock:'เกมแฟนสร้างจากการค้นพบห้องลับในซีซัน 1 เลือกชิ้นส่วนหนึ่งในสามชิ้น หมุนแล้ววางหมุดของชิ้นบนช่องที่ใช้ได้ ประกอบให้เต็มกรอบโดยไม่ซ้อนกัน อ่านตัวเลขที่ปรากฏตามลำดับสี่หลักแล้วกรอกที่ตู้เซฟ เก็บศูนย์ที่ขึ้นต้นไว้ มีเวลารวม 5 นาที กรอกผิดหักครั้งละ 10 วินาที และลองได้ไม่เกิน 5 ครั้ง เมื่อเล่นหลายคน ทุกคนมีถาดของตนเอง จัดอันดับคนที่เปิดสำเร็จตามเวลารวมค่าปรับ เมื่อเล่นคนเดียวสามารถไปฝึกโกโมกุปิดบังแยกได้ ไม่มีชิ้นส่วนประจำซีซันหรือการเดิมพัน',
 mysteryMarket:'เริ่มด้วยชิปสมมติ 100 ใช้ตัวอย่างราคาสามช่วงกับสัญญาณแต่ละรอบเพื่ออนุมานกฎราคาของหุ้นทั้งห้า ล็อกคำสั่งซื้อขายได้หนึ่งครั้งต่อรอบ ซื้อหรือขายได้ไม่เกินหุ้นละ 5 หน่วยที่ราคาประกาศ ขายได้เฉพาะหุ้นที่ถือ และใช้เงินขายมาจ่ายค่าซื้อได้ คำสั่งที่ไม่ได้ล็อกจะไม่ถูกส่ง ราคาขยับตามแรงซื้อขายหลังประมวลคำสั่ง ก่อนรอบ 7 จ่าย 5 ชิปได้หนึ่งครั้งเพื่อดูแฟ้มกฎส่วนตัว คำใบ้สาธารณะออกในรอบ 4 และ 7 หลัง 8 รอบ รวมเงินสดกับมูลค่าหุ้นที่ราคาสุดท้ายเพื่อจัดอันดับ ยอดเท่ากันได้อันดับร่วม',
 rectangles:'นับรูปสี่เหลี่ยมที่ขนานกับแนวตารางและมีผลรวมเท่ากับเป้าหมาย นับทั้งจัตุรัสและช่องเดี่ยว มีทั้งหมด 4 ตาราง ตอบถูกได้ตารางละหนึ่งคะแนน แตะทำเครื่องหมายช่องเพื่อช่วยนับได้',
}
