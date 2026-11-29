# Season 3 production control evidence

## Scope and result

All 29 Season 3 catalog IDs have a final passed JSON record. This is a source-assisted automated control sweep against the production `dist` output, not a first-time-player claim. The source worktree starts at `dfe2c99`; its `dist` is a symlink to the parent checkout’s production build. No production source was changed by this adapter task.

Each journey starts at the homepage, searches the catalog, opens accountless local Practice, applies a ten-minute match cap, opens the briefing, enters the game, and advances the count-in. It checks document overflow at 320×568, 568×320, 768×1024, and 1440×900; enters Board Focus with Enter; exits it with Escape; performs the game-specific action below; observes a terminal record after the accelerated cap; rematches; and leaves with focus returned to the originating catalog button.

Final evidence: 29 passed records; 116 viewport overflow checks; zero page errors in the final records. External network requests were blocked, and no account or public room was used. Seed 20261129 and a controlled clock make this a single deterministic default-practice configuration. Full strategic wins, all rules, all alternate modes, all seeds, and real-time timing accuracy are not established by this sweep. An adapter reports “Not tested” where it did not verify next-phase or disallowed-action behavior.

## Attempts and corrections

Initial batches: S3-01–10 had 8 passes and 2 failures; S3-11–20 had 10 passes; S3-21–29 had 7 passes and 2 failures. A serial rerun of S3-01, S3-05, and S3-23 passed 3/3. A final S3-27 rerun passed 1/1. No catalog ID was skipped. Final per-ID JSON files contain the successful rerun evidence; original failure traces remain in the corresponding test-result directories.

- S3-01 Either Or: the adapter expected a temporary “Sealed” receipt after the UI had already advanced to the cube challenge. The final assertion verifies the stable committed next phase. This was a test expectation correction.
- S3-05 Memory Poker: the adapter expected a temporary “Hand locked” receipt after the revealed hands were already visible. The final assertion verifies the hand reveal. This was a test expectation correction.
- S3-23 Exile Rectangle Counting: the initial run timed out pressing Enter on Board Focus before the adapter ran. There was no page error; all four layout measurements had passed. A serial repeat passed the entire journey without a code or harness change. The cause remains unclassified; this is retained as a non-reproduced automation limitation, not a confirmed product defect.
- S3-27 Card Janggi: the initial adapter expected phase `play`; the rendered phase is `move`. The corrected adapter also makes an actual legal move and verifies that Player appears in move history. This was a test expectation correction.

Original failures: `test-results-audit/` (S3-01 and S3-05), `test-results-audit-s3c/` (S3-23 and S3-27). Successful rechecks: `test-results-audit-s3-recheck/` and `test-results-audit-s3-janggi/`.

## Per-ID committed actions

