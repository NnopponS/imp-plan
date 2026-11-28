# Gem Black Market Implementation Plan

> **For agentic workers:** Use the following checkboxes to track engine, room and presentation verification.

**Goal:** Ship S3-07 as a playable, sourced three-round trading table, not a generic market under the broadcast name.

**Architecture:** `gem-market.ts` owns the shuffled deck, directed chain, wallets, sealed auction, mandatory swaps, public score ledger and bot decisions from projections only. The existing room host validates phase-tagged commands and passes each seat's projection; a lazy React table, purpose-built illustrations and tutorial expose only those fields. No infrastructure changes.

**Rule evidence:** E7 captions 1555–1766 establish the core; E8 365–377 confirms score tiebreak, with exact final-pass direction and card manifest cross-checked in the Korean Day 3 reconstruction. Browser-only decisions are equal standalone wallets, sealed undealt reserve below nine, bounded tied reoffers, private simultaneous round briefing, paid peek during briefing/own turn, automatic deadline actions, and standalone reward ledger.

- [x] Study the source, compare with private fan rule draft and identify adaptation boundaries.
- [x] Add failing state-machine cases proving auction privacy, swaps/conservation, legal turn order, signed scoring, private views and result tiebreaks; implement the pure engine.
- [x] Add focused room routing, limits, replay/stale/foreign-seat cases, bot/timeout reachability; implement authoritative wiring.
- [x] Supply stained-enamel card art, tray/seat table, compact lesson and result ledger. Render through focused checks.
- [x] Prepare a 320px offline solo script from tutorial to result.
- [ ] Run browser only when the serial slot permits; do not run public online checks.
