# Same-device play

Expose one clearly labeled two-player mode separately from Solo Practice and Online Party. Start with untimed sequential Blind Gomoku, Nine Men’s Morris, and Point Gomoku. No account, bots, signaling, servers, or persisted local match. First visit may need a connection to load the app; a saved offline build can launch the complete local game.

1. Add a narrow local session adapter over the existing `Host`. Give each person a real seat. Strictly distinguish handoff (name and preparation token, no snapshot), active (only that seat’s projected snapshot), and completed (public result). Accept moves only after that particular handoff is acknowledged; reject stale callbacks. Keep the same seat mounted during Morris-capture substeps.
2. Add a separately lazy-loaded setup, handoff screen and table stage. Reuse `ArenaTable`, not a second rules engine. Unmount the table until the incoming seat explicitly chooses to show its board. Readiness, in-progress settings and draft board controls do not bleed across seats. Support keyboard and small touch screens.
3. Cover guarded turns, sequential ownership, normal hidden-stone projection, multi-action same-turn capture, a completed result and rematch; use real Playwright clicks for the launch and handoffs. Verify first-readiness offline from the existing production cache and monitor external connections.

Do not offer simultaneous or independent timed boards in this mode until their fairness has been reviewed. Color Link’s race is simultaneous in the current rules. This feature makes pass-and-play practical, not resistant to a person inspecting another player’s device memory or watching their turn.

Follow-up: Wall Go can use the same two-player shell without changing its rules. Freeze its clock while the next board is not mounted, schedule native timeout only during an acknowledged turn, and prove the board still fits a 320 × 640 viewport. This does not add three-player Wall Go II.
