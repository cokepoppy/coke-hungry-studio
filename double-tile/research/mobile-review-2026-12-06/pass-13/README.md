# Double Tile! — Pass 13: source-cropped Level 2 cap cards

**Whole-game fidelity decision: NOT PASSED.** This pass replaces the four topmost Level 2 cap-card faces with exact pixel crops from one recorded source frame. The implementation improves the same-frame board comparison, but the remaining board, game flow, art, and audio differences prevent an 80–90% whole-game claim.

## Reference and source treatment

- The reference is the third-party KHG [Levels 1–20 recording](https://www.youtube.com/watch?v=SMKgqPO_QaE), requested at 12.6817 s and decoded at 12.681656 s, PTS `1141349/90000`. Native crop and retained source frame are 346×640; source PNG SHA-256 is `039f6511fb21273666e17989a6e439a8642943c8936da183c9d7fe7bf3a49b85`.
- Pass 12 maps local fixture IDs 52–55 to the visible top row: snowman, snowflake, snowman, and ornament. These IDs are local fixtures, not source-game tile IDs. The retained crops are 48×54 source pixels from `[96,123,144,177]`, `[143,123,191,177]`, `[190,123,238,177]`, and `[237,123,285,177]` respectively.
- The sprite PNGs are direct crops with no scaling, recoloring, or added pixels. The ornament crop also includes a few source pixels from the overlapping background region at its right edge; it reproduces this one opening frame and is not a clean standalone production asset. During gameplay, the sprite remains on its interactive tile button and disappears with that tile.

## Visual comparison

The baseline is Pass 12's `local-after-346x640.png`, copied byte-for-byte. The new capture uses 346×640 CSS px, DPR 1, Chrome 158 Headless, with the same deterministic Level 2 fixture. `compare_pass13.py` compares source, before, and after without alignment or color correction. RGB MAE is a 0–255 error metric, **not** a similarity percentage.

| Region | Pass 12 baseline MAE | Pass 13 MAE | Δ16-or-less pixels, before → after |
|---|---:|---:|---:|
| Full frame | 45.8080 | 43.1184 | 0.435784 → 0.464934 |
| Board | 72.9353 | 68.1969 | 0.169337 → 0.220691 |
| Tile footprint | 77.2855 | 72.1776 | 0.134781 → 0.190139 |
| Annotated front stack | 71.7212 | 51.0163 | 0.172449 → 0.396899 |
| Mapped lower stack | 79.2408 | 79.2408 | 0.137083 → 0.137083 |

The HUD and booster regions are unchanged (`9.8525` and `21.4758` MAE). [The source/before/after sheet](source-before-after-sheet.png) shows the four card crops in place. [Comparison JSON](comparison.json) includes hashes and all measured regions.

A generic cool-white tile-skin experiment was measured and rejected: its board MAE worsened from `72.9353` to `76.0537` and tile-footprint MAE from `77.2855` to `80.6266`. The app's original tile skin was restored. The rejected capture and metrics are retained as [the rejected gray-skin result](rejected-gray-skin-experiment-346x640.png) and [its measurements](rejected-gray-skin-comparison.json); the shipped code uses only the four source crops.

## Mobile touch and asset availability

`touch-source-sprite.mjs` uses Chrome 158 Headless at 390×844 CSS px, DPR 1, with mobile touch emulation. A touch selects source-sprite tile 52, then selects an exposed matching snowman (tile 30). Both clear successfully: 56→54 remaining tiles, score `0→240`, visible Matches `3→4`, and zero runtime errors. The trace verifies the center hit target resolves to tile 52 and that all four source sprite files are in the active v38 service-worker cache. This is a desktop browser touch emulation, not a physical Android test or an offline reload claim.

## Remaining gaps

- **NOT PASSED at 80–90%.** Only four of 56 local cards use source crops; the source/local board still differs in its unreadable hidden map, card art, exact overlap/cover graph, lower stack, and overall composition. The extracted source crop is a local fixture asset tied to this one static state.
- The game has not been checked against full opening-to-win, fail/retry, hint/shuffle, later-level, or current special-tile footage in this pass. The 390×844 replay covers one matching-pair path.
- The source recording has mixed audio; clean original music, pair effects, combo voice, and timing are unavailable. Local synthesized audio remains unverified against those cues.
- No physical handset or sustained frame-rate check was used.

## Reproduction and integrity

From the repository root, run `python3 -m http.server 4338 --bind 127.0.0.1` and open a Chrome CDP endpoint on port 19254. Then run:

```sh
CHROME_DEBUG_PORT=19254 DOUBLE_TILE_BASE_URL=http://127.0.0.1:4338/double-tile/ node double-tile/research/mobile-review-2026-12-06/pass-13/capture-opening.mjs
python3 double-tile/research/mobile-review-2026-12-06/pass-13/compare_pass13.py
CHROME_DEBUG_PORT=19254 DOUBLE_TILE_BASE_URL=http://127.0.0.1:4338/double-tile/ node double-tile/research/mobile-review-2026-12-06/pass-13/touch-source-sprite.mjs
shasum -a 256 -c double-tile/research/mobile-review-2026-12-06/pass-13/SHA256SUMS
```

All source, captures, scripts, metrics, sprite files, and this report are covered by [SHA256SUMS](SHA256SUMS).
