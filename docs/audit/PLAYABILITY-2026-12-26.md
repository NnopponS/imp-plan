# Imp Plan playability review · 26 December 2026

All 64 practice tables accepted a game-specific action. Each game below links to its rule notes. The action column records what the browser actually did, including intentional errors such as an early buzz in Montage.

## What changed for players

- Cards and setup show a short objective, with custom English and Thai wording. Japanese, Korean and Chinese use the opening sentence of the existing translation. Main actions keep their labels. Secondary icons have accessible names and tooltips.
- Lesson arrows supplement swipes and keyboard navigation. The book opens help from Board Focus. Escape closes the guide first. Live clocks continue during help.
- Removing a required practice bot now explains how to enable Start. A touch on Enter match used to reach the control underneath it in Montage. The round now waits for its own tap.
- Nine Men’s Morris explains when a protected stone can be taken, when flying is allowed and how a draw occurs.
- Color Link distinguishes the minimum during a challenge from the final race. Six disjoint paths of at least six cells fill the 36-cell board exactly. The last illustration shows a legal six-path solution. Dashed rings help plan the next step. They check distance and parity only, so another route can still block the path.

## Scope and evidence

The [Season 1 reference](https://quoridorgame.com/en/season/1/) informed how to separate playing from learning. The [Morris](https://quoridorgame.com/en/nine-mens-morris/) and [Color Link](https://quoridorgame.com/en/color-link/rules/) comparisons are design references. Imp Plan keeps its own rules. The [catalog](../../src/catalog.json) records partial source evidence for 63 entries. Dice Poker fills the unaired slot with an original playable variant. No broadcast rules were enabled.

The [production browser suite](../../tests/audit/catalog-journeys.spec.ts) uses game-specific scripts and visible controls in Chromium. Each journey opens practice, enters a match, checks Board Focus and makes an input at 320 × 568. It advances a ten-minute cap to inspect the match record, rematches and leaves with keyboard focus restored. Document width was checked at 320 × 568, 568 × 320, 768 × 1024 and 1440 × 900. Internal board scrolling and vertical scrolling can still occur.

The [lesson checks](../../tests/e2e/lesson-reader.spec.ts) walk through illustrated examples across all three seasons. [Hard-bot replays](../../tests/bot-levels.test.ts) simulate 41 supported games to a result using the host engine and timers. The [Color Link duel](../../tests/e2e/color-link.spec.ts) covers a race, a challenge, the result and a rematch using local signaling.

Remaining coverage includes unassisted human wins for every game, physical phones, public PeerJS networking and independent broadcast verification. For the next usability pass, ask first-time players to explain the win condition, take a turn without prompting and recover from an illegal action.

## Reproduce

Run from the repository root with dependencies and Playwright Chromium installed.

```sh
npm run build
AUDIT_EVIDENCE=/tmp/imp-plan-audit npx playwright test -c playwright.audit.config.ts
npm test
npx playwright test art-first-gallery.spec.ts compact-party-lobby.spec.ts lesson-reader.spec.ts match-focus.spec.ts hot-seat.spec.ts montage.spec.ts color-link.spec.ts morris-stage.spec.ts
```

## Season 1

| Game and rules | Goal shown in practice | Verified action |
| --- | --- | --- |
| [S1-01 · The Virus Game](../rules/S1-01.md) | Read your role, then seal an order to help your side. | Sealed a private pass order |
| [S1-02 · Cooperative Puzzle](../rules/S1-02.md) | Take turns fitting tiles until the frame is full. | Fitted tile 1 at A1 |
| [S1-03 · Rules Race](../rules/S1-03.md) | Build a private rule and race to the finish. | Sealed a private race rule |
| [S1-04 · Fragments of Memory](../rules/S1-04.md) | Study the scene, then answer from memory. | Submitted a recall answer |
| [S1-05 · Secret Number](../rules/S1-05.md) | Trade clues to work out your own hidden number. | Accepted a bot’s Sum offer |
| [S1-06 · Word Tower](../rules/S1-06.md) | Use every letter to spell different words down the columns. | Committed a letter to the first column |
| [S1-07 · Zoo](../rules/S1-07.md) | Bid for animals to line up your secret trio. | Sealed a trail and a public clue |
| [S1-08 · Scale Game](../rules/S1-08.md) | Compare loads to find all four mineral weights. | Weighed Brass against Jade |
| [S1-09 · Laying Grass](../rules/S1-09.md) | Draft tiles to grow the largest solid square. | Placed a tile next to player territory |
| [S1-10 · Montage](../rules/S1-10.md) | Buzz on the repeated face in one practice round. | Started the round separately and registered an early buzz |
| [S1-11 · Equation High-Low](../rules/S1-11.md) | Use all four numbers to get close to 1 or 20. | Raised the opening bet |
| [S1-12 · Four-Player Three in a Row](../rules/S1-12.md) | Play for your secret side, then vote on the Saboteur. | Placed a seal on a legal square |
| [S1-13 · Blind Gomoku](../rules/S1-13.md) | Line up five of your stones under the colored covers. | Placed a covered center stone |
| [S1-14 · Nine Men's Morris](../rules/S1-14.md) | Line up three stones to remove a rival stone. | Placed a stone at point 1 |
| [S1-15 · Hexagon](../rules/S1-15.md) | Remember three adjacent tiles in a line that sum to the target. | Submitted a correct three-tile line |
| [S1-16 · Dice Poker](../rules/S1-16.md) | Reroll once or keep your dice, then wager or fold. | Rerolled one die and locked the hand |
| [S1-17 · Prison Puzzle](../rules/S1-17.md) | Cover each numbered pin with its matching piece. | Fitted a piece to its numbered pin |
| [S1-18 · Piece / Secret Chamber Unlock](../rules/S1-18.md) | Fit three fragments to read the safe code. | Placed a fragment at a lit socket |

## Season 2

| Game and rules | Goal shown in practice | Verified action |
| --- | --- | --- |
| [S2-01 · Crooked Cops / Corrupt Police](../rules/S2-01.md) | Open your dossier to learn who to chase or evade. | Opened a dossier and sealed an order |
| [S2-02 · Remove One](../rules/S2-02.md) | Discard one card to keep the lowest unique value. | Discarded a private card with Enter |
| [S2-03 · Unknown](../rules/S2-03.md) | Roll your cube to the center before your rivals. | Rolled a cube in a legal direction |
| [S2-04 · Time Auction](../rules/S2-04.md) | Bid seconds to win rewards before your time runs out. | Committed a one-second bid |
| [S2-05 · Halloween Monster](../rules/S2-05.md) | Land the finishing hit to claim a monster’s reward. | Locked an alliance and attacked a monster |
| [S2-06 · Sniper Hold'em](../rules/S2-06.md) | Build a strong hand and predict a rival’s hand. | Checked or called the opening wager |
| [S2-07 · Treasure Island](../rules/S2-07.md) | Bid for arrows and steer your route to the treasure. | Bid on arrows and sealed a route |
| [S2-08 · Triple Dice](../rules/S2-08.md) | Pick three dice and predict their score. | Selected three dice and sealed Low |
| [S2-09 · Balance Mancala](../rules/S2-09.md) | Sow stones to raise your lowest color score. | Placed four stones and sowed a pit |
| [S2-10 · Wall Go](../rules/S2-10.md) | Move or stay, then wall off the larger territory. | Stayed at A1 and placed the east wall |
| [S2-11 · Doubt and Bet](../rules/S2-11.md) | Raise the color count or challenge the last claim. | Declared a public claim |
| [S2-12 · Equation Pyramid](../rules/S2-12.md) | Use a tile and the two below it to reach the target. | Solved the first pyramid |
| [S2-13 · Big Small](../rules/S2-13.md) | Predict how the hidden card compares with the dealer’s. | Sealed a card and its relation to the dealer |
| [S2-14 · Bagh Chal](../rules/S2-14.md) | Trap all four tigers or capture five goats. | Placed a goat with Enter |
| [S2-15 · Question and Truth](../rules/S2-15.md) | Bid for clues to solve your rival’s card order. | Sealed eight distinct cards in order |
| [S2-16 · Knight's Tour](../rules/S2-16.md) | Jump in an L to visit every square exactly once. | Moved, undid and made a second knight move |
| [S2-17 · Hidden Well / Secret Key Challenge](../rules/S2-17.md) | Solve three rooms to recover the Atlas Key. | Inspected objects and solved their order |

## Season 3

| Game and rules | Goal shown in practice | Verified action |
| --- | --- | --- |
| [S3-01 · Either Or](../rules/S3-01.md) | Make ten secret choices across four linked games. | Sealed Bonus and entered the cube challenge |
| [S3-02 · Count the Cubes](../rules/S3-02.md) | Count every cube, including the hidden supports. | Submitted a correct cube count |
| [S3-03 · Count the Rectangles](../rules/S3-03.md) | Count rectangles that add up to the target. | Submitted a correct rectangle count |
| [S3-04 · Lay the Grass](../rules/S3-04.md) | Draft grass tiles to cover the bonus squares. | Drafted and placed a grass tile |
| [S3-05 · Memory Poker](../rules/S3-05.md) | Memorize the grid and pick five cards for your hand. | Locked five face-down positions |
| [S3-06 · Mystery Stock Market](../rules/S3-06.md) | Use price clues to grow your portfolio. | Bought one share and verified ownership |
| [S3-07 · Gem Black Market](../rules/S3-07.md) | Swap for gems that match the buyers’ requests. | Sealed a zero-Piece bid |
| [S3-08 · Auction Bingo](../rules/S3-08.md) | Bid for shapes to complete the most lines. | Sealed Triangle as the chosen shape |
| [S3-09 · Hidden Word](../rules/S3-09.md) | Give clues as setter or guess the secret noun. | Selected the envelope noun and reached the clue phase |
| [S3-10 · Hit, Stay](../rules/S3-10.md) | Get as close to 21 as possible without going over. | Chose Stay and saw the hands revealed |
| [S3-11 · Heavy 13](../rules/S3-11.md) | Keep the stack below 13 to avoid penalties. | Locked a number with Rainbow and placed it on Green |
| [S3-12 · Sigil Deduction](../rules/S3-12.md) | Track the hidden Crests and avoid Echoes. | Researched a folio and received a private observation |
| [S3-13 · Piggy Bank](../rules/S3-13.md) | Track coins by color and challenge false counts. | Added a black coin and passed the bank |
| [S3-14 · Wall Go II](../rules/S3-14.md) | Enclose rooms containing only your own pieces. | Drafted a square stone at A1 |
| [S3-15 · Tower of Equations](../rules/S3-15.md) | Build a tower matching both height and value. | Moved a top block to another stand |
| [S3-16 · Gradation](../rules/S3-16.md) | Order seven weights to win the most comparisons. | Sealed a seven-weight order |
| [S3-17 · Piece Puzzle](../rules/S3-17.md) | Fit every piece inside the silhouette. | Fitted a piece inside the silhouette |
| [S3-18 · Spot the Difference](../rules/S3-18.md) | Tap each difference between the two trays. | Marked a difference at A1 |
| [S3-19 · Secret Code](../rules/S3-19.md) | Use the clues to order four different cards. | Submitted four distinct cards and received feedback |
| [S3-20 · Loop Fence Puzzle](../rules/S3-20.md) | Draw one closed loop that satisfies every number. | Marked a horizontal edge |
| [S3-21 · Symmetrical Puzzle](../rules/S3-21.md) | Connect all tiles into one mirror-symmetric shape. | Placed Moth at a legal anchor |
| [S3-22 · Flags Around the World](../rules/S3-22.md) | Remember the flags and their country names. | Selected a studied flag and submitted the answer |
| [S3-23 · Exile Rectangle Counting](../rules/S3-23.md) | Count all rectangles whose numbers sum to zero. | Submitted a correct zero-sum count |
| [S3-24 · Trial of God / Divine Test](../rules/S3-24.md) | Make every row, column and diagonal total the same. | Placed a symbolic tile in an empty cell |
| [S3-25 · Secret Vault](../rules/S3-25.md) | Follow the route and shift the digits to open the vault. | Inspected Lantern and revealed a digit |
| [S3-26 · Point Gomoku](../rules/S3-26.md) | Extend lines of three or more to score points. | Placed a stone at the first row’s second point |
| [S3-27 · Card Janggi](../rules/S3-27.md) | Order movement cards to capture the rival leader or take its base. | Locked card order and made a legal move |
| [S3-28 · Color Link](../rules/S3-28.md) | Connect each pair with at least six cells, counting both ends. | Placed both endpoints of pair A |
| [S3-29 · Equation Traffic Light / Equation Lights](../rules/S3-29.md) | Use the lights to deduce the hidden equation. | Locked a valid equation and reached the guessing phase |
