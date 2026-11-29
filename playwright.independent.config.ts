import {defineConfig} from '@playwright/test'
const port=Number(process.env.QA_PORT??4883)
export default defineConfig({
 testDir:'docs/audit/evidence/independent',testMatch:'**/ui-review.spec.ts',
 timeout:60_000,workers:1,fullyParallel:false,outputDir:'test-results-independent',
 use:{baseURL:`http://127.0.0.1:${port}/imp-plan/`,headless:true,
  viewport:{width:320,height:568},hasTouch:true,contextOptions:{reducedMotion:'reduce'},
  serviceWorkers:'block',actionTimeout:8_000,trace:'retain-on-failure',
  launchOptions:{args:['--no-sandbox','--disable-dev-shm-usage']}},
 webServer:{command:`npm run preview -- --host 127.0.0.1 --port ${port} --strictPort`,url:`http://127.0.0.1:${port}/imp-plan/`,reuseExistingServer:false},
})
