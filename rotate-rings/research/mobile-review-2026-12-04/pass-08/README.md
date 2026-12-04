# Rotate Rings — Pass 08: Level 11 source replay

## Result

This pass repairs the Level 11 board and its observed clear order. The old board and rendering had a same-frame board-crop RGB MAE of **37.6691** against the 210.0 s source frame; the corrected capture is **15.3491**. Full-frame RGB MAE changed from **18.0863** to **9.1474**. These are pixel error measurements, not fidelity percentages.

The source recording shows eight pieces clearing in this order: red U-lock, violet east, green north, amber north, green west, violet west, then green-center and violet-south together. The score sequence is `100 → 200 → 300 → 400 → 500 → 600 → 800`. The local Chrome touch replay reproduces those seven drags, each score, the final pair clear, result reveal, and Level 12 button state with zero JavaScript/runtime errors.

**Whole-game status remains NOT PASSED.** This is a source-backed Level 11 replay plus a small Level 10 no-regression spot-check. It does not prove 80–90% whole-game similarity.

## References and source evidence

- [Official Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.rotaterings) describes rotating interlocked rings, aligning openings, and releasing layers.
- [Official App Store listing](https://apps.apple.com/us/app/rotate-rings/id6793924927) describes tap-and-drag rotation, aligning gaps, and clearing the interlocked loops.
- [HURELAX publisher site](https://www.hurelax.com/).
- [YouTube gameplay recording](https://www.youtube.com/watch?v=tJ0kVDFUmQU) by IOSTouchplayHD. This is a third-party capture, not an official studio recording.

The reviewed recording is 588×1280 at 60 fps, source time scale 15,360, SHA-256 `41a79e76cda16a56d5d2769e6802c125de112719aae725408c82ac7c5a8e2dd8`. `source-frames/opening-states/manifest.json` records the 210–240 s one-second pass; selected comparison frames and their PNG hashes are included. `source-frames/final-sequence/manifest.json` records **39 exact-seek frames at 20 fps** from 234.3–236.2 s, covering the final gesture and fading pair. Three Level 10 spot-check frames have separate manifests under `source-frames/level10-spot-check/`.

## Observed play and local replay

| Source time | PTS / 15,360 | Source score | Source observation | Local touch / score |
| ---: | ---: | ---: | --- | --- |
| 210.0 s | 3,225,600 | 0 | Level 11 opens with eight pieces | Opening, 8 pieces |
| 214.0 s | 3,287,040 | 100 | Red U-lock has cleared | U-lock → 100 |
| 222.0 s | 3,409,920 | 200 | Violet east has cleared | Violet east → 200 |
| 224.0 s | 3,440,640 | 300 | Green north has cleared | Green north → 300 |
| 230.0 s | 3,532,800 | 400 | Amber north has cleared | Amber north → 400 |
| 232.0 s | 3,563,520 | 500 | Green west has cleared | Green west → 500 |
| 234.0 s | 3,594,240 | 600 | Violet west is fading; two pieces remain logically | Violet west → 600 |
| 236.0 s | 3,624,960 | 800 | Final green/violet pair is fading | Green center clears both → 800 |

The local comparison captures the violet-west fade at 340 ms after touch release (three pieces are still rendered: the fading ring plus the two remaining pieces), and captures the final pair during its fade at the same 340 ms point (two pieces are still rendered although score 800 has registered). A second screenshot after each fade verifies the settled board. The frame-by-frame board comparisons are in [level-11-board-state-comparisons.png](level-11-board-state-comparisons.png); the result transition comparison is in [level-11-result-state-comparison.png](level-11-result-state-comparison.png).

Selected same-state board-region MAEs against the source are:

| Source frame | Score | Pieces rendered in local capture | Board RGB MAE |
| ---: | ---: | ---: | ---: |
| 210.0 s | 0 | 8 | 15.3491 |
| 214.0 s | 100 | 7 | 12.8312 |
| 222.0 s | 200 | 6 | 11.5611 |
| 224.0 s | 300 | 5 | 9.9682 |
| 230.0 s | 400 | 4 | 9.3858 |
| 232.0 s | 500 | 3 | 7.4482 |
| 234.0 s | 600 | 3 (one fading) | 5.1611 |
| 236.0 s | 800 | 2 (both fading) | 3.1153 |

`pixel-comparison.json` contains the full-frame and board-crop values, PTS values, source/local PNG SHA-256 values, touch coordinates, reveal timing, and the previous-pass opening comparison. Level 11 opening board-crop MAE improved from **37.6691** in Pass 07 to **15.3491** in this pass.

## Changes

- Repositioned and resized Level 11 rings and the U-lock from the 210.0 s source frame.
- Changed Level 11 dependencies to follow the video-observed removal order. The red U-lock is now free first; the green-center release removes the last green/violet pair for 200 points.
- Scoped flatter, thinner tube rendering and the sampled late-level palette to Level 11. Level 10 retains its prior rendering and geometry.
- Suppressed successful-clear toasts on later levels because none appear in the observed Level 11 clear sequence.
- Timed the Level 11 result ribbon and score reveal to the source transition. The local ribbon reveal measured about 1.4 s after the last touch; score details appeared about 2.1 s after it. A short green flash and starburst play only on the reveal.
- Bumped the service worker cache to `rotate-rings-v13` so mobile browsers receive the updated game and styles.

The adjacent Level 10 spot-check compares source frames at 185.0 s, 195.8 s, and 204.5 s with prior and current captures. Board MAE is 24.3174→24.3473, 14.3661→14.3708, and 8.6714→8.6298 respectively. The first two are effectively unchanged; the stable result is slightly closer. See [level-10-adjacent-spot-check.png](level-10-adjacent-spot-check.png) and `pixel-comparison.json`.

## Mobile touch, offline, and audio limits

Chrome 158.0.8127.91 mobile touch emulation used a 392×853 CSS px viewport at DPR 1.5 (588×1280 captures). Seven 30-step pointer drags reached all source scores in order. The replay recorded zero runtime errors. The service worker activated `rotate-rings-v13`; with the network disabled, the page reloaded at Level 1 with both pieces and the CSS and game script available from cache. This is desktop Chrome touch emulation, not a physical Android handset test.

The source recording's M4A SHA-256 is `6ae3c17ac455347fc2d514f5c58d583839f85f1f6770402d43da6deb667f38ac`. It is a mixed gameplay recording; the original music bed and individual game effects cannot be separated into reliable reference stems. The local game still synthesizes music and effects through Web Audio. This pass does not claim a cue-by-cue audio match; authentic source music/effect fidelity remains an explicit gap.

## Remaining gaps and pass decision

- Only Levels 10 and 11 have source-backed, same-state checks in this pass. Levels 1–9, Level 12, and later campaign progression do not have adequate full-run evidence here.
- The clone does not reproduce the original 3D rotation/collision physics; exact real-device touch behavior remains unverified.
- The source-separated soundtrack and sound effects are unavailable, and the local synthesized sound is not confirmed equivalent.
- Result art, small connector/fitting details, particles, typography, and animation timing still differ.

**NOT PASSED** for the requested 80–90% whole-game target. The evidence proves this Level 11 path and localized visual improvements only.

## Reproduction

From the review worktree root:

1. Start the local page: `python3 -m http.server 8123 --directory rotate-rings`.
2. Launch `'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' --headless=new --remote-debugging-port=19262 --user-data-dir=/private/tmp/rotate-rings-pass8-profile --no-first-run --no-default-browser-check --disable-gpu about:blank`, then run `node rotate-rings/research/mobile-review-2026-12-04/pass-08/touch-replay.mjs`.
3. Launch a second Chrome with `--remote-debugging-port=19263 --user-data-dir=/private/tmp/rotate-rings-pass8-sw-profile` and the same remaining flags, then run `node rotate-rings/research/mobile-review-2026-12-04/pass-08/service-worker-replay.mjs`.
4. Rebuild source/local metrics and comparison sheets with `python3 rotate-rings/research/mobile-review-2026-12-04/pass-08/build_evidence.py` (requires Pillow and NumPy).

The committed frame manifests and screenshots are enough to rebuild the image comparisons. Re-extracting from the video requires the recording and the shared AVFoundation helper at `/Users/shangguanchenhuan/Documents/home2025/coke-solitaire-master/tools/extract_video_window.swift`.
