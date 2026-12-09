# Nut Sort GO! — Pass 23

**Decision: not release-ready; do not deploy, and keep the next game queued.** This pass corrects a timing interpretation from Pass 22, fixes the Level 1-2 tutorial typography against a same-size source frame, and verifies the first-room purchase loop. It does not establish the requested 80–90% whole-game fidelity.

## Reference set and capture method

First-party listings confirm the title and the broad color-sort → screw reward → room-decoration loop: [Google Play](https://play.google.com/store/apps/details?id=com.nebula.nutsort), [Apple App Store](https://apps.apple.com/us/app/nut-sort-go/id6754952717), and [HURELAX / Nebula Studio](https://www.hurelax.com/). The listings provide descriptions and promotional stills, not original board data or detailed animation timings.

The closest playable visual reference found is the third-party [IOSTouchplayHD YouTube recording](https://www.youtube.com/watch?v=IMDGCcRem4s), not a developer upload. Pass 23 uses its 392×854, 30 fps video-only review copy (`SHA-256 31b8e31b5959a0096927fd99e47e4c1c61464f28909e470625652c67ef826fb0`; the video itself is not stored in Git). Source keyframe PTS, requested times, image dimensions and hashes are in [`source-frame-manifest.json`](source-frame-manifest.json); the retained source stills are in [`source-frames/`](source-frames/).

Local routes were run in headless Chrome with mobile viewport and touch emulation via DevTools touch events. Captures use the same 392×854 CSS size as the review video. They are browser-emulation evidence, not a physical Android Chrome test. Clear-frame screenshot requests were scheduled against the page's `performance.now()` clock; the capture reports record each request and command-start time. The video has no touch overlay, so individual tap instants are not source-observed.

## Correction and implemented changes

Pass 22 treated the Level 1-2 clear as beginning around 19 seconds. Reviewing adjacent source frames at 30 fps shows the clear starts at about **18.1 s** instead. Pass 23 supersedes that phase interpretation:

- Level 1-2: score is 8 at 18.1 s, becomes 12 at 18.3 s, the green bar begins around 18.5 s, the full wordmark is visible by 19.0 s, the bar has settled by 19.4 s, effects continue at 20.2 s, and the result appears around 20.6 s.
- Level 3: the same 8→12 score change occurs from 41.0 to 41.2 s; ribbon, expanded text, settled flash, continuing effects, and result are sampled at 41.4, 42.0, 42.4, 43.0, and 43.5 s.
- The Level 1-2 rule tip is visible at 17.7 s and gone by 18.1 s. The app now uses a 6.9 s display window and its label width, line spacing, and vertical placement were adjusted using the 392×854 frame.
- The clear reward is awarded 200 ms after the clear starts, and the early result screen is scheduled 2.5 s after the clear starts. The delayed visual score on Level 3 reveals 12 at the same clear-relative checkpoint as the source.
- The result Home/NEXT buttons remain active above the sampled result layer. The first-room NEXT action and hold-to-build transition were replayed.

The earlier capture harness also launched the first move before its asynchronous opening screenshot had completed. Pass 23 serializes that opening capture before input begins. The corrected Level 1-2 opening frame now compares against the source opening, rather than a mid-move frame.

## Same-size source/local diagnostics

[`pass23-image-diagnostics.json`](pass23-image-diagnostics.json) reports raw full-frame RGB mean absolute error (MAE), with regional values where useful. These values describe image distance only; **they are not fidelity percentages**. [`pass23-l12-source-local-comparison.png`](pass23-l12-source-local-comparison.png) and [`pass23-l3-source-local-comparison.png`](pass23-l3-source-local-comparison.png) place source frames on the left and final local captures on the right.

| Segment | Source time | Local full-frame RGB MAE |
|---|---:|---:|
| Level 1-2 opening + rule tip | 11.0 s | 3.956 |
| Clear onset | 18.1 s / +0 ms | 9.784 |
| Score changes 8→12 | 18.3 s / +200 ms | 8.297 |
| Green ribbon begins | 18.5 s / +400 ms | 7.599 |
| Wordmark expanded | 19.0 s / +900 ms | 12.370 |
| Settled ribbon | 19.4 s / +1300 ms | 12.124 |
| Effects continue | 20.2 s / +2100 ms | 18.227 |
| Result reveal | 20.6 s / +2500 ms | 6.605 |
| Level 3 opening | 37.0 s | 5.066 |
| Clear onset | 41.0 s / +0 ms | 13.035 |
| Score changes 8→12 | 41.2 s / +200 ms | 10.994 |
| Green ribbon begins | 41.4 s / +400 ms | 10.798 |
| Wordmark expanded | 42.0 s / +900 ms | 15.722 |
| Settled ribbon + flash | 42.4 s / +1300 ms | 20.100 |
| Effects continue | 43.0 s / +2100 ms | 25.481 |
| Result reveal | 43.5 s / +2500 ms | 6.726 |

The result frames have lower error because the recreation uses captured source-frame layers for the two sampled early result sequences. That is a limited visual shortcut, not proof that the result UI was independently rebuilt or that the rest of the game matches. The greatest visible gaps remain the evolving clear effects and the board's rendered depth/lighting during play.

## Touch routes and gameplay checks

| Route | Evidence | Result |
|---|---|---|
| Level 1-2, 392×854 | [`pass23-level1-392x854-online.json`](pass23-level1-392x854-online.json) | Five transfers complete the sampled board; the final board is `0/4/4`, clear score advances 8→12 at +200 ms, reward is x12 with wallet 0. No horizontal overflow or app runtime errors. A real touch on NEXT reaches Level 3 and shows the 12-screw build prompt. |
| First room build, 392×854 | [`pass23-level1-392x854-online-room-loop.json`](pass23-level1-392x854-online-room-loop.json) | Starting wallet 12, stage 0, cost 12; a 2.7 s touch hold ends at wallet 0, stage 3, with the build button hidden. This checks the first room loop after NEXT. |
| Level 3, 392×854 | [`pass23-level3-392x854-online.json`](pass23-level3-392x854-online.json) | Ten transfers complete the sampled board (`4/0/4/4/0`), progress reaches 4→8→12, reward is x12 and wallet 0. Clear-relative visual samples follow the source phase times. No horizontal overflow or app runtime errors. |
| Level 1-2, 360×640 | [`pass23-level1-360x640-online.json`](pass23-level1-360x640-online.json) | Route completes with no horizontal overflow or app runtime errors. |

The Level 1-2 local solve takes about 6.8 s from board opening to the final transfer, within the source-observed tutorial cutoff window. The Level 3 replay uses 350 ms between test moves and reaches its final transfer in about 4.7 s from board opening; the source clear begins about 4 s after its opening frame. This is close enough to review the clear phase but is not an exact reconstruction of unobserved tap timing.

## Remaining gaps and release gate

- The source exposes only the tutorial, early levels, and one room-restoration loop. Later level and room catalogs are not reproduced from source data; generated boards are used outside sampled fixtures.
- Nut/bolt materials, depth, reflections, contact shadows, movement arcs, and much of the clear burst still differ. The 20.2 s and 43.0 s effect frames remain visibly weaker/different than the recording.
- Early result scenes use source-capture-derived image layers. Other screens and transitions remain CSS/HTML reconstructions.
- The available gameplay audio is a mixed YouTube track; there are no isolated original music/effect stems. `audio.js` uses original synthesized cues, so exact music and sound effects are not verified.
- No physical Android Chrome device was available for this pass; all touch results use desktop Chrome emulation.

Because these are material parts of the requested visual, gameplay, and audio match, **Nut Sort GO! remains below the requested 80–90% target and is not ready for VPS publication**. Do not start Rotate Rings until Nut Sort passes the source-backed release review and is deployed. The work order remains in the arcade root README.
