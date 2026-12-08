# Block Blast! — Pass 14: Classic red block color alignment

Review date: 2026-12-08 · Branch: `codex/block-blast` · Whole game: **NOT PASSED**

## Source

The visual reference is the official [Block Blast! Google Play listing](https://play.google.com/store/apps/details?id=com.block.juggle) for the 8×8 board and row/column clear rules, plus the official [Block Blast “Challenging the highest score in 60s” video](https://www.youtube.com/watch?v=v1fSYaYFghE). The color comparison uses source frame PTS **459776** (29.933333 s on the 15360 timescale), preserved in the [Pass 13 frame archive](../../local-review-2026-12-07/pass-13/source-green-board/frame-00029-req-029.966657-pts-459776.png) with the adjacent event frame and source hashes. The video includes a promotional banner and a Combo callout that cover parts of the board. The board crop `(38, 334)–(683, 979)` is approximate.

## Change

The Classic red block main color changed from `#CB2F2E` to `#C32D2F`. Source pixels at the five selected lower-left red tile centers were approximately RGB `(194–195, 42–45, 45–47)`; the previous local centers were `(200–203, 46–47, 46)`, and the revised centers are `(192–195, 44–45, 47)`. Other palette colors and the tile renderer did not change.

## Comparison

![Official source and local red tile comparison](red-tile-comparison.png)

For the five visible red cells `(5,0)`, `(6,0)`, `(6,1)`, `(7,0)`, and `(7,1)`, the central 76% of each corresponding tile was mapped from the approximate source 8×8 crop to the local board rectangle and resampled to 48×48 RGB pixels. The local `Combo` label covers source cell `(5,1)`, so that cell is excluded. Aggregate interior RGB MAE falls from **13.2007** to **11.9702**, a **9.32%** reduction. This is a focused five-cell color/material measurement, not a whole-board or full-game similarity score. Per-cell samples and method are in [red-tile-comparison.json](red-tile-comparison.json); the comparison can be rebuilt with [compare_red_tiles.py](compare_red_tiles.py).

## Touch replay

The revised build was opened in Chrome 158 with Android Pixel 8 user-agent and CDP touch emulation at **390×693 CSS px**, DPR 1. The seeded local fixture accepted a drag of a green vertical five-piece to row 3, column 7 and cleared column 7. There were no JavaScript/runtime errors. The fixture aligns visible red cells and the green clear path for repeatable inspection; it is not the recovered full source deal, and the seeded score/combo labels do not validate source scoring rules. This is desktop Chrome emulation, not a physical Android check. The full event trace, screenshots, viewport, and source frame references are in [pass14-red-tune-touch-replay.json](pass14-red-tune-touch-replay.json).

The animation sampler requested several offsets, but actual frame samples drifted well past the requested offsets under this browser load. Those clear frames are retained for diagnostics only and are **not** used for a source-to-local animation timing claim.

## Remaining gaps

- The board crop is approximate; the source's banner and Combo overlay obscure cells and the local state is seeded.
- This pass changes one red palette value and compares five cells. Tile geometry, other colors, ordinary opening screen, score/combo rules, all clear types, loss/restart, Adventure levels, and full progression remain unverified.
- The reviewed official video mixes gameplay and promotional audio; no clean source music/effect stems were available. This pass makes no audio claim.
- Physical Android Chrome and a same-state full-screen pixel comparison remain unverified.

Block Blast remains **NOT PASSED** against the requested 80–90% whole-game fidelity target.

## Reproduction

From the Block Blast review worktree root:

```sh
node block-blast/research/mobile-review-2026-12-08/pass-14/touch-replay.mjs
python3 block-blast/research/mobile-review-2026-12-08/pass-14/compare_red_tiles.py
shasum -a 256 -c block-blast/research/mobile-review-2026-12-08/pass-14/SHA256SUMS.txt
```
