# Player-audit ledger

See the [26 December playability review](PLAYABILITY-2026-12-26.md) for the action verified in each of the 64 practice games and the limits of that test.

The Dec 7 reference audit examined the static Thai Season 3 HTML only. Treat rules inferred there as hypotheses; compare the interactive build and engine before changing them.

| ID | Current assessment | Evidence / next step |
| --- | --- | --- |
| G-01 | Quick Play implemented for Home and Seasons 1–3 | A first move or puzzle action is possible without entering a nickname or visiting the lobby. Normal setup remains available. `quick-play.spec.ts` |
| G-02 | Open | Room setup exists; its direct link is visible high on the page but the full form sits below the gallery. Keep the first card visible on small screens when redesigning it. |
| G-03 | Partially present | Runtime cards have original artwork, real seat/mode badges, and independent actions. Some descriptions still need shorter localized hooks. |
| G-04 | Party-size filter and shareable state implemented | Supported counts and solo without bots use metadata; keep time/complexity out until sourced. `gallery-filters.spec.ts` |
| G-05, G-06 | Open | Normalize fallback/runtime venue labels and check terminology in all five locales. |
| G-07 | Recovery present | Localized fallback keeps guide links usable; slow or failed module load offers retry. Broader accessibility checks still pending. |
| G-08 | Host metadata verified at build | Canonical, structured data, hreflang and sitemap agree for 345 pages. Search indexing is separate. |
| G-11 | Language expectations and IME protection implemented | Five localized badges; puzzle dictionary stays English. `hidden-word.spec.ts` |
| G-12 | Starting premise partly stale | Local play fills opponent seats with bots where supported; audit each listed game separately. |
| G-09, G-10, G-13–G-19 | Open or not fully audited | Record evidence per route, game and device instead of inferring completion from desktop HTML. |

No broadcast rules were changed. Track ambiguities against the engine and cited source before proposing changes.
