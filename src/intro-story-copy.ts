import type {Locale} from './i18n'

export type StoryScene='gather'|'blind'|'reveal'|'auction'|'exchange'|'truce'|'seal'
export type StorySpeaker='keeper'|'ash'|'rook'
type BeatCopy={chapter:string;title:string;line:string}

export const introUiCopy:Record<Locale,{name:string;replay:string;skip:string;bank:string;actors:Record<StorySpeaker,string>}>={
 en:{name:'The Ember Gate',replay:'Replay opening story',skip:'Skip intro',bank:'Seconds left',actors:{keeper:'Keeper',ash:'Ash',rook:'Rook'}},
 th:{name:'ประตูแห่งถ่านไฟ',replay:'ดูเรื่องราวเปิดเกมอีกครั้ง',skip:'ข้ามบทนำ',bank:'วินาทีที่เหลือ',actors:{keeper:'ผู้เฝ้าประตู',ash:'แอช',rook:'รุก'}},
 ko:{name:'잿불의 문',replay:'오프닝 스토리 다시 보기',skip:'인트로 건너뛰기',bank:'남은 초',actors:{keeper:'문지기',ash:'애쉬',rook:'룩'}},
 ja:{name:'熾火の門',replay:'オープニングをもう一度見る',skip:'イントロをスキップ',bank:'残り秒数',actors:{keeper:'門番',ash:'アッシュ',rook:'ルーク'}},
 zh:{name:'余烬之门',replay:'重看开场故事',skip:'跳过开场',bank:'剩余秒数',actors:{keeper:'守门人',ash:'阿什',rook:'鲁克'}},
}

