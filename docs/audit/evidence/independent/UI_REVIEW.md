# Independent production UI replay

Reviewer: `/root/independent_qa`, who did not author any production fix.

Reviewed UI change: `e8a1136`, cherry-picked onto the engine fix `e2e99cf` in the independent worktree as combined head `f7b764f`. The reviewer built that combined tree with `npm run build`. The before bundle was the unchanged production output for `dfe2c99`; exact entry-asset hashes are recorded in `before-build.json` and `after-build.json`.

**Verdict: all five independent browser journeys passed on the fixed production build.** The reviewer also examined the implementation diff and before/after captures. No blocking issue was found in these UI fixes. The three independent Host probes still passed with the UI change integrated, as did the four author result regressions (7 tests in `combined-unit.log`).

## Setup and method

- Local production preview: `http://127.0.0.1:4883/imp-plan/`.
- Chromium, one Playwright worker, touch emulation, 320 × 568 portrait and 568 × 320 landscape, reduced motion enabled.
- Same deterministic test seed, `20261129`, and controlled start time, `2026-11-29T03:00:00Z`, before and after.
- External requests blocked; service workers blocked for this comparison. No signaling server, public room or cross-network session.
- All game actions used visible normal controls. Blind Gomoku discovery through first placement and repeat entry used actual Tab/Enter navigation, without programmatically focusing controls.
- Count-ins and native Knight/Fence clocks were accelerated using the browser test clock. The solved Knight tour used all 24 normal move controls and reached its successful terminal state without accelerating the game clock to a timeout.
- Sharing was checked through the isolated test browser's local clipboard fallback. No message or result was sent to another person or external application.

The independent script is `ui-review.spec.ts`; its launch configuration is `playwright.independent.config.ts` at the repository root. Per-journey action records, observed UI text and screenshots are in `ui-before/` and `ui-after/`.

## Before and after findings

| Journey | Baseline observation | Independent fixed-build result | Evidence |
| --- | --- | --- | --- |
| Blind Gomoku: discover → Practice → How to play → lobby → start → first legal move | The local player who can start was told “Only the host can start the match.” | The guide tells the player to return to the lobby to start. The full journey reached a legal veiled stone using only Tab/Enter, then Board Focus/Escape, exit and a second practice entry worked. | `ui-before/blind.json`, `ui-after/blind.json`, both `blind-rules.png` captures. |
| Color Link: read the first lesson and Full rules, then submit a pair in short landscape | The initial lesson and full text omitted the six-cell minimum. | The first lesson introduces a six-cell route; Full rules explicitly state a minimum of six cells including endpoints. Place pair stays disabled with zero or one endpoint, enables with two, accepts A1/F1, and the bot response reaches the visible Accept/Challenge phase. | `ui-before/color.json`, `ui-after/color.json`, both `color-rules.png` and landscape action captures. |
| Loop Fence: distinguish setup clocks → first line → native timeout | Setup said only “Match limit / No limit,” although the puzzle itself showed 4:00. A partial result and local share text claimed a win. | Setup explicitly states the fixed four-minute, 5 × 5 puzzle and explains the optional extra match cap. The partial native timeout says “Time expired · loop incomplete” both on the result card and in copied share text. Rematch resets, and exit restores the originating Practice control. | `ui-before/fence.json`, `ui-after/fence.json`, both clock/result captures. |
| Knight's Tour: two legal moves → Undo → focus/landscape → native timeout | Current path had 2/25 visited and retained a best path of 3; the partial timeout card said “Player wins” and copied “Seat 1 wins.” | The partial best/current path behavior is preserved. The card and copied text say “Time expired · tour incomplete.” Rematch and focus-restoring exit work. | `ui-before/knight.json`, `ui-after/knight.json`, both `knight-result.png` captures. |
| Knight's Tour: complete a real 25-square solo tour | Solving the whole board produced the generic competitive “Player wins” card. | The completed route produces “Tour complete,” preserving success while removing an invented competitive opponent. The 24 selected landings were individually legal and actuated through visible buttons; rematch and exit succeed. | `ui-before/knight-solved.json`, `ui-after/knight-solved.json`, both solved-result captures. |

The complete-tour route was computed with a small public-rules graph search from the visible starting square. The test did not read the generated private tour, source puzzle seed state or a hidden answer.

## Visual assessment

The result headings wrap cleanly on the 268-pixel-wide card inside a 320-pixel viewport. Share, save and browse controls remain readable and separate. Fence's clock explanation occupies three short lines; its Match limit control remains below it without overlap. The new solo guide footer fits in the existing footer area. The artwork, avatars, board tools and existing navigation remain intact.

The independent Color Link screenshots were captured while the asynchronous illustrated example still showed its ordinary loading placeholder in both builds. They are valid comparisons of the changed lesson text, not evidence that the illustration is absent. The reviewer also viewed the author's after capture with the illustration loaded. The actual Color Link board loaded and accepted the first pair in both independent journeys.

