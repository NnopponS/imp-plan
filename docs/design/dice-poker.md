# Dice Poker (S1-16) implementation plan

**Goal:** A complete original, unaired fan table for 2–8 players, optionally against one bot in solo practice.

**Architecture:** Model draw, sealed decision, showdown, and final standings as a deterministic reducer. A separate viewer exposes one private hand and only revealed contenders; browser host supplies secure pre-generated dice, validates match/phase intents, and owns clocks and bot decisions. Use the same custom lacquer-and-brass table, illustrated dice, and payout language in preview, tutorial, and live play.

## Decisions
- The rulebook supplies five private d6, one optional subset reroll before locking, 20 starting chips, ante 1, fixed wager 2 or fold, rank order and termination after ten rounds or one solvent seat. All chips are fictional and cannot be acquired, purchased, redeemed, or won outside the table.
- Prefer simultaneous private phases to serial turns: shorter party rounds and no visible wager timing or changed stacks before everyone decides. Each phase has its own host deadline. Timeouts lock existing dice, then fold. A stack too short for the fixed wager can stay for its ante; everyone folding returns all antes. Award odd chips in rotating opener order among tied winners. This is all fan policy, not historical recon.
- Dice and decisions remain private to their owner during the round. At showdown contenders only reveal; folded dice never appear in shared views or exports. Organizer-only early advance is backed by automatic advance.
- Use a dedicated arcade identity inspired by an engraved probability laboratory, not show art or a real-money betting app. The original tabletop SVG, CSS felt tray, large keyboard-accessible dice, legible pip/number labels, and a permanent hand-ranking legend are reused within the experience.

## Verification
- Test all rankings, comparison hierarchy, privacy, stale/invalid intents, targeted one-time rerolls, payout conservation, tie remainders, all-fold refund, ante-only short stack and terminal conditions.
- Test room parser, role authorization, detailed bot play, and no changing visible opponent stacks before the reveal.
- Test season card -> read-only preview -> worked lesson -> mobile practice with bot, and two real browser contexts -> create/join -> showdown and final record. Explore mobile dimensions and reduced motion.
