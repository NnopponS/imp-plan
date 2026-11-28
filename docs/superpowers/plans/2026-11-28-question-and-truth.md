# Question and Truth Implementation Plan

> **For agentic workers:** Execute isolated with reducer-first tests, then room integration and browser proof.

**Goal:** Play the full two-seat deduction duel from the real catalog entry and through a shared room or solo practice.
**Architecture:** A pure host reducer owns cards, bids and clock. Allowlisted per-seat snapshots power the React board and the same clue-only bot.
**Tech Stack:** TypeScript, React, Zod, Vitest, Playwright.
**Spec:** docs/superpowers/specs/2026-11-28-question-and-truth-design.md

- [ ] Write tests for validator, eleven clue types, private projection, locks, timeouts, cap and bot deduction; confirm they fail before implementation.
- [ ] Add question-truth reducer and clue-only bot; enforce aggregate token/phase boundaries without decoding untrusted data outside the command schema.
- [ ] Test two simultaneous commands with equal phase token, stale/duplicate/non-owner rejection, no view leakage, and deterministic timeouts through Host.
- [ ] Build the original playable vault board, private notes, rules lesson, catalog and metadata. Verify desktop and narrow mobile.
- [ ] Exercise solo and two-browser room through the public game page all the way to a result with local native PeerJS.
