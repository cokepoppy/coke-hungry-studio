# GOGO! Blast Pass 10 — Level 5 source preview

Date: 2026-12-06
Branch: `codex/gogo-blast`
Status: **NOT PASSED** for whole-game 80–90% fidelity.

## Source boundary and recovered state

Source is the third-party Empty Fellow video [GOGO! Blast Gameplay | Line Up & Clear Arrows Effectively](https://www.youtube.com/watch?v=FstZjKyfxXM), downloaded copy SHA-256 `04c7bf4294adb7f062194dfeed8e3479598693db728c9fc513946217bee719c7`. The video frame is 290×640 at approximately 30 fps, PTS timescale 15360.

| Source time | PTS | Direct frame observation |
|---:|---:|---|
| 65.000–65.900 s | 998400–1012224 | Level 4 result transition; the green `NORMAL` banner obscures part of the new board at 65.9 s. |
| 67.000 s | 1029120 | Level 5, 0%, full star/compass-shaped multicolor board visible without a tutorial overlay. This is the source for the committed board crop. |
| 68.000 s onward | 1044480+ | Pinch-to-zoom hand tutorial obscures the board; later frames pan and crop the board. |
| 71.000 s | 1090560 | Level 5 still reads 0%. |
| 71.300 s | 1095168 | Level 5 reads 2%; a blue downward exit trail is visible at the lower-right board edge. |
| 77.700 s | 1193472 | Level 5 still reads 2%. |
| 78.000 s | 1198080 | Level 5 reads 4%; a red upward exit trail is visible near the right edge. |

The directly visible board bounds at 67 s are source pixels x=16–273 and y=206–463 (257×257). Its orthogonal lanes fit a 32×32 node lattice at about 8.25 source pixels per step. The map in [`level-five-source-map.json`](level-five-source-map.json) records these direct observations and the two board-head centers/directions tied to source progress changes. Exact source stills and their PTS/hash records are in [`source-frame-ledger.jsonl`](source-frame-ledger.jsonl). The locally cached raster is [`level-five-source-board.png`](../../../assets/level-five-source-board.png); its SHA-256 is in `SHA256SUMS`.

The local Level 5 source preview now renders that distinct board and wires the two observed moves: blue down at the lower-right endpoint, then coral up on the right wing. The gameplay model accepts only those two source-sequence moves; other visible lanes remain untranscribed static art and do not have verified touch/blocking behavior.

## Direct evidence vs inference

- **Directly observed:** Level 5 starts at 0%; the first observed exit changes to 2% with a blue downward trail; a later exit changes 2% to 4% with a coral upward trail.
- **Inferred:** a 2-percentage-point increment suggests 50 total arrows if progress is linear. No source frame exposes an explicit arrow count, so the local `total=50` is labeled as an estimate.
- **Not recovered:** the exact touch timestamps, all remaining arrow route centerlines, complete blocker/collision rules, and later Level 5 frames after the source has panned/zoomed.
- **Audio:** source music and effects are mixed with the video soundtrack/edit; there is no isolated original game audio for a reliable rhythm/timbre comparison.

## Source/local pixel and route checks

At 290×640, the 67.000 s source frame board ROI `(x=16, y=206, width=257, height=257)` compares to the local 0% screenshot at RGB MAE `8.481`; `78.387%` of ROI pixels are within max-channel Δ16 and `85.998%` within Δ32. The browser places the source image at `(15.5, 205.5)`, an estimated `0.5 px` top-left mapping error from the source crop origin `(16, 206)`. The two touched arrow centers are within 0.5 px of the source-frame estimates.

For the board comparison, the source ROI is `(16,206,257,257)` in the 67 s frame. The local screenshot ROI uses the rendered image bounds `(15.5,205.5,257,257)`, so the local image begins 0.5 px left and above the source crop. The two tap centers also map within 0.5 px. The exact 67 s crop and the committed board asset are pixel-identical.

The path ROIs are round-capped distance masks around each manually traced centerline, rasterized at pixel centers with a radius of half the stated stroke width. For source coordinates, the crop origin is `(16,206)`; for local screenshots, the rendered image origin is `(15.5,205.5)`. A source/local route pixel is “colored” when its maximum RGB-channel distance from background `(236,242,251)` is greater than 18. A changed local pixel is counted when the maximum channel difference between the before and after screenshots is greater than 18. The full 257×257 board progress deltas below instead use a threshold greater than 12.

| Arrow | Image-local centerline | Width | Mask pixels source/local | Source colored pixels | Local colored pixels after its move | Local changed pixels in mask |
|---|---|---:|---:|---:|---:|---:|
| Blue down (0%→2%) | `[(204,184),(204,201),(213,201),(213,232),(220,232),(220,249)]` | 9 px | 830 / 786 | 274 | 4 | 302 |
| Coral up (2%→4%) | `[(231,112),(231,98)]` | 11 px | 256 / 251 | 130 | 1 | 116 |

The source and local masks have a `(-0.5,-0.5) px` origin offset. The remaining 4 blue and 1 coral pixels are threshold-visible residuals inside the local masks; this is not claimed as perfect erase equivalence. The measured ROI changes make both route removals visible and reproducible, while the full board still changes very little because only two of the inferred ~50 arrows are interactive.

The 2% and 4% local board screenshots differ from local 0% by `322/66,049` and `459/66,049` pixels above max-channel Δ12, respectively. These measurements do not establish complete source-aligned clear states: later source captures have a different pan/zoom, and only two routes are interactive.

Direct source before/after color changes confirm the exit trails while they are moving. With HSV saturation >30 and value >70, the 71.000→71.300 s blue ROI `(160,450)-(230,535)` loses 127 blue pixels (bbox `(178,472)-(218,500)`) and gains 135 (bbox `(176,472)-(218,529)`). The 77.700→78.000 s coral ROI `(215,270)-(260,345)` loses 210 coral pixels (bbox `(215,293)-(244,315)`) and gains 91 trail pixels (bbox `(239,270)-(242,293)`). These frames show motion; they do not establish the settled final board geometry.

## Verification boundary

This is a source-backed Level 5 visual preview and first-two-move interaction, not a complete playable Level 5 recreation. The local touch replay verifies both hints, two touch moves, 0%→2%→4% progress, and that the game remains at Level 5 without opening a result card. The route masks reduce both locally represented paths to 4 blue and 1 coral threshold-colored pixels inside their respective ROIs; the remaining source-visible arrows still exist only in the static crop. No whole-game score is claimed; Pass 09 Level 4 evidence and limitations remain unchanged.

Re-extract frames with the video SHA above:

```sh
swift research/mobile-review-2026-12-06/pass-10/extract-source-frames.swift \
  /path/to/FstZjKyfxXM.mp4 /tmp/gogo-level5-pass10 \
  65 65.3 65.6 65.9 66.5 67 68 69 70 71 71.3 71.6 71.9 72 77.7 78
```

Verify artifacts from this folder:

```sh
shasum -a 256 -c SHA256SUMS
```
