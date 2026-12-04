# Mahjong Blast — Pass 10 tile geometry experiment

**Result: rejected; no game code change was kept.** The experiment increased tile width and overlap and added more positional variation. The same-frame comparison became slightly worse than the Pass 08 baseline, so the geometry changes were reverted. This pass does not move the game closer to the 80–90% target and Mahjong remains **not passed**.

## Reference and capture

- Third-party gameplay recording: [IOSTouchplayHD](https://www.youtube.com/watch?v=81miCoAAznE), Level 2 at `39.000 s`, PTS `1167000/29939`; source frame is `source-39.000s.png` (294×640, SHA-256 `b0a63cf3aa5acf3b229a24ed5537e936d11edcd6eeb63033b7f6ffc06f08ba63`).
- Local page: `http://127.0.0.1:4280/mahjong-blast-wonders/`, Headless Chrome 158 mobile emulation, 294×640 CSS px, DPR 1, touch enabled. This is not a physical handset capture.
- `level-2-source-counter-opening-294x640-before.png` is the Pass 08 baseline. `level-2-source-counter-opening-294x640.png` is the experimental version. The baseline and trial use the same seeded Level 2 deal and viewport.

## Experiment and comparison

The trial raised tile width to 42 px, increased layer overlap, and added stronger jitter/rotation. The game files were restored after comparison; the current branch contains the previously pushed Pass 09 implementation.

Raw RGB diagnostics are in `comparison.json`. They are error measurements, not perceptual similarity percentages.

| Region | Pass 08 baseline MAE | Experimental MAE |
|---|---:|---:|
| Full 294×640 frame | 31.9721 | 32.4540 |
| HUD | 22.2529 | 22.2529 |
| Board ROI (x=25–270, y=105–510) | 48.2735 | 49.1879 |
| Lower controls ROI | 22.5761 | 22.9490 |

The experiment worsened the board ROI by `0.9144` MAE and did not change the HUD. It is rejected; do not use its screenshot as the current implementation.

## Touch replay and remaining limits

The experimental build replayed three legal Level 2 pairs: scores `30 → 70 → 120`, available-pair count `2 → 3 → 3 → 2`, tiles `96 → 90`, with zero JavaScript runtime errors. The trace and captures are in `source-counter-touch-replay.json`. Offline behavior was **not** verified in this pass because the service worker did not control the page after reload; Pass 09 contains the separate offline Level 2 verification.

No audio changes or cue-by-cue comparison were made. The recording's soundtrack is mixed, so original music and effect stems cannot be isolated from this source.

Reproduce the screenshot and touch sequence with:

```sh
MAHJONG_BASE_URL=http://127.0.0.1:4280/mahjong-blast-wonders/ \
CHROME_DEBUG_PORT=19260 \
node mahjong-blast-wonders/research/mobile-review-2026-12-04/pass-10/native-touch-replay.mjs

python3 mahjong-blast-wonders/research/mobile-review-2026-12-04/pass-10/compare_native.py
```
