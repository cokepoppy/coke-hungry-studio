# Mahjong Blast / Mahjong Wonders — Pass 13

Date: 2026-12-08
Branch: `codex/mahjong-blast-wonders`
Decision: **NOT PASSED; not ready to publish**

## Reference audit

The current first-party [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.mahjongtile) identifies Mahjong Blast by Nebula Studio and says it uses free identical-tile pairs, has no timer, includes daily layouts and progressive levels, and works offline. On this review date its page reported an update on Dec 4, 2026. The current [App Store listing](https://apps.apple.com/us/app/mahjong-blast/id6747492600) says Mahjong Blast was formerly Mahjong Wonders.

The first three Google Play gallery image links were opened and inspected directly:

1. [Screenshot 1](https://play-lh.googleusercontent.com/oQrSZp_WpfjHMylFdx9Jm91If1V5oX9dvymc9RF4tt0epqTnW_jpWWJNBhwOMVKlVvUlGuz46UEjxUHQuBE=w526-h296) is a wide green promotional illustration labeled “Mahjong Match 3D”.
2. [Screenshot 2](https://play-lh.googleusercontent.com/ZmsdjmR90zTzOa_EiqkhtFEzpWeakV6g5TNPaydnInSiCvsYb_4V0bkMn5W4UHbmMJVF6oh9wDX6VUI_7ZrTgw=w526-h296) is a green tile-pile promotional image labeled “Match”.
3. [Screenshot 3](https://play-lh.googleusercontent.com/oSfXT5hig7tzaHMP24sf_7IeIc0S7E9RNyHWVo5ZtUJRDGC_WkG6G5Nlc82Yr0wN1V5zgT-ZWGGfT9j7VTtgag=w526-h296) is another green tile-pile promo image labeled “Clear”.

These are promotional art, not directly comparable gameplay frames. They do not justify replacing the observed play screen with an advertisement composition. The timestamped gameplay evidence still comes from the third-party [IOSTouchplayHD 2025 capture](https://www.youtube.com/watch?v=81miCoAAznE), Level 2 opening at 39.000 s / PTS `1167000/29939`, source frame SHA-256 `b0a63cf3aa5acf3b229a24ed5537e936d11edcd6eeb63033b7f6ffc06f08ba63`. No first-party gameplay video was found in this review.

## Pass 13 change and comparison

Level 2's stack previously stayed 38.5 px per tile wide even at a 390 px viewport. Its board was also 8 px below the source position. The board now preserves 38.5 px at the 294 px reference width, scales tile width with the stage at wider widths, and uses `translateY(0) scaleY(1.016)` to align the opening stack vertically.

At the source's native 294×640 viewport, the visible tile union is x `44.56–249.45`, y `123.18–491.94`; the source screenshot's estimated stack is x `45–249`, y `125–495`. At 390×844 the local tile union becomes x `61.13–328.86`, y `169.41–657.72`, versus a width-scaled source estimate near x `60–331`, y `166–657`.

Unregistered same-size RGB diagnostics against the 2025 source frame show:

| Region | Pass 12 MAE | Pass 13 MAE | Pixels within max-channel Δ16 (Pass 12 → 13) |
|---|---:|---:|---:|
| Full 294×640 frame | 31.8148 | 31.2198 | 36.97% → 37.68% |
| Board ROI `(25,105)–(270,510)` | 47.9752 | 46.8470 | 21.13% → 22.48% |
| HUD | 22.9918 | 22.9918 | 7.41% → 7.41% |
| Powerups ROI | 14.7209 | 13.1825 | 77.84% → 81.24% |

These are raw-pixel diagnostics for one screenshot and are not perceptual similarity scores. The source deal, tile faces, tile depth, and overlap ordering still differ. The comparison sheet is [here](source-local-comparison.png); measurements and hashes are in [comparison.json](comparison.json).

![Pass 13 source and local Level 2 comparison](source-local-comparison.png)

## Mobile interaction and offline check

The fresh-profile Chrome 158 Android-UA emulator ran at 294×640 and 390×844 CSS px with the browser cache disabled. The v23 service worker activated, the network was turned off, and the app reloaded from the worker cache. At both sizes Level 2 opened with 96 tiles, 22 free tiles, score 0 and Matches 2; touching the first seeded pair removed two tiles and changed score `0→30`, Matches `2→3`, free tiles `22→23`. No JavaScript runtime errors occurred. This is browser emulation, not physical Android Chrome.

- [294×640 offline replay](offline-touch-replay.mjs) — [trace](offline-touch-replay.json)
- [390×844 opening](offline-level-2-opening-390x844.png)
- [390×844 first-pair state](offline-level-2-after-first-match-390x844.png)
- The script can be run at either viewport with `MAHJONG_WIDTH`, `MAHJONG_HEIGHT`, `MAHJONG_PORT` and `MAHJONG_CDP_PORT` environment variables.

## Remaining gaps

- The source deal and irregular overlap graph are not transcribed; most visible tile faces differ.
- The Google Play promotional images do not verify current live gameplay colors or gameplay board geometry. The 2025 blue-board recording may represent an older build.
- Home, settings, daily/event screens, later levels, full result flow, exact combo/score timing, physical-device touch, and original music/effects are not fully compared.
- The recording's audio is mixed, and no clean original music/SFX stems were found.

Pass 13 improves one Level 2 opening geometry and establishes v23 offline touch evidence. It does **not** demonstrate the requested 80–90% overall fidelity and the game remains **not passed**.
