# Match Out! — Pass 10: Level 2 source-fit pile

**Status: NOT PASSED for the requested 80–90% whole-game fidelity.** This pass accepts a deterministic Level 2 pile layout that brings the colored pile envelope close to the retained source frame and improves manually annotated same-family center placement. It does not close the large 3D-art, campaign, audio, or full-flow gaps.

## Source frame and method

- Reference: third-party [IOSTouchplayHD gameplay video](https://www.youtube.com/watch?v=LTIpQTqAdgE&t=26s), requested at 26.0 s; the retained Level 2 opening frame decodes at **25.9853039412 s**, at 294×640. The partial source stream was not preserved, so its integer PTS and time scale are unavailable.
- Frame: [`source-level-2-25.9853.png`](source-level-2-25.9853.png), SHA-256 `6c29c2e9bba430f4e3f96c2363fb2309ecd79e98ad6b114fc0f4b982f856f04c`.
- Official product references: [App Store](https://apps.apple.com/us/app/match-out/id6503449621) and [Google Play](https://play.google.com/store/apps/details?id=com.hungrystudio.matchout.match3d). The exact gameplay frame is from the third-party recording above.
- The retained 390×844 Pass 09 capture and fresh 390×844 Pass 10 capture were resized to 294×640 with Pillow Lanczos. No crop, registration, or color correction was applied. HSV envelope uses saturation >160, value >60, y in [200,550).
- For family layout, 42 identifiable source item centers were manually annotated (uncertainty about ±4 px). Crowded or hidden items can be omitted; these are visible-center estimates, not source board totals. Local DOM object centers were independently mapped from the 390×844 viewport to the same 294×640 coordinates and uniquely paired within family.

## Accepted change and comparison

The Level 2 seed changed from `0x4D4F5532` to `0x0998EA88`; the pile now uses `translateY(1.65vh) scale(.92,1.03)`. The selected 92% width keeps the source-like silhouette; a narrower exploratory setting reduced pixel error slightly more but made the visible heap too narrow. Cache and asset query versions advanced to v25 / v21.

| Measure | Pass 09 | Pass 10 | Reading |
| --- | ---: | ---: | --- |
| Saturated pile envelope (x,y,exclusive right/bottom) | [0,233,294,527] | [6,232,289,529] | Source is [5,232,288,529]; candidate bounds differ by at most 1 px per edge. |
| Full-frame RGB MAE / 255 | 37.9368 | 36.8701 | Lower is closer for this single aligned frame. |
| Board/collection RGB MAE / 255 | 51.1032 | 49.4088 | Lower by 1.6944; still a large region error. |
| Equal-weight mean unique same-family center distance | 55.60 px | 33.25 px | 40.2% lower across the five annotated families; manual-anchor diagnostic only. |

| Family | Visible source centers estimated | Local Level 2 total pieces | Pass 09 → Pass 10 mean unique-center distance |
| --- | ---: | ---: | ---: |
| Bunny | 8 | 18 | 30.12 → 20.22 px |
| Carrot | 9 | 12 | 46.17 → 40.92 px |
| Corn | 8 | 12 | 41.24 → 26.17 px |
| Broccoli | 8 | 12 | 43.99 → 39.48 px |
| Egg | 9 | 9 | 116.49 → 39.44 px |

The local counts are generated board totals, not a count of visible/uncovered pieces in the screenshot. “Pixels within 16” on the board changes 26.44%→26.43%; the small MAE gains and manual center errors are diagnostics, **not similarity percentages**. See [`comparison.json`](comparison.json), [`layout-comparison.json`](layout-comparison.json), [`source-visible-anchors.json`](source-visible-anchors.json), and the visual comparison [`source-local-before-after.png`](source-local-before-after.png) / [`absolute-difference-x3.png`](absolute-difference-x3.png).

## Mobile touch and offline evidence

Fresh Chrome 158 headless mobile emulation used CDP touchStart/touchEnd (45 ms contacts), DPR 1, with a clean Level 2 state. Both sizes started the 05:00 Bunny 18 objective, captured the in-flight object moving to the tray, then selected the remaining two exposed Bunnies. The goal reached 15, the tray cleared, and the pile dropped from 63 to 60 objects.

| CSS viewport | Replay record | Result | Capture sequence |
| --- | --- | --- | --- |
| 390×844 | [`pass10-seed-scale92-level-2-replay.json`](pass10-seed-scale92-level-2-replay.json) | Bunny 18→17→15; 63→60 objects; tray 0; no overflow or JS exceptions. | [opening](pass10-seed-scale92-level-2-opening-390x844.png), [flight](pass10-seed-scale92-level-2-first-pick-mid-action-390x844.png), [settled](pass10-seed-scale92-level-2-first-pick-settled-390x844.png), [triple cleared](pass10-seed-scale92-level-2-after-bunny-triple-390x844.png) |
| 360×640 | [`pass10-phone360-level-2-replay.json`](pass10-phone360-level-2-replay.json) | Bunny 18→17→15; 63→60 objects; tray 0; no overflow or JS exceptions. | [opening](pass10-phone360-level-2-opening-360x640.png), [flight](pass10-phone360-level-2-first-pick-mid-action-360x640.png), [settled](pass10-phone360-level-2-first-pick-settled-360x640.png), [triple cleared](pass10-phone360-level-2-after-bunny-triple-360x640.png) |

A separate 390×844 offline check confirmed service worker `match-out-v25` controls the page with the network disabled. The root, current `index.html`, `styles.css?v=21`, `game.js?v=21`, audio module and all five Level 2 item SVGs were in CacheStorage; all 63 objects rendered with images loaded, no broken assets, and no viewport overflow. Record: [`pass10-offline-mobile-check.json`](pass10-offline-mobile-check.json), screenshot: [`pass10-offline-level-2-390x844.png`](pass10-offline-level-2-390x844.png).

## Remaining fidelity gaps

- The source pile is built from glossy, thick 3D rabbit, corn, carrot and other models with lighting, material, perspective, and occlusion. Local objects remain flatter SVG approximations with materially different silhouettes and shading. Matching the outer envelope and object centers does not reproduce those appearances.
- Only one Level 2 opening frame and one Bunny triple were compared here. Pass 10 does not establish source-faithful booster behavior, winning/failure balance, full campaign progression, later level layouts, or all animations.
- The source recording has mixed audio. This pass did not isolate original music or effect stems or compare audio waveforms; local synthesized music and effects remain unverified against the game.
- Chrome mobile emulation is not a physical Android-device run.

Therefore Pass 10 improves one opening layout and verifies a short interaction at two phone viewport sizes, while **overall fidelity remains NOT PASSED**.

## Reproduction

From the review worktree root, serve the repo at port 4260 and start a separate headless Chrome CDP instance on port 19363. With the current page available at `http://127.0.0.1:4260/match-out/`, run:

```sh
MATCH_OUT_DEBUG_PORT=19363 MATCH_OUT_BASE_URL=http://127.0.0.1:4260/match-out/ PASS_STAGE=pass10-seed-scale92 node match-out/research/mobile-review-2026-12-04/pass-10/mobile-touch-replay.mjs
MATCH_OUT_DEBUG_PORT=19363 MATCH_OUT_BASE_URL=http://127.0.0.1:4260/match-out/ MATCH_OUT_VIEWPORT_WIDTH=360 MATCH_OUT_VIEWPORT_HEIGHT=640 PASS_STAGE=pass10-phone360 node match-out/research/mobile-review-2026-12-04/pass-10/mobile-touch-replay.mjs
MATCH_OUT_DEBUG_PORT=19363 MATCH_OUT_BASE_URL=http://127.0.0.1:4260/match-out/ node match-out/research/mobile-review-2026-12-04/pass-10/offline-mobile-check.mjs
python3 match-out/research/mobile-review-2026-12-04/pass-10/compare_frames.py
python3 match-out/research/mobile-review-2026-12-04/pass-10/compare_layout.py
```

The frame comparison scripts require Python Pillow and NumPy; mobile replay scripts use Node's WebSocket client and Chrome DevTools Protocol.
