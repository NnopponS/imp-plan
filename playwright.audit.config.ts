import {defineConfig} from '@playwright/test'

// Play the production output, with no signaling server and no public rooms.
const port=Number(process.env.AUDIT_PORT??4283)
export default defineConfig({
 testDir:'tests/audit',testMatch:['catalog-journeys.spec.ts','player-guidance.spec.ts'],timeout:60_000,workers:1,fullyParallel:false,
 outputDir:'test-results-audit',
 use:{baseURL:`http://127.0.0.1:${port}/imp-plan/`,headless:true,
  viewport:{width:320,height:568},hasTouch:true,contextOptions:{reducedMotion:'reduce'},serviceWorkers:'block',
  actionTimeout:8_000,trace:'retain-on-failure',
  launchOptions:{args:['--no-sandbox','--disable-dev-shm-usage']}},
 webServer:{command:`npm run preview -- --host 127.0.0.1 --port ${port} --strictPort`,
  url:`http://127.0.0.1:${port}/imp-plan/`,reuseExistingServer:false},
})
