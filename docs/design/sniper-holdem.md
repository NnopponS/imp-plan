# Sniper Hold’em implementation plan

**Goal:** Play a complete browser match whose distinctive action is disputing a guessed numerical hand after two waves of shared cards, without real stakes.

**Plan:** Direct broadcast-caption evidence takes priority over speculative generic poker from the early rulebook. Build a dedicated unsuited rank engine, browser host/state projection, original observatory table with a declaration log, four visual lesson pages, and solo/party coverage. No generic poker engine or genuine betting features.

1. Test the 40-card deck and comparison, then implement best category and primary rank from one of six five-card subsets. Compare equal hands by highest private card then private sum.
2. Test two shared-card waves and a capped betting street. Implement bounded raise revisits, fold, early one-player resolution, wall-clock default moves, split-pot and solvency.
3. Test public ordered declarations and private cards until showdown. One typed declaration per live seat; rank+category, no fallback hand. An opponent's matching declaration puts a hand last; folded hands stay hidden. Add dedicated room command, slot/page stamps, authoritative bot, filtered legal options and result.
4. Build the catalog route, read-only preview, old observatory styling, inset card/crosshair motifs (no firearm imagery), score panel, responsive action controls, shared rule/lesson components, and tests using the actual entry points.

**Browser edition:** 2–8 seats (solo adds one bot), 20 fictional chips, 8 hands, fixed ante 1, street cap no greater than 3 or shortest active capacity, at most one raise after the opening bet, no 75-chip TV survival exit or transfers. Cap prevents side-pot abuse. Timeout checks when free, folds when facing chips, and passes the optional declaration. Consider targeted test plus a full real local WebRTC party.
