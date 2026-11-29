# Repository validation and attempt history

Date: 29 November 2026 (Asia/Bangkok). Starting source: `dfe2c99c7f98fdbfbeb0646c6fbad4b46dfc7330`.

## Execution boundaries

The public homepage was used for the initial player observations. New bounded catalog journeys and visual fix reviews use locally served production output. The repository's existing `test:e2e` script instead starts its configured Vite development server and local signaling service; its room tests use local/mock transport. Those two execution types are reported separately. No public test room, cross-network session, main merge, or deployment was performed.

The repository contains a historical plan mentioning a local Poteto studio, but no runnable Poteto/P-Stack command or executable workflow was found in AGENTS.md, package scripts, scripts, or CI. The actual workflow used isolated Git worktrees, Vitest, TypeScript, the repository build scripts, Playwright, and independent review. It did not run Poteto/P-Stack.

## Baseline

The baseline lint and typecheck scripts passed. `npm test` passed 649 tests in 111 files. The production build and its offline postbuild passed; Vite retained its existing large-chunk warning. `npm run test:e2e:offline` passed all 16 cases.

The initial full browser run was interrupted at test position 121 of 377. It is not a complete successful baseline gate. Auction Bingo's bid-to-review phase, Big Small's next-round phase, Secret Code's touch pressed state, and Color Link's guest timer each failed once in that broad run, then the exact four tests passed on an unchanged baseline in a serial targeted recheck. A Flags room timeout also occurred during resource pressure. Those original logs remain in `../baseline/`; no product repair is claimed for a retry alone.

## Integrated run setup

The first concurrent integrated attempt produced compiler exit 137/Killed and Chromium target crashes. The raw logs remain in `concurrent-attempt/`. The later broad run uses one worker and no overlapping browser suite. It began with the integrated engine, initial UI fixes, metadata corrections and audit code present at local stage `7a6a0de`. The later whole-heading fix is verified separately after this run; it was developed in another worktree so it could not reload the active test server.

The command for the broad run was:

```bash
E2E_HTTP_PORT=5173 E2E_SIGNAL_PORT=9402 \
PLAYWRIGHT_JSON_OUTPUT_FILE=docs/audit/evidence/release/e2e-results.json \
npm run test:e2e -- --output=test-results-release --reporter=line,json
```

### Heavy 13 room failure and accidental build overlap

The private Heavy 13 case timed out at its guest's How-to-play action, before Ready/start. During that case, the lead mistakenly ran a build in the same worktree. `prebuild` rewrote `index.html` at `2026-11-29T02:59:35.238Z` and `season/3/index.html` at `02:59:35.250Z`; the failure artifact was written at `03:00:18.126Z`. Vite's HTML watcher triggers a page reload, which destroys the in-memory host room. The captured host page showed the Season 3 catalog with empty room entry, consistent with that explanation.

The artifact is from the host page, not the guest locator that timed out: the Playwright artifact recorder captures the first page in the closing context. The exact guest state and an HMR wire message were not captured. Build interference is therefore a high-confidence diagnosis, not a directly traced browser event. The exact test passed in the isolated traced recheck with no overlapping source/build writes. No product or timeout change was made to hide this failure. The two-case recheck (Heavy 13 and lesson touch) passed in 26.6 seconds; its result does not erase the broad-run failure.

### Lesson-page touch failure

The lesson-reader case reached the Bagh first lesson after horizontal swipes and a vertical gesture, then failed to show “Jump to capture” after tapping page 4. The page label and index are correct, and the relevant gesture/page-dot code is unchanged from the baseline. The initial test closes its manually created context in `finally`, so no failure screenshot/context was retained. The original case passed once in the two-case recheck, then failed two of three unchanged serial repeats. A passive probe without pre-tap snapshots failed two of five repetitions: both failures delivered trusted, stationary pointer down/up to the intended page mark, but no compatibility click. The successful repetitions delivered the click and changed page immediately. This establishes the missing click as the immediate cause in this browser reproduction; the precise browser suppression rule and physical-device reachability remain unproven.

Local fix `5a6c0b2` adds deliberate touch-up activation with pointer/page identity, cancellation, movement and bounds guards, retaining mouse/keyboard click selection. A new deterministic regression deliberately suppresses the compatibility click, verifies that zero clicks occurred, and checks page selection, keyboard Enter and a drag that must not select. It failed before the fix. The unchanged original case plus that regression then passed three repetitions each (6/6). The [diagnostic evidence](../lesson-touch/) retains all five passive event logs and clearly labeled before/after screenshots from the deliberate missing-click test.

## Review-discovered result-heading gap

The initial result tests checked the card and share text. Independent review found that a separate Knight heading still said “Player wins” after an incomplete solo timeout. The one-line follow-up makes finished solo Knight/Fence headings reuse the same result-label function as the card. It leaves multiplayer win/draw wording unchanged. Three strengthened component checks fail before the change; all four result tests pass afterward. The browser regression now inspects the whole match heading/table. The integrated local commit is `3adde22` (original isolated fix `740af5e`). The independent reviewer adds new full-table before/after replay without overwriting the earlier card-scoped evidence.

## Reading the logs

Progress positions in Playwright's line reporter are not pass counts. The final JSON reporter totals and the explicit recheck logs are the count authority. An isolated retry does not erase an original failure or establish its cause. Accelerated catalog completion, normal browser controls, local/mock rooms, and real-time performance samples remain separately labeled in the main matrix and supporting reports.

## Broad-run result

The serial run finished with **375 passed, 2 failed, 0 skipped, 0 flaky** in 42.3 minutes. JSON start: `2026-11-29T02:46:35.616Z`. The failures are exactly the Heavy 13 and lesson-reader cases above. This was a completed 377-case run before the final heading/touch corrections, not a green 378-case run of the final tree. The new touch regression makes the default repository suite contain 378 cases. Final targeted checks and production checks are reported separately.

After an environment restart, a first recheck launch failed before gameplay because the cached Chromium executable was absent. It also selected only the Heavy 13 case because an anchored grep did not match the lesson title context. The browser was restored and the grep corrected; both setup errors remain in `recheck-missing-browser.*` and `browser-restore.log`. They are not additional product failures.

## Final production sweep and adapter correction

The final 69-case production sweep finished **68 passed / 1 failed / 0 skipped** in 2.8 minutes. All five guidance regressions passed. The one failed catalog row was **S2-01 Crooked Cops**; its unchanged isolated recheck also failed. The captured ordinary view showed a patrol officer waiting for a bot thief's route. The adapter read the shared `route` phase and incorrectly waited for the thief-only “Seal stay” control. The product subsequently showed the correct “Attempt arrest here” control.

The adapter now waits for this player's actually rendered legal control, rather than assuming that the shared phase gives the local seat an action. This is a test correction, not a Crooked Cops product fix. Two serial repetitions then passed, including accepted action, next phase, accelerated terminal, rematch and focused exit. Original failed records remain in `../production-release/S2-01.json` and `../production-release-recheck/S2-01.json`; final successful evidence is `../production-release-adapter-check/S2-01.json`. Together with the other 63 successful rows, the final tree has a successful bounded production record for every catalog ID. This is not a claim of a clean single-run 69/69 result.

The final production offline script passed **16/16** in 1.7 minutes. Independent whole-heading and lesson-touch replay passed **4/4 before and 4/4 after**; before checks intentionally reproduce the known old behavior. The initial independent UI review's five cases, the 28 returning-play combinations, and the eight performance/asset cases retain their separately identified build scopes.
