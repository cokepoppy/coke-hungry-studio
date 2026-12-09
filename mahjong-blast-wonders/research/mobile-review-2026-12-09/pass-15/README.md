# Mahjong Blast / Mahjong Wonders — Pass 15

Date: 2026-12-09  
Branch: `codex/mahjong-blast-wonders`  
Decision: **NOT PASSED; not ready to publish**

## Reference and scope

- The current first-party [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.mahjongtile) identifies Mahjong Blast by Nebula Studio. Its listing describes untimed pair matching, hundreds of levels, daily layouts and offline play. The current gallery is promotional and does not provide a direct, unobstructed live-screen frame.
- The direct gameplay comparison remains the third-party [IOSTouchplayHD 2025 recording](https://www.youtube.com/watch?v=81miCoAAznE), Level 2 at 39.000 seconds / PTS `1167000/29939`, native `294×640`, SHA-256 `b0a63cf3aa5acf3b229a24ed5537e936d11edcd6eeb63033b7f6ffc06f08ba63`. This is the earlier Mahjong Wonders presentation; the current-version boundary remains unverified.
- This pass changes only the Level 2 booster button silhouette. The source frame shows circular blue-and-gold buttons; the local Level 2 had rounded squares.

## Change and pixel evidence

For Level 2, the `.tool-icon` border radius changes from `10px` to `50%`. The control size, color, icons, placement, tile board, game rules and audio remain unchanged. Service Worker cache advances from v24 to v25.

The same-size, unregistered RGB comparison uses the source frame and fresh `294×640` Chrome captures. Raw MAE is on a 0–255 scale; lower is closer. Threshold fractions count pixels whose maximum channel error is at most 16. Neither measure is a perceptual similarity percentage.

| Region | Pass 14 MAE | Pass 15 MAE | Pixels within Δ16, Pass 14 → 15 |
|---|---:|---:|---:|
| Full frame | 31.1315 | **31.0714** | 37.69% → 37.73% |
| Board | 46.8470 | 46.8470 | 22.48% → 22.48% |
| HUD | 22.0498 | 22.0498 | 7.48% → 7.48% |
| Powerups | 13.1825 | **12.7551** | 81.24% → 81.52% |
| Left booster | 26.6352 | **24.6744** | 52.27% → 53.38% |
| Right booster | 28.0837 | **27.7973** | 51.75% → 52.11% |

The board, largest visual mismatch, is unchanged. See the [comparison sheet](source-local-comparison.png) and [machine-readable metrics](comparison.json).

## Touch and offline replay

Chrome 158 mobile emulation was run offline after a fresh Service Worker install at both `294×640` and `390×844` CSS pixels. Each run opens the 96-tile Level 2 board with 22 free tiles, selects a legal pair, and reaches score `0→30`, Matches `2→3`, remaining tiles `96→94`, and 23 free tiles. Both runs report zero app runtime errors and the expected v25 worker controls the offline route.

- [294×640 replay JSON](offline-touch-replay-294x640.json), [opening image](offline-level-2-opening-294x640.png), [post-match image](offline-level-2-after-first-match-294x640.png)
- [390×844 replay JSON](offline-touch-replay-390x844.json), [opening image](offline-level-2-opening-390x844.png), [post-match image](offline-level-2-after-first-match-390x844.png)

These are desktop Chrome touch-emulation runs, not physical Android tests.

## Audio and remaining gaps

No audio code changed. The available gameplay recording mixes music and effects; clean source stems were not available for a reliable sound comparison. The local Web Audio remains an approximation.

The source board arrangement, visible face order, layered 3D tile artwork, current-build UI, home/daily/event flow, full clear/result, later levels, and physical Android behavior remain unverified or materially different. **This single-control correction does not approach proof of 80–90% whole-game fidelity. Keep the game out of the release catalog and do not deploy it.**

## Reproduce

From the repository root:

```sh
MAHJONG_PORT=4285 MAHJONG_CDP_PORT=19265 MAHJONG_WIDTH=294 MAHJONG_HEIGHT=640 node mahjong-blast-wonders/research/mobile-review-2026-12-09/pass-15/offline-touch-replay.mjs
MAHJONG_PORT=4286 MAHJONG_CDP_PORT=19266 MAHJONG_WIDTH=390 MAHJONG_HEIGHT=844 node mahjong-blast-wonders/research/mobile-review-2026-12-09/pass-15/offline-touch-replay.mjs
python3 mahjong-blast-wonders/research/mobile-review-2026-12-09/pass-15/compare_powerups.py
shasum -a 256 -c mahjong-blast-wonders/research/mobile-review-2026-12-09/pass-15/SHA256SUMS.txt
```