export const introStoryCopy:Record<Locale,Record<StoryScene,BeatCopy>>={
 en:{
  gather:{chapter:'Prologue',title:'The City of Embers',line:'The furnace has gone dark. Without a key and a gear, the whole city stays locked in.'},
  blind:{chapter:'Trial I · Blind Gomoku',title:'Trust your memory',line:'Those covers hide our sides. I remember where I put mine.'},
  reveal:{chapter:'Trial I · The reveal',title:'Five stones. One key.',line:'Five in a row, Ash. Take the key; you still need the gate gear.'},
  auction:{chapter:'Trial II · Time Auction',title:'Buy a second chance',line:'The bids are sealed. I’ll spend more of my own time to win the gate gear.'},
  exchange:{chapter:'Trial II · Bids revealed',title:'Thirteen beats nine',line:'We both pay our bids. The gear is mine, but it does nothing without your key.'},
  truce:{chapter:'The bargain',title:'One gate, two rivals',line:'It’s my city too. I’ll hold the gear. Turn the key, Ash.'},
  seal:{chapter:'Epilogue',title:'The city breathes again',line:'The gate is open. The next seat is yours.'},
 },
 th:{
  gather:{chapter:'บทนำ',title:'เมืองเถ้าถ่าน',line:'เตาหลอมดับแล้ว ถ้าไม่มีกุญแจกับเฟือง คนทั้งเมืองจะติดอยู่ข้างใน'},
  blind:{chapter:'ด่านที่ ๑ · โกโมกุปิดหมาก',title:'จงเชื่อในความจำ',line:'ฝาครอบซ่อนว่าหมากเป็นของฝ่ายไหน แต่ฉันจำได้ว่าวางหมากตัวเองไว้ตรงไหน'},
  reveal:{chapter:'ด่านที่ ๑ · เปิดฝาครอบ',title:'ห้าหมากแลกหนึ่งกุญแจ',line:'ครบห้าตัวติดกันแล้ว แอช รับกุญแจไป แต่ยังต้องหาเฟืองประตู'},
  auction:{chapter:'ด่านที่ ๒ · ประมูลเวลา',title:'เดิมพันด้วยเวลาที่มี',line:'ไม่มีใครเห็นราคาของอีกฝ่าย ฉันจะยอมจ่ายเวลามากกว่าเพื่อเอาเฟืองมาให้ได้'},
  exchange:{chapter:'ด่านที่ ๒ · เปิดราคาประมูล',title:'สิบสามชนะเก้า',line:'เราจ่ายเวลาตามที่เสนอทั้งคู่ เฟืองเป็นของฉัน แต่ไม่มีกุญแจของนายก็เปิดไม่ได้'},
  truce:{chapter:'ข้อตกลง',title:'หนึ่งประตู สองคู่ปรับ',line:'นี่ก็บ้านฉันเหมือนกัน ฉันจะจับเฟืองไว้ แอช หมุนกุญแจเลย'},
  seal:{chapter:'บทส่งท้าย',title:'เมืองได้หายใจอีกครั้ง',line:'ประตูเปิดแล้ว ที่นั่งถัดไปเป็นของคุณ'},
 },
 ko:{
  gather:{chapter:'서막',title:'잿불의 도시',line:'용광로가 꺼졌다. 열쇠와 톱니바퀴가 없으면 도시의 누구도 나갈 수 없다.'},
  blind:{chapter:'시련 I · 블라인드 오목',title:'기억을 믿어라',line:'덮개 때문에 어느 편 돌인지 안 보여. 그래도 내 돌을 어디에 뒀는지 기억해.'},
  reveal:{chapter:'시련 I · 돌 공개',title:'돌 다섯 개, 열쇠 하나',line:'다섯 개가 한 줄이구나, 애쉬. 열쇠를 가져가라. 문에는 톱니바퀴도 필요하다.'},
  auction:{chapter:'시련 II · 시간 경매',title:'시간으로 기회를 사다',line:'입찰가는 비밀이야. 내 시간을 더 내서 문의 톱니바퀴를 따겠어.'},
  exchange:{chapter:'시련 II · 입찰 공개',title:'13초가 9초를 이기다',line:'우린 둘 다 입찰한 시간을 내야 해. 톱니바퀴는 내 거지만, 네 열쇠가 없으면 소용없어.'},
  truce:{chapter:'동맹',title:'문 하나, 맞수 둘',line:'나도 이 도시에서 살아. 톱니바퀴는 내가 잡을게. 애시, 열쇠를 돌려.'},
  seal:{chapter:'종막',title:'다시 숨 쉬는 도시',line:'문이 열렸다. 다음 자리는 당신의 것이다.'},
 },
 ja:{
  gather:{chapter:'序章',title:'熾火の街',line:'炉の火が消えた。鍵と歯車がなければ、街のみんなが閉じ込められたままだ。'},
  blind:{chapter:'試練 I · ブラインド五目並べ',title:'記憶を信じろ',line:'覆いでどちらの石かは見えない。でも自分の石をどこに置いたかは覚えている。'},
  reveal:{chapter:'試練 I · 石を公開',title:'五つの石、一つの鍵',line:'五つ並んだな、アッシュ。鍵を持っていけ。門には歯車も必要だ。'},
  auction:{chapter:'試練 II · 時間オークション',title:'時間でチャンスを買う',line:'入札額は伏せられている。自分の時間を多く使って、門の歯車を手に入れる。'},
  exchange:{chapter:'試練 II · 入札を公開',title:'13秒が9秒に勝つ',line:'お互い入札した時間を払う。歯車は私のものだが、君の鍵なしでは役に立たない。'},
  truce:{chapter:'取引',title:'一つの門、二人のライバル',line:'ここは僕の街でもある。歯車は僕が押さえる。アッシュ、鍵を回して。'},
  seal:{chapter:'終章',title:'街が息を吹き返す',line:'門が開いた。次の席はあなたのものだ。'},
 },
 zh:{
  gather:{chapter:'序幕',title:'余烬之城',line:'熔炉已经熄灭。没有钥匙和齿轮，全城的人都会被困在里面。'},
  blind:{chapter:'试炼一 · 盲棋五子棋',title:'相信你的记忆',line:'棋盖遮住了双方的棋子，但我记得自己的棋子落在哪里。'},
  reveal:{chapter:'试炼一 · 揭开棋盖',title:'五子一线，一把钥匙',line:'五子连成一线了，阿什。拿走钥匙吧，但门还需要齿轮。'},
  auction:{chapter:'试炼二 · 时间拍卖',title:'用时间买一个机会',line:'出价是保密的。我会花更多自己的时间，赢下开门的齿轮。'},
  exchange:{chapter:'试炼二 · 公开出价',title:'十三秒胜过九秒',line:'两个人都要支付各自的出价。齿轮是我的，但没有你的钥匙也没用。'},
  truce:{chapter:'约定',title:'一扇门，两个对手',line:'这里也是我的家。我来稳住齿轮。艾什，转钥匙吧。'},
  seal:{chapter:'尾声',title:'城市重新呼吸',line:'门开了。下一个席位属于你。'},
 },
}
