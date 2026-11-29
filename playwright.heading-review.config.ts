import {defineConfig} from '@playwright/test'
import {resolve} from 'node:path'

const stage=process.env.QA_HEADING_STAGE??'after'
const port=Number(process.env.QA_HEADING_PORT??4893)
const directory=resolve('../qa-heading-bundles',stage)

export default defineConfig({
 testDir:'docs/audit/evidence/independent',testMatch:'**/heading-review.spec.ts',
 timeout:60_000,workers:1,fullyParallel:false,outputDir:'test-results-heading-review',
 use:{baseURL:`http://127.0.0.1:${port}/imp-plan/`,headless:true,
  viewport:{width:320,height:568},hasTouch:true,contextOptions:{reducedMotion:'reduce'},
  serviceWorkers:'block',actionTimeout:8_000,trace:'retain-on-failure',
  launchOptions:{args:['--no-sandbox','--disable-dev-shm-usage']}},
 webServer:{command:`python3 -m http.server ${port} --bind 127.0.0.1 --directory ${directory}`,
  url:`http://127.0.0.1:${port}/imp-plan/`,reuseExistingServer:false},
})
