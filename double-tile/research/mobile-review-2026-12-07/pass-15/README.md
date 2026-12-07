# Double Tile! — Pass 15 source-frame card art

**Decision: not passed for the requested 80–90% whole-game fidelity.** This pass replaces 20 more generated Level 2 faces with crops from the exact source frame, bringing source-backed art to 28 of 56 local fixture tiles. The source pile, cover map, other levels, and full product flow remain incomplete.

## Reference and method

- Third-party [KHG Levels 1–20 gameplay recording](https://www.youtube.com/watch?v=SMKgqPO_QaE), Level 2 at decoded **12.681656 s**, PTS `1141349/90000`, 346×640. Source frame SHA-256: `039f6511fb21273666e17989a6e439a8642943c8936da183c9d7fe7bf3a49b85`.
- The official [Google Play listing](https://play.google.com/store/apps/details?id=com.hungrystudio.mahjong) confirms the identical exposed-tile matching loop, Hint/Shuffle tools, and level progression. The listing does not provide exact deal or cover-map data.
- The Pass 14 source image was copied byte-for-byte to `assets/source-level2/frame-12.6817s.png`. Twenty annotated tile buttons now use that shared screenshot as a CSS background and select the source rectangle from the image. This preserves the observed card face, material, overlap, and underlying pixels at its mapped position. The 20 local fixture IDs are not source-game IDs; some crop regions include other cards visible in the same screenshot, so these are positioned frame patches rather than clean isolated tile assets.
- Eight previous cards still use their individual source PNG crops. Total source-backed tiles: **28/56**. The remaining board still uses local inferred art and layout.

## Native-size comparison

`compare_pass15.py` compares the exact source frame with Pass 14 and Pass 15 captures at 346×640, with no resize, registration, or color correction. RGB MAE is a raw image error measure, not a perceptual similarity percentage.

| Region | Pass 14 MAE /255 | Pass 15 MAE /255 | Pixels with max-channel Δ≤16, before → after |
|---|---:|---:|---:|
| Full frame | 40.4474 | **26.6298** | 49.4003% → 63.1828% |
| Board | 63.4898 | **39.1476** | 27.1998% → 51.4766% |
| Tile footprint | 67.0892 | **40.9400** | 24.5489% → 50.6235% |
| Mapped lower stack | 79.2408 | **39.1854** | 13.7083% → 51.5615% |

HUD and booster crops are unchanged. See [comparison.json](comparison.json) and the [source / before / after sheet](source-before-after-sheet.png).

## Touch and offline checks

- At both 390×844 and 360×640 CSS px with Chrome touch emulation, tile 31 (H-blue) and tile 47 (H-blue) clear as a pair: 56→54 tiles, score 0→240, Matches 3→4, no runtime errors. Tile 31's center is visibly overlapped by tile 35, so the test taps its exposed upper edge and confirms `elementFromPoint` hits tile 31.
- A fresh Chrome 158 profile installs `double-tile-shell-v42`, goes offline, opens all 56 Level 2 tiles, loads all 28 source-backed art positions from cache, and clears the same H-blue pair with no runtime errors.
- These are desktop Chrome mobile/touch emulations, not physical Android handset checks.

Traces and screenshots:

- [390×844 touch replay](touch-source-frame-pair-390x844.json), [360×640 touch replay](touch-source-frame-pair-360x640.json)
- [Offline replay](offline-check.json), [offline capture](offline-level2-source-frame-pair-390x844.png)

Reproduce with the project served at port 4338 and Chrome DevTools ports 19254/19294:

```sh
DOUBLE_TILE_BASE_URL=http://127.0.0.1:4338/double-tile/ CHROME_DEBUG_PORT=19254 node double-tile/research/mobile-review-2026-12-07/pass-15/capture-opening.mjs
python3 double-tile/research/mobile-review-2026-12-07/pass-15/compare_pass15.py
DOUBLE_TILE_BASE_URL=http://127.0.0.1:4338/double-tile/ CHROME_DEBUG_PORT=19254 node double-tile/research/mobile-review-2026-12-07/pass-15/touch-source-frame-pair-390x844.mjs
DOUBLE_TILE_BASE_URL=http://127.0.0.1:4338/double-tile/ CHROME_DEBUG_PORT=19254 node double-tile/research/mobile-review-2026-12-07/pass-15/touch-source-frame-pair-360x640.mjs
DOUBLE_TILE_BASE_URL=http://127.0.0.1:4338/double-tile/ CHROME_DEBUG_PORT=19294 node double-tile/research/mobile-review-2026-12-07/pass-15/offline-check.mjs
```

## Remaining gaps

- The local Level 2 board still uses an inferred 56-tile fixture and approximate back-card arrangement. Source visible-face mapping covers only part of the full stack; the exact opening deal and cover/blocker graph are not recovered.
- Home, settings, retry, full clear/loss, later levels, reward/economy flow, and booster semantics have not been compared end to end.
- The source recording audio mixes music and effects; isolated original stems are unavailable. This pass makes no music or sound-effect match claim.
- No physical Android Chrome test was performed. Whole-game 80–90% fidelity is not demonstrated; Double Tile remains **not passed**.
