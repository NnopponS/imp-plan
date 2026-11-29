# Worldwide Game Experience Implementation Plan

> **For agentic workers:** use the assigned independent scope; coordinate shared files with the primary agent.

**Goal:** Make the existing 64-game collection easier to discover and play, with localized entry/rules guidance, tactical opponents and optional animated trailers.

**Architecture:** Preserve current React application and GitHub Pages. Add isolated presentation and localization modules, extend static guide generation, and strengthen selected bots through the real game transitions.

**Tech Stack:** React 19, TypeScript, Vite, CSS, native video, Vitest.

**Spec:** `docs/superpowers/specs/2026-11-29-worldwide-game-experience-design.md`

## Global constraints

No new external runtime dependency or backend. Preserve fan-mode evidence gates. Keep bots limited to public observations. No credentials or analytics. Preserve current upstream work and use normal fast-forward publication.

## Review focus

- Narrow screens and long translated strings must keep all actions reachable.
- Changing locale must preserve active games, invites and query/hash state.
- Failed or disabled video must leave artwork and Play/Close controls usable.
- Search and link generation must include all 64 games and return localized URLs.
- Tactical search must stay legal, deterministic and bounded on mobile devices.

## Tasks

- [x] **Localized experience:** Add `src/i18n.tsx` and locale catalog/messages; integrate shared controls and main navigation, searchable aliases and locale-aware routes. Verify dictionary coverage, explicit-path preference and storage failure handling.
- [x] **Discovery and trailers:** Revise `src/main.tsx`, `src/gallery-card.tsx`, add trailer and experience modules/CSS. Keep IDs, room state and keyboard focus restoration. Verify every game has valid art/clip references and preview control state.
- [x] **Rules and bots:** Audit engine/bot behaviors; implement public-information tactical search and concrete regressions in assigned gameplay files. Run focused and complete unit tests.
- [x] **Search visibility:** Extend prerender/guide scripts, real per-game links, locale pages, metadata, structured data and sitemap. Validate all generated links and language alternates.
- [ ] **Integration review:** Typecheck, production build, complete unit tests and browser review of desktop, mobile, translations, preview fallback and gameplay. Fix concrete regressions.
- [ ] **Delivery:** Recheck upstream, commit reviewed changes, push without force, verify Pages workflow and live deployment, then document what shipped and remaining limits.
