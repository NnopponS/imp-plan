# Pilot rules: narrow episode-source follow-up

Reviewed 2026-11-29. This is an evidence-only follow-up for **S1-14 Nine Men's Morris, S2-04 Time Auction, S2-16 Knight's Tour, and S3-05 Memory Poker**. The implementation and existing test bodies were read in the release worktree at `654226dca515074e5fe8a7fc1a8be651fb169b53`. No product files changed, no new tests ran, and no browser rooms or accounts were used for this follow-up.

**Outcome: no new proven internal logic bug.** The retrieved captions identify Knight's Tour in **S2E5**, strengthening the earlier secondary source lead. Time Auction and Memory Poker have accessible episode-caption material for their core formats. Morris still lacks a retrieved complete S1E12 transcript; two secondary sources support basic movement and capture rules, but do not settle the disputed end conditions or the all-protected-stones exception.

## Method and limits

“Expected” below means the narrow clause actually supported by the linked source, not an inferred official rulebook. Subtitle Cat is an **unofficial caption mirror**; caption provenance, translation, completeness, and correspondence to original footage were not independently authenticated. Its episode labels and text support moderate-confidence findings. No episode video was reviewed and no timestamps are claimed. Transcript line numbers in existing repository notes are text-parser anchors, not timecodes.

The classifications used for differences are:

- **Intentional fan adaptation:** the repository explicitly describes its different standalone or browser rule.
- **Missing mode:** the sourced episode procedure is absent from this game's inspected mode; this does not imply that every related feature is absent elsewhere in the catalog.
- **Unclear source:** the available evidence does not justify calling a discrepancy a bug or changing a rule.
- **Confirmed bug:** a demonstrated implementation failure against an established applicable rule. No new finding in this follow-up meets this standard.

An agreement on a checked clause is identified separately. Passing implementation tests demonstrate the implemented contract, not broadcast fidelity. Existing unit/Host evidence is distinguished from browser journeys below. This follow-up does not certify all modes, all difficulties, live production networking, or the complete episode metagames.

## Retrieved source ledger

