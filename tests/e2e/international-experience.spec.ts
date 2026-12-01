import {expect,test} from '@playwright/test'
import {readFileSync} from 'node:fs'
import {startMatch} from './start-match'

const catalog=JSON.parse(readFileSync(new URL('../../src/catalog.json',import.meta.url),'utf8')) as Array<{game?:string}>
const localizedCatalog=JSON.parse(readFileSync(new URL('../../src/locales/catalog.json',import.meta.url),'utf8')) as Record<string,{en:{title:string}}>

test('each language has all games, native search and usable mobile controls',async({page})=>{
 await page.setViewportSize({width:390,height:844})
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.goto('./?lang=en#play')
 for(const [locale,lang,query,game,font] of [['th','th','เก้าตัว','morris','Kanit'],['ko','ko','나인','morris','IBM Plex Sans KR'],['ja','ja','モリス','morris','Zen Kaku Gothic New'],['zh','zh-Hans','九子','morris','Noto Sans SC']] as const){
  await page.locator('header.bar .language-picker select').selectOption(locale)
  await expect(page.locator('html')).toHaveAttribute('lang',lang)
  const localeFont=page.locator('link[data-imp-locale-font]')
  await expect(localeFont).toHaveAttribute('data-imp-locale-font',locale)
  expect(await localeFont.evaluate((link:HTMLLinkElement)=>link.href)).toBe(new URL('/imp-plan/fonts/'+locale+'.css',page.url()).href)
  expect(await page.evaluate(async ({font,query})=>(await document.fonts.load('400 16px "'+font+'"',query)).length,{font,query})).toBeGreaterThan(0)
  expect(await page.locator('#play article.card h3').first().evaluate(node=>getComputedStyle(node).fontFamily)).toContain(font)
  await expect(page).toHaveURL(new RegExp('/imp-plan/'+locale+'/#play$'))
  await expect(page.locator('#play article.card')).toHaveCount(64)
  await page.locator('#gallery-search').fill(query)
  await expect(page.locator('#practice-gallery-'+game)).toBeVisible()
  const link=page.locator('article.card').filter({has:page.locator('#practice-gallery-'+game)}).locator('.game-card-guide-link')
  await expect(link).toHaveAttribute('href',new RegExp('/imp-plan/'+locale+'/games/'))
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(390)
  await page.screenshot({path:test.info().outputPath('collection-'+locale+'-390.png')})
  await page.locator('#gallery-search').fill('')
 }
 await page.reload()
 await expect(page.locator('header.bar .language-picker select')).toHaveValue('zh')
 await expect(page.locator('#play article.card')).toHaveCount(64)
})

test('a language change preserves an active match and its played moves',async({page})=>{
 await page.setViewportSize({width:720,height:420})
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.goto('./?lang=en#play')
 await page.locator('#practice-gallery-morris').click()
 await startMatch(page)
 const board=page.getByRole('group',{name:'Nine Men’s Morris board'})
 await board.getByRole('button',{name:'Point 1, open',exact:true}).click()
 await expect(board.getByRole('button',{name:'Point 1, Player',exact:false})).toHaveCount(1)
 await expect(page.locator('header.bar')).toBeHidden()
 await page.getByRole('button',{name:'Audio and display settings',exact:true}).click()
 const settings=page.locator('.settings-popover')
 const language=settings.locator('.language-picker select')
 await language.selectOption('th')
 await expect(page.locator('html')).toHaveAttribute('lang','th')
 await expect(page.locator('.room[data-playing]')).toBeVisible()
 await expect(page.locator('.room[data-practice-lobby]')).toHaveCount(0)
 await expect(board.getByRole('button',{name:'Point 1, Player',exact:false})).toHaveCount(1)
 await expect(language).toBeInViewport({ratio:1})
 const picker=await language.boundingBox()
 expect(picker!.height).toBeGreaterThanOrEqual(44)
 const panel=await settings.boundingBox()
 expect(panel!.x).toBeGreaterThanOrEqual(0)
 expect(panel!.x+panel!.width).toBeLessThanOrEqual(720)
 expect(panel!.y+panel!.height).toBeLessThanOrEqual(420)
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(720)
 await page.screenshot({path:test.info().outputPath('match-th-720.png')})
 await language.selectOption('en')
 await language.press('Escape')
 await expect(page.getByRole('heading',{level:1,name:'Nine Men’s Morris'})).toBeVisible()
})

test('explicit English survives reload when browser storage is unavailable',async({browser,baseURL})=>{
 const context=await browser.newContext({locale:'th-TH',reducedMotion:'reduce'})
 try{
  await context.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Storage is blocked','SecurityError')}}))
  const page=await context.newPage()
  const english=new URL('?lang=en#play',baseURL!).href
  await page.goto(english)
  await expect(page.locator('html')).toHaveAttribute('lang','en')
  await expect(page).toHaveURL(english)
  await page.reload()
  await expect(page.locator('header.bar .language-picker select')).toHaveValue('en')
  await page.locator('header.bar .language-picker select').selectOption('th')
  await expect(page.locator('html')).toHaveAttribute('lang','th')
  await page.locator('header.bar .language-picker select').selectOption('en')
  await expect(page).toHaveURL(english)
  await page.reload()
  await expect(page.locator('header.bar .language-picker select')).toHaveValue('en')
  await expect(page.locator('#play article.card')).toHaveCount(64)
 }finally{await context.close()}
})