Board Focus remains keyboard reachable and Escape restores its trigger. At 100% zoom the 15 × 15 Blind board requires vertical scrolling in 568 × 320 landscape; the horizontal viewport is not overflowed. This review does not call that a newly introduced clipping bug or claim the whole large board fits in that height.

## Commands, passes and interruptions

Before replay:

```sh
QA_STAGE=before npx playwright test -c playwright.independent.config.ts --reporter=line
QA_STAGE=before npx playwright test -c playwright.independent.config.ts --grep 'Knight' --reporter=line
QA_STAGE=before npx playwright test -c playwright.independent.config.ts --grep 'complete solo' --reporter=line
```

The initial before run had three passes and one reviewer-selector failure: the test searched for `Undo` while the observed accessible control is `Undo step`. The selector was corrected; that exact journey then passed. The added solved-tour journey also passed. This was an automation mistake, not a product defect. All five before journeys have completed action records.

After replay:

```sh
npm run build
QA_STAGE=after npx playwright test -c playwright.independent.config.ts --reporter=line
```

The first after attempt recorded three Chromium `Target crashed` errors and one evaluate stall; Fence's whole journey passed. Concurrent heavy repository jobs were also running. The lead observed a concurrent compiler exit 137 (`Killed`) and stopped the other heavy jobs. Without changing the build, seed, browser options or tests, the reviewer reran the same command: **5 passed in 24.6 seconds**. Retained logs are `ui-after.log` and `ui-after-rerun.log`. The first attempt is recorded as an infrastructure interruption, not silently discarded or treated as an application regression. Resource exhaustion is supported by the concurrent symptoms and unchanged successful rerun; no browser-specific crash dump was available to prove its exact cause.

## Limits

This is independent replay of the changed flows, not a second full audit of every game or every multiplayer mode. The two native timeouts were accelerated honestly; they were not ordinary three- and four-minute waits. Touch was emulated, not tested on a physical phone. Screen readers, mobile Safari, live invitations and cross-network WebRTC remain outside this replay. It does not independently certify external episode sources or broadcast rules.

The review supplements the lead's final lint/typecheck/unit/build and repository Playwright gates; it does not replace them. The later metadata-only corrections are separately reviewed in `METADATA_REVIEW.md`.

## 29 November 2026 follow-up: whole-table Knight heading gap

A later read-only review found that the earlier approval was too broad. The result card and copied share text were corrected, but `ArenaTable` still supplied the separate match heading with `Player wins` after an incomplete solo Knight timeout. `RoundHeading` rendered that text as an ordinary visible `h2`. The native timeout records the sole seat as the ranking winner; the heading's generic finished branch did not distinguish this from completing the tour.

Both the author and independent browser checks scoped their negative assertion to the result card. The unit check rendered `MatchRecord`, not the surrounding `ArenaTable` heading. These tests therefore passed while the separate false heading remained. The original logs, JSON and screenshots above are retained unchanged; their passing result establishes their recorded scope only. The original statement that no blocking issue was found must not be used as approval of the entire result screen.

The lead corrected the heading in an isolated worktree. The additional non-author replay in [heading-review.spec.ts](heading-review.spec.ts), using [playwright.heading-review.config.ts](../../../../playwright.heading-review.config.ts), covers incomplete Knight, incomplete Fence, and a solved Knight through normal controls. It records the entire match table and its heading in portrait and landscape, and checks rematch/exit. The before production bundle is an immutable copy of the integrated pre-heading candidate, fingerprinted in [heading-before-build.json](heading-before-build.json).

The lead subsequently reproduced a separate lesson page-mark input defect: after a pan, a deliberate touch could deliver trusted pointer down/up without the compatibility click on which the marks depended. The reviewer read the guarded touch-up fix and its deterministic missing-click regression without editing product code. The fourth independent journey covers ordinary post-pan input, separately simulated missing-click input, drag/cancel guards, keyboard selection, and Bagh Chal entry through a first legal move and bot reply.

### Completed follow-up replay

**Before: 4 passed in 13.6 seconds. After: 4 passed in 13.4 seconds. Zero failures and zero skips in these two runs.** The before tests deliberately assert the old heading and missing-click behavior; their passing status means successful reproduction, not approval of the old behavior. Both runs were sequential with one Chromium worker and no competing browser suite. The reviewer did not edit application code or rebuild either bundle.

The after bundle was copied from the lead's final production build at source commit `3adde2250f4d1f04b26b400d3279c157e412bc43`, containing touch fix `5a6c0b2` and integrated heading fix `3adde22` (original `740af5e`). [heading-after-build.json](heading-after-build.json) records all 302 file hashes. The preserved before copy has 302 files / 6,470,312 bytes; the after copy has 302 files / 6,470,837 bytes. The reviewer verified every before file against its saved hash after the environment restart.

