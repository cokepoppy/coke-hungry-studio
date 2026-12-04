# Mahjong Blast — native-size Level 2 comparison (Pass 08)

**Status: not passed.** This pass corrects the measurable Level 2 scale and control placement against one decoded source frame. The board face order, pile silhouette, art, and full-game coverage still fall short of the 80–90% target.

## References and capture method

- Source gameplay: [IOSTouchplayHD recording](https://www.youtube.com/watch?v=81miCoAAznE), exact frame at 39.000s / PTS `1167000/29939`, 294×640. Source image SHA-256: `b0a63cf3aa5acf3b229a24ed5537e936d11edcd6eeb63033b7f6ffc06f08ba63`.
- Official game pages checked: [HURELAX](https://www.hurelax.com/) and [Google Play](https://play.google.com/store/apps/details?id=com.nebula.mahjongtile). These establish the title and core matching/offline claims; the store-gallery pixels were not available for this pass, so this is not a gallery screenshot match.
- Both local captures use Headless Chrome 158 mobile emulation at 294×640 CSS px, DPR 1, one touch point. No resize, crop registration, or color correction was applied. This is not a physical handset run.

## Changes

- Reduced the source Level 2 board from 264.59×487.36 CSS px at `(14.70, 52.81)` to 202.09×370.36 at `(45.95, 125.31)`, matching the source pile's approximate 200×370 px footprint.
- Moved and reduced the two lower action buttons: their bounding boxes are now 54×56 px, centered at `(76.95, 540)` and `(225.03, 540)`. The source has two roughly 46 px controls around y=543.
- Reduced the Level 2 HUD back/settings buttons to 28 px and shifted its three metric columns to line up more closely with the source.
- Cooled and darkened the Level 2 tile faces and changed their side shadows to blue. The source still has more dimensional, irregularly overlapping tiles and a different exact deal.
- Bumped the app asset/service worker cache to v19.

## Pixel diagnostics

Raw RGB diagnostics are in [comparison.json](comparison.json) and can be regenerated with `python3 compare_native.py`. These values measure image error and are **not perceptual similarity percentages**.

| Region | Before MAE | After MAE | Before within max-channel Δ16 | After within max-channel Δ16 |
|---|---:|---:|---:|---:|
| Full 294×640 frame | 60.9061 | 31.9721 | 21.27% | 37.03% |
| HUD, y=0–95 | 47.1589 | 22.2529 | 6.14% | 7.06% |
| Board ROI, x=25–270 / y=105–510 | 78.8874 | 48.2735 | 3.68% | 21.24% |
| Lower controls ROI, x=25–270 / y=490–590 | 51.7223 | 22.5761 | 36.13% | 67.96% |

The largest gain comes from placing the board and controls at the correct scale. The face deal and pile artwork remain visibly different, so the raw numbers do not support marking this game as 80–90% faithful.

![Source, local result, and raw difference](source-local-diff-strip.png)

## Touch and runtime replay

The local Level 2 opening has 96 tiles and 22 free tiles. Three valid touch matches produce scores `30 → 70 → 120`, with Matches `2 → 3 → 3 → 2` and 90 remaining tiles. No JavaScript runtime exceptions occurred. The reference recording shows the same Matches counter sequence at 39.000, 40.281907, 41.484352, 42.486389, and 43.989445 seconds. The local deal and exact tile faces do not match the video.

The v19 service worker activated and created its cache, but Headless Chrome did not report `navigator.serviceWorker.controller`; fresh-install offline reopen therefore remains **unverified**. The audio in the source video is a mixed AAC soundtrack, not isolated music/effect stems. Local Web Audio is still an original approximation; this pass does not claim a cue-by-cue audio match.

See [source-counter-touch-replay.json](source-counter-touch-replay.json), [current opening capture](level-2-source-counter-opening-294x640.png), [pre-change opening capture](level-2-source-counter-opening-294x640-before.png), and [raw difference image](source-vs-local-absdiff.png). The pre-change capture was made from the branch HEAD archived before Pass08 on a separate local port.

## Remaining gaps

- Exact source deal and face order; irregular layered silhouette and tile overlap.
- Source 3D tile face, bevel, lighting, and animation; local CSS tile art is only an approximation.
- Home/settings/daily/event screens and a full level clear/result progression have not been compared in this pass.
- No physical Android/Chrome check. Fresh-install offline behavior remains unverified.
- No clean source audio stems; source music and sound effects have not been verified cue by cue.

## Reproduction

With the project served on port 4244 and Chrome remote debugging on port 19254:

```sh
node mahjong-blast-wonders/research/mobile-review-2026-12-04/pass-08/native-touch-replay.mjs
python3 mahjong-blast-wonders/research/mobile-review-2026-12-04/pass-08/compare_native.py
```

The separate baseline replay uses the archived pre-Pass08 app on port 4245:

```sh
MAHJONG_BASE_URL=http://127.0.0.1:4245/mahjong-blast-wonders/ node mahjong-blast-wonders/research/mobile-review-2026-12-04/pass-08/native-touch-replay-before.mjs
```
