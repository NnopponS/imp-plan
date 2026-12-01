// Worked examples explicitly describe the playable fan rules, not broadcast rules.
const examples={
 en:{
  'blind-gomoku':['Example: five in a row','If the same hidden side occupies E8, F8, G8, H8 and I8, it wins along row 8. The cover design alone does not tell you which side owns a stone.'],
  'color-link':['Example: a six-cell route','From A1 to B1, a route can go A1 → A2 → A3 → B3 → B2 → B1. That uses six distinct cells, including both ends. It counts only if it avoids the other routes and their endpoints.'],
 },
 th:{
  'blind-gomoku':['ตัวอย่าง: เรียงห้าตัวในแถวเดียว','ถ้าหมากที่ E8, F8, G8, H8 และ I8 เป็นของฝ่ายเดียวกัน ฝ่ายนั้นชนะ เพราะเรียงติดกันห้าช่องในแถว 8 ลายบนฝาครอบไม่ได้บอกว่าหมากเป็นของฝ่ายไหน'],
  'color-link':['ตัวอย่าง: ลากเส้นผ่านอย่างน้อยหกช่อง','จาก A1 ไป B1 ลากผ่าน A2 → A3 → B3 → B2 ได้ เมื่อนับต้นทางกับปลายทางด้วยจะได้หกช่อง เส้นนี้ใช้ได้เมื่อไม่ทับเส้นหรือผ่านจุดปลายของคู่อื่น'],
 },
}
export const workedSearchExample=(locale,slug)=>examples[locale]?.[slug]
