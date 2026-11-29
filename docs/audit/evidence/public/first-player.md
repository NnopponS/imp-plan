# Imp Plan: independent AI first-encounter playtest

Date: 2026-11-29 UTC. Tester: first_player AI agent. These are AI playtest observations, not recruited human feedback.

## Method and environment

- Began at the public homepage, `https://nnoppons.github.io/imp-plan/`.
- Read no application source, repository rules, tests, or implementer instructions before completing the seven first encounters below. Only the mandatory browser-control operating skill was read.
- The connected extension was unavailable: “Browser access requires the originating browser context.” Used the authorized cloud CUA fallback.
- Actual read-only viewport observation: **1363 × 936 CSS pixels, devicePixelRatio 1**. Earlier live messages estimated screenshot dimensions as 1348 × 926; those were estimates and are superseded by this measured value.
- Owned tabs only: tab 1 for Gomoku → Morris → Loop Fence; tab 7 for Knight’s Tour; tab 8 for Color Link → Memory Poker → Time Auction. Other agents’ tabs were not inspected or controlled.
- All gameplay was **offline practice**, with only generated bots where present. No online/public room was created or joined. No account, purchase, or real stakes.
- Inputs used normal page controls via accessibility indices or role locators. No hidden app state, reducers, source inspection, scripted gameplay APIs, time manipulation, or solver were used.
- Click counts below count successful clicks, not observation calls, browser creation/navigation, automatic scrolling, waiting, or a failed locator lookup. Counts include help detours where noted. Accessibility access makes locating a game faster than visually searching the long gallery; these counts must not be represented as human time-to-start measurements.
- Screenshots were captured in the browser tool transcript. No screenshot files were exported. Named evidence descriptions are listed below, so the lead can reproduce/recapture material states.

## Cross-game findings

1. **Misleading solo terminal success:** Knight’s Tour timed out with only a best trail of 2/25, yet its heading and result card said “Player wins.” Loop Fence timed out unsolved with one line and “1 net clues”; its main heading said “Practice complete,” but its result card said “Player wins.” These can be interpreted as having solved the puzzle. Recorded facts; no inference about implementation cause.
2. **Color Link requirement appears late:** Full briefing rules did not mention minimum path length. After committing adjacent endpoints A1/B1 and after the bot placed its pair, the response prompt introduced “Can each pair connect in 6+ cells?” This changed the perceived routing requirement after entry.
3. **Active-exit inconsistency:** Blind Gomoku’s “Return to lobby” asked “End this match and return to the lobby?” In contrast, “Leave room” immediately discarded active Morris, Color Link, Memory Poker, Time Auction, and restarted puzzle sessions and returned to the homepage without a confirmation. This is a concrete behavior difference; whether confirmation is desirable is a product decision.
4. **Rules-preview dead-end wording:** Opening Blind Gomoku “How to play” from the practice lobby led to a rules preview footer saying “Only the host can start the match,” despite the practice player being labeled Host. Back to lobby → Start match opened a separate briefing with Enter match. That copy caused hesitation about whether practice was actually startable.
5. **Multiple round vocabularies:** Time Auction displayed outer “FAN MODE · ROUND 1 OF 1” while the actual auction was “Sealed round 2 / 8.” The two round concepts were not distinguished in the UI.
6. **Large header cost:** Avatars/header consume roughly the first 300 pixels in active matches. At the measured desktop viewport, Knight’s Tour’s bottom board row was partly below the fold and lower help/exit controls required scrolling. Memory Poker’s twenty-card study layout fit within the viewport. This is an observation of this viewport, not a mobile or cross-viewport claim.
7. **Useful feedback:** Turn banners, disabled controls on the bot turn, highlighted knight landings, selected endpoint drafts, five-card count, and bid-bank/last-bid updates made successful actions recognizable.

## 1. Blind Gomoku

Exact entry URL: `https://nnoppons.github.io/imp-plan/`. After Browse games and throughout lobby/briefing/match: `https://nnoppons.github.io/imp-plan/#play`.

### First-action path

