import {expect,test} from '@playwright/test'

const image='https://nnoppons.github.io/imp-plan/art/imp-plan-social-v1.jpg'
const pages=[
 {
  path:'./',url:'https://nnoppons.github.io/imp-plan/',
  title:'Imp Plan – Free The Devil’s Plan Fan Games Online',
  description:'Play 64 free strategy games inspired by The Devil’s Plan. Explore Blind Gomoku, Color Link and more, read fan rules, practice solo or invite friends. No account.',
 },
 {
  path:'./season/1/',url:'https://nnoppons.github.io/imp-plan/season/1/',
  title:'The Devil’s Plan Season 1: The First Plan Fan Games | Imp Plan',
  description:'Explore 18 free fan games in The Devil’s Plan Season 1 collection: Blind Gomoku, Nine Men’s Morris, Hexagon. Read rules and start browser practice without an account.',
 },
 {
  path:'./season/2/',url:'https://nnoppons.github.io/imp-plan/season/2/',
  title:'The Devil’s Plan Season 2: Death Room Fan Games | Imp Plan',
  description:'Explore 17 free fan games in The Devil’s Plan Season 2 collection: Time Auction, Remove One, Knight’s Tour. Read rules and start browser practice without an account.',
 },
 {
  path:'./season/3/',url:'https://nnoppons.github.io/imp-plan/season/3/',
  title:'The Devil’s Plan Season 3: Dead Again Fan Games | Imp Plan',
  description:'Explore 29 free fan games in The Devil’s Plan Season 3 collection: Point Gomoku, Count the Rectangles, Count the Cubes. Read rules and start browser practice without an account.',
 },
]

function metadata(html:string,attr:'name'|'property',name:string){
 const tag=[...html.matchAll(/<meta\b[^>]*>/g)].find(([node])=>node.includes(`${attr}="${name}"`))
 return tag?.[0].match(/\bcontent="([^"]*)"/)?.[1]
}

test('an invite hash and Home have the same safe, static share metadata',async({request})=>{
 const [home,invite]=await Promise.all([request.get('./'),request.get('./#/join?room=ABC234')])
 expect(home.ok()).toBe(true)
 expect(invite.ok()).toBe(true)
 const html=await home.text()
 expect(await invite.text()).toBe(html)
 expect(html).not.toContain('ABC234')
 expect(html).not.toContain('#/join')
 expect(metadata(html,'property','og:title')).toBe(pages[0].title)
 expect(metadata(html,'name','twitter:title')).toBe(pages[0].title)
 expect(metadata(html,'property','og:url')).toBe(pages[0].url)
 expect(metadata(html,'property','og:description')).toBe(pages[0].description)
 expect(metadata(html,'name','twitter:description')).toBe(pages[0].description)
})

test('every share card advertises and serves the current real 1200 × 630 JPEG',async({request,page})=>{
 for(const {path,url,title,description} of pages){
  const response=await request.get(path)
  expect(response.ok()).toBe(true)
  const html=await response.text()
  expect(metadata(html,'property','og:title')).toBe(title)
  expect(metadata(html,'name','twitter:title')).toBe(title)
  expect(metadata(html,'property','og:url')).toBe(url)
  expect(metadata(html,'property','og:image')).toBe(image)
  expect(metadata(html,'name','twitter:image')).toBe(image)
  expect(metadata(html,'property','og:image:type')).toBe('image/jpeg')
  expect(metadata(html,'property','og:image:width')).toBe('1200')
  expect(metadata(html,'property','og:image:height')).toBe('630')
  const alt=metadata(html,'property','og:image:alt')
  expect(alt).toMatch(/masked keeper.*game table.*book seal/)
  expect(metadata(html,'name','twitter:image:alt')).toBe(alt)
  expect(metadata(html,'name','twitter:card')).toBe('summary_large_image')
  expect(metadata(html,'property','og:description')).toBe(description)
  expect(metadata(html,'name','twitter:description')).toBe(description)
 }
 const res=await request.get('./art/imp-plan-social-v1.jpg')
 expect(res.ok()).toBe(true)
 expect(res.headers()['content-type']).toMatch(/^image\/jpeg/)
 const bytes=await res.body()
 expect(bytes.subarray(0,3)).toEqual(Buffer.from([255,216,255]))
 const jpeg=await page.goto('./art/imp-plan-social-v1.jpg')
 expect(jpeg?.ok()).toBe(true)
 const dimensions=await page.locator('img').evaluate(async(img:HTMLImageElement)=>{
  await img.decode()
  return [img.naturalWidth,img.naturalHeight]
 })
 expect(dimensions).toEqual([1200,630])
})
