# Mahjong Blast — Level 2 board and tool placement

**Decision: not passed** at the 80–90% whole-game target. This pass remeasures the Level 2 board and lower controls against the exact 39.000s frame from the 2025 third-party gameplay capture and adjusts their size and placement.

## References

- Gameplay frame: [IOSTouchplayHD recording](https://www.youtube.com/watch?v=81miCoAAznE), exact-decoded at 39.000s / PTS 1167000/29939, 294×640. Source PNG SHA-256: b0a63cf3aa5acf3b229a24ed5537e936d11edcd6eeb63033b7f6ffc06f08ba63.
- Official sources checked: [Nebula Studio / HURELAX](https://www.hurelax.com/) and [Google Play](https://play.google.com/store/apps/details?id=com.nebula.mahjongtile). The listing confirms the matching rules and timer-free, offline, progressive play. Its screenshot pixels were not accessible in this pass; no store-gallery pixel comparison is claimed.
- The capture shows a dense layered board and two large rounded-square blue-and-gold controls. The local board was 4% wider and taller than the source estimate, and its controls were smaller and closer together.

## Changes

- Reduced the reference Level 2 tile width from 53 to 51 CSS px, then shifted the board up 6 CSS px after resizing. At 390×844 / DPR2 the board now measures 264.59×487.36 CSS px; its source estimate is about 263×496 CSS px.
- Enlarged the shuffle and hint controls from 42px circular icons to 60px rounded squares, expanded their spacing, shifted their group 4px to the right, and raised it 5 CSS px.
- Added the Level 2 reference presentation class so the lower controls and board sizing do not change other modes.
- Updated the app asset URL and service worker to v16. The worker now awaits both stale-cache cleanup and clients.claim during activation.

## Frame diagnostics

Local Chrome screenshot: 780×1688 device pixels at 390×844 CSS px / DPR2. The local image was resized to 294×640 with Lanczos; no crop, registration, or color correction was used.

| Region | Pass 05 | Pass 06 | Pass 07 | Pass 07 pixels within max-channel Δ16 |
|---|---:|---:|---:|---:|
| Full frame RGB MAE | 39.3613 | 36.4683 | 33.1541 | 35.16% |
| Board RGB MAE | 66.1925 | 59.8625 | 57.4109 | 10.83% |
| Powerups RGB MAE | 26.9304 | 26.9028 | 11.2926 | 80.47% |

These are raw error diagnostics, **not similarity percentages**. The improvement is concentrated in frame size/position and the two controls; exact deal, faces, irregular stack silhouette and 3D art remain different.

- [Source frame](source-39.000s.png)
- [390×844 local opening capture](level-2-source-counter-opening-390x844.png)
- [Aligned 294×640 local frame](aligned-local-opening-294x640.png)
- [Three-times difference preview](absolute-difference-opening-x3.png)
- [Region measurements](comparison.json)

## Touch and runtime replay

Chrome 158 Headless used mobile emulation at 390×844 CSS px / DPR2 and one touch point; this is not a physical Android phone. The Level 2 opening contains 96 tiles and 22 free tiles. Three legal matches clear by touch for scores 30→70→120, with Matches 2→3→3→2 and no runtime exceptions.

The fresh Headless Chrome profile activated mahjong-blast-wonders-v16 and created its cache, but the page still reported navigator.serviceWorker.controller as null after reload. The replay therefore records offline reopen as **unverified**; prior v12 offline evidence in pass-05 does not prove this fresh v16 install. The activation handler now awaits clients.claim, but that change did not make this browser report a controller.

The full replay trace, screenshots and hashes are in [source-counter-touch-replay.json](source-counter-touch-replay.json). Re-run with the project server on port 4244 and Chrome remote debugging on port 19254:

~~~
node mahjong-blast-wonders/research/mobile-review-2026-12-03/pass-07/source-counter-touch-replay.mjs
python3 mahjong-blast-wonders/research/mobile-review-2026-12-03/pass-07/compare_frames.py
~~~

## Audio and remaining gaps

The available YouTube AAC remains a mixed soundtrack: action-aligned bursts were observable, but no clean music or effect stems were available. This pass makes no audio change and does not claim a cue match. The local Web Audio is still an original approximation.

Exact tile art/deal, stack geometry, home/settings/daily/event screens, full level and result progression, physical Android behavior, and fresh-install offline control remain open. The gameplay capture is third-party historical footage and may show another app version. Overall status remains **not passed**.