1. Browse games.
2. Practice Blind Gomoku.
3. How to play.
4. Full rules.
5. Back to lobby.
6. Start match.
7. Enter match.
8. Click row 8, column 8.

**8 clicks to the first legal placement**, including a three-click help detour. The directly observed control sequence without that detour is Browse → Practice → Start → Enter → cell, or 5 clicks; that shorter whole path was not separately replayed.

### Comprehension and behavior

- Practice automatically seated Player Host and Bot 1, Standard difficulty.
- Full rules: take turns on 15 × 15; choose a cover, color does not reveal underlying side; make five to flip/reveal; bot echoes last cover.
- I understood how to place a stone, but “Make five in a line to flip the stones and reveal each side” did not explicitly tell me whether five needed to belong to the same underlying side. This is an AI first-impression ambiguity, not a report from a human participant.
- Rules preview said “Only the host can start the match.” Going back and pressing Start resolved the hesitation, revealing Enter match.
- Match initially said Your turn. Automatic cover was already selected, so a separate cover selection was unnecessary.
- Clicking R8C8 changed its accessible label from open to veiled, stone count from 0 to 1, and banner to Bot 1’s turn with board disabled. Bot then responded; screenshot showed two covered stones and Your turn.
- In-match help repeated the full-rule summary.
- One Playwright role lookup for the collapsible How to play did not match despite accessibility exposing it as a button. A fresh accessibility observation followed by its normal indexed click worked. This is an automation locator mismatch, not evidence of a human-facing defect.
- Return to lobby raised the confirm “End this match and return to the lobby?” Accepted; practice lobby returned.

Coverage: first placement, bot response, help, active-match return confirmation. **Not tested:** five-in-line reveal, full win/loss, cover choice strategy, rematch, board zoom, keyboard placement, mobile.

Screenshot evidence: homepage first screen; Gomoku board after bot response with Your turn, covers shelf, two stones.

## 2. Nine Men’s Morris

Exact URL throughout: `https://nnoppons.github.io/imp-plan/#play`.

### First-action path from the prior practice lobby

1. Change game.
2. Nine Men’s Morris.
3. Start match.
4. Full rules.
5. Enter match.
6. Point 1.

**6 clicks from the previous game’s lobby to first placement**, or 4 from the already selected Morris lobby including Full rules. This game was selected through the in-lobby picker, not independently restarted from the homepage.

### Comprehension and behavior

- Rules clearly explained nine placements, three-in-line removal, subsequent sliding, flying with three remaining, and loss with fewer than three or no legal move.
- A short “Opening the table…” state preceded the actual table.
- Placement phase said “Place a stone.” Keyboard instructions described arrows, Enter/Space, Escape.
- Point 1 accepted the move; player on-board count became 1 and the bot turn disabled the points. Bot responded at Point 2; screenshot showed one stone each and Place a stone again.
- The board and points were legible at this viewport. Lower Return to lobby/help controls were near/below the fold.
- Clicking Leave room returned directly to the homepage; no confirm was displayed. Focus returned to the initial gallery practice control.

Coverage: placement, bot response, rules comprehension, active leave. **Not tested:** mill creation/removal, transition after all nine placements, slide/fly, terminal, rematch, keyboard/multi-device.

Screenshot evidence: two-stone Morris board, player/bot counts, Place a stone.

## 3. Loop Fence Puzzle

Exact URL throughout: `https://nnoppons.github.io/imp-plan/#play`.

### First-action path from homepage gallery

1. Practice Loop Fence Puzzle.
2. Start match.
3. Full rules.
4. Enter match.
5. Horizontal edge row 4, column 1.

**5 clicks to first drawn edge**, including reading Full rules. An automatic round count-in occurred before the four-minute timer began.

### Comprehension and controls

