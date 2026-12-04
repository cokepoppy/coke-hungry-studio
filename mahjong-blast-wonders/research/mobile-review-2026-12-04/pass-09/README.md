# Mahjong Blast — Pass 09: offline Level 2 touch replay

## Decision

**Not passed** for the requested 80–90% whole-game fidelity. This pass verifies that the mobile web build can reopen and accept a legal Level 2 move with the network disabled. It does not close the source-deal, tile-art, full-campaign, or source-audio gaps from [Pass 08](../pass-08/README.md).

## References

- [Official Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.mahjongtile) describes matching identical free tiles, clearing layouts, timer-free play, and offline play.
- [HURELAX publisher site](https://www.hurelax.com/).
- [IOSTouchplayHD gameplay capture](https://www.youtube.com/watch?v=81miCoAAznE), a third-party recording. The related Pass 08 visual comparison uses the 39.000 s frame at PTS `1167000/29939`, 294×640, SHA-256 `b0a63cf3aa5acf3b229a24ed5537e936d11edcd6eeb63033b7f6ffc06f08ba63`.

## Offline mobile replay

[offline-touch-replay.json](offline-touch-replay.json) and [offline-touch-replay.mjs](offline-touch-replay.mjs) record the run. Chrome 158 used a new profile, mobile emulation at 294×640 CSS px / DPR 1, touch input, and a disabled browser HTTP cache. After the online first visit installed and activated `mahjong-blast-wonders-v19`, the harness disabled network access and reloaded. The document response was served by the service worker (`fromServiceWorker: true`, HTTP 200); the CSS, game script, and worker controller were present after reload.

The game then opened Level 2 offline with 96 tiles, 22 free tiles, score 0, and Matches 2. Two touch taps selected the pair used by the Pass 08 source-counter replay (local tile IDs 52 and 41). The board reached score 30 and Matches 3, with 94 tiles and 23 free tiles remaining. No runtime errors occurred. Screenshots are saved for the offline home, Level 2 opening, and first match:

- [Offline home](offline-home-294x640.png)
- [Level 2 opening](offline-level-2-opening-294x640.png)
- [After the first match](offline-level-2-after-first-match-294x640.png)

This is a desktop Chrome mobile-emulation run, not a physical Android handset test. The three-step source-timed score/counter replay and its image comparison remain documented in Pass 08; this pass exercises one legal move offline.

## Remaining fidelity gaps

- The source Level 2 deal and visible face order still differ. The local regular CSS stack does not reproduce the source's irregular 3D tile pile, bevels, lighting, and shadows.
- Home, settings, daily/event screens, a full level clear/result sequence, later layouts, and failure/retry behavior are not compared here.
- The source recording contains mixed audio rather than separable music and effect stems. This pass makes no cue-level sound-match claim; local procedural audio remains an approximation.
- Physical Android Chrome remains untested.

## Reproduction

From the repository root, run `node mahjong-blast-wonders/research/mobile-review-2026-12-04/pass-09/offline-touch-replay.mjs`. The script starts its local server and a fresh Chrome profile, performs the online install followed by a cache-disabled offline reload, verifies the Level 2 touch move, and writes its JSON trace and screenshots. It requires macOS Google Chrome and Node.js with the built-in WebSocket client.

**Pass status remains NOT PASSED.** The offline rule is now directly verified; it does not establish whole-game visual, gameplay, or audio similarity.
