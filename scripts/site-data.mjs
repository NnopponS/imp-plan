import {readFileSync} from 'node:fs'

export const site=process.env.CF_PAGES==='1'
 ? 'https://imp-plan.pages.dev/'
 : 'https://nnoppons.github.io/imp-plan/'
export const brandLogo='art/imp-plan-logo-512.png'
export const favicon='art/imp-plan-favicon-96.png'
export const shareCard='art/imp-plan-social-v2.jpg'
export const repository='https://github.com/NnopponS/imp-plan'
export const entries=JSON.parse(readFileSync(new URL('../src/catalog.json',import.meta.url),'utf8'))
export const locales=[
 {id:'en',lang:'en',name:'English',og:'en_US'},
 {id:'th',lang:'th',name:'ไทย',og:'th_TH'},
 {id:'ko',lang:'ko',name:'한국어',og:'ko_KR'},
 {id:'ja',lang:'ja',name:'日本語',og:'ja_JP'},
 {id:'zh',lang:'zh-Hans',name:'简体中文',og:'zh_CN'},
]
export const seasonNames=['The First Plan','Death Room','Dead Again']
export const gameSlug=entry=>entry.title.toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')
export const games=entries.filter(entry=>entry.game).map(entry=>({...entry,slug:gameSlug(entry)}))
if(new Set(games.map(game=>game.slug)).size!==games.length||games.some(game=>!game.slug))throw Error('Every game needs a unique guide slug.')
export const localizedPath=(locale,path='')=>(locale==='en'?'':locale+'/')+path
export const appPaths=locales.flatMap(locale=>['',...seasonNames.map((_,i)=>'season/'+(i+1)+'/')].map(path=>localizedPath(locale.id,path)))
export const guidePaths=locales.flatMap(locale=>['games/',...games.map(game=>'games/'+game.slug+'/')].map(path=>localizedPath(locale.id,path)))
export const escapeHtml=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export const jsonLd=data=>JSON.stringify(data).replaceAll('<','\\u003c').replaceAll('\u2028','\\u2028').replaceAll('\u2029','\\u2029')
let translatedCatalog
export function localGame(entry,locale='en'){
 translatedCatalog??=JSON.parse(readFileSync(new URL('../src/locales/catalog.json',import.meta.url),'utf8'))
 const translation=translatedCatalog[entry.game]?.[locale]
 if(!translation?.title||!translation?.summary)throw Error('Missing '+locale+' guide content for '+entry.game)
 return translation
}