| Key | Exact source and episode | Retrieval and evidentiary status |
| --- | --- | --- |
| TA | [Unofficial English captions, S2E4](https://www.subtitlecat.com/subs/1738/The.Devil%27s.Plan.S02E04.en.html) | Opened and read the Time Auction briefing and relevant later dialogue. Moderate confidence for the explicit clauses below; no footage verification. |
| KN | [Unofficial English captions, S2E5](https://www.subtitlecat.com/subs/1738/The.Devil%27s.Plan.S02E05.en.html) | Opened and read the hidden-stage briefing. Resolves the earlier uncertain episode lead to S2E5 at caption level. |
| MP | [Unofficial English captions, S3E2](https://www.subtitlecat.com/subs/1787/The.Devil%27s.Plan.S03E02.en.html) | Opened and read the Memory Poker briefing, selection window, and a tied hand followed by a new deal. Moderate confidence for those clauses. |
| M1 | [Dexerto: The Devil's Plan Episodes 10–12 games explained](https://www.dexerto.com/tv-movies/the-devils-plan-games-explained-2310672/) | Accessible editorial recap. Supports broad Morris mechanics. The article covers several episodes; it is not a complete S1E12 rules transcript and its terminal-condition summary is imprecise. |
| M2 | [Namu: Season 1, Day 7](https://www.namu.moe/w/%EB%8D%B0%EB%B8%94%EC%8A%A4%20%ED%94%8C%EB%9E%9C%28%EC%8B%9C%EC%A6%8C%201%29/7%EC%9D%BC%EC%B0%A8) | Accessible Korean fan-wiki guide already linked by the repository. Read the Morris section. Useful secondary evidence, with lower confidence for exact edge conditions and their translation. |
| M0 | [Attempted S1E12 caption URL](https://www.subtitlecat.com/subs/567/The.Devils.Plan.S01E12.KOREAN.NF.WEB.h264-EDITH.en.html) | Retrieval returned an unavailable/internal-error result. This was a candidate URL, not a verified existing transcript. It supplies no rules evidence. |

Quoridor Game and other playable clones were not used as rules authorities. Their previous UX comparisons remain separate evidence. Search results pointing to other fan guides or subtitle inventories were not treated as independent confirmation. The earlier inaccessible S1E12 material and ReviewGeek S2E4 page were not bypassed.

## S1-14 — Nine Men's Morris

Implementation references: [rule sheet](../../rules/S1-14.md), [engine](../../../src/engine.ts), [engine pilot findings](../engine-pilot-findings.json).

| Narrow expectation and source | Observed implementation | Classification and certainty |
| --- | --- | --- |
| M1 describes nine stones per side, placement before movement, a mill permitting capture, adjacent movement afterward, and free movement with three stones. M2 agrees on these broad mechanics. | The engine separates placement, mandatory capture after a mill, and sliding; it allows flying when the player has three stones. | **Agreement on the checked core.** Moderate confidence from secondary descriptions; not full broadcast verification. |
| M1 and M2 describe stones in an opponent's mill as protected. Neither retrieved passage explicitly resolves the case where every remaining opposing stone belongs to a mill. | The engine protects mill stones while an exposed opposing stone exists, but permits capture from a mill when all opposing stones are protected. A test deliberately asserts this exception. | **Unclear source.** The general protection sentence is insufficient to prove that the tested exception contradicts S1E12. Keep the implemented rule pending a complete applicable source. |
| M2 reports a stalemate threshold of ten turns after a side reaches three stones, with the side holding fewer stones losing. The retrieved text does not safely establish counting/reset details or equal-stone handling. | The engine and its tests use threefold repetition and fifty capture-free slides for draws; immobility and insufficient stones produce losses. | **Unclear source: possible broadcast-format difference.** The repo's draw contract is explicit and tested; the fan-wiki claim needs transcript/footage corroboration before a change can be justified. |

### Existing executed evidence

The completed [unit log](release/unit.log) records `tests/engine.test.ts` **28/28** and `tests/hot-seat.test.ts` **5/5** passing. Relevant inspected cases include:

- [Engine tests](../../../tests/engine.test.ts): `Morris requires capture after forming a mill`; `protects a Morris mill while an exposed opposing stone exists, and permits capture when all are in mills`; `allows only adjacent Morris slides with four stones and any empty destination with three`; `ends Morris on immobility, the third repeated position, or fifty capture-free slides`.
- [Hot-seat tests](../../../tests/hot-seat.test.ts): `lets one Morris player complete their mill capture before passing the device`.

The engine cases use constructed state and reducer actions. The hot-seat case checks the application handoff contract in a test harness. They do not prove a natural public-browser win, the episode's complete series format, or the correctness of the unverified broadcast edge conditions. The initial public reference journey established placement usability only; it did not test these edge cases.

**Decision:** retain the “partial” broadcast status. Do not label the all-protected capture exception or the draw threshold as a confirmed product bug from this evidence.

## S2-04 — Time Auction

Implementation references: [rule sheet](../../rules/S2-04.md), [hold reducer](../../../src/time-hold.ts), [engine](../../../src/engine.ts).

| Narrow expectation and source | Observed implementation | Classification and certainty |
| --- | --- | --- |
| TA describes nineteen rounds, a ten-minute reserve, concealed hold/release participation, a five-second withdrawal countdown, and tenth-second results. | The optional **Hold & release** mode has nineteen rounds, 600 seconds, private holds, a five-second boundary, and tenth-second resolution. Default **Sealed bids** instead uses the existing eight-round bid engine and supports solo practice with bots. | **Agreement on the hold mode's checked parameters; intentional fan adaptation for default Sealed bids.** Moderate caption-level confidence. The default practice journey is not evidence that the episode-style mode was exercised. |
| TA awards a token to a unique longest bid, no token for an equal top bid, and uses remaining reserve after token totals for standings. | Hold tests assert unique-high awards, no award on a top tie, and tokens-then-reserve ordering. Equal final totals share rank. | **Agreement on the checked comparison rules.** Moderate confidence. Shared final rank is the app's standalone result presentation; broadcast reward/elimination consequences are not implemented here. |
| TA describes private participation and undisclosed reserves, with restricted access to one's own reserve during an auction. It does not establish browser reconnection or interrupted-input rules. | The hold view and Host integration conceal another player's activity and reserves. Private arming, host receipt timing, connection leases, cancellation costs, and natural exhaustion eligibility are explicitly documented browser rules. | **Intentional fan adaptation**, with **unclear source** for any claim that these browser policies reproduce episode edge cases. Source material does not certify latency fairness, exact grace-cost interpretation, or a disconnected player's treatment. |

### Existing executed evidence

The [unit log](release/unit.log) records [time-hold tests](../../../tests/time-hold.test.ts) **7/7** and [time-hold room tests](../../../tests/time-hold-room.test.ts) **7/7** passing.

The pure reducer cases include `begins with 19 rounds and 600 s, and grants a free opt-out until the 5s boundary`; `charges every bidder; only unique highest earns a token, at 0.1s display resolution`; `never exposes other activity, balances or bids before or after review`; and `ends after 19 rounds; equal tokens use remaining time and exact ties share rank`. Separate cases explicitly cover interrupted and exhausted holds. These establish the chosen browser contract; the caption text does not prove every one of those policies.

The Host cases include `keeps solo with bots and the default sealed eight-round engine`; `allows a host to prepare hold mode before guests arrive but never starts it with bots or offline seats`; `does not change public revision or another snapshot for privately armed, pulsed or released bids`; and `settles all nineteen quiet rounds without network activity and rematches with a new match id and empty score`. These are in-process room tests, not production PeerJS sessions. The nineteen quiet rounds exercise closure without activity, not nineteen naturally contested auctions.

**Decision:** retain both clearly named modes. The caption review supports the optional mode's core format, but does not justify replacing its documented browser policies or promoting it to full broadcast verification.

## S2-16 — Knight's Tour

Implementation references: [rule sheet](../../rules/S2-16.md), [engine](../../../src/engine.ts), [new-games tests](../../../tests/new-games.test.ts).

| Narrow expectation and source | Observed implementation | Classification and certainty |
| --- | --- | --- |
| KN identifies the S2E5 hidden-stage challenge as visiting every square once using a knight's L-shaped movement. | The current game validates knight moves and unique visited squares, and recognizes a completed tour. | **Agreement on the core objective.** Moderate confidence from the caption source. |
| KN gives a three-board sequence, 6×6 then 7×7 then 8×8, within sixty minutes. | The standalone fan race offers a selected 5×5, 6×6, or 8×8 board, a 3–8 minute clock, and one to sixteen independent player paths. It has no 7×7 stage or sixty-minute three-stage sequence in this mode. | **Missing episode-sequence mode; intentional fan adaptation for the present race.** The source gap is now narrower than the earlier secondary-lead-only finding. This is not a regression in the advertised fan rules. |
| KN says revisiting a square or reaching a dead end before completion resets the current board. | The app rejects illegal/revisited landings and supplies unlimited Undo without resetting the clock. It also offers closed tours on even boards and ranks incomplete routes at timeout. | **Intentional fan adaptation.** The reset/Undo behavior differs from the retrieved caption procedure. Closed-tour options and multiplayer timeout ranking are not certified by this source. |

### Existing executed evidence

The [unit log](release/unit.log) records `tests/new-games.test.ts` **6/6** passing; four cases concern Knight's Tour and two concern Remove One. The Knight cases are:

- `Knight’s Tour starts from a validated route, rejects illegal moves, undoes and finishes`.
- `validates all supplied sizes including closed even boards and discloses only personal paths`.
- `ranks a Knight timeout by the earliest best path, retaining that time across undo and replay`.
- `keeps sixteen Knight routes private and rejects unsupported rosters and a closed odd board`.

These use the implemented reducer and supplied route fixtures. The separate [independent UI review](independent/UI_REVIEW.md) and [completed-tour log](independent/ui-after/knight-solved.json) add an actual solved 5×5 production-build journey: a graph search used the visible starting square and public movement rules, then all 24 moves used ordinary visible controls. The result was “Tour complete,” followed by rematch and exit. That is a natural board completion, with count-in accelerated; it is not completion of the broadcast three-stage sequence. The earlier cap/native-timeout journeys remain accelerated terminal checks.

**Decision:** record S2E5 as a retrieved caption-level source and retain the fan-race label. A future exact sequence would be an additional mode, not an evidence-backed reason to alter the existing race silently.

## S3-05 — Memory Poker

Implementation references: [rule sheet](../../rules/S3-05.md), [fan-table reducer](../../../src/memory-poker.ts), [duel reducer](../../../src/memory-duel.ts).

| Narrow expectation and source | Observed implementation | Classification and certainty |
| --- | --- | --- |
| MP describes sixteen memorized cards shown for twenty seconds, then three shared cards and two selected positions to form a five-card hand. Later dialogue gives sixty seconds for selection. | **Episode-style duel** implements 16 cards, 20 seconds of study, 3 disjoint shared cards, and 60 seconds to lock 2 positions. The default **Fan table** instead uses 20 cards, 25 seconds of study, 30 seconds to select 5 cards, and four deals. | **Agreement on the duel's checked format; intentional fan adaptation for Fan table.** Moderate caption-level confidence. The default solo audit does not establish execution of the two-human duel. |
| MP compares poker hands and remaining card values, excludes suit ordering, and shows a tie followed by a new deal. | Duel rank/kicker comparison ignores suits; exact ties reveal the submitted cards and start another study deal. | **Agreement on the checked comparison/redeal clauses.** The retrieved passage does not separately establish ace-low straights or whether both players may select the same board positions. Those implemented details remain unverified against the broadcast. |
| MP embeds the mini-game in a ranking challenge sequence. It does not establish online missed-submission rules. | The standalone duel deliberately omits the surrounding nomination/ladder/Pieces/elimination context. A one-sided timeout is a forfeit; no submissions close with no winner, without revealing choices. | **Intentional standalone/browser adaptation.** The episode metagame is missing from this standalone mode. This is not a claim that related ladder mechanics are absent from the separate Either Or catalog entry. Timeout adjudication is not broadcast-verified. |

### Existing executed evidence

The [unit log](release/unit.log) records [memory-duel tests](../../../tests/memory-duel.test.ts) **12/12**, [memory-duel room tests](../../../tests/memory-duel-room.test.ts) **7/7**, and [memory-poker tests](../../../tests/memory-poker.test.ts) **23/23** passing.

Relevant duel cases include `has a 4×4 timed study window and no early shared cards`; `at the study deadline hides every face and reveals three disjoint shared cards even if the host has not ticked`; `holds a submitted pair private and rejects malformed, duplicate, stale and spectator locks`; `permits both players to choose the same positions and requires a fresh study deal for an exact tie`; `uses the second kicker where necessary; equal ranked hands with different suits redeal`; and `does not extend the pick deadline when host ticking sleeps, and rejects locks at the deadline`. These are reducer fixtures, not evidence that every tested poker convention appeared in the episode.

The Host cases verify exactly two connected humans, first-lock snapshot/revision privacy, resumed seat ownership, and exact study/deadline transitions. The fan-table cases independently cover its twenty-card layouts, five-card immutable locks, four deals, rank credit, solo scoring, and assistance cost. The study-deadline privacy repair was already recorded in the [engine pilot findings](../engine-pilot-findings.json) and [independent engine review](independent/ENGINE_REVIEW.md); it is not a new bug discovered by this source review.

**Decision:** retain both explicit modes and the partial-verification wording. Caption agreement supports the duel's timing and basic deal structure, while exact ties, poker conventions, timeout rules, and the surrounding event still have distinct evidence limits.

## Remaining gaps and handoff

- **Morris:** obtain a complete applicable S1E12 rule explanation or footage review before resolving the ten-turn claim, the all-protected capture exception, precise turn counting, and the complete final-series procedure. Neither a general rules convention nor another fan implementation settles those questions.
- **Time Auction:** the core episode format is sourced, but browser interruption, clock-cost boundary interpretation, live network timing, and the complete prize/elimination procedure remain outside this verification.
- **Knight's Tour:** the source is now specifically S2E5 at caption level. The episode sequence is distinct from the current configurable fan race and has not been implemented or playtested here.
- **Memory Poker:** the basic S3E2 standalone duel is supported. Shared-position eligibility, ace-low details, missed submissions, and full event integration require separate evidence. Existing tests prove the app's choices, not those missing source claims.
- **S3-20 Loop Fence:** no sufficiently specific episode material was retrieved in this follow-up. Its rules-source status remains **unclear source**. The playable reference is a UX comparison only.

No uncertain rule was changed. This file supplies narrower source support and explicit unresolved differences; the release lead owns final aggregate gate status and any later decision to add episode-specific modes.
