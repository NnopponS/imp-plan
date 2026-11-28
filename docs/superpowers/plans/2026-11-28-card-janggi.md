# Card Janggi Implementation Plan

## Chosen approach
A dedicated host-authoritative duel uses a 5-file, 6-rank board and the five documented cards. Do not reuse a generic board or the handoff's speculative 5×5 variant: neither can model the exact card queue/reveal boundaries. Render original lacquer/jade artwork with the same geometry as the playable board. Keep source confidence explicit; no verified broadcast toggle.

1. Test geometry, immutable capture/temple rules, private projections and the opening 5/4 timing, then implement `src/card-janggi.ts`. Model simultaneous seals as one logical step until both lock. A dedicated reload phase delays the waiting player's move until the new face-up card appears. Bound expiration with automatic layouts, takeover clock, and 100 turn limit.
2. Test `Host` replays, two-seat assignment, and bot privacy. Register a strict typed wire command and initialize/synchronize in `engine.ts`; route host actions and tick bots through filtered views in `room.ts`.
3. Exercise the catalog and real board in browser at desktop and 320px. Lazy-load the table, render figure/card diagrams, private queue editor, context-sensitive source and target tiles, round scores/review. Include static accessible worked lesson and first-game cue in the catalog.
4. Run targeted Chromium (two local WebRTC contexts and single-device practice), all unit checks and build. Transcripts support rules, not direct visual or production/WAN verification.
