import {expect,test} from '@playwright/test'

test('opening shows four full-body original characters and can replay after being skipped',async({page})=>{
 await page.goto('./')
 const story=page.locator('.codex-entry')
 await expect(story.locator('[data-story-portrait-lineup] .wardrobe-figure')).toHaveCount(4)
 await expect(story.locator('[data-story-player]')).toHaveCount(16)
 await page.getByRole('button',{name:'Skip intro'}).click()
 await expect(story).toHaveCount(0)
 await page.getByRole('button',{name:'Replay opening story'}).click()
 await expect(story).toHaveAttribute('data-story-chapter','gather')
 await expect(story.locator('[data-story-portrait-lineup] .wardrobe-figure')).toHaveCount(4)
 await page.keyboard.press('Escape')
 await expect(story).toHaveCount(0)
})
test('translated Home can start the opening story with native captions',async({page})=>{
 await page.goto('./th/')
 const story=page.locator('.codex-entry')
 await expect(story).toBeVisible()
 await expect(story.locator('.intro-story-copy strong')).toHaveText('เมืองเถ้าถ่าน')
 await page.getByRole('button',{name:'ข้ามบทนำ'}).click()
 await page.getByRole('button',{name:'ดูเรื่องราวเปิดเกมอีกครั้ง'}).click()
 await expect(story.locator('[data-story-portrait-lineup] .wardrobe-figure')).toHaveCount(4)
})
test('every fresh Home document shows its opening over already available content',async({page})=>{
 await page.setViewportSize({width:911,height:892})
 await page.goto('./')
 const intro=page.locator('.codex-entry')
 await expect(intro).toBeVisible()
 await expect(intro.locator('.codex-entry-leaf')).toHaveCount(2)
 expect(await intro.locator('.codex-entry-leaf').first().evaluate(node=>node.getAnimations().length)).toBeGreaterThan(0)
 await expect(page.getByRole('heading',{name:'Imp Plan',exact:true})).toBeVisible()
 await page.keyboard.press('Escape')
 await expect(intro).toHaveCount(0)
 await page.reload()
 await expect(page.getByRole('heading',{name:'Imp Plan',exact:true})).toBeVisible()
 await expect(intro).toBeVisible()
})

test('opening leaves never swallow the first interaction on the actual Home',async({page})=>{
 await page.setViewportSize({width:911,height:892})
 await page.goto('./')
 await expect(page.getByRole('button',{name:'Skip intro'})).toBeInViewport()
 await page.getByRole('link',{name:'Browse games',exact:true}).click()
 await expect(page.locator('.codex-entry')).toHaveCount(0)
 await expect(page.getByRole('searchbox',{name:'Find playable games'})).toBeInViewport()
})

test('the same imps win different pieces in two trials and open the city gate together',async({page,context})=>{
 await page.clock.install()
 await page.clock.pauseAt(new Date(Date.now()+1000))
 await page.goto('./')
 const intro=page.locator('.codex-entry')
 const prop=(kind:string)=>intro.locator('[data-story-prop="'+kind+'"]')
 await expect(intro).toHaveAttribute('data-story-duration','30000')
 await expect(intro.locator('[data-story-player]')).toHaveCount(16)
 await expect(intro).toContainText('The furnace has gone dark.')
 let elapsed=0
 const advance=async(at:number,chapter:string)=>{
  await page.clock.fastForward(at-elapsed)
  elapsed=at
  await expect(intro).toHaveAttribute('data-story-chapter',chapter)
 }
 const rivals=intro.locator('[data-story-rival]')
 await advance(6000,'blind')
 await expect(rivals).toHaveCount(2)
 const identities=await rivals.evaluateAll(items=>items.map(item=>item.getAttribute('data-story-rival')).sort())
 await expect(intro.locator('[data-story-stone][data-story-side]')).toHaveCount(0)
 await expect(intro.locator('[data-story-stone]')).toHaveCount(9)
 await advance(10100,'reveal')
 await expect(intro.locator('[data-story-stone][data-story-winning]')).toHaveCount(5)
 await expect(prop('key')).toHaveAttribute('data-story-owner','ash')
 await advance(13900,'auction')
 expect(await rivals.evaluateAll(items=>items.map(item=>item.getAttribute('data-story-rival')).sort())).toEqual(identities)
 await expect(intro.locator('[data-story-bid]')).toHaveCount(0)
 await expect(prop('key')).toHaveAttribute('data-story-owner','ash')
 await advance(19400,'exchange')
 await expect(intro.locator('[data-story-bid]')).toHaveText(['9','13'])
 await expect(intro.locator('[data-story-bank]')).toHaveText(['51','47'])
 await expect(prop('gear')).toHaveAttribute('data-story-owner','rook')
 await advance(24000,'truce')
 await expect(intro.locator('[data-story-door]')).toHaveAttribute('data-story-door','locked')
 await expect(prop('key')).toHaveAttribute('data-story-owner','gate')
 await expect(prop('gear')).toHaveAttribute('data-story-owner','gate')
 await advance(28100,'seal')
 await expect(intro.locator('[data-story-door="open"]')).toHaveCount(1)
 await expect(prop('key')).toHaveAttribute('data-story-owner','gate')
 await expect(prop('gear')).toHaveAttribute('data-story-owner','gate')
 await page.clock.fastForward(2400)
 await expect(intro).toHaveCount(0)
 await expect(page.getByRole('link',{name:'Browse games',exact:true})).toBeInViewport()
 const anotherTab=await context.newPage()
 await anotherTab.goto('./')
 await expect(anotherTab.locator('.codex-entry')).toBeVisible()
})