// The content of each language page is published at its own stable URL. These
// labels are deliberately separate from runtime controls and contain no scripts.
const copy={
 en:{
  language:'Language',seasons:'Seasons',season:'Season {n}',fanProject:'Unofficial fan project',alpha:'Playable alpha',
  strategy:'The Strategy Chambers',browseGames:'Browse games',browseSeason:'Browse by season',playable:'{count} playable',
  playSeason:'Play this season',pickGame:'Pick a game',gameControls:'Game controls',guides:'Game guides',
  openControls:'Open the game controls',reloadHelp:'If the game controls haven’t appeared, reload the full experience.',
  bootPending:'The game controls are taking longer to load. You can browse the catalog or try again.',bootRetry:'Try loading again',
  reload:'Reload game controls',noScript:'Turn on JavaScript to play. You can still browse every season.',
  createRoom:'Create or join a room',footer:'Imp Plan is an independent fan project, not affiliated with or endorsed by Netflix. No real stakes.',
  homeTitle:'Imp Plan | The Devil’s Plan Fan Games',
  homeDescription:'Play {count} free fan games inspired by The Devil’s Plan seasons 1–3, including Blind Gomoku and Color Link. Practice solo or play with friends. No account needed.',
  seasonTitle:'The Devil’s Plan Season {n}: {title} Fan Games | Imp Plan',
  seasonDescription:'Explore {count} free fan games in The Devil’s Plan Season {n} collection: {examples}. Read rules and start browser practice without an account.',
  directoryTitle:'The Devil’s Plan Game Rules and Online Practice | Imp Plan',
  directoryDescription:'Browse {count} free fan games inspired by The Devil’s Plan Seasons 1–3. Find game rules, player counts and a direct link to browser practice.',
  guideTitle:'{title} Rules and Free Online Practice | Imp Plan',
  guideDescription:'{title} on Imp Plan: {summary}',
  directoryIntro:'Choose a game to learn its objective, check player counts and open practice. These are independent fan adaptations.',
  howToPlay:'How to play',quickRules:'Objective and first moves',playNow:'Play now',practiceSetup:'Practice setup',fanRules:'Unofficial fan rules',
  unaired:'Original fan game for an unaired slot',players:'Players',type:'Game type',seasonCollection:'Season {n} collection',
  gettingStarted:'Start a practice game',startSteps:['Choose Play now to begin a solo game.','To change the settings before starting, open Practice setup instead.','Use the in-game rules when you need help with a move.'],
  languageNote:'Game summaries and library navigation are available in this language. Some detailed rules, worked examples and game controls are still in English.',
  englishRules:'Read the detailed English rules',related:'More games to explore',source:'Fan rules and source notes',
  sourceNote:'This page describes the playable fan adaptation. The show’s complete rules and tournament format may differ.',
  repository:'Source code on GitHub',guideLink:'Read rules',home:'Home',
 },
 th:{
  language:'ภาษา',seasons:'ซีซัน',season:'ซีซัน {n}',fanProject:'โปรเจกต์แฟนเกมอย่างไม่เป็นทางการ',alpha:'เวอร์ชันทดลองที่เล่นได้',
  strategy:'ห้องแห่งกลยุทธ์',browseGames:'เลือกดูเกม',browseSeason:'เลือกตามซีซัน',playable:'เล่นได้ {count} เกม',
  playSeason:'เล่นเกมในซีซันนี้',pickGame:'เลือกเกม',gameControls:'ส่วนควบคุมเกม',guides:'คู่มือเกม',
  openControls:'เปิดส่วนควบคุมเกม',reloadHelp:'หากส่วนควบคุมเกมยังไม่ปรากฏ ให้โหลดหน้าเกมอีกครั้ง',
  bootPending:'ส่วนควบคุมเกมยังโหลดไม่เสร็จ คุณเลือกดูรายชื่อเกมหรือลองโหลดใหม่ได้',bootRetry:'ลองโหลดเกมใหม่',
  reload:'โหลดส่วนควบคุมเกมใหม่',noScript:'เปิด JavaScript เพื่อเล่นเกม คุณยังเลือกดูเกมในแต่ละซีซันได้',
  createRoom:'สร้างหรือเข้าร่วมห้อง',footer:'Imp Plan เป็นโปรเจกต์อิสระที่แฟน ๆ สร้างขึ้น ไม่มีความเกี่ยวข้องหรือการรับรองจาก Netflix ไม่มีการเดิมพันด้วยเงินจริง',
  homeTitle:'Imp Plan | เล่นเกม The Devil’s Plan ออนไลน์ฟรี',
  homeDescription:'เล่นแฟนเกม The Devil’s Plan ซีซัน 1–3 ฟรี {count} เกม รวม Blind Gomoku และ Color Link อ่านกติกา ฝึกคนเดียว หรือเล่นกับเพื่อน ไม่ต้องสมัครบัญชี',
  seasonTitle:'แฟนเกม The Devil’s Plan ซีซัน {n}: {title} | Imp Plan',
  seasonDescription:'เลือกเล่นแฟนเกมฟรี {count} เกมในชุด The Devil’s Plan ซีซัน {n} เช่น {examples} อ่านกติกาและฝึกผ่านเบราว์เซอร์โดยไม่ต้องสมัครบัญชี',
  directoryTitle:'กติกาเกม The Devil’s Plan และฝึกเล่นออนไลน์ | Imp Plan',
  directoryDescription:'สำรวจแฟนเกมฟรี {count} เกมที่ได้แรงบันดาลใจจาก The Devil’s Plan ซีซัน 1–3 อ่านเป้าหมาย วิธีเริ่มเล่น จำนวนผู้เล่น และเปิดโหมดฝึกในเบราว์เซอร์',
  guideTitle:'{title} – กติกาและฝึกเล่นออนไลน์ฟรี | Imp Plan',guideDescription:'{title} บน Imp Plan: {summary}',
  directoryIntro:'เลือกเกมเพื่อเรียนรู้เป้าหมาย ตรวจสอบจำนวนผู้เล่น และเปิดโหมดฝึก เกมเหล่านี้เป็นฉบับดัดแปลงที่แฟน ๆ สร้างขึ้นอย่างอิสระ',
  howToPlay:'วิธีเล่น',quickRules:'เป้าหมายและวิธีเริ่มเล่น',playNow:'เล่นเลย',practiceSetup:'ตั้งค่าฝึกเล่น',fanRules:'กติกาแฟนเกมอย่างไม่เป็นทางการ',
  unaired:'แฟนเกมต้นฉบับสำหรับช่วงที่ไม่ได้ออกอากาศ',players:'จำนวนผู้เล่น',type:'ประเภทเกม',seasonCollection:'เกมในซีซัน {n}',
  gettingStarted:'เริ่มฝึกเล่น',startSteps:['กด เล่นเลย เพื่อเริ่มเล่นคนเดียว','ถ้าต้องการปรับตัวเลือกก่อนเริ่ม ให้กด ตั้งค่าฝึกเล่น','เปิดกติกาในเกมหากต้องการดูวิธีเล่น'],
  languageNote:'มีสรุปเกมและเมนูเลือกเกมในภาษานี้ กติกาละเอียด ตัวอย่าง และส่วนควบคุมบางรายการยังเป็นภาษาอังกฤษ',
  englishRules:'อ่านกติกาละเอียดภาษาอังกฤษ',related:'เกมอื่นที่น่าลอง',source:'กติกาแฟนเกมและบันทึกแหล่งอ้างอิง',
  sourceNote:'หน้านี้อธิบายแฟนเกมที่เล่นได้ กติกาฉบับเต็มและรูปแบบการแข่งขันของรายการอาจแตกต่างกัน',
  repository:'ซอร์สโค้ดบน GitHub',guideLink:'อ่านกติกา',home:'หน้าแรก',
 },
 ko:{
  language:'언어',seasons:'시즌',season:'시즌 {n}',fanProject:'비공식 팬 프로젝트',alpha:'플레이 가능한 알파 버전',
  strategy:'전략의 방',browseGames:'게임 둘러보기',browseSeason:'시즌별로 보기',playable:'{count}개 게임',
  playSeason:'이 시즌의 게임',pickGame:'게임 선택',gameControls:'게임 조작',guides:'게임 안내',
  openControls:'게임 조작 화면 열기',reloadHelp:'게임 조작 화면이 나타나지 않으면 페이지를 다시 불러오세요.',
  bootPending:'게임 화면을 불러오는 데 시간이 걸리고 있습니다. 게임 목록을 보거나 다시 시도해 보세요.',bootRetry:'다시 시도',
  reload:'게임 화면 다시 불러오기',noScript:'게임을 하려면 JavaScript를 켜세요. 시즌별 게임은 계속 살펴볼 수 있습니다.',
  createRoom:'방 만들기 또는 참가',footer:'Imp Plan은 독립적인 비공식 팬 프로젝트이며 Netflix와 제휴하거나 승인을 받지 않았습니다. 실제 금전이 걸려 있지 않습니다.',
  homeTitle:'Imp Plan – 데블스 플랜 팬 게임 무료 온라인 플레이',
  homeDescription:'데블스 플랜에서 영감을 받은 무료 전략 게임 {count}개. 블라인드 오목, 컬러 링크 등의 팬 규칙을 읽고 혼자 연습하거나 친구를 초대하세요. 계정이 필요 없습니다.',
  seasonTitle:'데블스 플랜 시즌 {n}: {title} 팬 게임 | Imp Plan',
  seasonDescription:'데블스 플랜 시즌 {n} 모음에서 {examples} 등 무료 팬 게임 {count}개를 살펴보세요. 규칙을 읽고 계정 없이 브라우저에서 연습할 수 있습니다.',
  directoryTitle:'데블스 플랜 게임 규칙과 온라인 연습 | Imp Plan',
  directoryDescription:'데블스 플랜 시즌 1–3에서 영감을 받은 무료 팬 게임 {count}개. 게임 목표, 참가 인원, 규칙과 브라우저 연습 링크를 확인하세요.',
  guideTitle:'{title} 규칙과 무료 온라인 연습 | Imp Plan',guideDescription:'Imp Plan의 {title}: {summary}',
  directoryIntro:'게임을 선택해 목표와 참가 인원을 확인하고 연습을 시작하세요. 모든 게임은 독립적으로 제작한 팬 버전입니다.',
  howToPlay:'게임 방법',quickRules:'목표와 첫 행동',playNow:'바로 플레이',practiceSetup:'연습 설정',fanRules:'비공식 팬 규칙',
  unaired:'미방영 자리를 위한 창작 팬 게임',players:'참가 인원',type:'게임 유형',seasonCollection:'시즌 {n} 게임 모음',
  gettingStarted:'연습 시작하기',startSteps:['바로 플레이를 눌러 혼자 시작하세요.','시작 전에 옵션을 바꾸려면 연습 설정을 여세요.','막히면 게임 안에서 규칙을 확인하세요.'],
  languageNote:'게임 요약과 목록 탐색을 이 언어로 제공합니다. 자세한 규칙, 예시와 일부 게임 조작은 아직 영어로 표시됩니다.',
  englishRules:'자세한 영어 규칙 읽기',related:'다른 게임 살펴보기',source:'팬 규칙과 출처 기록',
  sourceNote:'이 페이지는 플레이 가능한 팬 버전을 설명합니다. 방송의 전체 규칙과 대회 형식은 다를 수 있습니다.',
  repository:'GitHub 소스 코드',guideLink:'규칙 읽기',home:'홈',
 },
 ja:{
  language:'言語',seasons:'シーズン',season:'シーズン {n}',fanProject:'非公式ファンプロジェクト',alpha:'プレイ可能なアルファ版',
  strategy:'戦略の部屋',browseGames:'ゲームを見る',browseSeason:'シーズンから探す',playable:'{count}個のゲーム',
  playSeason:'このシーズンのゲーム',pickGame:'ゲームを選ぶ',gameControls:'ゲーム操作',guides:'ゲームガイド',
  openControls:'ゲーム操作画面を開く',reloadHelp:'ゲーム操作画面が表示されない場合は、ページを読み込み直してください。',
  bootPending:'ゲーム画面の読み込みに時間がかかっています。ゲーム一覧を見るか、読み込みをやり直してください。',bootRetry:'読み込みをやり直す',
  reload:'ゲーム画面を再読み込み',noScript:'プレイするには JavaScript を有効にしてください。各シーズンのゲームは引き続き閲覧できます。',
  createRoom:'ルームを作成・参加',footer:'Imp Plan は独立した非公式ファンプロジェクトです。Netflix との提携や承認はありません。実際のお金は賭けません。',
  homeTitle:'Imp Plan – デビルズ・プランのファンゲームを無料でオンラインプレイ',
  homeDescription:'デビルズ・プランに着想を得た無料の戦略ゲーム {count} 個。ブラインド五目並べやカラーリンクのファンルールを読み、一人で練習したり友達を招待したりできます。登録不要。',
  seasonTitle:'デビルズ・プラン シーズン {n}: {title} ファンゲーム | Imp Plan',
  seasonDescription:'デビルズ・プラン シーズン {n} のコレクションで、{examples} など無料のファンゲーム {count} 個を楽しめます。ルールを読み、登録なしでブラウザー練習を始めましょう。',
  directoryTitle:'デビルズ・プランのゲームルールとオンライン練習 | Imp Plan',
  directoryDescription:'デビルズ・プラン シーズン 1–3 に着想を得た無料ファンゲーム {count} 個。ゲームの目的、人数、ルールとブラウザー練習へのリンクを確認できます。',
  guideTitle:'{title} のルールと無料オンライン練習 | Imp Plan',guideDescription:'Imp Plan の {title}: {summary}',
  directoryIntro:'ゲームを選んで目的と人数を確認し、練習を始めましょう。すべて独立して制作されたファン向けアレンジです。',
  howToPlay:'遊び方',quickRules:'目的と最初の一手',playNow:'今すぐプレイ',practiceSetup:'練習設定',fanRules:'非公式ファンルール',
  unaired:'未放送枠のためのオリジナルファンゲーム',players:'プレイ人数',type:'ゲームの種類',seasonCollection:'シーズン {n} のゲーム',
  gettingStarted:'練習を始める',startSteps:['今すぐプレイを押すと一人で始められます。','開始前にオプションを変更するには、練習設定を開きます。','操作に迷ったときはゲーム内のルールを確認してください。'],
  languageNote:'ゲームの概要と一覧のナビゲーションをこの言語で提供しています。詳しいルール、実例、一部のゲーム操作は現在も英語です。',
  englishRules:'英語の詳しいルールを読む',related:'ほかのゲームを見る',source:'ファンルールと出典メモ',
  sourceNote:'このページは実際に遊べるファン版を説明しています。番組の完全なルールや大会形式とは異なる場合があります。',
  repository:'GitHub のソースコード',guideLink:'ルールを読む',home:'ホーム',
 },
 zh:{
  language:'语言',seasons:'季',season:'第 {n} 季',fanProject:'非官方同人项目',alpha:'可玩的测试版',
  strategy:'策略密室',browseGames:'浏览游戏',browseSeason:'按季浏览',playable:'{count} 款可玩游戏',
  playSeason:'本季游戏',pickGame:'选择游戏',gameControls:'游戏操作',guides:'游戏指南',
  openControls:'打开游戏操作界面',reloadHelp:'如果游戏操作界面尚未显示，请重新加载完整页面。',
  bootPending:'游戏控制加载时间较长。你可以浏览游戏列表，或尝试重新加载。',bootRetry:'尝试重新加载',
  reload:'重新加载游戏界面',noScript:'请启用 JavaScript 以游玩。你仍可浏览各季游戏。',
  createRoom:'创建或加入房间',footer:'Imp Plan 是独立的非官方同人项目，与 Netflix 无关联，也未获其认可。游戏不涉及真钱下注。',
  homeTitle:'Imp Plan – 免费在线玩《魔鬼的计谋》同人游戏',
  homeDescription:'畅玩 {count} 款受《魔鬼的计谋》启发的免费策略游戏。从盲棋五子棋到颜色连线，阅读同人规则，单人练习或邀请朋友。无需注册。',
  seasonTitle:'《魔鬼的计谋》第 {n} 季：{title} 同人游戏 | Imp Plan',
  seasonDescription:'探索《魔鬼的计谋》第 {n} 季合集中的 {count} 款免费同人游戏，包括 {examples}。阅读规则，无需注册即可在浏览器中练习。',
  directoryTitle:'《魔鬼的计谋》游戏规则与在线练习 | Imp Plan',
  directoryDescription:'浏览 {count} 款受《魔鬼的计谋》第 1–3 季启发的免费同人游戏。了解目标、人数、玩法，并直接打开浏览器练习。',
  guideTitle:'{title}：规则与免费在线练习 | Imp Plan',guideDescription:'Imp Plan 的 {title}：{summary}',
  directoryIntro:'选择游戏，了解目标和人数，然后开始练习。这些游戏均为独立制作的同人改编版本。',
  howToPlay:'玩法',quickRules:'目标与第一步',playNow:'立即游玩',practiceSetup:'练习设置',fanRules:'非官方同人规则',
  unaired:'为未播出环节创作的原创同人游戏',players:'游戏人数',type:'游戏类型',seasonCollection:'第 {n} 季游戏合集',
  gettingStarted:'开始练习',startSteps:['点击立即游玩即可开始单人游戏。','如需在开始前调整选项，请打开练习设置。','遇到不明白的操作，可以查看游戏内的规则。'],
  languageNote:'游戏概要与游戏库导航已提供本语言版本。部分详细规则、演示示例和游戏操作仍为英文。',
  englishRules:'阅读详细英文规则',related:'探索更多游戏',source:'同人规则与来源记录',
  sourceNote:'本页介绍实际可玩的同人改编版。节目完整规则与比赛形式可能有所不同。',
  repository:'GitHub 源代码',guideLink:'阅读规则',home:'首页',
 },
}
export const textFor=(locale,key,values={})=>{
 const value=copy[locale]?.[key]
 if(typeof value!=='string')throw Error('Missing static label: '+locale+'.'+key)
 return value.replace(/\{(\w+)\}/g,(_,name)=>{if(values[name]===undefined)throw Error('Missing '+name+' for '+key);return String(values[name])})
}
export const stepsFor=locale=>copy[locale].startSteps
export function languageLinks(locale,path,prefix='%BASE_URL%'){
 return `<nav class="language-links" aria-label="${escapeHtml(textFor(locale,'language'))}">${locales.map(other=>`<a href="${prefix}${localizedPath(other.id,path)}${other.id==='en'?'?lang=en':''}" hreflang="${other.lang}" lang="${other.lang}"${other.id===locale?' aria-current="page"':''}>${other.name}</a>`).join('')}</nav>`
}
export function alternates(path){
 return [...locales.map(locale=>`<link rel="alternate" hreflang="${locale.lang}" href="${site}${localizedPath(locale.id,path)}">`),`<link rel="alternate" hreflang="x-default" href="${site}${path}">`].join('\n')
}
export function breadcrumbs(items){
 return {'@type':'BreadcrumbList',itemListElement:items.map(([name,url],i)=>({'@type':'ListItem',position:i+1,name,item:url}))}
}
export function metadata({locale='en',path,title,description,graph=[]}){
 const current=locales.find(item=>item.id===locale)
 const url=site+localizedPath(locale,path)
 const shareImage=site+shareCard
 const shareAlt={
  en:'Imp Plan’s gold mask and red book logo above The Devil’s Plan Fan Games.',
  th:'โลโก้ Imp Plan รูปหน้ากากสีทองบนหนังสือสีแดง พร้อมชื่อ The Devil’s Plan Fan Games',
  ko:'금빛 가면과 붉은 책의 Imp Plan 로고, 그리고 The Devil’s Plan Fan Games 제목.',
  ja:'金色の仮面と赤い本の Imp Plan ロゴ、The Devil’s Plan Fan Games のタイトル。',
  zh:'Imp Plan 的金色面具和红书标志，下方是 The Devil’s Plan Fan Games 标题。',
 }[locale]
 const previewImage=path.startsWith('games/')&&path!=='games/'?graph.find(node=>node['@type']==='VideoGame')?.image:site+brandLogo
 const imageNode=previewImage?{'@type':'ImageObject','@id':url+'#primaryimage',url:previewImage,contentUrl:previewImage,...(previewImage===site+brandLogo?{width:512,height:512}: {})}:undefined
 const enriched=imageNode?[...graph.map(node=>['CollectionPage','WebPage'].includes(node['@type'])?{...node,primaryImageOfPage:{'@id':imageNode['@id']}}:node),imageNode]:graph
 return `<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}">
<meta name="robots" content="max-image-preview:large">
<link rel="canonical" href="${url}">
${alternates(path)}
<meta property="og:type" content="website"><meta property="og:site_name" content="Imp Plan">
<meta property="og:title" content="${escapeHtml(title)}"><meta property="og:description" content="${escapeHtml(description)}">
<meta property="og:url" content="${url}"><meta property="og:locale" content="${current.og}">
${locales.filter(item=>item.id!==locale).map(item=>`<meta property="og:locale:alternate" content="${item.og}">`).join('\n')}
<meta property="og:image" content="${shareImage}"><meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${escapeHtml(shareAlt)}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${escapeHtml(title)}">
<meta name="twitter:description" content="${escapeHtml(description)}"><meta name="twitter:image" content="${shareImage}"><meta name="twitter:image:alt" content="${escapeHtml(shareAlt)}">
<script type="application/ld+json">${jsonLd({'@context':'https://schema.org','@graph':enriched})}</script>`
}
