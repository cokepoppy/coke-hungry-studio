# Rotate Rings — Pass 10: HUD calibration and compact-phone touch replay

## Decision

**Not passed for 80–90% whole-game fidelity.** This pass adjusts the shared Level/Score/settings HUD against one source-matched Level 12 opening frame. It improves the measured HUD crops, with a small whole-frame improvement; the board image itself is unchanged. The source recording does not reveal Level 12's later solution.

## Reference frame

- Gameplay reference: [IOSTouchplayHD's third-party 60 fps recording](https://www.youtube.com/watch?v=tJ0kVDFUmQU), at **240.0 s**, PTS **3,686,400 / 15,360**.
- Source frame: [`frame-00030-req-240.000000-pts-3686400.png`](../../mobile-review-2026-12-04/pass-08/source-frames/opening-states/frame-00030-req-240.000000-pts-3686400.png), 588×1280, SHA-256 `6cc5e30211c2519b27f280866fce5abafe7cf2270d12c73973a5e9b59ee268ec`.
- Local before image is the exact Pass 09 capture, 588×1280, SHA-256 `b7f2869895a9131bf4b76f0af511db6a5ceb90cfbf2fb5046c19f21e7f4a884e`. Local after is `local-level-12-after-588x1280.png`, SHA-256 `2acc775321184551392c1246dae9d7cd80086fedc58e563bc22cd56888fa25c4`.
- Comparison uses same-size raw RGB with no registration or color correction. The focus regions are fixed crops from the full-resolution source capture, listed in [`comparison.json`](comparison.json). MAE values are image-error diagnostics, not similarity percentages.

## HUD changes and measured result

The source HUD has a smaller, higher Level title, a larger Score line positioned slightly lower, and a smaller settings button aligned nearer the right edge. The shared HUD CSS was tuned to those details. The previous Level 12 ring geometry and colors were left unchanged.

| Crop | Pass 09 MAE | Pass 10 MAE | Change |
|---|---:|---:|---:|
| Full frame | 13.0943 | **13.0310** | −0.0633 |
| HUD y=0–330 | 6.4388 | **6.1934** | −0.2454 |
| Level title x=205–383, y=112–170 | 18.7097 | **17.9882** | −0.7215 |
| Score x=180–408, y=246–318 | 26.3578 | **25.2137** | −1.1441 |
| Settings x=492–578, y=103–180 | 17.2357 | **14.0070** | −3.2287 |
| Board x=20–568, y=330–1050 | 20.5071 | 20.5071 | unchanged |

Pass 10's Score crop has lower MAE but slightly fewer pixels within a strict per-pixel delta threshold; the change should be read as a modest regional improvement, not an across-the-board match. The full frame remains far from pixel-identical, and most of its pixels are background.

## Mobile touch checks

The existing Level 12 local blueprint was replayed with Chrome mobile touch emulation at both 392×853 CSS px / DPR 1.5 and 360×640 CSS px / DPR 1. At each viewport, ten local authored release actions cleared the board, reached 1,000 points, and opened the result dialog. No JavaScript/runtime errors were recorded. Detailed action traces and screenshots are in [`touch-replay.json`](touch-replay.json) and [`touch-replay-360x640.json`](touch-replay-360x640.json). A fresh-profile offline reload also confirms service-worker cache `rotate-rings-v15` serves Level 1, `styles.css`, and `game.js` without network access; see [`service-worker-check.json`](service-worker-check.json).

This only verifies that the edited HUD and existing local board remain touch-operable. The ten-move Level 12 route follows the local authored blueprint; it is not confirmed by the source video.

## Remaining fidelity gaps

- The source clip shows only the Level 12 opening, not its actual move order, score progression, later states, or result screen.
- Ring and rod surfaces, fittings, overlaps, and physics are still SVG approximations of the source's rendered 3D pieces.
- The sampled video does not cover the whole campaign; Levels 5–8 and later authored progression remain unverified.
- The source recording has mixed audio. No original music/effect stems were available for isolation or direct comparison; local synthesized audio is not claimed to match.
- Touch was emulated in desktop Chrome, not tested on a physical Android phone.

## Reproduction

From the review worktree root, serve the game with `python3 -m http.server 8429 --directory rotate-rings`, launch Chrome headless with CDP ports 20451 and 20452, then run `node rotate-rings/research/mobile-review-2026-12-07/pass-10/touch-replay.mjs`, `node rotate-rings/research/mobile-review-2026-12-07/pass-10/touch-replay-360x640.mjs`, and `node rotate-rings/research/mobile-review-2026-12-07/pass-10/service-worker-check.mjs`. Rebuild the comparison with `python3 rotate-rings/research/mobile-review-2026-12-07/pass-10/compare_frames.py`; verify archived files with `shasum -a 256 -c rotate-rings/research/mobile-review-2026-12-07/pass-10/SHA256SUMS.txt`.