test('leaving a game in the same document does not replay the intro',async({page})=>{
 await page.goto('./')
 await page.getByRole('button',{name:'Skip intro'}).click()
 await page.getByRole('button',{name:'Solo practice',exact:true}).click()
 await expect(page.getByRole('heading',{name:'Practice lobby'})).toBeVisible()
 await page.getByRole('button',{name:'Leave room',exact:true}).click()
 await expect(page.getByRole('heading',{name:'Imp Plan',exact:true})).toBeVisible()
 await expect(page.locator('.codex-entry')).toHaveCount(0)
})

test('returning from a translated chapter does not autoplay the intro',async({page})=>{
 await page.goto('./th/season/2/')
 await page.locator('.brand').click()
 await expect(page).toHaveURL(/\/th\/$/)
 await expect(page.getByRole('heading',{name:'Imp Plan',exact:true})).toBeVisible()
 await expect(page.locator('.codex-entry')).toHaveCount(0)
})

test.describe('touch skip',()=>{
 test.use({viewport:{width:320,height:690},isMobile:true,hasTouch:true})
 test('the first phone viewport exposes the Skip button',async({page})=>{
  await page.goto('./')
  const skip=page.getByRole('button',{name:'Skip intro'})
  await expect(skip).toBeInViewport({ratio:1})
  expect((await skip.boundingBox())?.height).toBeGreaterThanOrEqual(44)
  await skip.tap()
  await expect(skip).toHaveCount(0)
  await expect(page.getByRole('link',{name:'Browse games',exact:true})).toBeInViewport()
 })
})
for(const direct of ['./#play','./#room-entry','./#/join?room=ABC234','./?practice=blind','./season/2/']){
 test('never shows an opening on a direct entry: '+direct,async({page})=>{
  await page.goto(direct)
  await expect(page.locator('main')).toBeVisible()
  await expect(page.locator('.codex-entry')).toHaveCount(0)
  if(direct.includes('/join'))await expect(page.getByRole('textbox',{name:'Invite code'})).toHaveValue('ABC234')
 })
}
for(const setting of ['OS reduced motion','saved Motion off']){
 test('opens immediately with '+setting,async({page})=>{
  if(setting==='OS reduced motion')await page.emulateMedia({reducedMotion:'reduce'})
  else await page.addInitScript(()=>localStorage.setItem('imp-plan-feedback-v1','{"sound":false,"motion":"off"}'))
  await page.goto('./')
  await expect(page.getByRole('heading',{name:'Imp Plan',exact:true})).toBeVisible()
  await expect(page.locator('.codex-entry')).toHaveCount(0)
 })
}

test('keyboard skip restores focus to the Home navigation',async({page})=>{
 await page.goto('./')
 const skip=page.getByRole('button',{name:'Skip intro'})
 // The static Pages shell is navigable before the React intro has mounted.
 await expect(skip).toBeVisible()
 await page.keyboard.press('Tab')
 await expect(skip).toBeFocused()
 await page.keyboard.press('Enter')
 await expect(skip).toHaveCount(0)
 await expect(page.locator('.landing-bar .brand')).toBeFocused()
})

test('blocked session storage fails open to the real Home',async({page})=>{
 await page.addInitScript(()=>{Object.defineProperty(window,'sessionStorage',{get(){throw new Error('storage denied')}})})
 await page.goto('./')
 await expect(page.locator('.codex-entry')).toHaveCount(0)
 await expect(page.getByRole('heading',{name:'Imp Plan',exact:true})).toBeVisible()
 await page.getByRole('button',{name:'Solo practice',exact:true}).click()
 await expect(page.getByRole('heading',{name:'Practice lobby',exact:true})).toBeVisible()
})

test('opening brings in the keeper character before the covers part',async({page})=>{
 await page.goto('./')
 const actor=page.locator('.codex-entry [data-character-cue="signal"]')
 await expect(actor).toBeVisible()
 const frames=await actor.locator('.keeper-head').evaluate(async element=>{
  const [turn]=element.getAnimations()
  if(!turn)return null
  turn.pause()
  turn.currentTime=0
  await turn.ready
  const from=getComputedStyle(element).transform
  turn.currentTime=225
  return [from,getComputedStyle(element).transform]
 })
 expect(frames).not.toBeNull()
 expect(frames?.[0]).not.toBe(frames?.[1])
 await page.getByRole('button',{name:'Skip intro'}).click()
 await expect(actor).toHaveCount(0)
})

test('a shared Home link with campaign tracking still starts the Thai story',async({page})=>{
 await page.goto('./th/?utm_source=facebook&utm_medium=video&fbclid=example')
 await expect(page.getByRole('button',{name:'ข้ามบทนำ'})).toBeVisible()
})

test('campaign tags never turn a direct practice or room link into a Home intro',async({page})=>{
 await page.goto('./?view=full&utm_source=trailer#/join?room=ABC234')
 await expect(page.getByRole('textbox',{name:'Invite code'})).toHaveValue('ABC234')
 await expect(page.locator('.codex-entry')).toHaveCount(0)
 await page.goto('./?practice=blind&utm_source=trailer')
 await expect(page.getByRole('heading',{name:'Practice lobby',exact:true})).toBeVisible()
 await expect(page.locator('.codex-entry')).toHaveCount(0)
})
