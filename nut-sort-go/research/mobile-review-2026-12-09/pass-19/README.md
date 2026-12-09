# Nut Sort GO! — Pass 19

## Decision

**Not passed for release. Do not deploy Nut Sort or start Rotate Rings yet.** Pass 19 corrects source-observable early-level layouts, score pacing, clear rewards, and the Level 1-2/Level 3 result screens. It adds a controlled same-size visual comparison. The overall game still does not meet the requested 80%–90% similarity range.

## Source review

The reviewed gameplay reference is the third-party [IOSTouchplayHD YouTube capture](https://www.youtube.com/watch?v=IMDGCcRem4s), not an official walkthrough. The official [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.nutsort) and [HURELAX publisher site](https://www.hurelax.com/) supply product descriptions and gallery art but not full level rules. Pass 19 sampled the 392×854, 30fps video at 11–21 seconds for Level 1-2 and 37–44 seconds for Level 3. The original video is not committed; [source-frame-manifest.json](source-frame-manifest.json) records the video hash, frame times, source filenames, dimensions, and copied-frame hashes. [SHA256SUMS](SHA256SUMS) covers the review artifacts.

| Observed mechanic or screen | Source observation | Pass 19 change |
|---|---|---|
| Level 1-2 opening | Three bolts, 2 colors, exact stacks `R/R/Y/R`, `Y/Y/Y/R`, empty | Replayed the 5-move touch route and retained the exact opening state. |
| Level 1-2 economy | Counter starts 4, rises to 8 across two stack clears, and finishes at 12; result shows wallet 0 and x12 | Kept +2 per completed stack and +4 clear reward; removed the prior result interpretation that treated the ending wallet as 12. |
| Level 3 opening and solve | Five bolts; opening bottom-to-top is `RYYY`, `GRRR`, `YGGG`, empty, empty. Clear layout is red, empty, yellow, green, empty. | Reconstructed the 10-move source layout; score checkpoints are 4, 8, 12; completed stacks total 12 and clear adds 0. Result is wallet 0 / x12. |
| Clear feedback | Green `WELL DONE` text expands, then settles into a green bolt-studded ribbon while sparkles continue | Split the expanding wordmark from the ribbon so the 50ms and 420ms banner states can be reviewed independently. Early-level result reveal is delayed 1.45s to keep the clear board visible. |
| First result tutorial | Level 1-2 darkens the result screen and highlights Home; Level 3 does not show that pointer | Result classes now match those two observed flows. |

The controlled comparison montage uses equal 392×854 images: source frames on the left and the mobile-emulated local capture on the right. The expanded banner sample pauses the local banner animations at 50ms; the settled sample pauses them at 420ms so screenshot-command latency cannot move the animation to a different phase.

For those screenshot captures only, the route harness extends the local result timer from 1.45s to 3s. It records this override in each JSON report. The shipped game retains its 1.45s clear-to-result delay.

![Source and local comparison](pass19-source-local-comparison.png)

The per-pair RGB MAE values in [pass19-image-diagnostics.json](pass19-image-diagnostics.json) are local image-distance diagnostics, not a whole-game similarity score. They range from 18.029 to 29.122 for the selected full-screen pairs. The localized results do not represent gameplay, room progression, audio, or the unreproduced original level catalog.

## Mobile route results

Chrome ran in desktop headless mode with mobile viewport and touch emulation. These are not physical Android handset tests.

| Route | Result |
|---|---|
| Level 1-2, 294×640 online | 5 moves; 3 bolts; progress 12; result wallet 0 / x12; no overflow or app runtime errors. |
| Level 1-2, 392×854 online | 5 moves; 3 bolts; progress 12; result wallet 0 / x12; Home pointer appears. |
| Level 3, 392×854 online | 10 moves; progress checkpoints 4/8/12; final counts 4/0/4/4/0; result wallet 0 / x12; no app runtime errors. |
| Level 3, 390×844 offline reload | Cached v55 build completes 10 moves with the same board and result. The browser reports one storage exception from its offline `chrome-error://` document; the game page itself has no runtime errors. |
| Level 4, 390×844 online | 16-move regression; result wallet 12 / x16, settles to wallet 28. |
| Level 8, 390×844 online | 44-move regression; progress 24; source gallery clear arrangement and `AWESOME`; result wallet 26 / x24 remains unverified against gameplay footage. |

Route reports include opening colors, move counts, checkpoints, result values, cache version, screenshot hashes, bounds, and exceptions. Clear-animation images and event-phase notes are in the Level 1-2 and Level 3 JSON reports and PNGs in this directory.

## Remaining release blockers

- The local nut/bolt models, room art, particle treatment, fonts, and result artwork still differ from the source's modeled 3D art. The comparison image shows those differences directly.
- The source recording exposes only a few early levels and one room-restoration loop. Later levels and most room states remain generated or incomplete; the full original catalogs are not reproduced.
- The YouTube audio is a mixed track with no isolated music or effect stems. Local Web Audio remains an original synthesis approximation; this pass does not claim exact notes, samples, or cue timing.
- The source game's installed build, advertisements, purchases, and current progression are not fully observable from the available references.
- No physical Android Chrome device has been tested.

These gaps keep Nut Sort GO below the 80%–90% target. Keep Nut Sort first in the release queue and leave the VPS catalog empty until a full source-backed acceptance review passes.

## Reproduction

Run from the Nut Sort worktree root:

```sh
NUT_SORT_PASS=19 NUT_SORT_LEVEL=1 NUT_SORT_SUBLEVEL=2 NUT_SORT_WIDTH=294 node nut-sort-go/research/mobile-review-2026-12-09/pass-15/mobile-route-check.mjs
NUT_SORT_PASS=19 NUT_SORT_CAPTURE_SOURCE=1 NUT_SORT_LEVEL=1 NUT_SORT_SUBLEVEL=2 NUT_SORT_WIDTH=392 node nut-sort-go/research/mobile-review-2026-12-09/pass-15/mobile-route-check.mjs
NUT_SORT_PASS=19 NUT_SORT_CAPTURE_SOURCE=1 NUT_SORT_LEVEL=3 NUT_SORT_WIDTH=392 node nut-sort-go/research/mobile-review-2026-12-09/pass-15/mobile-route-check.mjs
NUT_SORT_PASS=19 NUT_SORT_OFFLINE=1 NUT_SORT_LEVEL=3 NUT_SORT_WIDTH=390 node nut-sort-go/research/mobile-review-2026-12-09/pass-15/mobile-route-check.mjs
NUT_SORT_PASS=19 NUT_SORT_LEVEL=4 NUT_SORT_WIDTH=390 node nut-sort-go/research/mobile-review-2026-12-09/pass-15/mobile-route-check.mjs
NUT_SORT_PASS=19 NUT_SORT_LEVEL=8 NUT_SORT_WIDTH=390 node nut-sort-go/research/mobile-review-2026-12-09/pass-15/mobile-route-check.mjs
```
