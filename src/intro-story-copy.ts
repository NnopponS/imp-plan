import type {Locale} from './i18n'
type Scene='gather'|'mill'|'auction'|'fence'|'color'|'summon'|'seal'
type BeatCopy={title:string;line:string}
export const introUiCopy:Record<Locale,{replay:string;skip:string}>={
 en:{replay:'Replay opening story',skip:'Skip intro'},
 th:{replay:'ดูเรื่องราวเปิดเกมอีกครั้ง',skip:'ข้ามบทนำ'},
 ko:{replay:'오프닝 스토리 다시 보기',skip:'인트로 건너뛰기'},
 ja:{replay:'オープニングをもう一度見る',skip:'イントロをスキップ'},
 zh:{replay:'重看开场故事',skip:'跳过开场'},
}
export const introStoryCopy:Record<Exclude<Locale,'en'>,Record<Scene,BeatCopy>>={
 th:{
  gather:{title:'เก้าอี้ทั้งสิบหก',line:'ผู้ท้าชิงสิบหกคน สี่โต๊ะ และประตูที่ปิดผนึก'},
  mill:{title:'ปิดสามหมาก',line:'เรียงหมากสามตัวให้ต่อกัน เพื่อรับตราผนึกแรก'},
  auction:{title:'ประมูลแข่งกับเวลา',line:'ผู้เล่นทั้งสี่เสนอราคา และผู้ชนะรับตราผนึก'},
  fence:{title:'ค้นหาทางผ่าน',line:'วางรั้วเพื่อเปลี่ยนเส้นทาง แต่ต้องเหลือทางออกไว้'},
  color:{title:'เชื่อมเส้นทางสี',line:'สองสี สองเส้นทาง ห้ามตัดกัน'},
  summon:{title:'รวมตราผนึกทั้งสี่',line:'ชัยชนะทั้งสี่ไม่ใช่รางวัล แต่เป็นกุญแจ'},
  seal:{title:'ที่นั่งต่อไปเป็นของคุณ',line:'เข้าสู่ห้องแห่งกลยุทธ์'},
 },
 ko:{
  gather:{title:'열여섯 개의 자리',line:'열여섯 명의 도전자. 네 개의 테이블. 봉인된 문 하나.'},
  mill:{title:'세 개의 돌을 잇다',line:'돌 세 개를 한 줄로 놓아 첫 번째 봉인을 획득한다.'},
  auction:{title:'시간과의 경매',line:'네 명이 동시에 입찰한다. 최고가가 봉인을 가져간다.'},
  fence:{title:'길을 찾아라',line:'울타리가 경로를 바꾸지만, 통로는 남겨야 한다.'},
  color:{title:'색의 길을 연결하라',line:'두 가지 색과 두 경로. 서로 교차할 수 없다.'},
  summon:{title:'네 개의 봉인',line:'네 번의 승리는 보상이 아니라 열쇠였다.'},
  seal:{title:'다음 자리는 당신의 것',line:'전략의 방으로 들어오세요.'},
 },
 ja:{
  gather:{title:'十六の席',line:'十六人の挑戦者。四つの卓。そして封印された扉。'},
  mill:{title:'三つの石をそろえよ',line:'石を三つ一直線に並べ、最初の封印を手に入れる。'},
  auction:{title:'時間との競り合い',line:'四人が入札し、最高額が封印を獲得する。'},
  fence:{title:'道を切り開け',line:'柵は進路を変える。ただし道を塞ぎ切ってはいけない。'},
  color:{title:'色の道をつなげ',line:'二色、二つの道。交差させずにつなぐ。'},
  summon:{title:'四つの封印を集めよ',line:'四つの勝利は賞品ではなく、鍵だった。'},
  seal:{title:'次の席はあなたのもの',line:'戦略の間へようこそ。'},
 },
 zh:{
  gather:{title:'十六个席位',line:'十六位挑战者，四张棋桌，一扇紧锁的大门。'},
  mill:{title:'连成三子',line:'将三枚棋子连成一线，夺得第一枚印章。'},
  auction:{title:'与时间竞价',line:'四人同时出价，最高出价者获得印章。'},
  fence:{title:'寻找出路',line:'围栏改变路线，但必须留下一条通路。'},
  color:{title:'连接彩色路径',line:'两种颜色，两条路线，彼此不得交叉。'},
  summon:{title:'集齐四枚印章',line:'四场胜利不是奖励，而是钥匙。'},
  seal:{title:'下一个席位属于你',line:'欢迎进入策略密室。'},
 },
}
