# Match Out! — Pass 12: Level 2 board backdrop

**Status: NOT PASSED for 80–90% whole-game fidelity.** This pass adjusts only the Level 2 board's radial background light. It makes a measurable same-frame improvement but does not close the 3D art, campaign, or original-audio gaps.

## Sources

- Official store references: [Apple App Store](https://apps.apple.com/us/app/match-out/id6503449621) and [Google Play](https://play.google.com/store/apps/details?id=com.hungrystudio.matchout.match3d). The existing research notes summarize their triple-match, timed-goal, and booster descriptions.
- Gameplay reference: third-party [IOSTouchplayHD Match Out! gameplay](https://www.youtube.com/watch?v=LTIpQTqAdgE&t=26s), a Level 2 opening still decoded at **25.9853039412 s**, **294×640**. The source frame is [`source-level-2-25.9853.png`](source-level-2-25.9853.png), SHA-256 `6c29c2e9bba430f4e3f96c2363fb2309ecd79e98ad6b114fc0f4b982f856f04c`. The partial video copy was not retained, so its integer PTS/time base cannot be independently reported. This is a third-party source, not official gameplay capture.

## Change and comparison

The Level 2 board's centered white radial highlight was raised from 7% to 17% opacity, keeping its center at 50% horizontal / 20% vertical. The change targets the source frame's brighter upper-center board background. CSS and screenshot comparison are archived here; no object geometry or artwork changed.

Chrome 158 mobile-emulation screenshots at **390×844 / DPR 1** were resized to the source's native 294×640 using Pillow Lanczos, without crop, registration, or color correction. Baseline is the Pass 11 source-anchored capture. The image measurements are diagnostics for this one state, not a fidelity percentage.

| Region | Pass 11 baseline MAE /255 | Pass 12 MAE /255 | Delta | Pixels within max-channel Δ16 |
|---|---:|---:|---:|---:|
| Full frame | 33.7890 | 33.2865 | −0.5025 | 45.29% → 47.34% |
| Board / collection | 44.5317 | 43.7130 | −0.8187 | 26.71% → 29.99% |
| Blank board top strip | 4.4034 | 3.0693 | −1.3341 | 100% → 100% |
| Header / goal | 9.4213 | 9.4860 | +0.0647 | 89.56% → 89.46% |

See [`comparison.json`](comparison.json), [`source-local-pass12.png`](source-local-pass12.png), and [`pass12-absolute-difference-x3.png`](pass12-absolute-difference-x3.png). The comparison code is [`compare_pass12.py`](compare_pass12.py). Baseline screenshot SHA-256: `5e25be3f34dd8407ccee81c6d67ded2692efe181361c9ae7cf22e65db99bda2e`. Candidate screenshot SHA-256: `be8e0e07548ed1b05a4c72a9e1985bf20f9e654f950d255a6028231660ad9fd3`.

## Mobile touch replay

Chrome DevTools Protocol touchStart/touchEnd replays tapped three exposed Bunnies. Each tap contact lasted 45 ms. Both viewport sizes had no uncaught exceptions or viewport overflow:

| Viewport | Level 2 start | Three-tap result |
|---|---|---|
| 390×844 | 63 objects, Bunny 18 | Bunny 18→17→15; objects 63→60; tray returns to empty |
| 360×640 | 63 objects, Bunny 18 | Bunny 18→17→15; objects 63→60; tray returns to empty |

Trace and captured states: [`pass12-candidate-level-2-replay.json`](pass12-candidate-level-2-replay.json) and [`pass12-360-candidate-level-2-replay.json`](pass12-360-candidate-level-2-replay.json). This is Chrome emulation, not a physical Android test.

After bumping the stylesheet URL and service-worker cache to v28, a network-disabled 390×844 reload started Level 2 offline with 63 items and Bunny 18; all five source-visible item images loaded, with no overflow or missing assets. Evidence: [`offline-mobile-check.mjs`](offline-mobile-check.mjs), [`pass12-offline-mobile-check.json`](pass12-offline-mobile-check.json), and [`pass12-offline-level-2-390x844.png`](pass12-offline-level-2-390x844.png).

## Audio and remaining gaps

The source recording mixes gameplay and soundtrack/edit audio. No isolated original music or effect tracks were available, so this pass makes no audio similarity claim; local Web Audio remains an approximation. Most object models still differ visibly from the source's volumetric 3D toys, the 21 rear pieces and their cover order remain inferred, and only one Level 2 opening has source-mapped coordinates. Later boards, complete campaign progression, win/failure timing, and physical Android behavior remain unverified. **Match Out remains NOT PASSED and was not deployed.**

## Reproduction

From the review worktree root, serve port 4260, open a separate headless Chrome DevTools endpoint on port 19363, then run:

```sh
MATCH_OUT_DEBUG_PORT=19363 MATCH_OUT_BASE_URL=http://127.0.0.1:4260/match-out/ PASS_STAGE=pass12-candidate node match-out/research/mobile-review-2026-12-07/pass-12/mobile-touch-replay.mjs
MATCH_OUT_DEBUG_PORT=19363 MATCH_OUT_BASE_URL=http://127.0.0.1:4260/match-out/ MATCH_OUT_VIEWPORT_WIDTH=360 MATCH_OUT_VIEWPORT_HEIGHT=640 PASS_STAGE=pass12-360-candidate node match-out/research/mobile-review-2026-12-07/pass-12/mobile-touch-replay.mjs
MATCH_OUT_DEBUG_PORT=19363 MATCH_OUT_BASE_URL=http://127.0.0.1:4260/match-out/ node match-out/research/mobile-review-2026-12-07/pass-12/offline-mobile-check.mjs
python3 match-out/research/mobile-review-2026-12-07/pass-12/compare_pass12.py
(cd match-out/research/mobile-review-2026-12-07/pass-12 && shasum -a 256 -c SHA256SUMS)
```
