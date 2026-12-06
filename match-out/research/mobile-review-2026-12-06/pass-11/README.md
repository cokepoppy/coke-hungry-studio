# Match Out! — Pass 11: source-anchored Level 2 pile

**Status: NOT PASSED for 80–90% whole-game fidelity.** This pass source-fits one Level 2 opening layout and retains local triple-matching. It does not close the 3D art, full campaign, all interaction states, or original-audio gaps.

## Source and scope

- Reference: third-party [IOSTouchplayHD Match Out! gameplay](https://www.youtube.com/watch?v=LTIpQTqAdgE&t=26s), Level 2 opening still, decoded at 25.9853039412 s, 294×640. The partial video copy was not retained, so its integer PTS/time base cannot be independently reported.
- Archived PNG: [`source-level-2-25.9853.png`](source-level-2-25.9853.png), SHA-256 `6c29c2e9bba430f4e3f96c2363fb2309ecd79e98ad6b114fc0f4b982f856f04c`.
- The source layout annotations are [`source-visible-anchors.json`](source-visible-anchors.json). They identify 42 visible item centers across Bunny, Carrot, Corn, Broccoli and Egg; hand-marked uncertainty is about ±4 source pixels. They are estimates from this one still, not level data extracted from the game.
- First-party listings describe matching three identical 3D objects, clearing the board, timed objectives and boosters: [Apple App Store](https://apps.apple.com/us/app/match-out/id6503449621), [Google Play](https://play.google.com/store/apps/details?id=com.hungrystudio.matchout.match3d). Neither listing exposes the full Level 2 item coordinates or clear order.

## Change

The Level 2 opening now places 42 front-layer local objects at the 42 annotated source centers and applies a source-frame-scaled 1.20 visual size. The other 21 local objects remain playable behind selected front pieces, shifted toward the mound center to reveal small edges when covered. Their positions and family assignments are **inferred local filler**: source data does not expose the complete hidden board. The total still has 63 objects and the local item totals remain 18 Bunny, 12 Carrot, 12 Corn, 12 Broccoli and 9 Egg-like toys.

The rear objects use geometric cover checks against front anchors. Picking a top object reveals its assigned rear piece; a match still removes three items from the seven-slot tray. This reconstructs a source-aligned opening display and a lightweight local cover model, not the original game's collision graph.

The first attempted per-item 3D yaw/pitch transform was rejected and removed: against the same source still its board/collection RGB MAE regressed `49.4088→51.1344/255`, and the Δ16 board-pixel share regressed `26.43%→25.74%`. Other temporary image-scale trials are preserved in the capture files; the selected moderate scale balances lower source-frame error with more of the source's colored area than the smallest-art candidate.

## Same-frame visual comparison

Source, Pass 10 baseline and selected Pass 11 candidate were compared at the source's 294×640 size. Local screenshots were resized from 390×844 with Pillow Lanczos; there was no crop, registration or color correction.

| Region/measure | Pass 10 baseline | Pass 11 candidate | Change |
|---|---:|---:|---:|
| Full-frame RGB MAE /255 | 36.8705 | 33.7890 | −3.0815 |
| Board/collection RGB MAE /255 | 49.4088 | 44.5317 | −4.8771 |
| Board pixels within max-channel Δ16 | 26.43% | 26.71% | +0.28 pp |
| Saturated pile pixels (HSV mask) | 19,951 | 22,760 | +2,809 |
| Saturated pile envelope, xyxy | `[6,232,289,529]` | `[0,241,287,529]` | Candidate extends 5 px left and starts 9 px lower than source envelope `[5,232,288,529]` |

The visible-center means improve from Pass 10's 33.25 px unique same-family pairing to a measured 0.01 px residual for the source-anchored front objects. This near-zero residual is **by construction**: the local nodes reuse the annotations, whose source-center accuracy is only about ±4 px. It is not an independent pixel-similarity score. The board-region MAE remains 44.53/255, and the local SVGs still lack the source models' thickness, lighting, material and exact silhouette. Full-frame/ROI error values are diagnostics, not whole-game percentages.

Comparison metrics, exact image hashes and a source/before/after montage are in [`comparison.json`](comparison.json), [`source-local-pass11.png`](source-local-pass11.png), and [`pass11-absolute-difference-x3.png`](pass11-absolute-difference-x3.png).

## Mobile touch and offline checks

Chrome 158 headless mobile emulation used CDP touchStart/touchEnd contacts (45 ms), DPR 1, fresh Level 2 state and muted local sound. The local first Bunny was tapped, then two more exposed Bunnies.

| CSS viewport | Result | Runtime and layout |
|---|---|---|
| 390×844 | Bunny `18→15`; object count `63→60`; tray `0→1→0` | 0 uncaught exceptions; no viewport overflow |
| 360×640 | Bunny `18→15`; object count `63→60`; tray `0→1→0` | 0 uncaught exceptions; no viewport overflow |

Touch traces, captured frames and SHA-256 values are in [`pass11-source-map-mid-390-level-2-replay.json`](pass11-source-map-mid-390-level-2-replay.json) and [`pass11-source-map-mid-360-level-2-replay.json`](pass11-source-map-mid-360-level-2-replay.json). This verifies the local triple loop on two phone-sized viewports; the source video does not identify these exact local IDs or establish the full original route.

A separate network-disabled 390×844 replay verified the v27 worker controls the page, caches the shell/style/game/audio and source-visible item art, starts Level 2 with 63 objects, loads all item images, and has no overflow. Record and screenshot: [`pass11-offline-mobile-check.json`](pass11-offline-mobile-check.json) and [`pass11-offline-level-2-390x844.png`](pass11-offline-level-2-390x844.png). This is Chrome emulation, not a physical Android handset.

## Audio and remaining gaps

The third-party video mixes gameplay with soundtrack/edit audio; no isolated original music/effect stems were available for comparison. This pass makes no source-backed audio claim. Local Web Audio remains an approximation.

Only one Level 2 opening frame is source-mapped. The 21 rear objects, exact deal/order, later board states, campaign, full booster economy, exact win/failure timing, volumetric 3D models/lighting/materials, physical Android behavior, and original audio remain unverified. **Match Out is still NOT PASSED at the requested 80–90% whole-game target and was not deployed.**

## Reproduction

From the review worktree root, serve port 4260 and use a separate headless Chrome DevTools endpoint on port 19363. Then run:

```sh
MATCH_OUT_DEBUG_PORT=19363 MATCH_OUT_BASE_URL=http://127.0.0.1:4260/match-out/ PASS_STAGE=pass11-source-map-mid-390 node match-out/research/mobile-review-2026-12-06/pass-11/mobile-touch-replay.mjs
MATCH_OUT_DEBUG_PORT=19363 MATCH_OUT_BASE_URL=http://127.0.0.1:4260/match-out/ MATCH_OUT_VIEWPORT_WIDTH=360 MATCH_OUT_VIEWPORT_HEIGHT=640 PASS_STAGE=pass11-source-map-mid-360 node match-out/research/mobile-review-2026-12-06/pass-11/mobile-touch-replay.mjs
MATCH_OUT_DEBUG_PORT=19363 MATCH_OUT_BASE_URL=http://127.0.0.1:4260/match-out/ node match-out/research/mobile-review-2026-12-06/pass-11/offline-mobile-check.mjs
python3 match-out/research/mobile-review-2026-12-06/pass-11/compare_pass11.py
shasum -a 256 -c match-out/research/mobile-review-2026-12-06/pass-11/SHA256SUMS
```

All checksums in `SHA256SUMS` are relative to the review worktree root.
