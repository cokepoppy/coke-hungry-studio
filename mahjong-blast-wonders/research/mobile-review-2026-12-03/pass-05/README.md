# Mahjong Blast — Level 2 source-counter pass

**Result: not passed at the 80–90% whole-game target.** This pass corrects the Level 2 `Matches` HUD from a total-clear count to an inferred count of currently available pairs, and tunes a deterministic deal to reproduce the recorded counter checkpoints.

## Source frames

Reference: the third-party [IOSTouchplayHD gameplay capture](https://www.youtube.com/watch?v=81miCoAAznE), rendition 294×640 at 30 fps, SHA-256 `0212d5cfaaafe89f006b44d838dc27c31c5485aba95d450a680fab102435235a`. The five exact-decoded frames below are included so the observations can be reviewed without retrieving the temporary source video. PTS values use time scale 29,939.

| Source time / PTS | Observed score / Matches | Frame | PNG SHA-256 |
|---|---|---|---|
| 39.000s / `1167000/29939` | 0 / 2 | [Opening](source-39.000s.png) | `b0a63cf3aa5acf3b229a24ed5537e936d11edcd6eeb63033b7f6ffc06f08ba63` |
| 40.281907s / `1206000/29939` | 30 / 3 | [After first clear](source-40.281907s.png) | `bb7a0b4ba335e4209925dce1417e79d41cd845f35c3e1006c3f3522a76bb772f` |
| 41.484352s / `1242000/29939` | 70 / 3 | [After second clear](source-41.484352s.png) | `4bc44e7747af2176f853651a17e23b1b2268780aa114f6f74e0a9d005c53dedd` |
| 42.486389s / `1272000/29939` | 70 / 2 | [Counter change during third clear](source-42.486389s.png) | `726ff8fa479d31e9861a76a045ee6dbf7c50a1f030d28a5da7f493e9ec0ae2a2` |
| 43.989445s / `1317000/29939` | 120 / 2 | [Settled third score](source-43.989445s.png) | `5f8f644a0d48d618ca7e0a1a09c53aa5474e4f4e69d99c75a30e71c82a2e7336` |

The source sequence suggests `Matches` counts currently available free pairs: it changes `2→3→3→2` as the exposed board changes, rather than increasing by two for every pair cleared. This is an inference from the sampled recording; the store listing does not define the counter.

## Implementation and touch evidence

- Added a Level 2 `countAvailablePairOptions()` HUD calculation that counts equal-face pairs among currently free tiles. Level 1's source-observed tutorial counter remains guided, and other modes keep their previous behavior pending source evidence.
- Changed the fixed Level 2 seed to `mahjong-level-2-7417`. The 96-tile board still opens with 22 free tiles. The first three legal local pair clears reproduce the HUD checkpoints `2→3→3→2` and score totals `0→30→70→120`. The chosen local faces are 4 Dots, 1 Dots, and 2 Characters; they are not claimed to be the exact source taps or deal.
- The source shows `Matches 2` at 42.486389s while Score is still 70; the local trace reaches `Matches 2` after the third pair settles at 120. The counter sequence matches, but this intermediate score/counter timing does not.
- Chrome 158 mobile touch emulation used 390×844 CSS px, DPR 2, and CDP touch start/end events. It cleared the three pairs without JavaScript runtime errors. The third-pair local tween screenshot at +555 ms reads 95, one point away from the source's sampled 94 at 42.987408s; the final score settles at 120.
- The `mahjong-blast-wonders-v12` service worker controls an offline reload; the Level 2 board reopens at 96 tiles and Matches 2. Evidence is in [`source-counter-touch-replay.json`](source-counter-touch-replay.json), with screenshot hashes listed in [`SHA256SUMS.txt`](SHA256SUMS.txt). Rerun with the repository's static server on port 4244 and Chrome remote debugging on port 19254:

~~~sh
node mahjong-blast-wonders/research/mobile-review-2026-12-03/pass-05/source-counter-touch-replay.mjs
~~~

## Opening-frame comparison

The local opening screenshot is 780×1688 device pixels at the emulated DPR 2 (390×844 CSS px); it was resized to the 294×640 source dimensions with Lanczos. No crop or registration was applied.

| Region | RGB MAE | Pixels within max-channel Δ16 |
|---|---:|---:|
| Full frame | 39.3613/255 | 31.52% |
| HUD | 22.7681/255 | 8.68% |
| Board | 66.1925/255 | 7.45% |
| Powerups | 26.9304/255 | 65.59% |
| Bottom inset | 4.5477/255 | 99.66% |

These are raw pixel-error diagnostics, not similarity percentages. The board dominates the difference because local tile faces, spacing, depth, and deal do not match the source frame.

- [Local Level 2 opening screenshot](level-2-source-counter-opening-390x844.png)
- [Aligned local frame](aligned-local-opening-294x640.png)
- [3× absolute difference](absolute-difference-opening-x3.png)
- [Machine-readable comparison](comparison.json)

## Remaining gaps

- The counter meaning remains an evidence-based interpretation; the exact source deal, opened face sequence, and full Level 2 path are not reproduced.
- The source has raised 3D tiles, deeper contact shadows, and an irregular stack; the local board remains CSS-rendered and more regular. Home, settings, daily/event views, later levels, complete result flow, and physical Android behavior remain unverified.
- The video mixes music and effects and no clean game-only audio stems are available. Local Web Audio remains an original approximation, not a measured match to the source cues.

**Fidelity remains not passed at 80–90%.**
