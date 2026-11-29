# Inspected unit-rule coverage for all 64 catalog IDs

This evidence supplement maps **64 individual catalog IDs** to assertions in the completed release unit suite: **112 files, 684 tests passed**, with no reported failures or skips. It does **not** upgrade the player-journey audit to 64 fully audited games. Full mode/seat/network coverage remains limited exactly as recorded in the main matrix.

The machine-readable record is [RULE_COVERAGE.json](RULE_COVERAGE.json). Every row contains legal actions, rejected actions, native scoring/terminal behavior, tie/timeout, privacy, bots/counts and limitations. Exact source case names, per-file pass counts and SHA-256 hashes are included. The existing [release unit log](../release/unit.log) supplies execution evidence.

## How the evidence was reviewed

S1 test bodies were inspected by the first-player reviewer after their production-control sweep. The non-author QA reviewer inspected S2/S3 bodies and consolidated the mapping. This was read-only work while the lead ran serial browser acceptance tests; no extra test or browser process ran for this supplement. The review checked actual assertions instead of classifying coverage from titles.

Inspected source commit: `9ee18a5a5e2993cc92428bad2f3b55a0fce505eb`. Product and mapped unit sources match the unit execution base `aba36e6fae35bed75d1b70be953507b0935c8e78`. The evidence log records `npm test`, start 2026-11-29 09:42:55 Asia/Bangkok (02:42:55 UTC), duration 30.92 seconds. Every mapped unit file appears green in that log.

## Shared checks are deliberately narrow

- **HOST_LIMITS:** all 64 default party titles are configured through actual in-memory Host, filled to the maximum roster, tested for insufficient/overflow starts, and started with the declared active fixture size. This is not full participation or native completion at every count.
- **HOST_CAP:** all 64 default practice titles reach the optional 103-second match cap without a winner, clear legal actions, and start the next game with a fresh clock. This does not stand in for native scoring or native deadlines.
- **BOT_OPENINGS:** each AI-enabled title gets legal deterministic opening checks through its actual action adapter at three labels. Virus ignores the level parameter; Piggy Bank and Either/Or receive internal reducer state in this case. Opening legality does not prove full fair bot play at every difficulty/count.

## Material limits retained in the rows

- Piece’s full 1–16 native solve fixtures bypass the actual Host party maximum of four. The metadata correction follows Host, and the mapping keeps the layers separate.
- Gradation’s sixteen-seat Host match finishes on timed defaults. Rotating allocator pairs in five/six rounds are not proof that all sixteen participants act.
- Bagh’s case named “both bot styles” varies seat order, not difficulty. Tower of Equations’ case named “honest shared result” asserts a unique winner, not an exact final draw.
- Some cases titled “host” call engine helpers. Their names do not establish connection privacy or reachable Host state.
- Several public-board families lack a dedicated invalid-action or exact tie assertion; those gaps remain “not tested by this suite.” Human-only puzzles have no bot-difficulty requirement.
- Internal solution witnesses and modified board/deck/score fixtures are identified. They are valid rule regressions, but do not measure a human’s ability to discover a solution.
- Successful property tests without an explicit seed do not record the generated seed in the standard log. Finite generated coverage is not exhaustive.
- No episode or broadcast accuracy is certified by these test names. No live online or cross-network room is validated.

## Catalog lookup

The source files below are the game-specific body evidence; the shared Host and bot checks are defined above. The JSON is the authoritative category-by-category mapping.

