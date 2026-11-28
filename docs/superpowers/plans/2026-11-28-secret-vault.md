# Secret Vault implementation plan

**Goal:** Make S3-25 a complete original fan escape for one to sixteen human players.

**Architecture:** Keep match generation, stage transitions, attempts, deadline, solutions and hint delivery in a pure reducer. RoomHost remains authoritative and projects only the eligible view with the authenticated seat identity. Use native form controls, original SVG visuals and a worked example separate from the live seed.

**Tech stack:** TypeScript, React/Vite, existing local room transport and vitest/Playwright.

**Spec:** [Secret Vault rules](../../rules/S3-25.md); broadcast audit supports the hidden residence challenge context only.

- [ ] Write reducer and wire tests for deterministic generation, clue-derived solves, stale/duplicate actions, authorization, exact timeout, and one prize.
- [ ] Verify red, then implement two-stage shared reducer and strict public/private projection; verify green.
- [ ] Write Playwright tests for 320px Play Now and independent host/guest contexts, including cross-seat actions, private hints, wrong code/dial recovery and both result views.
- [ ] Verify red, then add original cabinet art, responsive board, tutorial, catalog and result integration; verify green.
- [ ] Run typecheck, full unit/build, focused Playwright with local PeerJS signaling; inspect desktop/mobile visual evidence and commit exact revision.

**Review focus:** Repeated/stale writes do not spend attempts; another seat never receives a private hint or raw answer; a disconnect does not stall the clock; a zero-leading code remains four characters; a missed dial does not grant a prize or silently end a game.
