# Independent engine review

Reviewer: `/root/independent_qa`, who did not write the production fix or the author regressions.

Reviewed commit: `e2e99cfac4af43649d816cd6b9b8836fb2e755ad`.
Before commit: `dfe2c99c7f98fdbfbeb0646c6fbad4b46dfc7330`.

## Verdict

**ENG-MEMORY-001 independently reproduced before and verified after.** No blocking issue found in the two production edits. The change is restricted to the fan Memory Poker view projection and the engine passing the current projection time into it. It neither changes scoring nor enables the separately gated episode-style duel.

An independent three-seat room started at 10,000 ms. With no ticker call, all three ordinary connection snapshots contained 20 study faces at 34,999 ms. At the 35,000 ms deadline, the baseline still returned 20 faces to host and both guests. The fixed commit returned zero faces at 35,000, 35,001, and 100,000 ms while leaving the stored `study` phase and room revision unchanged. That demonstrates that concealment is based on the deadline rather than on eventual timer delivery. See `baseline-deadline-probe.json` and `deadline-probe.json`.

The reviewer separately advanced normal Host commands through all four fan rounds, checking that the allowed one-card peek is visible only to its owner, sealed picks are not disclosed to a waiting player, the selected five-card hands appear during reveal, the fresh round permits study again, the next study deadline also conceals faces before ticking, and the game reaches its normal finished state. No source-state mutation was used by these probes. The test reads state timestamps only to advance a controlled clock; player actions and observations use the Host command/snapshot interfaces.

## Commands and results

In the reviewed worktree:

```sh
npx vitest run tests/memory-poker.test.ts tests/engine.test.ts tests/fence.test.ts tests/new-games.test.ts tests/color-link.test.ts tests/host.test.ts docs/audit/evidence/independent/reviewer-probe.test.ts --reporter=verbose
```

Result: **7 files, 102 tests passed**. Full output: `engine-replay.log`.

In a separate detached baseline worktree, with an exact copy of the independent probe and its seat-data input:

```sh
npx vitest run docs/audit/evidence/independent/reviewer-probe.test.ts --reporter=verbose
```

Result: **2 expected failures, 1 pass**. Both failures showed study faces still visible at a study deadline; the 64-row seat probe passed. Full output: `baseline-replay.log`. These are deliberately demonstrated baseline failures, not unresolved failures in the fixed commit.

## Regression assessment

The author's deadline test exercises the real Host snapshot path, tests both host and guest, checks the exact deadline rather than only a later tick, and verifies that the stored phase has not advanced. It fails on the original implementation for the reported reason. This is a meaningful regression for the defect.

The additional pilot cases cover several distinct risks: Blind Gomoku row wrapping and all line directions, Morris capture protection/flying/draw limits, visible-state bot legality, private sixteen-seat puzzle state, and exact fractional auction/poker scoring. Board fixtures deliberately construct endgame positions; those cases are engine regressions, not player journeys. The seeded bot loops test three defined difficulty policies. They are not evidence for every possible seed or for every game's bot behavior.

## Seats and evidence limits

The reviewer exercised every one of the 64 catalog rows through real Host party configuration, joins, readiness, overflow rejection, and start, then created accountless practice and started it. The observed capacity and initial roster matched the submitted declaration file. Detailed results are in `host-seat-probe.json`.

Starting all supported seats is not proof that each receives meaningful input. The provided declaration file correctly distinguishes two-player fixtures from larger lobbies and documents the Gradation spectator limitation. The reviewer did not independently play every multiplayer roster to completion, verify live WebRTC or cross-network connectivity, or inspect private host memory as an adversarial browser owner. No public room was created.

Four catalog/rule-sheet maxima disagree with actual Host limits at the baseline (Fragments, Word Tower, Scale Game, Piece Puzzle). The exact Host behavior agrees with `docs/PLAYER_COUNTS.md`. These are stale metadata/documentation issues; this engine commit does not fix them. The declaration file's discovery of missing Crooked Cops count metadata is also accurate.

Rules certainty: this review verifies the repository's implemented fan rules and specified privacy boundary. It does not independently verify original episode footage or convert source leads into broadcast verification. Existing fan/adaptation status should be retained.

## Independent UI follow-up

The shared UI fixes subsequently passed five independent production browser journeys, including before/after evidence and a completed solo Knight tour. See `UI_REVIEW.md`. The engine and UI verdicts cover their stated scopes and do not replace the lead's final repository gates.
