# Public browser reference audit

Date: 2026-11-29. Auditor: independent reference subagent. Initial journeys were completed entirely through public browser UI before any source inspection. No accounts, online matchmaking, or invitation rooms were created. Only AI/offline/local actions were played.

## Scope and evidence quality

- Reference: `https://quoridorgame.com/en/`, exact Morris and Loop Fence pages, exact Thai Knight practice URL, and Blind Gomoku reached through the homepage catalog.
- Comparison: `https://nnoppons.github.io/imp-plan/`, using its gallery Practice buttons, lobby, briefing, and actual boards.
- Browser: cloud Chrome, CUA fallback after the lead established the connected extension was unavailable. Own tabs only: reference tab 3, Imp Plan tab 4, Loop Fence tab 5, Knight tab 6.
- Viewport: read-only DOM measurement on Imp Plan returned document client width **1348**, height **936** CSS px. Screenshots include the scrollbar and render at 1363 × 936. The earlier chat estimate of height 926 was corrected.
- Desktop only. No mobile or touch-width claim is made.
- Screenshots were emitted through the browser tool and are available in this task transcript. A supported filesystem export path was not established; no local screenshot files are claimed.
- Click counts below count the listed control activations, not initial URL navigation, screenshot observations, automatic scrolling by accessibility activation, loading time, or AI thinking time. Selecting a gallery item through an accessibility locator can bring an offscreen item into view; these counts do not measure how long a new visitor takes to discover it.

## Verified URLs

| Surface | Exact observed URL |
| --- | --- |
| Reference catalog | https://quoridorgame.com/en/ |
| Morris setup | https://quoridorgame.com/en/nine-mens-morris/ |
| Morris board (AI and local) | https://quoridorgame.com/en/nine-mens-morris/#play |
| Loop Fence setup | https://quoridorgame.com/en/loop-fence/ |
| Loop Fence random 5×5 board from this visit | https://quoridorgame.com/en/loop-fence/#p5-xw3tf36m |
| Thai Knight practice | https://quoridorgame.com/th/knights-tour/#practice-5 |
| Blind Gomoku setup | https://quoridorgame.com/en/blind-gomoku/ |
| Blind AI Show board | https://quoridorgame.com/en/blind-gomoku/#blind-show |
| Classic AI Show board | https://quoridorgame.com/en/blind-gomoku/#classic-show |
| Imp Plan home, practice lobby, briefing, all four played games | https://nnoppons.github.io/imp-plan/ |

All Imp Plan compared states remained at the same base URL. No game-specific shareable URL was observed in these journeys.

## Findings in requested comparison form

### 1. Clear first-screen intent, with different discovery costs

**Reference does** put separate Play and Rules links on its featured game, together with a game objective and player-count metadata. The first featured game observed was Wall Go, with “2–3 players”; a later homepage visit showed Nine Men's Morris with “2 players.” Its Play now catalog lists direct playable game links, while nonplayable entries explicitly say Rules coming. **Our player gets stuck at** no confirmed mechanical blocker, but the initial Imp Plan viewport is occupied by the hero, optional wardrobe, and create/join form; Pick a game is below the first viewport. Its hero does expose Browse games, Create or join a room, and Same-device play. **Adopt** prominent game discovery and player-count information near game actions if improving new-player choice; **keep** the clear Practice versus Details split on Imp Plan cards because it already separates immediate practice from learning.

Do not describe the entire reference homepage as having Play/Rules buttons on every card: only the featured hero split was directly observed. The catalog links themselves were game-name links.

### 2. Morris setup placement

**Reference does** show AI, Local play, and Invite a friend together on the game landing page. Its AI section puts Black and White side buttons immediately under the instruction that Black moves first. Selecting Black opens a mandatory Level 1/2/3 modal. **Our player gets stuck at** no first-move blocker: Practice Morris reaches a lobby with a bot already seated and Standard selected; Start match, Enter match, then a board point works. However, the large lobby illustration pushes the difficulty controls to the lower portion of the desktop viewport, and no side choice was observed on this practice path. **Adopt** a compact setup grouping with side and difficulty before starting if both are product requirements; **keep** a sensible default difficulty to avoid forcing an extra choice on every visit.

The observed difference is placement and choice, not evidence that Imp Plan AI difficulty is broken. AI strength was not benchmarked.

### 3. Morris first action and status

**Reference does** show phase, current turn, in-hand count, board count, and an explicit instruction to tap an empty point. Its first-run How to play overlay is dismissible. **Our player gets stuck at** no confirmed blocker: its board says Place a stone, exposes named points, supports arrow/Enter/Space input, accepts Point 1, and changes to the bot's turn. **Keep** the existing legal-placement interaction and keyboard semantics; consider adding reserve counts only if it improves understanding of the placing-to-moving transition. That later transition was not tested here.

### 4. Loop Fence size and timer expectation

