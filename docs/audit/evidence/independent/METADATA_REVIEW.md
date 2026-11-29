# Independent metadata review

Reviewed commit: `aba36e6fae35bed75d1b70be953507b0935c8e78` on the integration branch.
Reviewer: `/root/independent_qa`; no production changes authored.

The seat corrections agree with the reviewer's actual Host command/snapshot probes in `host-seat-probe.json`:

| Catalog ID | Corrected claim | Independently exercised behavior |
| --- | --- | --- |
| S1-04 Fragments of Memory | 1 solo; 2–8 party | Eight human seats start; a ninth join is rejected; solo starts with one human. |
| S1-06 Word Tower | 1 solo; 2–8 party | Eight human seats start; a ninth join is rejected; solo starts with one human. |
| S1-08 Scale Game | 1 solo; 2–6 party | Six human seats start; a seventh join is rejected; solo starts with one human. |
| S3-17 Piece Puzzle | 1 solo; 2–4 party | Four human seats start; a fifth join is rejected; solo starts with one human. |
| S2-01 Crooked Cops | 6–16 party; practice with five bots | Sixteen human seats start; a seventeenth join is rejected; practice starts with one human and five bots. |

For each row, a party start below its declared minimum was also rejected by the Host. The fixes accurately separate supported product rosters from synthetic reducer states. The new Piece Puzzle verification note is especially useful: exercising a reducer with sixteen seats does not establish a sixteen-seat selectable room.

The selective rules summary no longer says that the remaining seventeen entries are merely planned. The repository currently maps all 64 catalog IDs to game implementations, and this reviewer's Host probe started each declared mode. This verifies implementation availability and roster setup, not a complete player journey for every mode.

The Blind Gomoku note now matches the implemented engraved covers and optional practice bots. The Time Auction note correctly acknowledges the separately implemented human-only hold-and-release mode. Both retain partial/fan status; neither change promotes an uncertain rule to broadcast certification.

The added external-source paragraph explicitly identifies third-party transcripts, lack of verified timestamps, unavailable sources, fan differences and the fact that no original episode video was viewed. This reviewer did not separately open those transcript pages and does not independently certify their quoted rule observations. The metadata verdict is limited to the implementation claims and the accuracy of the stated verification boundary.

**Verdict: no blocking issue found in these metadata corrections.** They do not change gameplay behavior or the validated UI controls. The independent production UI replay uses the combined engine/UI tree before this metadata-only commit; root integration validation covers the final catalog file.
