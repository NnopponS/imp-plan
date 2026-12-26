import type {Game} from './engine'
import type {Locale} from './i18n'

type Extra='practice'|'hold'|'episode'|'workshop'|'closed'|'strict'
type Cue=readonly [string,string]
// Keep this separate from the first-move tip. Players need the scoring rule at the end of the example.
const finish:Record<Game|Extra,Cue>={
 virusGame:['Citizens win by clearing the workshop, removing all Saboteurs or surviving eight rounds.','ฝ่ายพลเมืองชนะเมื่อทำงานช่างสำเร็จ กำจัดผู้ก่อกวนหมด หรืออยู่รอดครบแปดรอบ'],
 coopPuzzle:['Fill every square before the clock or the shared turns run out.','ปูทุกช่องให้เต็มก่อนหมดเวลาหรือหมดตาเดินของทีม'],
 rulesRace:['Be the first to reach the finish on the 32-space track.','เข้าเส้นชัยก่อนคนอื่นบนสนาม 32 ช่อง'],
 fragments:['Answer at least five sixths correctly, rounded up. For 12 questions, aim for 10.','ตอบถูกอย่างน้อย 5 ใน 6 ของทั้งหมด ปัดขึ้น เช่น 12 ข้อต้องถูก 10 ข้อ'],
 strict:['One miss ends the challenge. Answer every question correctly.','ตอบให้ถูกทุกข้อ พลาดข้อเดียวจบเกม'],
 secret:['Your own number earns 4. Each extra guess scores +2 or −1.','ทายตัวเองถูกได้ 4 แต้ม ทายคนอื่นถูกได้ 2 ผิดเสีย 1'],
 tower:['Use every letter. Each column must spell a different word from the theme.','ใช้ตัวอักษรให้ครบ แต่ละคอลัมน์ต้องเป็นคำในหมวดและไม่ซ้ำกัน'],
 zoo:['Score straight trails in either direction. Your private condition can double your score.','นับแนวตรงได้ทั้งสองทิศ ทำเงื่อนไขลับสำเร็จได้คะแนนสองเท่า'],
 scale:['Agree on all four weights before locking the team’s only answer.','ตกลงน้ำหนักแร่ทั้งสี่ให้ครบ ทีมส่งคำตอบได้ครั้งเดียว'],
 grass1:['Largest filled square wins. Total territory breaks a tie.','ใครมีจัตุรัสทึบใหญ่สุดชนะ ถ้าเท่ากันดูพื้นที่รวม'],
 montage:['Clear five rounds together. A missed repeat or the eleventh error ends the game.','ช่วยกันผ่านห้ารอบ พลาดหน้าซ้ำหรือกดผิดครั้งที่ 11 จบเกม'],
 practice:['Find the repeat in one practice round. Each face stays for 4.5 seconds.','ฝึกหนึ่งรอบ จับหน้าซ้ำให้ทัน ภาพละ 4.5 วินาที'],
 equationHighLow:['Low aims for 1 and High for 20. Most chips after four rounds wins.','สายต่ำเล็ง 1 สายสูงเล็ง 20 จบสี่รอบใครมีชิปมากสุดชนะ'],
 threeRow:['The board awards 3 points. The vote awards 2. Only Allies’ votes count.','กระดานมี 3 แต้ม การโหวตมี 2 แต้ม นับเฉพาะเสียงฝ่ายพันธมิตร'],
 blind:['Five or more of your stones in a line win, regardless of cover color.','เรียงหมากตัวเองตั้งแต่ห้าตัวขึ้นไปก็ชนะ สีฝาครอบไม่มีผล'],
 morris:['Win by trapping your rival or leaving them with fewer than three stones.','ชนะเมื่ออีกฝ่ายเดินไม่ได้หรือเหลือหมากน้อยกว่าสามตัว'],
 hex:['One answer per target. Keep the same board for four targets, then study a new one.','ตอบได้เป้าละครั้ง ใช้กระดานเดิมสี่เป้าแล้วจำกระดานใหม่'],
 dicePoker:['Most chips wins after ten rounds or when only one player has chips left.','ชิปมากสุดชนะเมื่อครบสิบรอบหรือเหลือผู้มีชิปคนเดียว'],
 prisonPuzzle:['Fill the window and match every numbered pin before time runs out.','เติมหน้าต่างให้เต็มและจับคู่หมุดทุกเลขให้ทันเวลา'],
 chamberUnlock:['Open the safe. The fastest unlock wins after adding penalties.','เปิดตู้เซฟให้เร็วที่สุด นับเวลาโทษรวมด้วย'],
 crookedCops:['Arrests resolve before escapes. The final accusation changes role scores.','ตัดสินการจับก่อนการหนี คะแนนแต่ละบทบาทขึ้นกับการกล่าวหาตอนจบด้วย'],
 remove:['Lowest unique card earns 2 chips. Lead after eight rounds or the tiebreak.','ไพ่ต่ำสุดที่ไม่ซ้ำได้ 2 ชิป นำให้ได้เมื่อจบแปดรอบหรือรอบตัดสิน'],
 unknown:['Reach the center first. After ten circuits the nearest cubes lead.','ถึงกลางกระดานก่อนชนะ ถ้าครบสิบรอบดูว่าใครอยู่ใกล้สุด'],
 auction:['Eight sealed bids. Most points wins, then most time left.','ประมูลลับแปดรอบ คะแนนมากสุดชนะ ถ้าเสมอดูเวลาที่เหลือ'],
 hold:['Win the most tokens in 19 rounds. Equal highest holds earn no token.','เก็บโทเคนให้มากสุดใน 19 รอบ ถ้ากดนานสุดเท่ากันไม่มีใครได้'],
 halloweenMonster:['The finishing hit earns the reward. Allies share their average score.','คนโจมตีจนล้มได้รางวัล พันธมิตรใช้คะแนนเฉลี่ยร่วมกัน'],
 sniperHoldem:['A successful prediction demotes matching hands. The biggest chip stack wins.','ทายถูกทำให้ชุดไพ่ที่ตรงกันตกอันดับ คนมีชิปมากสุดชนะ'],
 treasureIsland:['Find the treasure first. Otherwise compare unique caches, then distance.','เจอสมบัติก่อนชนะ ถ้าไม่เจอให้นับจุดสะสมที่ไม่ซ้ำแล้วดูระยะห่าง'],
 tripleDice:['Lead after eight rounds. A correct forecast adds 3, a miss costs 1.','นำให้ได้หลังแปดรอบ ทายถูกบวก 3 ผิดลบ 1'],
 mancala:['Your weakest color is compared first. Raise all three.','เทียบสีที่แต้มต่ำสุดก่อน จึงต้องเก็บแต้มให้ครบสามสี'],
 wallGo:['Separate the pawns and control more space. Equal areas draw.','กั้นหมากให้แยกกันแล้วครองพื้นที่มากกว่า พื้นที่เท่ากันเสมอ'],
 doubtBet:['After four deals add your remaining card slots to your points.','จบสี่รอบให้บวกช่องไพ่ที่เหลือเข้ากับคะแนน'],
 pyramid:['First correct answer earns 2, later correct answers earn 1. Play eight puzzles.','แปดโจทย์ ตอบถูกคนแรกได้ 2 แต้ม คนถัดไปได้ 1'],
 bigSmall:['Save your chips. An empty stack can end the match before round 18.','รักษาชิปไว้ ถ้าชิปหมดเกมอาจจบก่อนรอบที่ 18'],
 bagh:['Tigers capture five goats or goats trap all four tigers. Swap roles next leg.','เสือกินแพะห้าตัว หรือแพะขังเสือทั้งสี่ เกมถัดไปสลับฝ่าย'],
 questionTruth:['Solve the whole sequence. After 36 auctions without a solution the game is drawn.','ทายลำดับทั้งชุดให้ถูก ถ้ายังไม่มีใครแก้ได้หลังประมูล 36 ครั้งจะเสมอ'],
 knight:['Visit every square once. Undo a jump to escape a dead end.','เดินให้ครบทุกช่องโดยไม่ซ้ำ ถ้าตันให้ย้อนตาเดิน'],
 closed:['Visit every square and finish one knight move from the start.','เดินให้ครบทุกช่องและจบในจุดที่ม้ากระโดดกลับจุดเริ่มได้ในตาเดียว'],
 hiddenWell:['Complete three rooms for the Atlas Key. Each hint costs 30 seconds.','ผ่านสามห้องเพื่อรับกุญแจแอตลาส ใช้คำใบ้เสียครั้งละ 30 วินาที'],
 eitherOr:['The final ranking includes both forecasts after the Memory Poker ladder.','อันดับสุดท้ายรวมผลทายทั้งสองข้อหลังจบเมมโมรีโป๊กเกอร์'],
 cubes:['Count all five stacks. Each exact count earns 1 point.','นับกองลูกบาศก์ทั้งห้า ตอบตรงได้กองละ 1 แต้ม'],
 rectangles:['Four grids, one point each. Include squares and single cells.','สี่กระดาน กระดานละ 1 แต้ม อย่าลืมนับจัตุรัสและช่องเดี่ยว'],
 grass3:['Add territory and bonuses. The largest filled square breaks a tie.','รวมพื้นที่กับโบนัส ถ้าเสมอดูจัตุรัสทึบที่ใหญ่สุด'],
 memoryPoker:['Play four hands. Tied hands split rank points.','เล่นสี่รอบ ไพ่ที่เสมอกันแบ่งคะแนนอันดับ'],
 episode:['Your two picks join three shared cards. An exact tie starts a fresh deal.','ไพ่ที่เลือกสองใบรวมกับไพ่กลางสามใบ ถ้าเสมอกันแจกใหม่'],
 mysteryMarket:['After eight rounds add your cash and the final value of your shares.','จบแปดรอบ รวมเงินสดกับมูลค่าหุ้นตามราคาปิด'],
 gemMarket:['Multiply your score by your secret friend’s score. Both totals matter.','คะแนนสุดท้ายคือแต้มของคุณคูณแต้มเพื่อนลับ ต้องดูทั้งสองยอด'],
 auctionBingo:['Most lines wins. Break ties by filled cells, then remaining coins.','ใครได้แนวมากสุดชนะ ถ้าเสมอดูจำนวนช่องที่เต็มแล้วดูเหรียญที่เหลือ'],
 hiddenWord:['Score the most across both rounds. Round two counts double.','รวมแต้มสองรอบให้มากที่สุด รอบสองคิดแต้มสองเท่า'],
 hitStay:['Stay at or below 21 to contest the pot. Most chips after eight hands wins.','ไม่เกิน 21 จึงมีสิทธิ์ได้เงินกองกลาง จบแปดตาชิปมากสุดชนะ'],
 heavy13:['A stack of 13 or more costs penalties. Fewest penalties after 14 rounds wins.','กองถึง 13 ขึ้นไปโดนโทษ จบ 14 รอบแต้มโทษน้อยสุดชนะ'],
 sigilDeduction:['Lowest suspicion after six rounds wins. Influence breaks ties.','จบหกรอบ ใครถูกสงสัยน้อยสุดชนะ ถ้าเสมอดูอิทธิพล'],
 piggyBank:['Reach 5 points first or lead after 24 exchanges.','ถึง 5 แต้มก่อน หรือนำเมื่อส่งต่อครบ 24 ครั้ง'],
 wallGo2:['Only single-owner rooms count. The largest room breaks a tie.','นับเฉพาะห้องที่มีเจ้าของคนเดียว ถ้าเสมอดูห้องที่ใหญ่สุด'],
 equationTower:['Reach 7 points first or lead after 12 rounds.','ถึง 7 แต้มก่อน หรือนำเมื่อครบ 12 รอบ'],
 workshop:['Solve three towers at your own pace. Match the target height and value.','แก้สามหอโดยไม่จับเวลา ให้ได้ทั้งความสูงและค่าตามโจทย์'],
 gradation:['Most points after five rounds wins. A tie adds one final round.','ครบห้ารอบแต้มมากสุดชนะ ถ้าเสมอเพิ่มรอบตัดสินหนึ่งรอบ'],
 piece:['Fill the entire silhouette. Each clue costs 20 seconds.','ต่อให้เต็มเงา ขอคำใบ้เสียครั้งละ 20 วินาที'],
 spot:['Find the most differences. A wrong mark costs 5 seconds.','หาจุดต่างให้มากที่สุด กดผิดเสียครั้งละ 5 วินาที'],
 codeLock:['Match all four positions. A partial match tells you how many are right.','เรียงให้ตรงทั้งสี่ตำแหน่ง ถ้ายังไม่ครบให้ดูจำนวนตำแหน่งที่ถูก'],
 fence:['Close one loop without branches. Every numbered cell must agree.','ปิดวงเดียวโดยไม่มีทางแยก ให้จำนวนขอบตรงทุกเลข'],
 symmetry:['Use all pieces in one connected reflection. The fastest solution wins.','ใช้ทุกชิ้นต่อกันให้สมมาตร ใครสำเร็จเร็วสุดชนะ'],
 flags:['Each hit adds 1 and each miss costs 1. Faster submission breaks a tie.','ถูกบวก 1 ผิดลบ 1 ถ้าเสมอคนที่ส่งเร็วกว่าชนะ'],
 exile:['Count all zero-sum rectangles on three grids. Faster correct answers break ties.','นับสี่เหลี่ยมผลรวมศูนย์ทั้งสามกระดาน ถ้าเสมอดูเวลารวมของข้อที่ถูก'],
 divine:['Every row, column and both diagonals must have the same total.','ทุกแถว ทุกคอลัมน์ และทแยงทั้งสองต้องรวมได้เท่ากัน'],
 secretVault:['Open the vault within five attempts. The whole team shares those attempts.','เปิดตู้ให้ได้ภายในห้าครั้ง ทุกคนในทีมใช้โอกาสร่วมกัน'],
 point:['Play 20 stones each. Total points decide the winner, even after a five.','วางคนละ 20 ตัว ตัดสินด้วยแต้มรวม เรียงห้าได้ก็ยังเล่นต่อ'],
 cardJanggi:['Capture the leader or enter its home with your leader. Two wins clinch the match.','จับตัวหลักหรือพาตัวหลักของเราเข้าฐานคู่แข่ง ชนะสองรอบปิดเกม'],
 colorLink:['In the race, six paths fill 36 cells. Use exactly six per pair, including both ends.','รอบแข่งมีหกเส้นเต็ม 36 ช่อง ใช้คู่ละหกช่องพอดีรวมปลายทั้งสอง'],
 equations:['Solve in fewer guesses. Both players get the same number of attempts.','แก้สมการให้ได้ในจำนวนครั้งที่น้อยกว่า ทั้งสองฝ่ายได้ลองเท่ากัน'],
}
export function finishCue(game:Game,locale:Locale,mode?:Extra){
 return finish[mode??game][locale==='th'?1:0]
}

