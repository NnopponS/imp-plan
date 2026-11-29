// Translate the existing catalog facts without inferring different seat support.
const languageIndex={th:0,ko:1,ja:2,zh:3}
const genres={
 '3D spatial':['มิติสัมพันธ์สามมิติ','3차원 공간','3D空間','三维空间'],
 'Abstract board/cards':['กระดานและไพ่เชิงนามธรรม','추상 보드·카드','抽象ボード・カード','抽象棋盘与卡牌'],
 'Alliance/resource strategy':['พันธมิตรและการจัดการทรัพยากร','동맹·자원 전략','同盟・資源戦略','联盟与资源策略'],
 'Allocation strategy':['กลยุทธ์การจัดสรร','배분 전략','配分戦略','分配策略'],
 'Arithmetic puzzle':['ปริศนาคำนวณ','산술 퍼즐','計算パズル','算术谜题'],
 'Arithmetic/poker':['คำนวณและโป๊กเกอร์','산술·포커','計算・ポーカー','算术与扑克'],
 'Arithmetic/stack puzzle':['คำนวณและปริศนาเรียงซ้อน','산술·쌓기 퍼즐','計算・積み上げパズル','算术与堆叠谜题'],
 'Auction/pattern':['ประมูลและรูปแบบ','경매·패턴','オークション・パターン','拍卖与图案'],
 'Auction/shared board':['ประมูลบนกระดานร่วม','경매·공유 보드','オークション・共有ボード','拍卖与共享棋盘'],
 'Bluffing':['บลัฟ','블러핑','ブラフ','诈唬'],
 'Board':['เกมกระดาน','보드게임','ボードゲーム','棋盘游戏'],
 'Board/scoring':['กระดานสะสมแต้ม','보드·점수','ボード・得点','棋盘计分'],
 'Card strategy':['กลยุทธ์ไพ่','카드 전략','カード戦略','卡牌策略'],
 'Coin memory / bluff':['จำเหรียญและบลัฟ','동전 기억·블러핑','コイン記憶・ブラフ','硬币记忆与诈唬'],
 'Composite decision game':['ตัดสินใจหลายรูปแบบ','복합 의사결정','複合意思決定','复合决策'],
 'Constraint deduction':['อนุมานจากข้อจำกัด','조건 추론','制約推理','约束推理'],
 'Deduction':['อนุมาน','추론','推理','推理'],
 'Deduction/economy':['อนุมานและเศรษฐกิจ','추론·경제','推理・経済','推理与经济'],
 'Dice/prediction':['ลูกเต๋าและการคาดการณ์','주사위·예측','サイコロ・予測','骰子与预测'],
 'Escape puzzle':['ปริศนาหนีห้อง','탈출 퍼즐','脱出パズル','逃脱谜题'],
 'Escape/logic':['หลบหนีและตรรกะ','탈출·논리','脱出・論理','逃脱与逻辑'],
 'Explicit fan-only':['เกมต้นฉบับสำหรับแฟน ๆ','팬 전용 창작','ファン限定オリジナル','原创同人游戏'],
 'Geometry':['เรขาคณิต','기하','幾何','几何'],
 'Hidden glyph deduction':['อนุมานสัญลักษณ์ลับ','숨은 문양 추론','隠された紋様の推理','隐藏符号推理'],
 'Hidden movement':['การเคลื่อนที่ลับ','비밀 이동','隠密移動','隐藏移动'],
 'Hidden objectives/trade':['เป้าหมายลับและแลกเปลี่ยน','비밀 목표·거래','秘密目標・取引','隐藏目标与交易'],
 'Hidden-role board':['กระดานบทบาทลับ','비밀 역할 보드','正体隠匿ボード','隐藏身份棋盘'],
 'Inductive rule discovery':['ค้นหากฎจากการสังเกต','귀납적 규칙 발견','観察によるルール発見','归纳发现规则'],
 'Logic/cooperative':['ตรรกะและร่วมมือ','논리·협동','論理・協力','逻辑与合作'],
 'Logic/negotiation':['ตรรกะและเจรจา','논리·협상','論理・交渉','逻辑与谈判'],
 'Magic square':['จัตุรัสกล','마방진','魔方陣','幻方'],
 'Math deduction':['อนุมานทางคณิตศาสตร์','수학 추론','数学的推理','数学推理'],
 'Memory/arithmetic':['ความจำและคำนวณ','기억·산술','記憶・計算','记忆与算术'],
 'Memory/board':['ความจำบนกระดาน','기억·보드','記憶・ボード','记忆与棋盘'],
 'Memory/cards':['ความจำไพ่','기억·카드','記憶・カード','记忆与卡牌'],
 'Memory/cooperative':['ความจำและร่วมมือ','기억·협동','記憶・協力','记忆与合作'],
 'Memory/recognition':['ความจำและการจำแนก','기억·인식','記憶・認識','记忆与识别'],
 'Navigation/auction':['วางเส้นทางและประมูล','경로 탐색·경매','経路探索・オークション','路径规划与拍卖'],
 'Numerical spatial':['ตัวเลขและมิติสัมพันธ์','수·공간','数と空間','数字与空间'],
 'Poker':['โป๊กเกอร์','포커','ポーカー','扑克'],
 'Polyomino territory':['ยึดพื้นที่ด้วยรูปหลายช่อง','폴리오미노 영토','ポリオミノ陣取り','多连方领地'],
 'Prediction/cards':['คาดการณ์และไพ่','예측·카드','予測・カード','预测与卡牌'],
 'Puzzle':['ปริศนา','퍼즐','パズル','谜题'],
 'Race/negotiation':['แข่งขันและเจรจา','레이스·협상','レース・交渉','竞速与谈判'],
 'Semantic deduction':['อนุมานความหมาย','의미 추론','意味の推理','语义推理'],
 'Simultaneous risk/card ordering':['เสี่ยงพร้อมกันและจัดลำดับไพ่','동시 위험 선택·카드 순서','同時リスク選択・カード順序','同时风险选择与卡牌排序'],
 'Simultaneous selection':['เลือกพร้อมกัน','동시 선택','同時選択','同时选择'],
 'Slitherlink-style':['ปริศนาแบบ Slitherlink','슬리더링크 방식','スリザーリンク形式','数回式谜题'],
 'Social deduction':['อนุมานบทบาททางสังคม','사회적 추론','正体隠匿推理','社交推理'],
 'Spatial':['มิติสัมพันธ์','공간','空間','空间'],
 'Spatial feasibility':['ตรวจความเป็นไปได้ของพื้นที่','공간 배치 가능성','空間配置の可能性','空间可行性'],
 'Spatial/cooperative':['มิติสัมพันธ์และร่วมมือ','공간·협동','空間・協力','空间与合作'],
 'Strategy':['กลยุทธ์','전략','戦略','策略'],
 'Territory':['ยึดพื้นที่','영토','陣取り','领地'],
 'Territory variant':['ยึดพื้นที่รูปแบบพิเศษ','변형 영토','陣取り変種','领地变体'],
 'Tile placement/negotiation':['วางชิ้นส่วนและเจรจา','타일 배치·협상','タイル配置・交渉','拼块放置与谈判'],
 'Time strategy':['กลยุทธ์เวลา','시간 전략','時間戦略','时间策略'],
 'Traditional asymmetric board':['กระดานดั้งเดิมที่สองฝ่ายต่างกัน','전통 비대칭 보드','伝統的な非対称ボード','传统非对称棋盘'],
 'Visual memory':['ความจำภาพ','시각 기억','視覚記憶','视觉记忆'],
 'Visual puzzle':['ปริศนาภาพ','시각 퍼즐','視覚パズル','视觉谜题'],
 'Word puzzle':['ปริศนาคำ','단어 퍼즐','言葉パズル','文字谜题'],
}
const counts={
 '2 players • solo with a bot':['2 คน · ฝึกคนเดียวกับบอต','2명 · 혼자 봇과 연습','2人・一人でボットと練習','2人 · 可单人与机器人练习'],
 '2–12 seats; solo with a bot':['2–12 คน · ฝึกคนเดียวกับบอต','2–12명 · 혼자 봇과 연습','2–12人・一人でボットと練習','2–12人 · 可单人与机器人练习'],
 '2–16 (solo practice)':['2–16 คน (มีโหมดฝึกคนเดียว)','2–16명 (혼자 연습 가능)','2–16人（一人練習可）','2–16人（可单人练习）'],
 '2–8 (bot practice)':['2–8 คน (ฝึกกับบอตได้)','2–8명 (봇 연습 가능)','2–8人（ボット練習可）','2–8人（可与机器人练习）'],
 '3–10 players • solo with two bots':['3–10 คน · ฝึกคนเดียวกับบอตสองตัว','3–10명 · 혼자 봇 두 명과 연습','3–10人・一人でボット2体と練習','3–10人 · 单人与两个机器人练习'],
 '6–16 party; practice with five bots':['ปาร์ตี้ 6–16 คน · ฝึกกับบอตห้าตัว','파티 6–16명 · 봇 다섯 명과 연습','パーティー6–16人・ボット5体と練習','聚会6–16人 · 与五个机器人练习'],
 'Duel':['ดวล 2 คน','2인 대결','2人対戦','双人对战'],
 'Duel (1–2 with bot)':['ดวล · 1–2 คน โดยใช้บอตได้','대결 · 1–2명, 봇 사용 가능','対戦・1–2人、ボット利用可','对战 · 1–2人，可使用机器人'],
 'Solo workshop; 2–8 party seats':['ฝึกคนเดียว · ปาร์ตี้ 2–8 คน','혼자 연습 · 파티 2–8명','一人練習・パーティー2–8人','单人练习 · 聚会2–8人'],
}
export function gameFacts(entry,locale='en'){
 if(locale==='en')return {counts:entry.counts,genre:entry.genre}
 const index=languageIndex[locale]
 if(index===undefined)throw Error('Unknown fact language '+locale)
 const genre=genres[entry.genre]?.[index]
 if(!genre)throw Error('Untranslated game type '+entry.genre)
 let translated=counts[entry.counts]?.[index]
 if(!translated&&/^[\d–]+$/.test(entry.counts))translated=entry.counts
 const soloParty=entry.counts.match(/^1 solo · (\d+–\d+) party$/)
 if(!translated&&soloParty)translated=[`คนเดียว 1 คน · ปาร์ตี้ ${soloParty[1]} คน`,`혼자 1명 · 파티 ${soloParty[1]}명`,`一人練習・パーティー${soloParty[1]}人`,`单人练习 · 聚会${soloParty[1]}人`][index]
 if(!translated)throw Error('Untranslated player count '+entry.counts)
 return {counts:translated,genre}
}