| ID | Game | Catalog seats | Game-specific unit files |
|---|---|---|---|
| S1-01 | The Virus Game | 6–16 party; practice with five bots | `virus-game-room.test.ts`, `virus-game.test.ts` |
| S1-02 | Cooperative Puzzle | 1–16 | `coop-puzzle.test.ts` |
| S1-03 | Rules Race | 3–12 | `rules-race-room.test.ts`, `rules-race.test.ts` |
| S1-04 | Fragments of Memory | 1 solo · 2–8 party | `fragments.test.ts` |
| S1-05 | Secret Number | 3–16 | `season-expansion.test.ts` |
| S1-06 | Word Tower | 1 solo · 2–8 party | `tower.test.ts` |
| S1-07 | Zoo | 3–10 players • solo with two bots | `zoo-room.test.ts`, `zoo.test.ts` |
| S1-08 | Scale Game | 1 solo · 2–6 party | `scale.test.ts` |
| S1-09 | Laying Grass | 2–12 | `grass.test.ts` |
| S1-10 | Montage | 2–16 (solo practice) | `montage-room.test.ts`, `montage.test.ts` |
| S1-11 | Equation High-Low | 2–8 (bot practice) | `equation-high-low-room.test.ts`, `equation-high-low.test.ts` |
| S1-12 | Four-Player Three in a Row | 3–4 | `three-row-room.test.ts`, `three-row.test.ts` |
| S1-13 | Blind Gomoku | Duel (1–2 with bot) | `blind-covers.test.ts`, `engine.test.ts`, `hot-seat.test.ts` |
| S1-14 | Nine Men's Morris | Duel | `engine.test.ts`, `hot-seat.test.ts` |
| S1-15 | Hexagon | 1–16 | `puzzles.test.ts` |
| S1-16 | Dice Poker | 2–8 | `dice-poker-room.test.ts`, `dice-poker.test.ts` |
| S1-17 | Prison Puzzle | 1–16 | `prison-puzzle-room.test.ts`, `prison-puzzle.test.ts` |
| S1-18 | Piece / Secret Chamber Unlock | 1–16 | `chamber-unlock-room.test.ts`, `chamber-unlock.test.ts` |
| S2-01 | Crooked Cops / Corrupt Police | 6–16 party; practice with five bots | `crooked-cops-room.test.ts`, `crooked-cops.test.ts` |
| S2-02 | Remove One | 3–16 | `new-games.test.ts` |
| S2-03 | Unknown | 2–12 seats; solo with a bot | `unknown.test.ts` |
| S2-04 | Time Auction | 2–16 | `engine.test.ts`, `time-hold-room.test.ts`, `time-hold.test.ts` |
| S2-05 | Halloween Monster | 3–16 | `halloween-monster-room.test.ts`, `halloween-monster.test.ts` |
| S2-06 | Sniper Hold'em | 2–8 | `sniper-holdem-room.test.ts`, `sniper-holdem.test.ts` |
| S2-07 | Treasure Island | 1 solo · 2–16 party | `treasure-island.test.ts` |
| S2-08 | Triple Dice | 2–8 | `triple-dice-room.test.ts`, `triple-dice.test.ts` |
| S2-09 | Balance Mancala | 2–8 | `next-games.test.ts` |
| S2-10 | Wall Go | Duel | `wall-go-room.test.ts`, `wall-go.test.ts` |
| S2-11 | Doubt and Bet | 2–10 | `doubt-bet-room.test.ts`, `doubt-bet.test.ts` |
| S2-12 | Equation Pyramid | 1–16 | `pyramid.test.ts` |
| S2-13 | Big Small | 2 | `big-small-room.test.ts`, `big-small.test.ts` |
| S2-14 | Bagh Chal | Duel | `season-expansion.test.ts` |
| S2-15 | Question and Truth | 2 | `question-truth-room.test.ts`, `question-truth.test.ts` |
| S2-16 | Knight's Tour | 1–16 | `engine.test.ts`, `new-games.test.ts`, `player-results.test.tsx` |
| S2-17 | Hidden Well / Secret Key Challenge | 1–16 | `hidden-well-room.test.ts`, `hidden-well.test.ts` |
| S3-01 | Either Or | 4–16 | `either-or-room.test.ts`, `either-or.test.ts` |
| S3-02 | Count the Cubes | 1–16 | `next-games.test.ts` |
| S3-03 | Count the Rectangles | 1–16 | `puzzles.test.ts` |
| S3-04 | Lay the Grass | 2–16 | `grass.test.ts` |
| S3-05 | Memory Poker | 1–16 | `memory-duel-room.test.ts`, `memory-duel.test.ts`, `memory-poker.test.ts` |
| S3-06 | Mystery Stock Market | 2–16 | `mystery-market-room.test.ts`, `mystery-market.test.ts` |
| S3-07 | Gem Black Market | 3–9 | `gem-market-room.test.ts`, `gem-market.test.ts` |
| S3-08 | Auction Bingo | 2–16 | `auction-bingo-room.test.ts`, `auction-bingo.test.ts` |
| S3-09 | Hidden Word | 3–16 | `hidden-word-room.test.ts`, `hidden-word.test.ts` |
| S3-10 | Hit, Stay | 2–8 | `hit-stay-room.test.ts`, `hit-stay.test.ts` |
| S3-11 | Heavy 13 | 2–7 | `heavy-13-room.test.ts`, `heavy-13.test.ts` |
| S3-12 | Sigil Deduction | 3–16 | `sigil-deduction-room.test.ts`, `sigil-deduction.test.ts` |
| S3-13 | Piggy Bank | 3–8 | `piggy-bank-room.test.ts`, `piggy-bank.test.ts` |
| S3-14 | Wall Go II | 2–3 | `wall-go2-room.test.ts`, `wall-go2.test.ts` |
| S3-15 | Tower of Equations | Solo workshop; 2–8 party seats | `equation-tower-room.test.ts`, `equation-tower.test.ts` |
| S3-16 | Gradation | Duel | `gradation-room.test.ts`, `gradation.test.ts` |
| S3-17 | Piece Puzzle | 1 solo · 2–4 party | `piece.test.ts` |
| S3-18 | Spot the Difference | 1–16 | `spot.test.ts` |
| S3-19 | Secret Code | 1–16 | `code-lock.test.ts` |
| S3-20 | Loop Fence Puzzle | 1–16 | `fence.test.ts` |
| S3-21 | Symmetrical Puzzle | 1–16 | `symmetry-room.test.ts`, `symmetry.test.ts` |
| S3-22 | Flags Around the World | 1–16 | `flags-room.test.ts`, `flags.test.ts` |
| S3-23 | Exile Rectangle Counting | 1–16 | `puzzles.test.ts` |
| S3-24 | Trial of God / Divine Test | 1–16 | `puzzles.test.ts` |
| S3-25 | Secret Vault | 1–16 | `secret-vault-room.test.ts`, `secret-vault.test.ts` |
| S3-26 | Point Gomoku | Duel | `engine.test.ts` |
| S3-27 | Card Janggi | 2 players • solo with a bot | `card-janggi-room.test.ts`, `card-janggi.test.ts` |
| S3-28 | Color Link | Duel | `color-link-room.test.ts`, `color-link.test.ts` |
| S3-29 | Equation Traffic Light / Equation Lights | Duel | `equations.test.ts` |

## Result

**64 rows mapped; 99 referenced executed files verified against the completed log.** No newly proven product/rule contradiction was found in this supplement. This is evidence-only work; product fixes and independent before/after player replay are documented separately in ENGINE_REVIEW.md, UI_REVIEW.md and METADATA_REVIEW.md.