- Rules conveyed one continuous closed loop, each number counting its four borders, private grid, four minutes, cross-outs as notes.
- At entry, Draw line was selected. Empty grid had 3/17 clues already matched from zero clues.
- Click H(4,1) changed empty → line.
- Click Cross out, then H(4,5): empty → crossed. Click H(4,5) again: crossed → empty. Normal mode switching and toggle-to-clear worked.
- I did not solve the puzzle. The same one-line grid was intentionally left running while independent tests continued in owned tabs.
- At timeout: heading Practice complete; timer Finished; “Round finished”; Show solution control; score “Player 1 net clues.” The Match record card prominently said **Player wins**, despite no closed loop.
- Show solution toggled to Show my grid and changed clue count to 17; visible status became “Showing the solution.”
- Rematch entered a new count-in, then a reset four-minute grid with Draw line selected and only initial zero clues matched. Leave room returned directly home.

Coverage: first line, cross-out mode, toggle erase, timeout, solution reveal, rematch, leave. **Not tested:** successful solved loop, invalid closure feedback, scoring formula, keyboard edges, touch dragging, multiplayer private grids.

Screenshot evidence: initial grid/timer/tools; timeout result card “Player wins” with “1 net clues.”

## 4. Knight’s Tour

Exact URL throughout: `https://nnoppons.github.io/imp-plan/` (new own tab, direct gallery practice did not add a hash).

### First-action path

1. Practice Knight’s Tour.
2. Start match.
3. Full rules.
4. Enter match.
5. C2 from starting square E1.

**5 clicks to first legal knight move**, including Full rules. Defaults: 5 × 5, three minutes, Closed tour disabled.

### Comprehension and behavior

- Rules conveyed L-shaped movement, no revisits, undo, full board or longest route before timeout, and closed-tour condition.
- Initial state E1, step 1, 1/25 visited. Legal landing labels C2/D3 matched highlighted diamonds in screenshot; other squares disabled.
- C2 accepted: 2/25 visited, five legal landings, Undo step enabled.
- Undo returned to E1 and 1/25; Best trail remained 2 visited. This clearly distinguished current route from best trail.
- No separate active reset button was visible; Undo and Return to lobby were available.
- At timeout: **Player wins** heading, Finished timer, “Round ended. Best trail recorded,” current 1/25 and best 2 visited. Match record accurately described best route E1,C2 and 2/25, while the generic result card again said Player wins.
- Rematch reset timer to 3:00, current/best to 1, same E1 start; no briefing was shown again. Leave room returned home.

Coverage: legal move, disabled nonlegal choices, undo, best-trail persistence, timeout, rematch, leave. **Not tested:** complete open/closed tour, no-legal-move state, larger boards, keyboard play, mobile.

Screenshot evidence: first-turn legal diamonds and partly clipped bottom row; timeout “Player wins” despite 1/25 current and 2 best.

## 5. Color Link

Exact URL throughout: `https://nnoppons.github.io/imp-plan/`.

### First-action path

1. Practice Color Link.
2. Start match.
3. Full rules.
4. Enter match.
5. A1.
6. B1.
7. Place pair A.

**5 clicks to first draft selection; 7 to committed legal pair.** Defaults: 45 seconds to place/respond, Standard bot.

### Comprehension and phases

- Full rules explained two open endpoints, accepting/challenging, horizontal/vertical nonoverlapping routes, incorrect challenge gives round to placer, six accepted pairs lead to routing race, win two rounds.
- Full rules did **not** state a minimum six-cell path length.
- I selected adjacent A1/B1 expecting a direct link based on the briefing. Draft labels and selected states were clear; commit stayed disabled until both endpoints selected.
- Commit switched to Bot 1 deciding whether to challenge. Bot accepted and placed B at A3/F3.
- Response then said **“Your call. Can each pair connect in 6+ cells?”** This was the first explicit six-cell requirement I encountered.
- To sample end-state feedback, deliberately clicked Challenge on this connectable board. Result: Bot 1 wins the challenge; the routes fit. Solution displayed an A detour of six cells and a straight six-cell B route. Five-second countdown to next round.
- Round 2 bot placed A1/F1. Deliberate Challenge again yielded Bot 1 match win 2–0.
- Terminal heading Bot 1 wins, Match record, Return to lobby, Rematch were clear.
- Rematch reset 0–0, reversed seating/order, and started with the bot’s pair. Leave room immediately returned home.

Coverage: endpoint draft, commit, bot accept/place, challenge response, two round results, match terminal, rematch, active leave. **Not tested:** accepting six pairs, direct routing input, route reset/undo, successful challenge, timed-out action, mobile.

