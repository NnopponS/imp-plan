import {expect,test} from 'vitest'
import {renderToStaticMarkup} from 'react-dom/server'
import {I18nProvider} from '../src/i18n'
import {CrookedCopsBoard,CrookedCopsLesson} from '../src/crooked-cops-ui'
import {copsStart,copsView} from '../src/crooked-cops'

test('closed curtain removes private assignment controls and private map markers from the actual markup',()=>{
 const s=copsStart(['A','B','C','D','E','F'],0,1000,41)
 const thief=s.seats.find(p=>p.role==='thief')!.id
 const v=copsView(s,thief)
 const closed=renderToStaticMarkup(<CrookedCopsBoard view={v} name={id=>id} you={thief} active hostNow={0} send={()=>{}}/>)
 expect(closed).toContain('Open private dossier')
 expect(closed).toContain('City transit map')
 expect(closed).not.toContain('Your loot:')
 expect(closed).not.toContain('data-cache=')
 expect(closed).not.toContain('data-covert=')
 expect(closed).not.toContain('Seal stay')
 const demo=renderToStaticMarkup(<CrookedCopsBoard view={v} name={id=>id} you={thief} active preview hostNow={0} send={()=>{}}/>)
 expect(demo).toContain('Your loot:')
 expect(demo).toContain('data-cache=')
 expect(demo).toContain('data-covert=')
 const officer=s.seats.find(p=>p.role==='officer')!.id
 const publicDemo=renderToStaticMarkup(<CrookedCopsBoard view={copsView(s,officer)} name={id=>id} you={officer} active preview hostNow={0} send={()=>{}}/>)
 expect(publicDemo).toContain('Patrol officer')
 expect(publicDemo).not.toContain('data-cache=')
 expect(publicDemo).not.toContain('data-covert=')
 expect(publicDemo).not.toContain('Private network:')
})

test('case lesson distinguishes four phases visually and provides names independent of color',()=>{
 const frames=[0,1,2,3].map(step=>renderToStaticMarkup(<CrookedCopsLesson step={step}/>))
 expect(new Set(frames).size).toBe(4)
 expect(frames[0]).toContain('SAME PUBLIC BADGE')
 expect(frames[1]).toContain('TWO LINKS')
 expect(frames[2]).toContain('TRACE ≠ LIVE POSITION')
 expect(frames[3]).toContain('UNIQUE HIGH VOTE')
})

test('all five language editions use their own cover, map, unlock control and four lesson drawings',()=>{
 const s=copsStart(['A','B','C','D','E','F'],0,1000,41)
 const thief=s.seats.find(p=>p.role==='thief')!.id
 const prints=[
  ['en','City dispatch','Open private dossier','SAME PUBLIC BADGE','TWO LINKS','TRACE ≠ LIVE POSITION','UNIQUE HIGH VOTE'],
  ['th','ศูนย์วิทยุตำรวจ','เปิดแฟ้มลับ','ตราเดียวกัน คนละบทบาท','เดิน 2 ช่วง','ร่องรอย ≠ ตำแหน่งปัจจุบัน','เปิดโปงเมื่อมีผู้ได้คะแนนสูงสุดเพียงคนเดียว'],
  ['ko','도시 상황실','비밀 파일 열기','같은 공개 배지','두 구간','흔적 ≠ 현재 위치','단독 최다 득표만 공개'],
  ['ja','市警指令室','秘密ファイルを開く','外から見えるバッジは同じ','2区間','痕跡 ≠ 現在地','単独最多票のみ公開'],
  ['zh','城市调度台','打开秘密档案','同样的警徽','两段路线','踪迹 ≠ 当前位置','仅揭露唯一最高票者'],
 ] as const
 for(const [locale,title,gate,...diagrams] of prints){
  const privateView=renderToStaticMarkup(<I18nProvider initialLocale={locale}><CrookedCopsBoard view={copsView(s,thief)} name={id=>id} you={thief} active hostNow={0} send={()=>{}}/></I18nProvider>)
  expect(privateView).toContain(title)
  expect(privateView).toContain(gate)
  expect(privateView).not.toContain('data-cache=')
  expect(privateView).not.toContain('data-covert=')
  if(locale!=='en')expect(privateView).not.toMatch(/City transit map|Open private dossier|Hidden routes/)
  for(const [step,label] of diagrams.entries()){
   expect(renderToStaticMarkup(<I18nProvider initialLocale={locale}><CrookedCopsLesson step={step}/></I18nProvider>)).toContain(label)
  }
 }
})
