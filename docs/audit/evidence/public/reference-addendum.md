# Reference catalog addendum: three remaining pilots

Date: 2026-11-29. Scope: **S3-28 Color Link, S3-05 Memory Poker, and S2-04 Time Auction** on the reference site's own catalog. This supplements [the initial public reference audit](reference-audit.md); it does not replace the already executed reference journeys.

## Result and evidence boundary

**No additional reference gameplay journey completed.** The selected cloud browser failed before loading the homepage. Its new tab remained `about:blank`; the normal retry and screenshot inspection also timed out. This is a browser/tool interruption, not evidence that the site denied access or that a particular game fails to run.

A separate web-reader pass retrieved the site's own homepage and followed its catalog links. That narrower evidence establishes the following:

| Imp Plan pilot | Site catalog evidence | Exact retrieved reference URL | Playable-comparison status |
| --- | --- | --- | --- |
| S3-28 Color Link | The homepage and Season 3 catalog label the entry **“Rules coming.”** Neither retrieved catalog entry exposes a Play link for Color Link. | [Homepage](https://quoridorgame.com/en/) and [Season 3 catalog](https://quoridorgame.com/en/season/3/) | **Missing playable comparison.** No playable catalog entry was exposed in the retrieved text. No separate Color Link URL was guessed, and no live page was executed. |
| S3-05 Memory Poker | The homepage exposes separate Play and Rules links and labels the game for 1–2 players. Following the Play link in the web reader reaches the game landing page. | [Memory Poker](https://quoridorgame.com/en/memory-poker/) | **Advertised playable; reference flow unexecuted because of the browser interruption.** This is not a rules-only or unavailable-entry finding. |
| S2-04 Time Auction | The homepage exposes separate Play and Rules links and labels the game for 2–6 players. Following Play in the web reader reaches the game landing page. | [Time Auction](https://quoridorgame.com/en/time-auction/) | **Advertised playable; reference flow unexecuted because of the browser interruption.** This is not a rules-only or unavailable-entry finding. |

The retrieved pages describe options, but text retrieval cannot establish that controls accept input, a game starts, or an action is legal. None of the descriptions below is presented as an executed interaction or as broadcast-rule authority.

## Browser attempt log

Only a new reference tab was used. Existing Imp Plan tabs were left untouched. No local Chromium, local Playwright, online room, invitation, account, or external message was used.

| Step | Attempt and observed result |
| --- | --- |
| 1 | Reconnected the cloud-browser runtime after inactivity. It reported a reset before executing the documentation request. |
| 2 | Requested a new tab at `https://quoridorgame.com/en/`. Navigation failed with `Page.navigate timed out`. |
| 3 | Browser inventory showed the newly created tab, ID 9, at `about:blank`. Attempting its initial accessibility state failed with `Page.getFrameTree timed out`. |
| 4 | Recorded the navigation obstacle as `browser_error`, with no CAPTCHA observed. The report ID was `ff9fcbcd-3d29-4334-a7d3-67ca0e0eb689`. |
| 5 | Made one low-risk navigation retry to the requested homepage. It failed with `Page.enable timed out`. |
| 6 | The final tab inventory still showed `about:blank`. A screenshot attempt failed with `Page.getLayoutMetrics timed out`. No screenshot bytes or page content were obtained. |
| 7 | Stopped automatic navigation retries and preserved the unfinished reference tab for a later attempt. No user takeover was requested. |

**Viewport:** not measurable in this attempt. The prior audit's viewport is not reused as if it were newly observed. **Successful website clicks/taps:** none. **Clicks/taps to first legal action:** not measured, because no reference game loaded. **Material screenshots:** unavailable; screenshot capture failed. There is no before/after reference image pair for these three pilots.

This error sequence contains no site-served denial, rejected CAPTCHA, or authentication wall. It must not be reported as bot detection, a broken game, or a confirmed site outage.

## Catalog and landing-page text, explicitly not executed

The source pass started at the [reference homepage](https://quoridorgame.com/en/). Its Play links led to the two game URLs above, and its Season 3 link led to the catalog containing Color Link's pending entry. “Followed” here means the web reader resolved a link; it does not mean a browser click was successfully performed.

### Memory Poker

The retrieved [landing page](https://quoridorgame.com/en/memory-poker/) describes memorizing sixteen cards for twenty seconds and making a poker hand. It advertises an AI match with selectable memory and a best-of-five format, a one-to-one invitation mode, and a ten-deal practice mode for finding the strongest hand. The homepage separately describes choosing two remembered positions after three community cards appear.

No memory level was selected. No practice control was activated. No study board, conceal transition, card selection, accepted hand, score, or rematch was observed on the reference site. The initial objective, selectable options, and player count above are **published landing/catalog text only**. Their visual placement, interaction cost, keyboard behavior, and mobile layout remain untested.

### Time Auction

The retrieved [landing page](https://quoridorgame.com/en/time-auction/) describes holding a control and releasing last to win. It advertises a shorter preset with a two-minute reserve and three-second countdown, and a show-style preset with ten minutes, a five-second countdown, and hidden remaining time. It exposes AI-count choices of three, four, or five and three difficulty levels, plus a start control and friend-invitation option. The detail heading says 4–6 players; the invitation section offers 2–6 seats. These labels have different displayed contexts, so this is not classified as a count bug.

No preset, AI count, or difficulty was selected. The sale was not started, and no press, hold, release, accepted bid, round result, or next round was observed. The invitation form was not opened or submitted. The text does not establish how a real mouse, key, or touch gesture is handled.

### Color Link

The [Season 3 catalog](https://quoridorgame.com/en/season/3/) marks Color Link as pending rules rather than providing a game link in the retrieved content. No standalone rules page, setup, objective, board, or legal-action flow was reached. This remains a missing playable comparison; another fan site was not substituted.

## Comparisons against existing Imp Plan evidence

These are limited inventory findings, not newly executed side-by-side journeys. The Imp Plan side refers to the prior source-assisted production-build sweeps linked below, which used normal controls and accelerated clocks. Their match-cap endings are not natural complete-game wins.

| Finding | Evidence and disposition |
| --- | --- |
| **Reference lists Color Link as rules pending; our player previously committed an endpoint pair without getting stuck at the first action; keep the current first-action flow because there is no executed reference flow to justify adopting a different one.** | The prior [S3-28 journey](../season3/S3-28.json) clicked A1, B1, then committed pair A; the resulting board identified both endpoints. This addendum adds no new routing, challenge, or complete-game comparison. |
| **Reference advertises an AI match and a separate ten-deal practice choice for Memory Poker; our default practice player previously selected five positions and locked a hand without getting stuck; keep the existing mode distinction pending an executed reference comparison.** | The prior [S3-05 journey](../season3/S3-05.json) reached the first hand reveal. The advertised reference format differs from that tested default fan-table flow, but this addendum supplies no evidence that its setup is clearer or that its card controls work better. The optional Imp Plan episode-style duel was not exercised by that solo sweep. |
| **Reference advertises hold/release presets and AI setup for Time Auction; our default practice player previously locked a sealed bid and reached a second auction without getting stuck; keep the named sealed/hold modes because their suitability cannot be judged from an unexecuted reference page.** | The prior [S2-04 journey](../production-baseline/S2-04.json) accepted a one-second sealed bid and displayed round two. It did not exercise the optional connected-human hold mode. No claim about relative start friction, input reliability, or bid feedback follows from the catalog text. |

No gameplay, artwork, code, or wording was copied. No product change is proposed from the blocked interaction attempt.

## Remaining work

When the cloud browser can load the site, replay Memory Poker and Time Auction from the catalog through an offline first legal action, recording actual viewport, each control activation, selected mode, accepted-action feedback, and screenshots. Color Link needs a new playable catalog entry before the same comparison is possible. Until then, these three rows must not be counted as completed reference playtests.