test('every game opens a skippable three-chapter still trailer without loading video',async({page})=>{
 test.setTimeout(120_000)
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.goto('./?lang=en#play')
 const games=catalog.flatMap(entry=>entry.game?[entry.game]:[])
 for(const game of games){
  await page.getByRole('button',{name:'Watch '+localizedCatalog[game].en.title,exact:true}).click()
  const dialog=page.locator('dialog[data-trailer-game="'+game+'"]')
  await expect(dialog).toBeVisible()
  await expect(dialog.locator('video')).toHaveCount(0)
  await expect(dialog.getByRole('navigation',{name:'Preview chapters'}).getByRole('button')).toHaveCount(3)
  await dialog.getByRole('button',{name:/The challenge/}).click()
  await expect(dialog.locator('.trailer-stage')).toHaveAttribute('data-chapter','challenge')
  await expect(dialog.getByRole('button',{name:'Play',exact:true})).toBeEnabled()
  await dialog.getByRole('button',{name:'Close preview',exact:true}).click()
  await expect(page.getByRole('button',{name:'Watch '+localizedCatalog[game].en.title,exact:true})).toBeFocused()
 }
})

test('cinematic preview controls remain available when both codecs fail',async({page})=>{
 test.setTimeout(60_000)
 // Exercise both fallbacks even when the CI browser only ships one decoder.
 await page.addInitScript(()=>{
  const native=HTMLMediaElement.prototype.canPlayType
  HTMLMediaElement.prototype.canPlayType=function(type){return /^video\/(mp4|webm)/.test(type)?'probably':native.call(this,type)}
 })
 const requested=new Set<string>()
 await page.route('**/preview-clips/seasonal-morris.*',route=>{
  requested.add(new URL(route.request().url()).pathname.split('.').pop()!)
  return route.fulfill({status:404,body:''})
 })
 await page.goto('./?lang=en#play')
 await page.getByRole('button',{name:'Watch Nine Men’s Morris',exact:true}).click()
 const dialog=page.locator('dialog[data-trailer-game="morris"]')
 // A failed stream can take the 15-second startup watchdog per codec.
 await expect(dialog.getByRole('status')).toHaveText('Preview unavailable. You can still play.',{timeout:35_000})
 expect([...requested].sort()).toEqual(['mp4','webm'])
 await expect(dialog.locator('.trailer-poster')).toBeVisible()
 await dialog.getByRole('button',{name:'Play',exact:true}).click()
 await expect(page.getByRole('heading',{name:'Practice lobby',exact:true})).toBeVisible()
})

test('trailer chapters pause, replay and translate without blocking Play',async({page})=>{
 await page.goto('./?lang=en#play')
 await page.getByRole('button',{name:'Watch Nine Men’s Morris',exact:true}).click()
 const dialog=page.locator('dialog[data-trailer-game="morris"]')
 await expect(dialog.locator('video')).toHaveAttribute('data-ready','true')
 await dialog.getByRole('button',{name:/The challenge/}).click()
 await expect(dialog.locator('video')).toHaveAttribute('data-ready','true')
 await dialog.getByRole('button',{name:/The challenge/}).click()
 await expect(dialog.locator('video')).toHaveAttribute('data-ready','true')
 await dialog.getByRole('button',{name:'Pause',exact:true}).click()
 await expect.poll(()=>dialog.locator('video').evaluate((video:HTMLVideoElement)=>video.paused)).toBe(true)
 await dialog.getByRole('button',{name:/Your move/}).click()
 await expect(dialog.locator('.trailer-stage')).toHaveAttribute('data-chapter','move')
 await dialog.getByRole('button',{name:'Replay',exact:true}).click()
 await expect(dialog.locator('.trailer-stage')).toHaveAttribute('data-chapter','table')
 await page.screenshot({path:test.info().outputPath('trailer-desktop.png')})
 await dialog.getByRole('button',{name:'Close preview',exact:true}).click()
 await page.locator('header.bar .language-picker select').selectOption('th')
 await page.locator('#practice-gallery-morris').locator('xpath=ancestor::article').locator('.game-watch-trigger').click()
 await expect(page.locator('dialog.game-trailer').getByRole('button',{name:'เล่น',exact:true})).toBeVisible()
 await expect(page.locator('dialog.game-trailer').getByRole('button',{name:'ปิดตัวอย่าง',exact:true})).toBeVisible()
})

test('an unavailable preview module keeps the collection and Play available',async({page})=>{
 await page.route('**/src/game-trailer.tsx*',route=>route.abort('failed'))
 await page.goto('./?lang=en#play')
 await page.getByRole('button',{name:'Watch Nine Men’s Morris',exact:true}).click()
 const dialog=page.getByRole('dialog',{name:'Nine Men’s Morris'})
 await expect(dialog.getByRole('status')).toHaveText('Preview unavailable. You can still play.')
 await dialog.getByRole('button',{name:'Close preview',exact:true}).click()
 await expect(page.getByRole('button',{name:'Watch Nine Men’s Morris',exact:true})).toBeFocused()
 await page.locator('#practice-gallery-morris').click()
 await expect(page.getByRole('heading',{name:'Practice lobby',exact:true})).toBeVisible()
})