Screenshot evidence: initial placement; response prompt with “6+ cells”; failed challenge with displayed valid routes.

## 6. Memory Poker

Exact URL throughout: `https://nnoppons.github.io/imp-plan/`.

### First-action path

1. Practice Memory Poker.
2. Start match.
3. Full rules.
4. Enter match.
5. In-match How to play (near end of timed study).
6. Position 4.
7. Position 5.
8. Position 15.
9. Position 9.
10. Position 14.
11. Lock hand.

**6 clicks to first selected card, 11 to committed hand**, including the extra in-match help click. Without that detour, observed path is 5/10. Automatic count-in plus a 25-second study phase precede card selection.

### Comprehension and phases

- Solo practice had one seat; optional one-card peek (-1 point) was off and not changed.
- Rules: study 20 cards for 25 seconds, choose five face-down positions in 30 seconds, poker ranks, four rounds, no betting.
- Study showed all twenty cards and position numbers within the measured desktop viewport, with no scrolling required to see the layout.
- Selection phase correctly replaced cards with face-down accessible names, count 0/5, disabled Lock, disabled Clear selection.
- Picked visible-memory full house: 5s at positions 4,5,15; kings at 9,14. First click showed 1/5; five selected showed 5/5 and enabled Lock.
- Lock immediately produced Hands revealed, Player 7 pts, Full house, matching five cards. Six-second transition led into Round 2 study.
- In-match Help repeated the basic rules but did not provide poker ranking reference or point table. I already understood poker rankings; inability of a novice to proceed was not tested.
- Left during Round 2 study; Leave room returned immediately home.

Coverage: study → choice → lock → reveal → next round, accurate visible result, active leave. **Not tested:** all four rounds/terminal, peek, clear selection, timeout default, ranking tie, rematch, multiplayer.

Screenshot evidence: all20 cards during study; full-house7pts reveal.

## 7. Time Auction (simultaneous bot practice)

Exact URL throughout: `https://nnoppons.github.io/imp-plan/`.

### First-action path

1. Practice Time Auction.
2. Start match.
3. Full rules.
4. Enter match.
5. Quick bid 5 seconds.
6. Lock bid.

**6 clicks to first committed bid**, including Full rules. Practice seated Player and Bot1; capacity2/16, Add bot available. Defaults25 seconds to submit, Standard bot.

### Comprehension and behavior

- Full rules clearly said start60s, eight rounds, commit up to15s, everyone pays own bid, highest positive wins reward, ties split, score then remaining bank decides.
- Initial play UI said Submit in secret; sealed round1/8, reward1point; bank60s; 1/2 locked (bot already committed). Own default bid1s; quick bids1/5/10/15, numeric field, Lock bid and Pass.
- Click5 updated numeric field1→5 and selected quick bid. Lock immediately moved into Round2 count-in.
- Round2 showed own bank55s, Player1point, Last bid5s; bot0points, Last bid2.5s. This visibly confirmed the committed bid and result.
- Outer banner remained “FAN MODE · ROUND1OF1” while inner game said “Sealed round2/8,” which can make the round structure ambiguous.
- No public room was created; all simultaneous behavior was with one bot offline.
- Leave room during Round2 returned directly home.

Coverage: simultaneous locked count, quick-bid edit, commit, next round, bank deduction, reward/last-bid feedback, leave. **Not tested:** Pass, edit after lock, deadline behavior, tie, bank exhaustion, all8 rounds/terminal, rematch, extra bots.

## Honest coverage boundary and next work

All seven requested first encounters reached at least one accepted legal action through public controls. Terminal and restart were sampled for Color Link, Loop Fence, and Knight’s Tour. The other games were deliberately not played to full completion. Only one desktop viewport was tested in this independent encounter pass; no mobile claims are supported.

There were no site-access blockers after the extension fallback. The material browser/tool limitation is that screenshots exist only in the tool transcript rather than exported files.

After this log was saved, source-assisted Playwright adapter work for all18 Season1 games was authorized by the lead. That later work must remain separate from this first-encounter evidence.
