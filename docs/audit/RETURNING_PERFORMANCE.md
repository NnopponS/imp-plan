# Returning play and throttled production comparison

## Result and scope

All **28 returning-play combinations passed**: seven pilot games, two small viewports, and two production builds. Each case completed two accepted-action sequences with a return to the practice lobby and a new match between them. The final exit restored keyboard focus to the originating catalog button. The eight separate performance and blocked-asset cases also passed.

These are source-assisted AI automation observations, separate from the independent public first-encounter log in [the public encounter log](evidence/public/first-player.md). They are not human feedback or physical-device measurements. They cover seven pilots, not all 64 games.

The compared builds were immutable copies of:

| Label | Source build | Declared commit | Production URL |
|---|---|---|---|
| Baseline | `/workspace/scratch/ca8658f78d55/imp-plan/dist` | `dfe2c99` | `http://127.0.0.1:4783/imp-plan/` |
| Fixed | `/workspace/scratch/ca8658f78d55/imp-plan-ui/dist` | `e8a1136` | `http://127.0.0.1:4883/imp-plan/` |

Copies were served from `/workspace/scratch/ca8658f78d55/returning-builds/baseline` and `.../fixed`. The [build manifest](evidence/returning-performance/builds.json) records every file's size and SHA-256. It contains 302 files per build, totaling 6,469,525 and 6,470,167 bytes respectively; these totals include assets that are not necessarily requested in a journey.

## Returning and keyboard coverage

Every row passed on both builds at **320×568** and **568×320** CSS pixels, DPR 1. Chromium used touch emulation and `prefers-reduced-motion: reduce`.

| Pilot | Accepted input and extra control check |
|---|---|
| S1-13 Blind Gomoku | ArrowRight moved R8C8 to R8C9; Enter placed the veiled stone. |
| S1-14 Nine Men's Morris | ArrowRight moved Point 1 to Point 2; Space placed the stone. |
| S2-04 Time Auction | Space selected the five-second preset; Enter locked the bid; each fresh match began with a 60-second bank. This is a form, not an arrow-key board. |
| S2-16 Knight's Tour | ArrowRight navigated A1 to B1; Enter made a legal jump, Space activated Undo, and Enter repeated a legal jump. |
| S3-28 Color Link | Enter selected A1; five ArrowRight inputs reached F1; Space selected the second endpoint and Enter committed pair A. |
| S3-05 Memory Poker | ArrowRight navigated the card layout; Space selected positions 2–6 and Enter locked the five-card hand. |
| S3-20 Loop Fence | ArrowRight navigated adjacent edges; Enter drew a line; Space activated Cross out, changed the mark, and cleared the cross. |

Before each accepted-action sequence, the test entered Board Focus with Enter, exited with Escape, verified returned focus, and entered again. After the action it exited with Escape and again verified focus. The arrow-navigation target was focused and at least 80% within the viewport. Document width did not exceed the viewport in any sampled state. All 56 post-action samples had zero running CSS/Web Animations returned by `getAnimations()` inside the game table under reduced motion.

The restart exercised here is **Return to lobby → Start match → Enter match**, not terminal Rematch. The return-to-lobby action showed “End this match and return to the lobby?” once per case; leaving the second match produced no additional confirmation. Fresh board/card/bank assertions and the second accepted action verified that the first action did not carry over.

Keyboard focus was seeded to a visible board control using a locator. This validates the board's arrow/Enter/Space behavior but does not establish a complete Tab-only path from the address bar. The checks do not measure physical touch accuracy, screen-reader output, every cell's hit area, occlusion by overlapping content, or all later game phases. The reduced-motion observation samples post-action CSS/Web Animations; it is not a comprehensive motion audit.

## Throttled measurements

The timing cases used Headless Chromium **141.0.7390.37**, one worker, fresh browser contexts, disabled network cache, and blocked service workers. Samples alternated baseline and fixed. CDP applied:

- CPU slowdown: **4×**.
- Request latency: **150 ms**.
- Download throughput: **1,600,000 bits/s** (200,000 bytes/s).
- Upload throughput: **750,000 bits/s** (93,750 bytes/s).

Tracing was disabled. No Playwright clock was installed in a performance case. Timings come from the page's real `performance.now()` relative to navigation time origin. “Homepage ready” means the Browse games control was visible and enabled. “First legal move” ends when R8C8 is visibly veiled after Browse games → Practice Blind Gomoku → Start match → Enter match → cell placement. Normal game timing was left untouched; automation and any native waiting are included.

| Build | Sample | Homepage ready | First accepted move |
|---|---:|---:|---:|
| Baseline | 1 | 4,755.6 ms | 6,035.4 ms |
| Baseline | 2 | 5,274.7 ms | 6,555.4 ms |
| Baseline | 3 | 5,105.8 ms | 6,695.6 ms |
| Fixed | 1 | 4,796.8 ms | 6,278.7 ms |
| Fixed | 2 | 5,081.4 ms | 6,558.1 ms |
| Fixed | 3 | 4,992.6 ms | 6,526.1 ms |