**Reference does** explain the objective before entry and offers Daily and Random groups, each with 5×5, 7×7, 10×10, 12×12, 15×15, and 20×20 choices. The selected practice board uses an elapsed time display, an edge instruction, a hedge count, mixed line/cross marking, Undo, Clear, Assist, Hint, and New. **Our player gets stuck at** no first-edge blocker: Practice Loop Fence, Start match, Enter match, then the first horizontal edge works. However, its setup shows Match limit: No limit with no separately visible puzzle-duration or size control; the resulting 5×5 practice board displays a countdown (3:53 observed, then decreasing). **Adopt** truthful pre-start time expectations and a clear distinction between any overall match limit and the puzzle's round timer. A selectable size or untimed practice is an opportunity, not a proven missing requirement.

This audit does not claim the existing timer logic is incorrect: it records a setup-to-board expectation mismatch visible without source.

### 5. Knight practice first move

**Reference does** open the exact Thai practice-5 URL on a 5×5 board, show a dismissible L-move tutorial, let the player choose the starting square, and mark starts that cannot complete an odd-size tour. After placing at a5, c4 and b3 are identified as legal destinations; c4 succeeds and the progress becomes 2/25. **Our player gets stuck at** no legal-move blocker: its lobby offers 5×5/6×6/8×8 and 3–8 minute options, then initializes A1 as step 1; C2 is labeled a legal move and advances to 2/25. **Keep** the existing marked destinations, progress, undo, and accessible legal-move labels. **Adopt** an explicit start-position explanation if players are expected to understand why A1 is preselected; free start selection is optional and should not be added solely for visual similarity.

Coordinate labeling differs: reference top-left is a5, Imp Plan top-left is A1. The verified geometric move is top-left to row 2, column 3 in each board, not a literal coordinate identity.

### 6. Blind versus Classic Gomoku

**Reference does** expose Blind vs AI and Classic vs AI as separate buttons, and Blind/Classic choices within Local play. AI choice opens difficulty descriptions (Show, Normal, Hard). The Blind board explains that the AI responds using the player's last color, and a color is preselected. **Our player gets stuck at** no first-placement blocker: its Blind practice uses Standard difficulty, displays a cover chooser with Automatic cover selected, accepts row 8/column 8, veils that stone, and proceeds to the bot. **Keep** automatic cover as a low-friction default. **Adopt** a concise explanation beside the cover picker if the cover/hidden-side relationship needs reinforcement; no Classic toggle was observed on this path, so do not claim one is broken or require feature parity.

### 7. Missing comparisons and invitation boundary

**Reference does** list Point Gomoku as Rules coming in its catalog. **Our player gets stuck at** no comparison that can be established from a playable Point Gomoku reference. **Keep** Point Gomoku out of reference parity claims until a playable reference exists. Likewise, invite controls were observed but deliberately not activated because the audit forbids public test rooms; no claim is made about invitation success, room permissions, matchmaking, or cross-device play.

## Exact action log

### Reference Nine Men's Morris AI

Starting from the reference homepage:

1. Activate Nine Men's Morris in the Play now catalog. Final URL gains trailing slash.
2. Activate Black under Play the AI.
3. Activate Level 1 in Pick a level.
4. Close the first-run How to play overlay (the initial panel describes 24 points, nine pieces, and Black first).
5. Activate `a7 empty point`.

Verification: `a7 Black`; You In hand 8 / On board 1; AI is thinking. Later AI had placed at f4 and the prompt returned to Your turn. Five activations from the catalog link, four from the Morris landing page.

Local follow-up:

1. Back to Nine Men's Morris.
2. Leave in the unfinished-game dialog.
3. Local play.
4. Activate `a7 empty point`.

Verification: Local play; Black In hand 8 / On board 1; White's turn. From the local-play landing action itself this was two activations to the first placement. The guide had already been seen in this session, so this is not a clean-session local onboarding count.

Invite a friend and the TV show rules switch were observed; neither was activated.

### Imp Plan Nine Men's Morris

1. Activate Practice Nine Men’s Morris on the home gallery.
2. Start match in Practice lobby (Standard default, Seats 2/2, player plus bot).
3. Enter match in the briefing (first lesson Place a stone).
4. Activate `Point 1, open`.

Verification: Point 1 belongs to Player; Player board count 1; Bot 1's turn. No side selection was presented in this path. The brief loading label Opening the table resolved to a board.

### Reference Loop Fence

Direct navigate to exact setup URL, then:

1. Activate Random puzzle → 5×5 Starter (link initially displayed `#p5-new`; resolved to the seed URL in the URL table).
2. Close first-run How to play overlay. The first lesson explains a 3 cell and tapping between dots.
3. Click the first top horizontal edge at screenshot coordinates (539, 218), between the first two top-row dots.

Verification: Hedges changes from 0 to 1; Undo and Clear become enabled. This is a legal marking action, not proof that this edge belongs to the final solution. Board state showed 5×5 Lot 53.

### Imp Plan Loop Fence

After leaving the earlier offline practice:

