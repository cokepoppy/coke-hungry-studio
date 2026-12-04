# Double Tile! — Pass 10 annotated Level 2 front stack

Date: 2026-12-04 · branch `codex/double-tile`

## What the sources establish

- The [Google Play listing](https://play.google.com/store/apps/details?id=com.hungrystudio.mahjong) was rechecked on 2026-12-04. It describes matching two identical tiles, planning moves, Hint/Shuffle, offline play, and a calm audio atmosphere; it exposes 15 store screenshots and reports an update on Dec 2, 2026. The [Hungry Studio games page](https://www.hungrystudio.com/en/games) returned no readable title-specific content. A direct request for the first Google Play screenshot timed out after 8 seconds, so no store screenshot pixels were used in this pass.
- The available exact gameplay pixels are from KHG's third-party [Levels 1–20 video](https://www.youtube.com/watch?v=SMKgqPO_QaE), not an official capture. The reused Level 2 opening is requested at 12.6817 s, decoded at 12.681656 s, PTS `1141349/90000`, 346×640, PNG SHA-256 `039f6511fb21273666e17989a6e439a8642943c8936da183c9d7fe7bf3a49b85`.
- The source frame visibly supports two four-card front rows: the cap at about y=123–177 with faces snowman, snowflake, snowman, ornament; and the next row at about y=178–233 with snowflake, K, reindeer, ornament. [`source-board-annotations.json`](source-board-annotations.json) records the approximate native-pixel rectangles, centers, local tile IDs, and visual-occlusion limits. Coordinates were manually read from the unchanged source PNG and checked in a 3× crop; edges are approximate to about 2 px.
- The frame shows foreground cards in front of a denser backfield. It does not identify all concealed tiles or prove exact game-level cover edges. Local row/column cover keys keep the reconstruction playable but remain inferred. The exact full-board tile count, all later positions, and the general legal-move graph are not claimed as source data.

![Same-size source, before and after captures](./source-before-after-sheet.png)

## Reconstruction and same-frame comparison

- Level 2 keeps a 5×8 generated backfield and 56 local interactive tiles. The front cap and four-card middle row now use annotated source positions and faces. A hidden tile is paired with K so the visible source K still has an identical pair; the other unreadable faces remain seeded/generated approximations. Level 1 and audio are unchanged. The new front cluster is a partial opening-frame reconstruction, not a complete recovered level map.
- The before capture is Pass 09's 346×640 local opening, copied without recompression (SHA-256 `9bf30f8c38c0866cd7e6d19fd30b12e9eddaec90749c2c77d1a7b6a628a67f90`). The after capture is a fresh 346×640 Headless Chrome image. [`source-before-after-sheet.png`](source-before-after-sheet.png) shows source, before, and after at native dimensions.
- RGB MAE diagnostics on identical fixed crops, without alignment or color correction: full frame `48.3148 → 47.7155`; full board crop `77.3481 → 76.2932`; the predeclared crop spanning the eight annotated front cards `79.3032 → 73.0243`. These are raw channel errors, not similarity percentages. The visible front stack now follows the source centers and face order more closely; the remaining broad board difference is still large.
- [`comparison.json`](comparison.json) contains crop definitions, scores, and frame hashes. [`compare_pass10.py`](compare_pass10.py) regenerates the JSON and image sheet.

## Mobile touch replay

- Chrome 158 Headless CDP emulated 390×844 CSS pixels, DPR 1, one touch point; taps used `Input.dispatchTouchEvent` at live tile centers. This is desktop Chrome mobile emulation, not a physical handset.
- The Level 2 board opened with 56 tiles and 20 locally exposed. Three available identical pairs cleared:

  | Pair | IDs | Score after clear | Visible Matches | Remaining tiles |
  |---|---:|---:|---:|---:|
  | Trees | 0 + 4 | 240 | 4 | 54 |
  | Snowflakes | 1 + 19 | 240 | 5 | 52 |
  | Trees | 2 + 24 | 520 | 4 | 50 |

- The recorded run reports `source-level2-hud-and-score-check-passed`, zero uncaught runtime exceptions, and active/controlling Service Worker v34. A network-off reload reopened Level 2 from cache. [`touch-replay-390x844.json`](touch-replay-390x844.json) stores the tile bounds, legal labels, touch coordinates, score/counter states, cache state, and screenshot hashes; [`touch-replay-390x844.mjs`](touch-replay-390x844.mjs) reproduces it.

## Audio and fidelity decision

- No audio code or asset changed. The KHG source is third-party footage with music, effects, and recording audio mixed together; it provides no isolated original music/effect stems. Existing browser audio remains a synthesized approximation, and exact cue timing/timbre remain unverified.
- **Fidelity remains NOT PASSED for the requested 80–90% target.** Pass 10 reconstructs eight visible cards in the opening state and verifies a local touch sequence. The irregular backfield, most tile placements and artwork, other opening/transition frames, later levels, general scoring/booster rules, and original audio remain incomplete or unverified. The targeted front-stack crop improves, but whole-board error remains high.