| Independent journey | Before observation | After observation | Evidence |
| --- | --- | --- | --- |
| Incomplete solo Knight: two legal steps, undo, native timeout | Separate match heading says `Player wins`; card says `Time expired · tour incomplete`. Current trail is 2 cells, best trail is 3. | Heading and card both say `Time expired · tour incomplete`; no `Player wins` anywhere in the full match table or page headings. | [Before action log](heading-before/knight-incomplete.json), [after action log](heading-after/knight-incomplete.json); [before portrait](heading-before/knight-incomplete-whole-table-portrait.png), [after portrait](heading-after/knight-incomplete-whole-table-portrait.png), [after landscape](heading-after/knight-incomplete-whole-table-landscape.png) |
| Incomplete solo Fence: one accepted edge, native timeout | Heading says `Practice complete`, while the card says `Time expired · loop incomplete`. | Heading and card both say `Time expired · loop incomplete`. | [Before action log](heading-before/fence-incomplete.json), [after action log](heading-after/fence-incomplete.json); [before portrait](heading-before/fence-incomplete-whole-table-portrait.png), [after portrait](heading-after/fence-incomplete-whole-table-portrait.png), [after landscape](heading-after/fence-incomplete-whole-table-landscape.png) |
| Completed solo Knight: all 24 legal landings | Heading says `Player wins`; card says `Tour complete`. | Heading and card both say `Tour complete`, with 25/25 visited. | [Before action log](heading-before/knight-solved.json), [after action log](heading-after/knight-solved.json); [before portrait](heading-before/knight-solved-whole-table-portrait.png), [after portrait](heading-after/knight-solved-whole-table-portrait.png), [after landscape](heading-after/knight-solved-whole-table-landscape.png) |
| Bagh Chal lesson marks, keyboard, playable entry | The ordinary post-pan page-four tap succeeds in this single trial. With the compatibility click deliberately suppressed, a trusted stationary tap on page three leaves `Four corners` selected. | The ordinary post-pan tap succeeds. The separately suppressed-click tap selects `Step along a line` with trusted touch pointer down/up and zero click events. | [Before action/input log](heading-before/lesson-touch.json), [after action/input log](heading-after/lesson-touch.json); [before suppressed-click capture](heading-before/lesson-suppressed-click-portrait.png), [after suppressed-click capture](heading-after/lesson-suppressed-click-portrait.png) |

Each of the three result journeys rematched into a fresh active board, then left the room and restored focus to the originating Practice control. The completed Knight route was computed from the visible start and public knight-movement graph; all 24 landings used ordinary legal buttons. No private generated solution or reducer state was read. Native Knight/Fence timers were accelerated by 190/250 seconds after entry; no optional match cap was used.

The lesson journey's passive phase used touch pans right and left, an ordinary vertical pan, and a page-four tap, with lightweight passive event listeners. In both individual trials the final tap emitted pointer down, pointer up, and a compatibility click. This observation does **not** estimate the intermittent defect's frequency or independently reproduce its natural occurrence. The separate controlled phase prevented the page marks' `touchend` default to omit the compatibility click; it changed no component or game state. The saved input logs show trusted stationary pointer down/up and zero clicks for that phase in both builds.

A 48-pixel vertical drag beginning on a page mark and a cancelled touch did not select another page. Keyboard Enter, End and Home still selected their intended pages. The reviewer then entered the match, placed a goat using `Row 1, column 2, open`, observed the remaining goat reserve fall to 19, advanced the bot delay, and observed the bot capture (`1/5`) plus the next legal goat placements. Leave room restored the Practice Bagh Chal button's focus. [After first-move board](heading-after/lesson-first-move-board-portrait.png) and [landscape lesson](heading-after/lesson-keyboard-home-landscape.png) show the resulting ordinary views. This verifies entry through the next turn, not a full Bagh Chal leg or series.

The reviewer visually inspected all 20 new PNGs. The heading changes fit within the existing table width in both orientations, and the result card and controls remain readable. Landscape document width is at most 568 pixels in all three result journeys. These are full-element captures: the tall result tables require vertical scrolling and are not claimed to fit simultaneously inside a 320-pixel-high landscape viewport. The lesson's deliberately changed page selection is visible in the before/after capture without a restyling change.

### Follow-up commands and limits

From the QA worktree, with the fingerprinted bundles in the sibling `qa-heading-bundles/before/imp-plan` and `qa-heading-bundles/after/imp-plan` directories:

```sh
QA_HEADING_STAGE=before npx playwright test -c playwright.heading-review.config.ts --reporter=line
QA_HEADING_STAGE=after npx playwright test -c playwright.heading-review.config.ts --reporter=line
```

Raw command output is retained in [heading-before.log](heading-before.log) and [heading-after.log](heading-after.log). The config serves the immutable bundle through a local static server at `http://127.0.0.1:4893/imp-plan/`, with 320×568 touch and 568×320 landscape, reduced motion, blocked external requests/service workers, seed `20261129`, and controlled browser time beginning `2026-11-29T03:00:00Z`. That browser-clock value is test input, not the wall-clock execution time.

No new product issue was found in this follow-up. The result is scoped to the four recorded journeys and the exact final bundle. It does not independently rerun the full repository suite, all lesson variants, multiplayer result headings, physical-device touch, Safari, a full Bagh Chal match, or live network rooms. The earlier evidence remains unchanged; this dated addendum explicitly corrects the earlier result-screen coverage gap.
