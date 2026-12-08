# Mahjong Blast / Mahjong Wonders — Pass 14

Date: 2026-12-08  
Branch: `codex/mahjong-blast-wonders`  
Decision: **NOT PASSED; not ready to publish**

## Current reference audit

The current first-party [Google Play listing](https://play.google.com/store/apps/details?hl=en_US&id=com.nebula.mahjongtile) reports an update on Dec 4, 2026 and exposes 24 gallery slots backed by eight unique creatives. All eight were inspected. They are promotional compositions: a tile pyramid, green tile piles, Offline/Relaxing creatives, themed tile faces, a tablet lifestyle image with a green daily board, and a sleep-themed tile montage. The tablet image is angled and framed by lifestyle art; none gives an unobstructed, full-viewport live-game frame for direct pixel registration. The image gallery therefore cannot establish the current live board's exact UI.

The current [Apple listing](https://apps.apple.com/us/app/mahjong-blast/id6747492600) calls the game Mahjong Blast, formerly Mahjong Wonders, and describes timer-free pair matching, daily puzzles, progressive levels, and offline play. The [HURELAX studio site](https://www.hurelax.com/) lists Mahjong Blast but does not provide a readable gameplay capture. The Google Play gallery's green 3D promo look differs from the direct playable-screen footage available in the 2025 recording; this pass does not treat promotional art as an exact gameplay screen.

The only usable direct gameplay frame remains the third-party [IOSTouchplayHD 2025 recording](https://www.youtube.com/watch?v=81miCoAAznE), Level 2 at 39.000s / PTS `1167000/29939`, 294×640, SHA-256 `b0a63cf3aa5acf3b229a24ed5537e936d11edcd6eeb63033b7f6ffc06f08ba63`. A newer third-party [Level 115–116 video](https://www.youtube.com/watch?v=q8zgtlXkMac) by M & Z is listed as published 2026-09-10, but its player returned “Unable to play media” during this review, so it supplied no new visual or timing evidence. Neither video is first-party footage.

## Pass 14 change and comparison

Adjusted only the reference Level 2 HUD label/value colors toward the muted labels and pale values in the 39.000s source frame. Same-size, unregistered RGB diagnostics at 294×640 show:

| Region | Pass 13 MAE /255 | Pass 14 MAE /255 | Pixels within max-channel Δ16 (Pass 13 → 14) |
|---|---:|---:|---:|
| Full frame | 31.2198 | **31.1315** | 37.68% → 37.69% |
| Board ROI `(25,105)–(270,510)` | 46.8470 | 46.8470 | 22.48% → 22.48% |
| HUD | 22.9918 | **22.0498** | 7.41% → 7.48% |
| Powerups ROI | 13.1825 | 13.1825 | 81.24% → 81.24% |

These are raw pixel errors and a threshold count, not perceptual similarity percentages. The complete metrics, source hash, and source/local comparison sheet are in [comparison.json](comparison.json) and [source-local-comparison.png](source-local-comparison.png). Two exploratory edits were rejected: larger dot pips slightly increased board error, and added board jitter/rotation raised board MAE to 47.0987; neither remains in the game code.

## Mobile touch and offline replay

Fresh-profile Chrome 158 Android-viewport emulation ran at 294×640 and 390×844 CSS pixels. Cache v24 activated, then the app reopened from the service worker with network disabled. Both runs opened the 96-tile Level 2 board with 22 free tiles; tapping a legal pair changed score `0→30`, Matches `2→3`, remaining tiles `96→94`, and free tiles `22→23`. No runtime errors occurred. This is desktop Chrome touch emulation, not a physical Android test.

- [294×640 replay](offline-touch-replay-294x640.json) and [opening](offline-level-2-opening-294x640.png)
- [390×844 replay](offline-touch-replay-390x844.json) and [opening](offline-level-2-opening-390x844.png)
- Executable [replay script](offline-touch-replay.mjs); `compare_native.py` reproduces the comparison metrics.

## Remaining gaps

- The Level 2 tile arrangement, visible face sequence, layer overlap and dimensional art still differ substantially; its board ROI remains the largest measured error.
- The modern official gallery does not show a directly comparable live-game frame, and the current 2026 gameplay video could not be played. Current-build gameplay, home/daily/event flows, later levels, win/result timing, and physical Android touch remain unverified.
- Original music and clean game-only sound effects were not isolated from the 2025 recording. Local Web Audio remains synthesized and is not a sound-match claim.

**Pass 14 does not demonstrate 80–90% whole-game fidelity. Keep the release catalog empty and do not deploy this game.**
