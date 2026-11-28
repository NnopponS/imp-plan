# Prison Puzzle implementation plan

**Goal:** Restore a seeded stained window in solo practice or a 1–16-human fan room.

**Architecture:** A pure generator emits connected pieces and a patterned pin per region. A bounded-size exact-cover solver verifies layouts independently. Host retains one board per player, or one shared board with a rotating active seat; project only the receiving player's inputs and public terminal standing. Dedicated native controls manipulate the pieces in an original stained-window table.

**Spec:** [S1-17](../../rules/S1-17.md), explicitly an original fan variant, no nightly reconstruction.

- Write and run failing generated-layout, placement, and host privacy tests. Implement 5–8 board cells per side, no overlap, the correct region pin, optional reflection, timed scoring, test alternate valid covers, disconnected turns and stale commands.
- Write and run a browser flow from catalog to a solved stained window using only visible tray data. Add original responsive UI, lesson, room settings and result.
- Verify a 320px solo and two independent Chromium peers using local signaling, save screenshots, then hand off the exact local commits.