| ID | Game | Accepted action and visible confirmation | Next phase | Disallowed action |
|---|---|---|---|---|
| S3-01 | Either Or | Selected Bonus and sealed the decision; the cube challenge confirms the decision was committed. | The cube challenge follows the decision. | Seal choice is disabled before choosing a contract. |
| S3-02 | Count the Cubes | Counted 16 occupied cells across the visible layers and submitted; score is 1 correct. | Stack 2 is visible. | Lock answer is disabled with an empty count. |
| S3-03 | Count the Rectangles | Submitted 2, counted from the visible 4×5 numbered grid; score is 1 correct. | Grid 2 is visible after the accepted answer. | Lock answer is disabled while the count is empty. |
| S3-04 | Lay the Grass | Opened the draft, chose a legal adjacent anchor and committed Place tile; the player owns more plots. | The draft phase was reached from Ready to draft. | Not tested by this first-action adapter. |
| S3-05 | Memory Poker | Selected five face-down positions and locked the hand; revealed hands are visible. | Study advanced to selection, then the first hand reveal. | Lock hand is disabled before five cards are selected. |
| S3-06 | Mystery Stock Market | Bought one A and sealed the ticket; the clearing review shows one A owned. | Trade advanced to review. | Sell one A is disabled before owning any A shares. |
| S3-07 | Gem Black Market | Sealed a zero-Piece auction bid through the bid controls. | Auction advanced to briefing with Ready to exchange available. | Not tested by this first-action adapter. |
| S3-08 | Auction Bingo | Chose Triangle and sealed the shape. | The sealed shape advances to the coin bidding phase. | Seal shape is disabled before selection; Seal bid is disabled before selecting a coin. |
| S3-09 | Hidden Word | Selected the visible envelope noun FILE 01 conservatory; transition to the clue phase confirms the selection was committed. | Envelope choice advanced to clue phase. | Not tested by this first-action adapter. |
| S3-10 | Hit, Stay | Committed Stay; the settled hand and both revealed hands are visible. | Turn advanced to hand review. | Not tested by this first-action adapter. |
| S3-11 | Heavy 13 | Locked Number 6 with Rainbow and legally placed on Green. | Round 2 is visible after placements. | Lock pair privately is disabled before number and color selection. |
| S3-12 | Sigil Deduction | Selected the first covered folio and sealed research; a private observation is displayed. | Research advanced to nomination. | Seal research is disabled before a folio selection. |
| S3-13 | Piggy Bank | Added one black coin, selected Bot 1’s bank and committed the pass. | Deposit advanced to the recipient claim phase. | Pass bank is disabled before adding a coin and choosing a recipient. |
| S3-14 | Wall Go II | Drafted a square stone at visible available tile A1; it is now labeled Player square. | Not tested by this first-action adapter. | Not tested by this first-action adapter. |
| S3-15 | Tower of Equations | Lifted the visible top block from stand A and committed it to another stand; the move counter is 1. | Not tested by this first-action adapter. | Flip bundle is disabled for a single lifted block. |
| S3-16 | Gradation | Filled the seven-gate tray in ascending order and sealed it; the first gate is revealed. | Arrangement advanced to gate reveal. | Seal my tray is disabled while allocations are incomplete. |
| S3-17 | Piece Puzzle | Placed the first piece using a fit calculated only from the visible silhouette and tray; Piece 1 is on board. | Not tested by this first-action adapter. | Not tested by this first-action adapter. |
| S3-18 | Spot the Difference | Compared the visible Original/Variation descriptions and marked A1; the result confirms a correct mark. | Not tested by this first-action adapter. | The found region’s button is disabled, preventing a duplicate mark. |
| S3-19 | Secret Code | Placed four distinct Teal cards and committed the guess; attempt feedback and Your attempts are visible. | Not tested by this first-action adapter. | Lock answer is disabled until all four slots are populated. |
| S3-20 | Loop Fence Puzzle | Marked the first horizontal edge; its accessible name and drawn line both confirm acceptance. This does not claim the edge is part of the solution. | Not tested by this first-action adapter. | Not tested by this first-action adapter. |
| S3-21 | Symmetrical Puzzle | Placed Moth at an enabled legal anchor; the placed-piece count is 1. | Not tested by this first-action adapter. | Not tested by this first-action adapter. |
| S3-22 | Flags Around the World | Recalled a flag visible during study and sealed the selected answer; final scores award 1 point. | Study advanced to recall and then results. | Seal answer is disabled with no chosen flag. |
| S3-23 | Exile Rectangle Counting | Submitted 36, counted from the visible 6×8 numbered grid; score is 1 correct. | Grid 2 is visible after the accepted answer. | Lock answer is disabled while the count is empty. |
| S3-24 | Trial of God / Divine Test | Placed the visible tile ◇, value 1 in an empty cell; its cell label now identifies that tile. | Not tested by this first-action adapter. | Not tested by this first-action adapter. |
| S3-25 | Secret Vault | Inspected Lantern; the object is marked inspected and reveals its engraved digit. | Not tested by this first-action adapter. | Unlock cabinet is disabled with no code. |
| S3-26 | Point Gomoku | Placed a stone at row 1, column 2; the intersection now belongs to Player. | Not tested by this first-action adapter. | Not tested by this first-action adapter. |
| S3-27 | Card Janggi | Sealed a complete animal-card order and made a marked legal move; history records Player. | Private layout advanced to board play. | Seal card order is disabled with an incomplete order. |
| S3-28 | Color Link | Committed pair A at A1/B1; both cells identify the placed pair endpoints. | Not tested by this first-action adapter. | Place pair A is disabled before choosing two endpoints. |
| S3-29 | Equation Traffic Light / Equation Lights | Locked the valid equation 12+13=25; the guess input is enabled. | Secret setting advanced to guessing. | The invalid equation 12+13=26 keeps Lock equation disabled. |

