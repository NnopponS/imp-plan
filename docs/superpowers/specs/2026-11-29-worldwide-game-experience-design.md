# Worldwide game experience

## Intent

Implement Knight's requested improvements to Imp Plan: simpler visual discovery, more credible rules and harder bots, discoverability in search, Thai/Korean/Japanese/Chinese support, and animated previews for every game. Build on main `d8a5e769`; preserve today's complete audit and 64 existing preview clips.

## Approach and decisions

Keep the existing React/TypeScript application, original illustrated assets, private peer rooms, and GitHub Pages deployment. A wholesale 3D rewrite would replace functioning mechanics and increase mobile cost; a visual and behavioral revision gives the current collection a more coherent playable experience. These are implementation choices under the user's authorization, not additional requirements attributed to them.

- Put the playable collection before optional room/avatar customization. Use illustrations and icons with brief, accessible action labels.
- Give all cards explicit Play, Watch, and Rules actions, player counts, and a one-sentence localized objective. Preserve existing practice identifiers and room behavior.
- Add an optional cinematic preview for every game using existing original artwork and recorded rule clips. Include pause, restart, close, keyboard access, reduced motion, data-saving behavior, visible fallback art, and no forced wait before playing.
- Add typed locale dictionaries, native language names, persistent preference, localized titles/objectives and shared controls. Publish real localized URLs. Identify detailed English examples honestly wherever their translation is not complete.
- Strengthen demonstrably weak public-information bots using bounded search; add tactical regressions and full-match/legal-action checks. Do not invent missing broadcast rules or expose secret state to bots.
- Extend existing crawlable game guides, internal links, metadata, structured data and reciprocal language alternates. Do not promise indexing or rankings, publish fake ratings, or send unsolicited promotion.

## Constraints

No authentication, deployed backend, analytics, paid service, embedded credentials, or new external runtime dependencies. Original assets and prose only. Broadcast modes remain disabled without complete reviewed evidence. No force pushes; recheck upstream before publishing. Preserve user and TONY work.

## Verification

Typecheck, production build, full engine/unit suite, targeted bot/localization/trailer/link checks, desktop and narrow-screen browser review, locale switching during an active session, keyboard/modal behavior, reduced motion and failed clip fallback. Treat public PeerJS connectivity and local tests as different evidence.

## Practical limits

AAA describes a polish goal, not a claim of studio-budget production. Existing 64-game previews and authored stages are the base. Source-accurate recreation is constrained by available rule evidence. Google chooses when and whether to index published pages; Search Console account actions require an actual accessible session.
