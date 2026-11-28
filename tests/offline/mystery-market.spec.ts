import {expect,test} from '@playwright/test'
import {startMatch} from '../e2e/start-match'

test('cached market board, original art and ticket controls open offline in a fresh tab',async({page,context,baseURL})=>{
 await page.goto(baseURL!)
 await expect(page.getByText('Ready for offline practice.',{exact:true})).toBeVisible({timeout:20000})
 await context.setOffline(true)
 try{
  const offline=await context.newPage()
  await offline.goto(baseURL!+'season/3/')
  await offline.getByRole('button',{name:'Practice Mystery Stock Market',exact:true}).click()
  await startMatch(offline)
  const table=offline.getByRole('region',{name:'Mystery Stock Market table',exact:true})
  await expect(table.getByRole('timer')).toHaveAccessibleName(/seal orders/)
  await table.getByRole('button',{name:'Buy one A',exact:true}).click()
  await table.getByRole('button',{name:'Seal ticket',exact:true}).click()
  await expect(table).toHaveAttribute('data-market-phase','review')
  await expect(table.locator('[data-holding="A"]')).toHaveText('1 owned')
 }finally{await context.setOffline(false)}
})
