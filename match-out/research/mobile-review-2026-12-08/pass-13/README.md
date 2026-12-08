# Match Out! — Pass 13: Level 2 goal chip

**Status: NOT PASSED for 80–90% whole-game fidelity; not deployed.** This pass corrects the Level 2 rabbit goal chip against one source opening frame. It does not resolve the game's larger art, level-data, audio, or device-validation gaps.

## References

- First-party product descriptions: [Apple App Store](https://apps.apple.com/us/app/match-out/id6503449621) and [Google Play](https://play.google.com/store/apps/details?id=com.hungrystudio.matchout.match3d). They describe matching three identical 3D objects, completing timed goals, and using boosters.
- Visual/gameplay reference: the third-party [IOSTouchplayHD Match Out! gameplay video at 26 seconds](https://www.youtube.com/watch?v=LTIpQTqAdgE&t=26s). The retained Level 2 opening frame was decoded at 25.9853039412 s, 294×640, from [`../../mobile-review-2026-12-07/pass-12/source-level-2-25.9853.png`](../../mobile-review-2026-12-07/pass-12/source-level-2-25.9853.png), SHA-256 `6c29c2e9bba430f4e3f96c2363fb2309ecd79e98ad6b114fc0f4b982f856f04c`. This is a third-party screen recording, not official Hungry Studio gameplay.

## Change

The source shows the white rabbit goal centered above its remaining count. The local Level 2 chip previously placed the count beside a smaller icon. In `styles.css`, Level 2 goal chips now stack the icon and count vertically, and the rabbit image box increases from 29×29 to 40×40 CSS pixels. Other levels and the board layout do not change. The CSS URL and service-worker cache advance to `styles.css?v=25` and `match-out-v29`.

## Same-frame comparison

Chrome 158.0.8127.108 headless mobile emulation captured the candidate at 390×844 CSS pixels, DPR 1. The screenshot was resized to the source's native 294×640 using Pillow Lanczos, with no crop, registration, or color correction. Pass 12's captured screenshot is the baseline. The metric is pixel error for this one frame; it is not a fidelity percentage.

| Region | Pass 12 MAE /255 | Pass 13 MAE /255 | Change |
|---|---:|---:|---:|
| Full frame | 33.2865 | 33.0675 | −0.2190 |
| Header and goal | 9.4860 | 8.4918 | −0.9942 |
| Rabbit icon and count crop | 28.6726 | 18.2660 | −10.4066 |
| Board and collection | 43.7130 | 43.7131 | +0.0001 |

Comparison regions are defined in [`compare_pass13.py`](compare_pass13.py); detailed measurements and image hashes are in [`comparison.json`](comparison.json). The source / Pass 12 / Pass 13 contact sheet is [`source-local-pass13.png`](source-local-pass13.png), with the candidate absolute difference amplified 3× in [`pass13-absolute-difference-x3.png`](pass13-absolute-difference-x3.png). Local 390×844 and 360×640 screenshots and CDP touch traces are in [`pass13-candidate-level-2-replay.json`](pass13-candidate-level-2-replay.json) and [`pass13-360-candidate-level-2-replay.json`](pass13-360-candidate-level-2-replay.json).

## Touch and offline evidence

On both 390×844 and 360×640 Chrome touch-emulation viewports, the Level 2 opening loaded 63 objects and Bunny 18. Three exposed Bunny taps changed the goal `18→17→15`, reduced the pile `63→60`, and returned the seven-slot bar to empty. Both replays reported no uncaught exceptions and no viewport overflow. Captured states, screenshot hashes, and tap coordinates are in the replay JSON files.

With Chrome network emulation disabled after service-worker installation, the v29 shell and CSS/JS plus the five Level 2 item SVGs were present in CacheStorage. Offline launch opened Level 2 with 63 objects and Bunny 18, loaded all visible item images, and had no overflow. Details and screenshot hash are in [`pass13-offline-mobile-check.json`](pass13-offline-mobile-check.json) and [`pass13-offline-level-2-390x844.png`](pass13-offline-level-2-390x844.png). This verifies Chrome emulation only, not a physical handset.

## Remaining gaps

- The rabbit, carrots, corn, broccoli, and egg-like toys remain 2D SVG interpretations; the source has more volumetric 3D geometry, materials, and lighting. Even the goal rabbit's locally drawn face, suit, and proportions do not match the source model exactly.
- The 42 front-piece centers are manually annotated from this one Level 2 opening with about ±4 px uncertainty. The 21 rear pieces, exact cover order, source family totals other than the 18-piece rabbit objective, and most other levels remain inferred or representative.
- Later campaign layouts, scoring/star thresholds, complete booster balance, and exact win/failure flows have not been compared against complete source footage.
- The available video has mixed game and music audio. No original isolated music/effect stems are available for direct comparison; local Web Audio remains an approximation.
- The visual source is a third-party capture. Official store descriptions establish product mechanics, not exact visual details. No physical Android handset validation was performed.

**This localized header improvement is not evidence of 80–90% overall fidelity. Match Out remains below the release gate and was not deployed.**

## Reproduction

From the repository root, serve on port 4260 and run Chrome with a DevTools endpoint on 19363, then:

```sh
MATCH_OUT_DEBUG_PORT=19363 MATCH_OUT_BASE_URL=http://127.0.0.1:4260/match-out/ PASS_STAGE=pass13-candidate node match-out/research/mobile-review-2026-12-08/pass-13/mobile-touch-replay.mjs
MATCH_OUT_DEBUG_PORT=19363 MATCH_OUT_BASE_URL=http://127.0.0.1:4260/match-out/ MATCH_OUT_VIEWPORT_WIDTH=360 MATCH_OUT_VIEWPORT_HEIGHT=640 PASS_STAGE=pass13-360-candidate node match-out/research/mobile-review-2026-12-08/pass-13/mobile-touch-replay.mjs
MATCH_OUT_DEBUG_PORT=19363 MATCH_OUT_BASE_URL=http://127.0.0.1:4260/match-out/ node match-out/research/mobile-review-2026-12-08/pass-13/offline-mobile-check.mjs
python3 match-out/research/mobile-review-2026-12-08/pass-13/compare_pass13.py
(cd match-out/research/mobile-review-2026-12-08/pass-13 && shasum -a 256 -c SHA256SUMS)
```
