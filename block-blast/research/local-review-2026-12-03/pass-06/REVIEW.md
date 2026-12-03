# Block Blast Classic clear timing pass

Review date: 2026-12-03 · Branch: `codex/block-blast`

## Source and observed event

The reference is the official channel's [“Challenging the highest score in 60s”](https://www.youtube.com/watch?v=v1fSYaYFghE). The original 1080×1920 video SHA-256 is `57d438a879d984f98e038bec6dcda1e32dfa03f3e8d98b12e944336e22b3b045`. For frame review, a temporary 608×1080 HLS rendition was decoded; its SHA-256 is `796ff0495e4489e6a70482a1bec425e1c5691d095782b1d4cd7dd140ce62adc5`. The PNGs were decoded with FFmpeg 9.0. `source-frames.csv` records each exact timestamp, PTS, timescale, and PNG SHA-256. The source video and extracted source PNGs remain outside Git.

The dense 30 fps review shows the central two yellow columns filled at 26.833333 s (PTS 412160, score 451). At 26.866667 s (PTS 412672), the columns have disappeared and score is 454, with no visible line beam. A thin amber beam appears at 26.900000 s (PTS 413184) as score reaches 456; the beams widen into gold columns with square fragments, remain visible through 27.166667 s (PTS 417280), and have ended by 27.200000 s (PTS 417792). These are observations from one edited, timed challenge sequence; its banner, timer, and overlay are not ordinary Classic UI.

## Local mobile touch replay

Chrome 158.0.8127.91 Android/Pixel 8 touch emulation ran at 390×844 CSS px, DPR 1. A temporary test suffix seeded the visible surviving board and two nearly full central columns, then dispatched actual CDP touch events to drag a three-cell corner piece to row 0, column 2. The choice of corner piece is an inference from the +3 score change and the top board area obscured by the source banner; the source does not show the preceding touch. The replay verifies the clear-effect path and not an exact reconstruction of the source RNG or move sequence.

The original renderer and updated renderer used the same seeded state and touch coordinates. Their normalized 540×540 board crops include both the board canvas and the particle canvas. Full local captures are 390×844; the source is 608×1080, so the board crops are sized to a common 540×540 area for visual effect review. This is not a same-state whole-screen pixel comparison.

| Clear offset | Source observation | Local after change |
|---:|---|---|
| 0 ms | Cells empty, no beam (26.866667 s) | Cells empty by the first 14.9 ms board sample; no beam |
| 33 ms | Thin amber beams (26.900000 s) | Thin gold beams at 34.0 ms |
| 67 ms | Beam brightens, fragments appear (26.933333 s) | Gold beams and square fragments at 81.4 ms |
| 200 ms | Broad gold columns (27.066667 s) | Broadening gold beams and fragments at 200.7 ms |
| 300 ms | Effect dimming, still visible (27.166667 s) | Beam dimming at 315.4 ms |
| 333 ms | Beam ended, next piece begins moving (27.200000 s) | Clear complete and beam gone at 337.5 ms |

The capture callback stores its actual `performance.now()` offset and state with each crop; local frame samples are within about 0–16 ms of their requested offsets. No JavaScript errors occurred. The replay has `pointerType: touch`, cleared columns 2 and 3, raised the placement score from 451 to 454, and completed the clear.

The score path is not matched by this visual pass: the source shows 454 at 26.866667 s and 456 at 26.900000 s, while this seeded local clear reaches 454 on placement and later applies the inferred combo bonus at clear completion. The local end score of 594 is not source evidence. The piece/line/streak mapping and exact source reward timing need a separate scoring investigation.

Screenshots, hashes, pointer events, timing, and final state are in [`baseline-v2-touch-replay.json`](baseline-v2-touch-replay.json) and [`tuned-v2-touch-replay.json`](tuned-v2-touch-replay.json). The repeatable temporary fixture harness is [`touch-replay.mjs`](touch-replay.mjs).

| Offset | Before | After |
|---:|---|---|
| 0 ms | [board](baseline-v2-board-000ms-540x540.png) | [board](tuned-v2-board-000ms-540x540.png) |
| 33 ms | [board](baseline-v2-board-033ms-540x540.png) | [board](tuned-v2-board-033ms-540x540.png) |
| 167 ms | [board](baseline-v2-board-167ms-540x540.png) | [board](tuned-v2-board-167ms-540x540.png) |
| 300 ms | [board](baseline-v2-board-300ms-540x540.png) | [board](tuned-v2-board-300ms-540x540.png) |
| 333 ms | [board](baseline-v2-board-333ms-540x540.png) | [board](tuned-v2-board-333ms-540x540.png) |

## Change made

- Classic cleared blocks now disappear at the placement event, matching the first source frame where the columns are already empty.
- The amber-gold vertical beams begin after a short delay, grow across the cleared columns, emit small square fragments, and fade over a 333 ms clear transition.
- Adventure timing is unchanged. The mobile service-worker cache was bumped to v32 so Chrome can load the updated renderer.

## Limits

This evidence supports one observed Classic two-column clear. The source's exact preceding piece placement and score formula remain partly inferred, and local score timing does not match the displayed source value. It does not verify an ordinary Classic opening, all clear types, the full scoring curve, game-over and restart, original music or effects, full-screen pixel similarity, or a physical Android phone. Overall Block Blast fidelity remains **not passed** for the requested 80–90% range.
