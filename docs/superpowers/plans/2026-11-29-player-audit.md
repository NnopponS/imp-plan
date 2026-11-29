# Imp Plan player audit implementation plan

> Execution: lead owns shared UI/integration; independent first-player and reference roles precede fixes; game engine work uses isolated worktrees; fresh reviewers replay fixes. User authorized execution without stopping at a report.

**Goal:** Exercise the 64 catalog entries, repair proven defects, and deliver a reviewable branch with per-ID evidence and independently replayed fixes.

**Architecture:** Preserve the React/Vite static GitHub Pages app, existing authoritative browser host, local practice, invites, art, avatars, Board Focus, offline support and crawlable guides. Local mock signaling is used for room tests; no production room creation.

**Tech stack:** TypeScript, React 19, Vite 7, Vitest 3, Playwright 1.56.

**Spec:** User's 29 November 2026 playtest request; scope recorded in docs/audit/PLAYTEST_AUDIT.md.

## Constraints and review focus

- Fan adaptations stay labeled; uncertain episode rules are not silently changed.
- One coverage row per catalog ID; entry checks cannot become full journey claims.
- Each confirmed logic fix has an observed failing regression followed by a passing regression.
- No main writes, production deployment, public rooms, backend, tracker or subscription.
- Review focus: keyboard/touch entry; narrow landscape; private projection leaks; seated-but-inactive party members; timeout and restart state retention.

## Tasks

- [x] Fetch current commit, read repo instructions/scripts/catalog/audits and pending release work, create isolated review branch and initial 64-row matrix.
- [ ] Capture public first-player and concrete reference flows for seven pilots before recommendations.
- [ ] Run baseline repo lint/typecheck/unit/build/Playwright scripts; record named failures, skips and environment limits.
- [ ] Execute per-ID production journeys in interaction batches with fixed seeds/clocks where possible. Capture normal-control action logs; distinguish accelerated completion and engine coverage. Include portrait/landscape/tablet/desktop, keyboard, reduced motion, blocked assets and comparable throttling.
- [ ] For proven bugs, add a failing regression, make the smallest coherent fix in its owning component, run relevant verification, and commit. Lead alone edits shared components.
- [ ] Have non-author reviewers replay each fix and compare before/after evidence. Run integration gates, finalize matrix/counts/open human validation and push the review branch or open a draft PR. Do not merge or deploy.
