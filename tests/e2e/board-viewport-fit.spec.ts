import {expect,test} from '@playwright/test'
import {startMatch} from './start-match'

const layouts=[
 {width:360,height:640},{width:390,height:844},{width:844,height:390},
 {width:768,height:1024},{width:1280,height:720},
]
for(const [game,path,grid,minCells] of [
 ['Blind Gomoku','./','.chamber-grid',225],
 ['Point Gomoku','./season/3/','.point-board',169],
] as const){
 for(const size of layouts){
  test(`${game} fits all cells on ${size.width}×${size.height} before scrolling`,async({page})=>{
   await page.setViewportSize(size)
   await page.emulateMedia({reducedMotion:'reduce'})
   await page.goto(path)
   await page.getByRole('button',{name:`Practice ${game}`,exact:true}).click()
   await startMatch(page)
   const live=page.locator('.room[data-live-match]')
   const board=live.locator(grid)
   const cells=board.locator('button.cell')
   await expect(cells).toHaveCount(minCells)
   // Test the opening frame, not a board Playwright has auto-scrolled to.
   const geometry=()=>board.evaluate(el=>{
    const {x,y,width,height}=el.getBoundingClientRect()
    return {x,y,width,height,docWidth:document.documentElement.scrollWidth,scrollY:window.scrollY}
   })
   await expect.poll(async()=>(await geometry()).scrollY).toBe(0)
   await expect.poll(async()=>{const b=await geometry();return b.y+b.height}).toBeLessThanOrEqual(size.height)
   const b=await geometry()
   expect(b.x).toBeGreaterThanOrEqual(0)
   expect(b.y).toBeGreaterThanOrEqual(0)
   expect(b.width).toBeCloseTo(b.height,0)
   expect(b.width/minCells**.5).toBeGreaterThan(13)
   expect(b.docWidth).toBe(size.width)
   const zoom=live.getByRole('button',{name:'Zoom in',exact:true})
   const target=(await zoom.boundingBox())!
   expect(target.width).toBeGreaterThanOrEqual(44)
   expect(target.height).toBeGreaterThanOrEqual(44)
   if(size.width===390){
    const contrast=await live.locator('.board-camera').evaluate(el=>{
     const luminance=(rgb:string)=>rgb.match(/\d+/g)!.slice(0,3).reduce((l,n,i)=>{
      const v=+n/255
      return l+[.2126,.7152,.0722][i]*(v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
     },0)
     const ratio=(ink:string,face:string)=>{
      const levels=[luminance(ink),luminance(face)].sort((a,b)=>b-a)
      return (levels[0]+.05)/(levels[1]+.05)
     }
     const output=getComputedStyle(el.querySelector('output')!)
     const camera=getComputedStyle(el)
     const button=getComputedStyle(el.querySelector('button:not(:disabled)')!)
     return [ratio(output.color,camera.backgroundColor),ratio(button.color,button.backgroundColor)]
    })
    expect(Math.min(...contrast)).toBeGreaterThanOrEqual(4.5)
   }
   if(process.env.CAPTURE_BOARD_FIT&&(size.width===390||size.width===844)){
    await page.screenshot({path:process.env.CAPTURE_BOARD_FIT+'/'+game.toLowerCase().replace(' ','-')+'-'+size.width+'.png'})
   }

   if(size.width===844){
    // Deliberate zoom is local to the board; reset restores fit and focus.
    await zoom.press('Enter')
    await expect(live.locator('.board-camera output')).toHaveText('125%')
    expect((await geometry()).width).toBeGreaterThan(b.width*1.15)
    const pane=live.getByRole('region',{name:`${game} board scroll view`,exact:true})
    expect(await pane.evaluate(el=>el.scrollHeight>el.clientHeight&&el.scrollWidth>el.clientWidth)).toBe(true)
    await live.getByRole('button',{name:'Fit board',exact:true}).press('Enter')
    await expect(zoom).toBeFocused()
    await expect.poll(async()=>{const b=await geometry();return b.y+b.height}).toBeLessThanOrEqual(size.height)
   }
  })
 }
}

for(const [game,path,board] of [
 ['Nine Men’s Morris','./season/1/','[data-morris-board]'],
 ['Knight’s Tour','./season/2/','.knight-board'],
] as const){
 for(const size of [layouts[0],layouts[2],layouts[4]]){
  test(`${game} keeps its illustrated surface in view on ${size.width}×${size.height}`,async({page})=>{
   await page.setViewportSize(size)
   await page.emulateMedia({reducedMotion:'reduce'})
   await page.goto(path)
   await page.getByRole('button',{name:`Practice ${game}`,exact:true}).click()
   await startMatch(page)
   const liveBoard=page.locator('.room[data-live-match]').locator(board)
   await expect(liveBoard).toBeInViewport({ratio:1})
   await expect.poll(()=>liveBoard.evaluate(el=>Math.ceil(el.getBoundingClientRect().bottom+scrollY))).toBeLessThanOrEqual(size.height)
   expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(size.width)
   const target=(await liveBoard.getByRole('button').first().boundingBox())!
   expect(target.width).toBeGreaterThanOrEqual(44)
   expect(target.height).toBeGreaterThanOrEqual(44)
  })
 }
}
