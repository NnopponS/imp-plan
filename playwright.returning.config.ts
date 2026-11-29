import {defineConfig} from '@playwright/test'
import path from 'node:path'

// Production dist directories are explicit so the same test can compare
// immutable snapshots. No application source or development server is used.
const quote=(value:string)=>"'"+value.replaceAll("'","'\\''")+"'"
const builds=[
 {port:Number(process.env.BASELINE_PORT??4783),dir:process.env.BASELINE_DIST??'../imp-plan/dist'},
 {port:Number(process.env.FIXED_PORT??4883),dir:process.env.FIXED_DIST??'../imp-plan-ui/dist'},
]
export default defineConfig({
 testDir:'tests/audit',testMatch:'returning-performance.spec.ts',timeout:90_000,
 workers:1,fullyParallel:false,outputDir:'test-results-returning',
 use:{headless:true,hasTouch:true,viewport:{width:320,height:568},
  contextOptions:{reducedMotion:'reduce'},serviceWorkers:'block',actionTimeout:10_000,
  // Tracing is deliberately off so it does not add work to timing samples.
  trace:'off',launchOptions:{args:['--no-sandbox','--disable-dev-shm-usage']}},
 webServer:builds.map(({port,dir})=>({
  command:`node node_modules/vite/bin/vite.js preview --base /imp-plan/ --host 127.0.0.1 --port ${port} --strictPort --outDir ${quote(path.resolve(dir))}`,
  url:`http://127.0.0.1:${port}/imp-plan/`,reuseExistingServer:false,
 })),
})