1. Activate Practice Loop Fence Puzzle.
2. Start match.
3. Enter match in the Close the loop briefing.
4. Activate `Horizontal edge row 1, column 1, empty`.

Verification: the same accessible label ends in `line`; screenshot visibly shows the top-left horizontal segment. Board is 5×5; countdown observed at 3:53, then 3:49 and 3:45. No size or puzzle duration control appeared in the inspected lobby. An automatic round countdown occurred between entry and play; no extra input was needed.

### Reference Thai Knight's Tour

Direct navigate to `https://quoridorgame.com/th/knights-tour/#practice-5`, then:

1. Close (`ปิด`) the first-run movement guide.
2. Activate a5 to place the knight.
3. Activate c4, exposed as a legal destination (`เดินไปได้`).

Verification: a5 marked as turn 1; c4 knight; progress 2/25. The first placement made progress 1/25 and exposed c4/b3 destinations. The board offers Undo, Hint, Restart, Board size, How to play, and Change mode (Thai labels).

### Imp Plan Knight's Tour

1. Activate Practice Knight’s Tour.
2. Start match with defaults 5×5, 3 minutes, open tour.
3. Enter match in the Jump in an L briefing.
4. Activate `C2, legal move`.

Verification: A1 visited 1; C2 knight step 2; progress 2/25; five legal landings; Undo step enabled. A1 had been placed automatically on entry. Timer 2:57 then 2:54.

### Reference Blind Gomoku

From reference homepage:

1. Activate Blind Gomoku catalog link.
2. Activate Blind · vs AI.
3. Activate Show difficulty.
4. Close first-run How to play overlay.
5. Click center intersection (488, 468), leaving the default red-circle color selected.

Verification: Move 2; AI is thinking. Subsequent screenshot shows two matching covered stones and Your turn / Move 3. This is five actions including the catalog entry, four from game setup.

Classic follow-up:

1. Home.
2. Leave in unfinished-game dialog.
3. Classic · vs AI.
4. Show difficulty.
5. Click center intersection (488, 468).

Verification: URL `#classic-show`, Move 2, AI is thinking. No first-run guide appeared on this follow-up. Classic has Undo rather than the blind color picker. Local Blind/Classic buttons were observed, but those modes were not played.

### Imp Plan Blind Gomoku

1. Activate Practice Blind Gomoku.
2. Start match with Standard default.
3. Enter match in briefing (Place a stone; optional Skip entrance animation was visible but not needed).
4. Activate `Row 8, column 8, open` with Automatic cover selected.

Verification: the cell becomes veiled; Bot 1's turn; subsequent screenshot shows two matching covered stones and the player's next turn. Board zoom, cover options, Place by coordinates, How to play, and Return to lobby are present. No Classic-mode control was observed in this journey.

## Material screenshot inventory in tool transcript

The following stable screenshots were emitted; captions refer to the surrounding browser tool operation title:

1. **Inspecting Morris setup**: reference homepage, Wall Go hero with Play/Rules and 2–3 players.
2. **Reading Morris controls**: full reference Morris landing, player count and AI/local/invite arrangement.
3. **Checking the first Morris turn**: side-specific Pick a level modal, all three levels.
4. **Verifying a legal Morris placement**: reference board with a7 stone, phase/current-turn counters and controls.
5. **Starting Imp Plan Morris**: initial Imp Plan viewport, hero plus wardrobe/room form.
6. **Inspecting the Morris first turn**: Imp Plan lobby illustration, Start match, difficulty section near bottom.
7. **Checking Morris board affordances**: Imp Plan ready Morris board, Place a stone and visible points.
8. **Choosing a starter puzzle**: reference Loop Fence landing, objective, Daily/Random size matrices and 2–6-player friend label.
9. **Observing the ready puzzle board**: reference 5×5 Loop board, elapsed timer, marking instructions and all action controls.
10. **Returning to the Imp Plan catalog**: reference Thai Knight board after a5→c4, path and legal destination dots.
11. **Inspecting Blind Gomoku entry**: Imp Plan Loop board after first line, countdown and clue progress.
12. **Starting reference Blind Gomoku**: reference setup, 1–2-player label, Blind/Classic AI/local/invite choices.
13. **Inspecting the two practice boards**: reference Blind ready board, side/turn labels and color picker.
14. **Entering Knight practice**: reference Blind board after human and AI placements.
15. **Checking Blind Gomoku’s Imp Plan path**: Imp Plan Knight board at 2/25 with legal landing diamonds and timer.
16. **Capturing the contrasting Gomoku boards**: reference Classic ready board plus Imp Plan Blind board after human and AI placements.

Some screenshots requested immediately after a transition captured an animation frame from the prior view. Those were not used as standalone state verification; the current accessibility state and later stable screenshot were used instead.

## Limits

The audit confirms entry and first legal actions, not complete games, all rules, end states, AI difficulty, network reconnects, persistence, mobile ergonomics, or full rules fidelity. It supports targeted setup/copy/layout improvements and preserves working board interactions. It does not authorize copying reference source, assets, styling, or text.