| Metric | Baseline median (range) | Fixed median (range) | Observed median difference |
|---|---|---|---:|
| Homepage ready | 5,105.8 ms (4,755.6–5,274.7) | 4,992.6 ms (4,796.8–5,081.4) | −113.2 ms |
| First accepted move | 6,555.4 ms (6,035.4–6,695.6) | 6,526.1 ms (6,278.7–6,558.1) | −29.3 ms |

The differences are smaller than the observed sample spread. This small shared-host experiment does **not** establish a speed improvement or a performance regression. There are deliberately no brittle timing pass thresholds. The assertions establish successful entry and accepted input under the stated emulation.

Each cold-network sample recorded 37 resource timing entries. Navigation plus reported resource transfer sizes totaled 746,898 bytes on baseline and 747,155 bytes on fixed. The JSONs also retain navigation, paint, resource, lobby-readiness, and first-legal-control timings. These are browser-reported values, not a packet capture or a complete site bundle size.

## Blocked image/font requests

One additional fresh-context case per build used the same CPU/network settings and aborted requests whose resource type was image or font. Both cases entered practice and placed the legal center stone:

| Build | Homepage ready | First accepted move | Blocked requests |
|---|---:|---:|---:|
| Baseline | 3,888.1 ms | 4,952.8 ms | 36 |
| Fixed | 4,319.5 ms | 5,395.6 ms | 36 |

The recorded blocked URLs are SVG image resources. No separate font URL request was observed, so the impact of a missing downloaded font was not independently exercised. Inline SVG and CSS-generated art are unaffected by this request rule. The successful move screenshots are retained as `performance-baseline-blocked-assets-1-move.png` and `performance-fixed-blocked-assets-1-move.png`. The fixed screenshot was visually inspected: the board, coordinates, veiled center stone, turn status, and leave/focus controls remained rendered.

## Attempt history and infrastructure

The first seven-case baseline portrait run had three renderer crashes at homepage navigation/Browse games, before any game action. Knight, Color Link, Memory Poker, and Fence passed. Concurrently the lead observed a compiler killed with exit 137 and other browser crashes. The initial JSON records and runner log are preserved in `evidence/returning-performance/attempt-01-host-crashes/`. Crash ZIP traces remain only in the original test workspace and are not part of this branch; screenshot capture was unavailable after the crashed renderer.

After the lead stopped the other heavy browser/compiler jobs, the remaining 24 functional cases and all eight measurement cases ran sequentially and **32/32 passed in 1.4 minutes**. The initial three homepage crashes did not recur. No product code changed during the retry. Tracing was also disabled for the subsequent comparison, so resource contention is supported by the broader session evidence but is not isolated by a controlled single-variable experiment.

Two earlier test-launch corrections did not run product cases: an over-anchored Playwright grep matched no tests, and a per-describe trace option was rejected by the runner. Neither was treated as a product failure.

The initial report/spec mislabeled the three Season 3 pilot IDs. A metadata-only correction aligned Color Link with S3-28, Memory Poker with S3-05, and Loop Fence with S3-20 in the spec, report, returning JSON tags/filenames, and summary keys. The actually exercised game titles, action descriptions, results, and measurements were unchanged. A `label-corrections.json` record identifies each affected evidence file. Original runner output may retain its initial label; the named game and action identify the observed journey.

## Reproduction and evidence

From a checkout containing the config and spec, with dependencies installed and both production builds available:

```bash
BASELINE_DIST=/absolute/path/to/baseline/dist \
FIXED_DIST=/absolute/path/to/fixed/dist \
npx playwright test -c playwright.returning.config.ts --reporter=line
```

`BASELINE_PORT` and `FIXED_PORT` default to 4783 and 4883. `RETURNING_EVIDENCE` can override the default evidence directory. The config serves production output through Vite preview, never a development server. It starts one test worker and shuts down both preview servers after the run. External requests are blocked, and no public room, account, or purchase is involved.

Use `--grep 'returning (baseline|fixed)'` for the 28 repeat-play cases or `--grep 'performance (baseline|fixed)'` for the eight measured cases. Run timing cases while other heavy jobs are stopped. Functional cases accelerate only native start/study countdowns; these functional results have no elapsed-time claims.

The [summary JSON](evidence/returning-performance/summary.json) maps every case and aggregates raw timings. All individual JSONs, build hashes, blocked-asset screenshots, and archived infrastructure attempts are under `docs/audit/evidence/returning-performance/`. This comparison covers the two named snapshots; it is not a benchmark of a later integrated release unless that release is separately rerun.
