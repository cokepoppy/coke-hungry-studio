# Double Tile! — Pass 14: second source-visible row

**Decision: NOT PASSED for the requested 80–90% whole-game fidelity.** This pass replaces another four Level 2 tile faces with direct source-frame crops and confirms that those source-art tiles still select, match, clear, and load offline. The deeper board, full catalog, and original audio remain substantially unverified.

## References

- First-party [Google Play listing](https://play.google.com/store/apps/details?id=com.hungrystudio.mahjong): pair identical exposed tiles, plan ahead, use Hint/Shuffle, and play through hundreds of levels. It does not provide exact board data or full rules.
- Third-party [KHG Levels 1–20 gameplay recording](https://www.youtube.com/watch?v=SMKgqPO_QaE), Level 2 opening at decoded **12.681656 s**, PTS `1141349/90000`. The retained source frame is 346×640, SHA-256 `039f6511fb21273666e17989a6e439a8642943c8936da183c9d7fe7bf3a49b85`.
- The visible second stack row at source x/y bounds `[50,178,98,232]`, `[120,179,168,233]`, `[167,179,215,233]`, and `[243,179,291,233]` shows snowflake, K, reindeer, and ornament. These map to local deterministic fixture IDs 40–43; the IDs are not recovered source-game identifiers.

## Product change

The previous Level 2 build used direct source crops only for cap tiles 52–55. This pass adds four unscaled 48×54 PNG crops for tiles 40–43 and keeps them on the existing interactive tile buttons. All eight source sprites are declared in the v39 service-worker shell; the HTML/CSS/JS cache URLs are bumped to v39.

## Same-frame comparison

The 346×640 source, before, and after frames use the same deterministic Level 2 fixture, with no alignment or color correction. `compare_pass14.py` compares the source to the Pass 13 capture and this pass's capture. Raw RGB MAE is a pixel-error diagnostic, **not** a similarity percentage.

| Region | Before MAE /255 | After MAE /255 | Pixels with max-channel Δ≤16, before → after |
|---|---:|---:|---:|
| Full frame | 43.1184 | **40.4474** | 46.4934% → 49.4003% |
| Board | 68.1969 | **63.4898** | 22.0691% → 27.1998% |
| Tile footprint | 72.1776 | **67.0892** | 19.0139% → 24.5489% |
| Two mapped front rows | 51.0163 | **29.9292** | 39.6899% → 62.1454% |
| Mapped lower stack | 79.2408 | 79.2408 | unchanged |

The two-row improvement is the largest and most relevant result. The lower stack stays identical because this pass did not change its 48 tiles. See [`comparison.json`](comparison.json) and the [source / before / after sheet](source-before-after-sheet.png).

## Touch and offline evidence

Chrome 158 Headless mobile/touch emulation selected the new source-sprite ornament at ID 43 and paired it with the exposed matching ornament at ID 55 at both 390×844 and 360×640 CSS px, DPR 1. In both replays the board changed 56→54 tiles, score 0→240, Matches 3→4, with no runtime errors. This is not a physical Android test. Traces and captures are in [`touch-source-sprite.json`](touch-source-sprite.json) and [`touch-source-sprite-360x640.json`](touch-source-sprite-360x640.json).

A separate fresh-profile replay installed `double-tile-shell-v39`, reloaded with network disabled, opened Level 2 with all 56 tiles, fetched all eight source sprites from cache, and cleared the same pair offline. The screenshot and trace are [`offline-level2-390x844.png`](offline-level2-390x844.png) and [`offline-check.json`](offline-check.json).

## Remaining differences

- Only 8 of 56 local tiles now use source crops. The source/local opening still differs across the lower board's source faces, irregular placements, overlaps, shadow/material, and unrecovered cover map. Board-region MAE remains 63.4898/255; this pass cannot justify an overall fidelity percentage.
- The recording's tutorial supports upper-tile and side-blocking rules, while the store confirms pair matching and Hint/Shuffle. The exact Level 2 face order, hidden map, full blocker graph, score formula, booster costs/refills, and later level layouts are still unknown.
- No isolated original soundtrack or effect stems were found. This pass changes no audio and makes no music/effect similarity claim.
- Browser touch emulation is not a physical Android Chrome test; home/result, complete win/loss/retry, and other levels were not reverified in this pass.

## Reproduction

Serve `double-tile/` at `/double-tile/` on port 4338 and open Chrome DevTools Protocol ports 19293/19294. Run:

```sh
CHROME_DEBUG_PORT=19293 DOUBLE_TILE_BASE_URL=http://127.0.0.1:4338/double-tile/ node double-tile/research/mobile-review-2026-12-07/pass-14/capture-opening.mjs
python3 double-tile/research/mobile-review-2026-12-07/pass-14/compare_pass14.py
CHROME_DEBUG_PORT=19293 DOUBLE_TILE_BASE_URL=http://127.0.0.1:4338/double-tile/ node double-tile/research/mobile-review-2026-12-07/pass-14/touch-source-sprite.mjs
CHROME_DEBUG_PORT=19293 DOUBLE_TILE_BASE_URL=http://127.0.0.1:4338/double-tile/ node double-tile/research/mobile-review-2026-12-07/pass-14/touch-source-sprite-360x640.mjs
CHROME_DEBUG_PORT=19294 DOUBLE_TILE_BASE_URL=http://127.0.0.1:4338/double-tile/ node double-tile/research/mobile-review-2026-12-07/pass-14/offline-check.mjs
```

