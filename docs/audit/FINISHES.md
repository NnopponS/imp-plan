# Playthrough and rule audit · 26 December 2026

The [earlier audit](PLAYABILITY-2026-12-26.md) used a ten-minute match limit to test recovery. This pass checks game-specific endings. The [per-game entries](PLAYABILITY-2026-12-26.md#season-1) link to all 64 individual rule sheets.

## How to read the results

- **41 games with bots** ran from setup to a finished host snapshot, then started a fresh match. The [replay](../../tests/bot-levels.test.ts) gives the host seat to the hard bot in a test fixture. Normal round clocks and fallback actions remain active. It checks finite scores, state changes, the published result, no global match timeout and a fresh rematch ID. Tower of Equations uses two seats for this check.
- **23 games without bots** reached their own finish in Chromium. The table below lists the browser scripts. Test clocks shorten study and transition delays. The Symmetrical Puzzle test constructs the fixture solution separately and places each piece using the live controls.
- Additional browser runs exercised multiplayer results, role privacy and scoring across all three seasons. Examples include a Color Link race and challenge, two complete Point Gomoku games, a ten-round Dice Poker match and the Tower of Equations workshop. Online tests use local signaling. This is automated coverage, with no claim of independent human solves, every possible outcome, physical phones or public peer connections.

| Season | Game | Browser check in [tests/e2e](../../tests/e2e) |
| --- | --- | --- |
| 1 | Cooperative Puzzle | coop-puzzle · complete generated frame |
| 1 | Fragments of Memory | fragments · all 24 questions |
| 1 | Word Tower | tower · two players clear a tower |
| 1 | Scale Game | scale · two seats submit the mineral solution |
| 1 | Montage | montage · solo and group sessions |
| 1 | Hexagon | puzzle-finishes · eight correct answers from two study boards |
| 1 | Prison Puzzle | prison-puzzle · restored window |
| 1 | Secret Chamber Unlock | chamber-unlock · assembled fragments and safe code |
| 2 | Equation Pyramid | pyramid · all eight puzzles |
| 2 | Knight’s Tour | knight-result · completed route and rematch |
| 2 | Hidden Well | hidden-well · Atlas Key recovered |
| 3 | Count the Cubes | arena-ten · five stacks counted |
| 3 | Count the Rectangles | puzzles · four grids and rematch |
| 3 | Memory Poker | memory-poker · four hands and final scores |
| 3 | Piece Puzzle | piece · shared silhouette filled |
| 3 | Spot the Difference | spot · all differences marked |
| 3 | Secret Code | code-lock · correct four-card code |
| 3 | Loop Fence Puzzle | fence · valid closed loop |
| 3 | Symmetrical Puzzle | puzzle-finishes · diagonal solution and rematch |
| 3 | Flags Around the World | flags · twelve correct selections |
| 3 | Exile Rectangle Counting | puzzles · both players complete three grids |
| 3 | Divine Test | puzzles · keyboard solution with fixed cell |
| 3 | Secret Vault | secret-vault · all three stages |

## Episode comparisons

Netflix [describes the tournament](https://www.netflix.com/tudum/articles/the-devils-plan-release-date-news). The detailed sources here are unofficial transcripts or secondary accounts. They support individual mechanics. All 64 tables remain fan interpretations. The checks below supplement the [existing source ledger](../RULE_VERIFICATION.md). Other rules remain partially verified.

| Evidence | Comparison with this build |
| --- | --- |
| [S1E1](https://www.springfieldspringfield.co.uk/view_episode_scripts.php?episode=s01e01&tv-show=the-devils-plan-2023), [E2](https://www.springfieldspringfield.co.uk/view_episode_scripts.php?episode=s01e02&tv-show=the-devils-plan-2023), [E3](https://www.springfieldspringfield.co.uk/view_episode_scripts.php?episode=s01e03&tv-show=the-devils-plan-2023) | Private roles, a cooperative assembly task and personal race rules carry over. Role scaling, puzzle generator and rule blocks are specific to Imp Plan. |
| [S1E4](https://www.springfieldspringfield.co.uk/view_episode_scripts.php?episode=s01e04&tv-show=the-devils-plan-2023), [E5](https://www.springfieldspringfield.co.uk/view_episode_scripts.php?episode=s01e05&tv-show=the-devils-plan-2023), [E6](https://www.springfieldspringfield.co.uk/view_episode_scripts.php?episode=s01e06&tv-show=the-devils-plan-2023) | Study then recall, hidden number deduction and themed letter assembly are shared. Question thresholds, clue transactions and a single English word board use house rules. |
| [S1E7](https://www.springfieldspringfield.co.uk/view_episode_scripts.php?episode=s01e07&tv-show=the-devils-plan-2023), [E8](https://www.springfieldspringfield.co.uk/view_episode_scripts.php?episode=s01e08&tv-show=the-devils-plan-2023) | Zoo, mineral weighing and territory tiles use original layouts. The browser scale supplies a reference weight and limits weighings. |
| [S1E9](https://www.springfieldspringfield.co.uk/view_episode_scripts.php?episode=s01e09&tv-show=the-devils-plan-2023) | Montage uses five group rounds. Solo practice deliberately slows the portraits and ends after one round. |
| [S1E10](https://www.springfieldspringfield.co.uk/view_episode_scripts.php?episode=s01e10&tv-show=the-devils-plan-2023), [E11](https://www.springfieldspringfield.co.uk/view_episode_scripts.php?episode=s01e11&tv-show=the-devils-plan-2023) | Blind Gomoku conceals stone ownership. Three in a Row uses an original flat board and a private ballot. |
| [S1E12, lines 585–680 and 1051–1085](https://www.springfieldspringfield.co.uk/view_episode_scripts.php?episode=s01e12&tv-show=the-devils-plan-2023) | Morris uses house draw rules. Hexagon uses eight private targets and no deduction for a miss. The announced Dice Poker decider was never played, so its mechanics here are original. |
| [S2E4 review](https://www.thereviewgeek.com/thedevilsplan-s2e4review/) and [auction analysis](https://note.com/yoshiki_o/n/nec9f81977f38?hl=en) | Time Auction offers an optional private hold timer. The short default uses eight sealed bids. |
| [S3E2 source assessment](../rules/S3-05.md) | The sixteen-card Memory Poker duel is optional. The default uses twenty cards and four scored hands. The subtitle link could not be rechecked during this pass. |
| [S3E14, lines 863–877 and 1405–1463](https://transcripts.foreverdreaming.org/viewtopic.php?p=385991) | Card Janggi supports both leader capture and reaching the rival home. Color Link retains the minimum path length including endpoints. This smaller edition places six complete pairs and checks challenges automatically. |

## Recheck

Run `npm test` for the host replays and rules. With Playwright Chromium installed, run `npx playwright test` for the full browser suite. The two additional puzzle completions can be isolated with `npx playwright test puzzle-finishes.spec.ts`. The three season walks in `lesson-reader.spec.ts` check that the final page explains scoring for every practice table.

For GitHub Pages, run `npm run build` followed by `node scripts/legacy-pages-redirects.mjs`. Serve the resulting dist directory under /imp-plan/. The direct game lives under /imp-plan/play/ with its own asset and offline scope. Original routes continue to forward to Cloudflare.

## Illustrated play guides

Every game has a three-picture guide in the practice lobby. During a match, select the title to show it again. This leaves the match running. The book still opens the full lesson.

Authors can edit [the OpenUI collection](../../src/play-guides.openui). Each Guide takes the game key and three Step components with an icon, English caption and Thai caption. Hold auctions and episode poker have distinct guides. Other languages show the pictures with the existing localized objective. Keep examples independent of hidden roles, hands and puzzle solutions. The Vite plugin compiles these local components with OpenUI Lang Core and checks the catalog before shipping. The browser uses just the resulting data and original SVGs. There is no model call.

Use npm with the project install script policy. On older npm releases set `OPENUI_TELEMETRY_DISABLED=1` before installing dependencies. Run `npm run build`, `npx vitest run tests/game-experience.test.ts` and `npx playwright test tests/e2e/visual-guide.spec.ts` after changing a guide.
