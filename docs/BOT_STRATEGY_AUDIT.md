# Public-information bot audit — 29 November 2026

This change strengthens the existing fan games. It does not certify episode rules, replace original fan maps with unverified television geometry, or enable broadcast mode.

## Changes and concrete evidence

| Table | Previous weakness | Change | Executable regression |
| --- | --- | --- | --- |
| Nine Men’s Morris | Hard play scored a single move and could ignore the capture that follows an opponent’s mill. | Search complete turns through the real engine, including capture, placement, sliding, flying, immobility and the quiet-move draw. Public placement counts and already-repeated positions support the forecast. | A three-stone player must occupy point 16 to stop the opponent closing 15–16–17 and taking the third stone. The previous policy flew to 8 and lost; the new policy blocks every immediate winning reply. |
| Unknown | Hard play evaluated Echo from the face before Shift and did not consider the next player reaching the center. | Infer plausible combinations of the three fan laws from public observations. Simulate the actual Exile → Shift → Echo reducer, the available bonus roll, pushes and immediate enemy goals. | In the recorded fixture, pushing a rival from 30 to 23 lets it win at 24. The new policy keeps the rival away from the goal. Identical public views produce identical actions despite different hidden law deals. |
| Wall Go II | Hard play added a territory-influence heuristic without checking the next reply. Its terminal heuristic also ignored the largest-room tiebreak. | Evaluate actual partition/blocked results and the largest-room tiebreak. Check legal replies to the strongest candidate turns and veto forced losses while preserving territorial initiative. | A position reached through legal play has two alternative walls after the same movement. The previous wall permits an immediate winning opponent partition; the new wall prevents all such replies. |

The Unknown bot considers eight possible **combinations of three fan laws**. These are not the eight rules used by the television match.

## Work bounds and information boundaries

- Morris uses iterative deepening with a maximum of four completed turns and 8,000 generated positions. If the budget is reached, it keeps the last fully completed search. It does not use timing to decide moves. Its public projection includes placed-piece counts, the quiet-move counter, and positions already seen twice; it excludes unrelated hidden game data.
- Wall Go II checks at most sixteen candidate turns and every legal immediate reply to each. A duel seat has two square and two round pieces, for at most 160 encoded replies before occupied cells and walls remove options. This is a bounded tactical safeguard, not an exhaustive solver. Easy play retains its previous policy; normal play also benefits from correct terminal adjudication.
- Unknown receives only the player view and a separate policy seed. Unrevealed host selectors never enter the policy. Forecasts do not become observations. It enumerates at most eight law combinations, four initial directions, one optional bonus roll, and the next player’s immediate turn and possible bonus roll.

Measured Node execution in this workspace was typically tens of milliseconds per Morris or Wall Go II hard decision. The slowest Morris decision in the paired sample was 234 ms; the slowest Wall Go II decision in the initial sample was 146 ms. Unknown’s paired sample stayed at or below 2 ms per decision. These are observations on this machine, not mobile performance guarantees. Deterministic work limits are the portable bound.

## Verification

The full `npm test` run passed **698 tests across 114 files** after integration. This includes game and rule coverage for the 64-entry catalog. A new regression in `tests/bot-levels.test.ts` also runs a host-driven hard-bot replay for **all 41 AI-capable tables** and checks terminal states and finite scores. A documented, test-only roster inspection simulates the host’s normally human seat with its bot policy; this is not a new public room action. The replay acknowledges Big Small’s human-controlled reveal pages and uses Tower of Equations’ competitive party mode because its solo workshop intentionally has no AI.

Whole hard matches additionally check that Unknown retains one cube per occupied cell and all six distinct physical faces across all eight law combinations at two, six and twelve seats, and that Wall Go II preserves all 49 map cells, unique piece positions and unique walls at both two and three seats. This is local engine/host verification; it is not a live PeerJS WAN test.

Paired comparisons against the preceding `d8a5e769` hard policies used the same scenario twice with seat assignments reversed:

| Table | New wins | Previous wins | Draws | Scope |
| --- | ---: | ---: | ---: | --- |
| Morris | 16 | 0 | 0 | Eight starting placements, both seat assignments |
| Unknown | 11 | 5 | 0 | Eight board seeds covering all eight law combinations, both seat assignments |
| Wall Go II | 9 | 7 | 0 | Eight policy seeds, both seat assignments |
| Wall Go II holdout | 8 | 8 | 0 | Eight additional policy seeds, both seat assignments |

These small deterministic samples demonstrate the tested behaviors and check for obvious regressions. They are not Elo ratings or evidence that a bot is unbeatable. In particular, Wall Go II has a demonstrated tactical fix and a near-even aggregate result against its previous policy.

Reproduce the paired samples with:

```sh
node_modules/.bin/vite-node scripts/benchmark-strategic-bots.ts all 0 8
node_modules/.bin/vite-node scripts/benchmark-strategic-bots.ts wallGo2 8 8
```

The script reads the three baseline modules from Git, uses temporary local files, and removes them after the comparison. It changes no game files or repository history.

## Source check and remaining rule gaps

The [direct iMBC interview with participant Park Sang-yeon](https://enews.imbc.com/News/RetrieveNewsInfo/462631), checked on 29 November 2026, confirms that the television Unknown match involved eight rules and clues beyond the top face. It does not supply a complete board layout or interaction-priority specification. [Netflix’s official Season 2 guide](https://www.netflix.com/tudum/articles/the-devils-plan-death-room-release-date-news), checked the same day, describes the season’s overall main/prison match structure and Pieces; it is not a complete rulebook for these tables.

The original 7 × 7 Unknown map, three-law system, timing and scoring therefore remain expressly identified as fan rules in `docs/rules/S2-03.md`. The existing source gaps for Morris end conditions and Wall Go II’s exact episode apparatus remain. The present changes make the implemented rules more coherently played by bots; they do not fill missing broadcast evidence.
