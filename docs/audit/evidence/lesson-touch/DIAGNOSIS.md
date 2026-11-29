# Lesson-page touch: evidence and fix

The Bagh Chal page-four mark sometimes received a complete touch sequence without a click in Chromium mobile emulation. Its click-only handler therefore left the lesson on **Four corners**. Commit `5a6c0b2` accepts a deliberate primary touch-up as well as the existing click path. This note records the targeted evidence; it does not claim physical-device coverage or a completed final-build review.

## Three distinct kinds of evidence

| Check | Input and instrumentation | Recorded result |
| --- | --- | --- |
| Unchanged ordinary-input case | The existing test uses CDP touch drags and a normal locator `.tap()`; it does not suppress events or inject component state. | **2 failures / 3 repeats**, at the page-four heading assertion. [Original repeat log](../release/lesson-repeat.log). |
| Passive diagnostic probe | The same controls and gestures, with passive capture/bubble event listeners. Screenshots were disabled throughout. With two awaited pre-tap DOM snapshots, all three runs passed; disabling those snapshots reproduced the failure. | Minimal probe: **2 failures / 5 repeats**. [Initial probe log](../release/lesson-probe.log), [minimal probe log](../release/lesson-probe-minimal.log), [probe source](lesson-touch-probe.spec.ts). |
| Deterministic missing-click regression | An added test deliberately calls `preventDefault()` on the marks' `touchend` and asserts zero clicks. The browser still delivers the tap's pointer/touch input. This models the observed missing-click condition; it is not passive observation of ordinary input. | The new case **failed before** the fix. Afterward, it and the unchanged ordinary-input case each passed three repeats: **6/6**. [Before log](../release/lesson-regression-red.log), [after log](../release/lesson-regression-green.log), [regression source](../../../../tests/e2e/lesson-reader.spec.ts). |

## What the passive records establish

All five minimal runs delivered trusted, uncancelled `pointerdown`/`pointerup` and `touchstart`/`touchend` to the page-four mark at **125, 587.82**, with the same pointer ID and no movement or default prevention. Both failures lacked a click at capture and bubble, and remained on step 0 immediately afterward and about five seconds later. In every success, click capture saw step 0 and click bubble already saw step 3. No page errors occurred; the logger did not reach its event limit.

| Raw record | Prior vertical touch-end to mark pointer-down | Click at mark | Result |
| --- | ---: | --- | --- |
| [0](before-minimal-0.json) | 67.3 ms | Absent | Four corners |
| [1](before-minimal-1.json) | 99.5 ms | Delivered | Jump to capture |
| [2](before-minimal-2.json) | 83.6 ms | Delivered | Jump to capture |
| [3](before-minimal-3.json) | 83.7 ms | Delivered | Jump to capture |
| [4](before-minimal-4.json) | 67.0 ms | Absent | Four corners |

**Established cause:** the control depended on a click that did not arrive; this was not missing lesson content or delayed rendering. The preceding vertical gesture produced `pointercancel` in each run, but the following mark tap did not. Post-pan compatibility-click suppression is strongly supported. These timings are observations, not a universal cutoff. The exact browser mechanism and physical-device reachability remain unproven. Relevant gesture/page-mark code was unchanged from `dfe2c99`; the untouched baseline was not rerun, so the defect's introduction date is not established.

## Fix and bounded verification

The [shared briefing change](../../../../src/table-briefing.tsx) records a primary touch's pointer ID, page, and origin; clears it on cancellation; and selects only after a matching pointer/page, movement of at most 12 px, and release within the mark's bounds. `onClick` remains for mouse/keyboard compatibility; selecting the same page twice is harmless. The deterministic case also verifies keyboard Enter and that a 48 px vertical movement does not select another page.

The [before screenshot](missing-click-before.png) and [after screenshot](missing-click-after.png) come from the **deliberately suppressed-click regression**, not the passive timing runs. They show Four corners before the fix and Jump to capture afterward. The six targeted green executions used the existing E2E server setup. Independent replay of the final production build was pending when this note was written.

## Opt-in reproduction

From the repository root, with dependencies and Playwright's browser installed, run serially while other browser batches are stopped:

```bash
LESSON_PROBE_SNAPSHOTS=0 LESSON_PROBE_SCREENSHOTS=0 \
npx playwright test --config=playwright.lesson-probe.config.ts \
  --repeat-each=5 --retries=0 --trace=on
```

The [opt-in configuration](../../../../playwright.lesson-probe.config.ts) extends the existing browser and local mock-signaling/Vite **development-server** setup, including `E2E_HTTP_PORT` and `E2E_SIGNAL_PORT`. It selects only this archived diagnostic and writes `test-results-lesson-probe-opt-in/`. The ordinary E2E configuration continues to select `tests/e2e`; this probe is outside that suite. No pre-tap state snapshots or screenshots are taken with the command above; passive logging and after-tap/failure state remain. Instrumentation can still alter timing, and an intermittent failure is not guaranteed on every run.
