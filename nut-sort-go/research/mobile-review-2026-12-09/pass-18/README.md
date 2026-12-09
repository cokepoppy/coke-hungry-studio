# Nut Sort GO! — Pass 18

## Decision

**Still not release-ready. Do not deploy it or start Rotate Rings.** This pass adds current mobile touch replays for two early source-video segments and corrects the route report's reward snapshot labels. The replays establish that the local paths work; they do not establish whole-game visual, economy, audio, or 80%–90% fidelity.

## Source scope

The [official Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.nutsort) and [HURELAX publisher site](https://www.hurelax.com/) describe the color-sort and room-decoration premise but do not provide a detailed rules guide. The available [IOSTouchplayHD gameplay capture](https://www.youtube.com/watch?v=IMDGCcRem4s) is a third-party video, not an official walkthrough. Its relevant early segments are the tutorial (4–8 s), Level 1-2 (11–21 s), room restoration (24–27 s), and Level 3 (37–44 s).

The source frames establish these useful checks:

| Source segment | Visible evidence | What this pass checks |
|---|---|---|
| Level 1-2, 11–21 s | Three bolts, two colors, third bolt empty; counter advances from 4 to 8 on the two sorted stacks; clear counter reaches 12; result card shows x12 | Complete the five-move local solution using taps; verify 3-bolt completion, progress 12, x12 result, and responsive bounds |
| Level 3, 37–44 s | Five bolts in a two-over-three layout; three colors and two empty bolts; 43 s shows completion feedback | Complete the local stored solution; verify the 5-bolt completion and responsive bounds. The video does not expose a Level 3 result card or payout, so local x22 is not treated as a source match. |

The source-based Level 3 opening colors and the observed Level 1-2 counter sequence are recorded in [reference notes](../../REFERENCE_NOTES.md). This pass does not recapture or pixel-register those video frames against the current build.

## Route results

All four Chrome headless touch-emulation routes completed using tap-to-select/tap-to-transfer. There was no horizontal overflow and the game page logged no runtime errors.

| Local route | Completion | Result display | Runtime errors |
|---|---|---|---:|
| Level 1-2, 294×640 | 5/5 moves; 3 bolts; two sorted stacks; progress 12 | Wallet 12, x12 | 0 |
| Level 1-2, 390×844 | 5/5 moves; 3 bolts; two sorted stacks; progress 12 | Wallet 12, x12 | 0 |
| Level 3, 294×640 | 11/11 moves; 5 bolts; three sorted stacks; progress 22 | Wallet 22, x22; source payout is unknown | 0 |
| Level 3, 390×844 | 11/11 moves; 5 bolts; three sorted stacks; progress 22 | Wallet 22, x22; source payout is unknown | 0 |
| Level 4 regression, 390×844 | 16/16 moves; 6 bolts; four sorted stacks; progress 16 | Wallet 12 / x16, then settled wallet 28 | 0 |

The reports record opening and move checkpoints, clear state, result state, cache version v51, screenshot hashes, viewport bounds, and browser errors. The Level 4 row is a regression check for the established result sequence, not a new visual comparison. The early-level screenshots are taken on the result screen; they are not clear-frame comparisons. Chrome is desktop touch emulation, not a physical Android handset. The route report now uses `resultWalletAtReveal` and `resultWalletAfter1700ms`, avoiding the old Level 4-specific labels for early-level reports.

## Remaining release blockers

- The current early-level route checks do not include timed, same-size source/local captures. The Level 4 pass remains the only recent controlled whole-screen comparison.
- The installed build and the Level 8 gallery still are not reconciled; Level 8 opening and payout remain unknown.
- Full level/room catalogs and later-level progression remain generated or incomplete. Level 3 economy is not source-verified.
- Nut/bolt materials, room states, result art, and some particles remain approximations. Existing RGB differences are diagnostics, not a whole-game similarity score.
- The source video has a mixed soundtrack with no isolated app stems. Local Web Audio cues are original approximations, not a cue-by-cue match.
- No physical Android Chrome run has been completed.

Nut Sort GO! remains first in the sequential queue. Keep the VPS game catalog empty until the release gate is met; do not begin the next game before Nut Sort is reviewed and deployed.

## Reproduction

From the Nut Sort worktree root:

```sh
NUT_SORT_PASS=18 NUT_SORT_LEVEL=1 NUT_SORT_SUBLEVEL=2 NUT_SORT_WIDTH=294 node nut-sort-go/research/mobile-review-2026-12-09/pass-15/mobile-route-check.mjs
NUT_SORT_PASS=18 NUT_SORT_LEVEL=1 NUT_SORT_SUBLEVEL=2 NUT_SORT_WIDTH=390 node nut-sort-go/research/mobile-review-2026-12-09/pass-15/mobile-route-check.mjs
NUT_SORT_PASS=18 NUT_SORT_LEVEL=3 NUT_SORT_WIDTH=294 node nut-sort-go/research/mobile-review-2026-12-09/pass-15/mobile-route-check.mjs
NUT_SORT_PASS=18 NUT_SORT_LEVEL=3 NUT_SORT_WIDTH=390 node nut-sort-go/research/mobile-review-2026-12-09/pass-15/mobile-route-check.mjs
```