// Episode leads and scope are recorded in docs/audit/FINISHES.md. Compare the
// mechanics without implying the show published a complete playable ruleset.
const differences:Partial<Record<Game|Extra,Cue>>={
 morris:['The finale used a special ten-turn stalemate rule and a race to two wins. This table uses repetition or 50 capture-free moves for a draw.','รอบชิงมีกฎทางตันสิบตาและแข่งชนะสองเกม โต๊ะนี้เสมอเมื่อเกิดตำแหน่งซ้ำตามกติกาหรือเดิน 50 ตาโดยไม่มีการกิน'],
 hex:['The finale used ten buzzer rounds and deducted a point for a miss. Here you answer eight targets privately and a miss scores zero.','รอบชิงกดกริ่งสิบรอบและหักคะแนนเมื่อตอบผิด ที่นี่ส่งคำตอบส่วนตัวแปดเป้า ตอบผิดได้ศูนย์'],
 dicePoker:['The finale named Dice Poker as a possible third game. The reroll and betting rules here are original.','รายการประกาศชื่อเกมนี้เป็นเกมที่สามหากต้องตัดสิน กติกาทอยใหม่และลงชิปเป็นฉบับแฟนสร้าง'],
 practice:['The group challenge lasts five rounds. Solo practice is one slower round with no Piece award.','เกมกลุ่มมีห้ารอบ โหมดฝึกคนเดียวมีรอบเดียว ภาพช้าลงและไม่มีรางวัลพีซ'],
 auction:['This quick table uses sealed bids. For a hidden button timer, create a party and choose Hold & release in Table settings.','โต๊ะสั้นใช้การประมูลลับ หากต้องการจับเวลากดปุ่ม ให้สร้างห้องแล้วเลือกโหมดกดค้างแล้วปล่อยในการตั้งค่าโต๊ะ'],
 memoryPoker:['This table uses five picks from twenty cards. Two humans can switch to the sixteen-card duel in party settings.','โต๊ะนี้เลือกห้าใบจากยี่สิบ หากเล่นกันสองคนสามารถเปลี่ยนเป็นโหมดดวลสิบหกใบในการตั้งค่าห้อง'],
 colorLink:['The finale used 14 pairs, opened with one token and asked the last player to prove a challenge. Here you place a pair, and the table checks challenges.','รอบชิงใช้ 14 คู่ เริ่มด้วยตัวเดียว ผู้วางคนล่าสุดต้องพิสูจน์เมื่อถูกท้า โต๊ะนี้วางทีละคู่และระบบตรวจเส้นให้'],
}
export function editionNote(game:Game,locale:Locale,mode?:Extra){
 if(locale!=='en'&&locale!=='th')return
 return differences[mode??game]?.[locale==='th'?1:0]
}
