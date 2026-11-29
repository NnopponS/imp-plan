import {defineConfig} from '@playwright/test'
import base from './playwright.config'

// Opt-in diagnostic only: the ordinary E2E configuration does not discover it.
// Keep the existing browser, local server, and port configuration.
export default defineConfig(base,{
 testDir:'docs/audit/evidence/lesson-touch',
 testMatch:'lesson-touch-probe.spec.ts',
 outputDir:'test-results-lesson-probe-opt-in',
 workers:1,
})