## Evidence files

Each `S3-xx.json` contains captured UI events, setup text, briefing objective, viewport metrics, game-specific assertions, post-action text, terminal text, rematch confirmation, exit confirmation, and page errors. Each final record links its `S3-xx-action.png`; selected pilot IDs also have setup screenshots. Failure PNGs and traces are retained separately and must not be mistaken for final pass screenshots.

Action screenshot S3-27 was visually reviewed at 320×568: the board and “Bot 1 to move” state are visible after the committed Player move. Automated DOM assertions verify the move history beyond that viewport. The remaining screenshots are captured evidence, not a claim of manual visual inspection of every file.

Public reference journeys and their observed limitations are documented separately at [public reference log](../public/reference-audit.md). They were completed before source inspection.

## Production asset fingerprints at wrap-up

These hashes identify the available production output at wrap-up; they are not a claim of an independently rebuilt binary.

| Asset | SHA-256 |
|---|---|
| `dist/assets/auction-bingo-ui-BzM9aNyD.css` | `8fb870c84ee90a12954ac700bbf9e4a251d2f540e85dba74d305391aef723a11` |
| `dist/assets/auction-bingo-ui-CZuMycRl.js` | `01a9298a92c1c9a2b977c36b8e6e0edce6dbdf166094f393bbb3fdc4db599299` |
| `dist/assets/bundler-CVuJgYl7.js` | `34d964d22c4fab6f8104b74de61ba3155ea9334cb3221b031f2d0a65f95bc040` |
| `dist/assets/card-janggi-ui-Co9bAwyF.js` | `4f896ae1cd6a6677b8a5f5dbe8e19f2676bad76f20d455997314bef1315d5f63` |
| `dist/assets/chamber-unlock-ui-qmQRBJSW.js` | `1bcf00f71bc8c0e7efcdeca6d23582d423454f6866cce7257994158f1bb71075` |
| `dist/assets/code-lock-ui-C0TFvHKm.css` | `9680d79292fac0fa95dc93b86b880b1235dfb3206762b0eb88766a98bb84aa04` |
| `dist/assets/code-lock-ui-Ol4muAXZ.js` | `6291cea8966385c430cb0333aca03aac778a1b96ed947631ef58778acef6b704` |
| `dist/assets/color-link-ui-C0T2jRnJ.js` | `1c134514aae850a0134eb68457b86304ace42c1bc79443a739abe09c49a8892b` |
| `dist/assets/color-link-ui-CPEwObgw.css` | `f65159f79a983420bb062cc7cb994d49abe3c873c7467f3824915ae3e9e976e5` |
| `dist/assets/coop-puzzle-ui-D4qU58Zq.css` | `2a09801339df4e115f137cc24200952a30ee8dc42fd681ffc78ddee82167cf3b` |
| `dist/assets/coop-puzzle-ui-DYY6ylwO.js` | `62832134aa7f4f9093b135fe2411a3b0bf69944ae9efb10e43f43889651b6842` |
| `dist/assets/crooked-cops-ui-CqRpcaNE.js` | `04c84138e2370d28e9ca7996b2f2f9a57493633087121bbfe3ae3b80e944cc26` |
| `dist/assets/crooked-cops-ui-DT4T52QY.css` | `25f341aedc743f6a2e7830fbfb611eb87127806c83670cdf2f5aa0078efaecd8` |
| `dist/assets/dice-poker-ui-DOQxFaX9.js` | `4abe85a11cabd4b47bc708325bd50b5045a41661264e01708ae55a91890160c7` |
| `dist/assets/divine-ui-DKacATiZ.js` | `ec253f990249c8e5066f48a67d882f031518c8746c9773368711177f6bb756e0` |
| `dist/assets/divine-ui-xo6Ymm5W.css` | `d54bd6cd07ccb8bc3323a40c84af523aaf1c13a8691268f2c5d186544974c7db` |
| `dist/assets/doubt-bet-ui-YEpjVnGX.js` | `384e31596a9eb6c606110db7015fd4ae84c25c6e2ad9448ea396e6697774badc` |
| `dist/assets/either-or-ui-B_qv3y3W.css` | `3f8e54a208b377101e091ae9d5b5c2e4546917633c982e789490d117efa0cbd6` |
| `dist/assets/either-or-ui-CxhnwvJi.js` | `6636eab73ecc8277345674c646ae481a44e3b23a1ab4df87469f78ae7a9df6e2` |
| `dist/assets/equation-high-low-ui-4fi81dLK.js` | `88658e98768a703fbc7ad538809e367899c55ee8d3179943173cef3160407c3b` |
| `dist/assets/equation-high-low-ui-CafWMbwK.css` | `b8b883392ab0f8dc2531d96c22f6905f6b6b7b764b34ecc1db9ab06c6446f0a3` |
| `dist/assets/equation-tower-ui-DkZNFZYq.js` | `2049b95da953db20012491275727c00883b96eb63ac4938bfbae3de593099db8` |
| `dist/assets/equations-ui-D0IlwoMX.css` | `8191248900a7531404e7b4886d4c1f2554c17eb5ed6e89dcc29d693a138972cc` |
| `dist/assets/equations-ui-V6aoWsNo.js` | `7c1d9f464837e77c26749edef391bd5918d8ee47cd2f1e906dec6d2762bc5f6d` |
| `dist/assets/fence-ui-C-E4AQ09.js` | `89087333ed159866db4c439e50e06c8396e25832d381ccdbe27569508d3b5736` |
| `dist/assets/fence-ui-DtWXNuOo.css` | `bb2b9e3b48d12ae568edddda7e3309e687e69d8cdddc322836c70bf2671a6da4` |
| `dist/assets/flags-ui-_1cTHF83.css` | `6a85b7728fae76549658e4076738ab29414bc438244974c04118148541147a60` |
| `dist/assets/flags-ui-vrojO1lk.js` | `af892579e330ae75a2f8e2d7e6e77e5ba6f564ad78adc9eaccfde2ecfe56571c` |
| `dist/assets/fragments-ui-BAF08fpW.js` | `4e757f6ddfe6f8bca7ccfce13d9bd93cd76fa196717986dad1a16fb4b6b1f1da` |
| `dist/assets/fragments-ui-Cup7eOtv.css` | `6446e281cda1a63e1ce2eff9713771f9531dd2a9d0495b3d7c7eaa2658aa3266` |
| `dist/assets/gem-market-ui-CGNhRNyO.js` | `011e703b6618cbf86e7b43cac1153e9b924e1cefa77330e8664a886234d31116` |
| `dist/assets/grass-ui-DNdR-8uQ.css` | `6f6ee8b360a51e4ab9d9a74da437966127ce4fc372255b0515d6cc8f2b1009e8` |
| `dist/assets/grass-ui-HbrPeIAH.js` | `f2a868670616397e9e63556f6ba747f56d51beb2735512e0ec1882322684fcdf` |
| `dist/assets/halloween-monster-ui-fpa4zYaX.css` | `e9fe296764401d7c0c8c43e7b8ea48d36b2722feac3ea627ac6de967470ca967` |
| `dist/assets/halloween-monster-ui-pHyCt3o2.js` | `4b31e438fa9cc0a82ed773ffb65ee861023f3892aa2ac465a0be73ec059b35e9` |
| `dist/assets/heavy-13-ui-4iLpJgM1.js` | `cdcd3c1549f5261a4b1aac86f2fc1a1400f818a026f2026a8665a43fe35b1a80` |
| `dist/assets/heavy-13-ui-BYr1SEkI.css` | `4d5f799804e57c5288dc7b6534d3028904b435f3644510d5d7dae38a2af37d4f` |
| `dist/assets/hidden-well-ui-15XG1O1M.css` | `7b38699b368417bd34f812376db78401bc503d5252e2debb2d81b9f25bb133f0` |
| `dist/assets/hidden-well-ui-BKNVnu58.js` | `df627404e4dfe5e61143184f053e39f27dd9dcbab02a742c9d5bd208aab1c959` |
| `dist/assets/hidden-word-ui-CFdxcvAi.css` | `5f64c3a8234292aa6752fee5e1a9ffbab98e36d2d02ad54b8e4ae31e8081537d` |
| `dist/assets/hidden-word-ui-CNlWUFNL.js` | `0d09d59dbb2c1f6a7cdbba3390b4eb71ec23ac9db47d87e101c89ca709bc7e8d` |
| `dist/assets/hit-stay-ui-DC8s4Ci-.js` | `a9d05248615344297edaf37bc264facc3c2fc35cd8fef8545ae425f4228e4ca1` |
| `dist/assets/hot-seat-ui-B8hQ3SaG.js` | `498be767e149f80f59f98e08664e17467d13063ec1c40a67d8d353ed5d616061` |
| `dist/assets/hot-seat-ui-DhWXtw8s.css` | `fc56fb02ff7b8e5e67e31295b6e88c1a74d01370b336b153272972dc93dfb7ad` |
| `dist/assets/instrument-picker-Bj70v-Ak.js` | `efbbbddafe0be5f5a5451bee914cdd506b96ddd51c3180f5e2bc8f3e164c6642` |
| `dist/assets/main-B2FvtFR_.css` | `5d24b6317ec37def848a47a21d37e8547993f129ba0def10b5902ae3003ebca0` |
| `dist/assets/main-DKAGjQ9s.js` | `abfdc94722065e111aff465c220a257ec70cebb1d97ae9411435d9065f8c7466` |
| `dist/assets/mancala-ui-BQB2JTYW.js` | `3a0c3378fa5c87b67e13fba5040fa250b962d1bd9a03727ff4489d07554202a1` |
| `dist/assets/mancala-ui-DwGcZuzF.css` | `82cebd9fc3b3831e8f6e5a69a3301f82621806e31aedc5ee578426cd9be8bda6` |
| `dist/assets/morris-ui-C8FqYS-N.js` | `127fceef131745848f5a5a48545e62814cf5571d1bc65d7f945f5fbf8230aa46` |
| `dist/assets/morris-ui-DCpwZ3Bi.css` | `40b3b36019e0dd456e6aa143c599319b83afd34f6a94b73db1650530a53d6891` |
| `dist/assets/mystery-market-ui-CkUWH0NY.js` | `ae9a3a3ed499762f5b40abc4954bedc822fb5af0fa6e2ef94a661a6fb929ae84` |
| `dist/assets/mystery-market-ui-x53uCDar.css` | `0df1355f606a8ca6d190019d6697461f872bb7a2356fb2876d548c03468edf63` |
| `dist/assets/pact-tokens-85R5uV2t.css` | `2267f6db2cff3d1e2d06d85bbfe621c935bb4abbdb2b6bbd95835ffc4f562354` |
| `dist/assets/pact-tokens-D9KVORmJ.js` | `6caf5fae798f3ba6d7a5dd83eef0cd70375927be321c731519f4090fb15d89f6` |
| `dist/assets/piece-ui-BBOsna4p.css` | `2b6b9b8f7312f3f053a01c12fc721a48f46923670f2851b3d04ed4230b154862` |
| `dist/assets/piece-ui-DVDFyQa2.js` | `713bf1ae797afe6f73845557a68e09a1e6d1121c923afeb82ab8ac1922c82803` |
| `dist/assets/piggy-bank-ui-DRFRBbi1.css` | `d024a95ea14537feaea2cbd85eab8a55d48dc6c06a720f0abe48f0cd9f141ede` |
| `dist/assets/piggy-bank-ui-DfR-4kzC.js` | `0c4ac55fc31e313cf4a9505497d1f22c15b1236775adcbe0617ed8b4ae37e455` |
| `dist/assets/prison-puzzle-ui-BMa8R2gS.css` | `4bd1f35cec82336b9981d2779e1090b1c06a33890e41961d1102b9aadc78cf66` |
| `dist/assets/prison-puzzle-ui-Cfl63Sxd.js` | `898030b5393bc12f13bb320bf47e51c0e7260ea27c7c95daf1634ab0bf1baf26` |
| `dist/assets/puzzle-instruments-2yW5-ZuM.js` | `f6bbd01119b911b77e4945ab6ebda1b873567a132c00606a0769fa22d574b6fb` |
| `dist/assets/puzzle-instruments-CcPZn8vj.css` | `d5154ebdca98b956399f82570cba27223f16e54a830e1627a7eed94acea251ed` |
| `dist/assets/puzzle-ui-Bfb6BH34.js` | `5beb9b61cf3ec6d553bbfdf8275b25003e187a57b8fe2720810652f09d2d2a80` |
| `dist/assets/pyramid-ui-0kZz2img.css` | `a2c12171a382e9d9c8a3c5fb450de371e7bd5d8f15021abf8577fcf706615f1b` |
| `dist/assets/pyramid-ui-DmjiXnid.js` | `9bf718b2a8e0f836a75924bcab3780d30144119fef1efb37d7b465e3d3780b17` |
| `dist/assets/real-table-preview-CJDBr-WE.js` | `655ef207fe3fa222a4163933f44713ee748a732265a6ffef4654a8ca506221f4` |
| `dist/assets/rules-race-ui-E4v8I7FE.js` | `7b85d9b0f415126e95edd5b21521a2b29cc54dd7bb4b1b24388d1c329d9b296d` |
| `dist/assets/scale-ui-BUo7CSah.css` | `a9581f6640ac026623a491faff2e869493ba1be6053dd7701dffc6d796ebe8b3` |
| `dist/assets/scale-ui-O1oObrch.js` | `c726a5d14ab57d62a04a6d0336d2cb146ed43ab721f048a235dc7a5d6dab8944` |
| `dist/assets/season-expansion-ui-BYv89Lvg.css` | `1d8d6018a7a80dd62da5b30cc4533d6f533f37d29debd1a38f484636a18beefe` |
| `dist/assets/season-expansion-ui-BjW3wIIs.js` | `8a959c46b51764b327b991337d870ea2e1ca5ef5f58a24ba0e765d0d3618b79f` |
| `dist/assets/season-two-ui-9GvJpi1w.js` | `0313af03beff31b66588e53d8c40ae75c37e3db9d4d7a5b91f63025808539dac` |
| `dist/assets/season-two-ui-CTy0S3lp.css` | `6cce6274a1125721e22f0564f6767474bba4f78c00aacc72f0d07435a0c1f7d5` |
| `dist/assets/secret-vault-ui-CYYCf3kX.js` | `610e9f3df4390a20c9c531b3dece02f54dcd6b69f65457a28fd54d78007b81de` |
| `dist/assets/secret-vault-ui-LyGhpc4q.css` | `9dca857c0ad8add90597f4d9e7700a2f9db59c527972a52973740870aece612d` |
| `dist/assets/sigil-deduction-ui-CeoPNovJ.js` | `82f272495bf493dab782ec0cc48d213fe30a36bae420c06a7b26f8139fd3e1d5` |
| `dist/assets/sniper-holdem-ui-pEPTH-AI.js` | `d58cd803c571fd9f8aa7d070a978c86db4ebf99f647548bfabde85c047c53e1e` |
| `dist/assets/spot-ui-CE9zWe9t.js` | `191af893ff85963b53af5f800bc37ab692000edcd5aa9e7bb976eee6eb190e3c` |
| `dist/assets/spot-ui-DpioD0ZD.css` | `98364a48bf3437e6ef4633cdfb0b164caae16f1d67b32def11d30b07e387435a` |
| `dist/assets/symmetry-ui-CQoAbX0J.css` | `4b0e2dc04f163ba8df3073a48f9cae0e125188f150c26479ac2cdbccda57308a` |
| `dist/assets/symmetry-ui-g1i7DYpb.js` | `9704fb9cea11cbd2f7557a557fc8d0432cb7253ca4c1e5aae54add27038dfe9a` |
| `dist/assets/three-row-ui-Cnlebkhz.js` | `831dbdb7f0cd28d79bf436db8eefc73b4ba11b6e9b204b0256a3634dcbaf7a7c` |
| `dist/assets/three-row-ui-FRf6N0UX.css` | `a7bb177eadb04078b27073939b9db75966eafc5ff8fa46422b0e8f7da5ed644c` |
| `dist/assets/time-hold-ui-B8yk3yzW.css` | `d5146948c94eaf99b1204fc110fda2397219c6c447039a1bc0459c4046b7bd2a` |
| `dist/assets/time-hold-ui-MWVdwrxe.js` | `f50be1983030f1ea77dc70163098184c0e2b8ea7a16023a671b8d56ea0f1ebf2` |
| `dist/assets/tower-ui-M1lJg3Ug.js` | `77362b7fb8fa44d333039ad9e26957c311c03e632f36b05bf4422280e2f75a17` |
| `dist/assets/tower-ui-kHBIBheh.css` | `2137e49711cc84ac632d1c4f05049b9dbf92a656c351600d1f63fa6d08945349` |
| `dist/assets/treasure-island-B5KM7aJM.js` | `bfd497e24e03b0da2b6877abbbffa0d6aa8a35958fbea4ae85cfd824a29297a7` |
| `dist/assets/treasure-island-B92xNZ5m.css` | `65fd34e36ca29ee8e3909b7a0d0a63a405f2559270880466bc5c98d34274d6c5` |
| `dist/assets/treasure-island-lesson-D635QkMK.js` | `0f9fc2d572a17c71f78289fd6303d13d8ec330e2b0b6f80681aa4ca7485c854b` |
| `dist/assets/treasure-island-ui-BGwQJ1Qp.js` | `837f948c63fb9623712838c01b63e7208452b0be134408657a653805c34bc163` |
| `dist/assets/triple-dice-ui-BK2iBEla.css` | `19ee35674d1f692179a9d55c1f9b83aa917f2e8fde00c49bf9d6544124f6fa50` |
| `dist/assets/triple-dice-ui-CalGVeRz.js` | `b68c63b723f92d5cfbbc439c07577adf0773b67d2add524d33df17a22eb290e4` |
| `dist/assets/unknown-ui-Oo-OmnVx.js` | `fec430fd993d776d5ed23ce97706bb1ab71069d23acc5a6e832b1218a646ae9a` |
| `dist/assets/virus-game-ui-BlNQ5sPO.js` | `6c2e148e14c25259caa536f838e16021afb70a1971190e69fc3233083c4d689f` |
| `dist/assets/virus-game-ui-CAnSwFdj.css` | `2fb373264748842fe4ce4acb06bf9ad582d6fb0cef999679f5b572420036175d` |
| `dist/assets/wall-go2-ui-BSv14EOM.js` | `8739496800eabac68b329305cf4a5da9d98386f7c24aa9055648628ed290d1c4` |
| `dist/assets/wall-go2-ui-KU2549cZ.css` | `4992f2772cf997711292c3da1e948d07c4b115a75aeb1df150edff9c74106245` |
| `dist/assets/zoo-ui-BobgwVGJ.js` | `9fbf67e77859ea5e4a7a161a4160e4132e33c9736912f9cb56a4678a30e03cb0` |
| `dist/index.html` | `898889d8e05c2bbf6382354cd62d73536af9a388aa87c62ab804737ab253f166` |
| `dist/season/1/index.html` | `bc427fb92d98a8ac8f9959a0728f0533d1abb094311d2b10389fb6c333cfcfcb` |
| `dist/season/2/index.html` | `5a9680b0edf0440c92831158a001eb4b28a66ed8ca47c873a431d15d11880a07` |
| `dist/season/3/index.html` | `000e449952a0527b52d0b77448340747aa594b2fe5b8cd789ea7654834dc7840` |
| `dist/sw.js` | `c454262680e0258172133e69cc26e1993defe039e00ded3fd72c5076f161ecd9` |
