# Double Tile! — Pass 09 board geometry and mobile touch replay

Date: 2026-12-04 · branch `codex/double-tile`

## Source frame and correction

- Reference: [KHG — Double Tile! Levels 1–20](https://www.youtube.com/watch?v=SMKgqPO_QaE), a third-party recording. This exact Level 2 opening frame was already recovered in Pass 07/08 and is reused here: requested 12.6817 s, decoded 12.681656 s, PTS `1141349/90000`, 346×640, PNG SHA-256 `039f6511fb21273666e17989a6e439a8642943c8936da183c9d7fe7bf3a49b85`.
- The Pass 08 local opening screenshot is copied unchanged as the before capture (SHA-256 `e2d139fd640a5f47d309e6708c2f9b0e8aa9a04fd36b8e751bb1144f7702793d`). The new local capture uses the same 346×640 viewport and deterministic 56-tile state.
- The comparison showed tall, narrow local cards against the wider, shorter card proportions in the source frame. Level 2 card geometry now uses 48×53 px tiles, 49.25 px horizontal pitch, 60 px vertical pitch, and a 2.5 px vertical alignment nudge at this reference viewport. Before, cards measured 44×58.08 px. The resulting local tile bounds are x=50.5–295.5, y=94.10–567.10, close to the visible source stack's roughly x=50–295, y=95–568. Gameplay state, tile count, pair rules, and scoring code were not changed.
- Same-size, unaligned RGB diagnostics on the fixed source frame: full-frame MAE moved `48.7974 → 48.3148`; board-crop MAE moved `78.1971 → 77.3481`. These are raw per-channel error measurements, not similarity percentages. The board error is still high because source tile positions, overlap, ordering, letters, illustrations, and some tile faces remain different. The three-panel comparison is [`source-before-after-sheet.png`](source-before-after-sheet.png); machine-readable values and hashes are in [`comparison.json`](comparison.json).

## 390×844 Chrome mobile touch replay

- Chrome 158 Headless used CDP emulation at 390×844 CSS pixels, DPR 1, one touch point, then `Input.dispatchTouchEvent` touch start/end at the rendered tile centers. This is a Chrome mobile viewport emulation, not a physical handset test.
- The initial board showed 56 tiles and 26 exposed. Three identical exposed pairs cleared in order:

  | Pair | IDs | Score after clear | Visible Matches | Remaining tiles |
  |---|---:|---:|---:|---:|
  | Snowflakes | 30 + 54 | 240 | 4 | 54 |
  | Reindeer | 0 + 14 | 240 | 5 | 52 |
  | Snowflakes | 1 + 19 | 520 | 4 | 50 |

- The touch trace reports `source-level2-hud-and-score-check-passed`, zero uncaught runtime exceptions, and active/controlling `double-tile-shell-v32`. A follow-up reload with network emulation disabled also opened Level 2 from the shell cache. The trace includes each touch coordinate, exposed-tile label, counter, capture hash, and viewport in [`touch-replay-390x844.json`](touch-replay-390x844.json). [`touch-replay-390x844.mjs`](touch-replay-390x844.mjs) reproduces this sequence.
- [`capture-opening.mjs`](capture-opening.mjs) captures the 346×640 same-frame comparison state; [`compare_pass09.py`](compare_pass09.py) regenerates the diagnostic JSON and three-panel sheet.

## Audio and fidelity decision

- No audio code or audio assets changed. The source remains third-party video with music, effects, and recording audio mixed together; no clean original music/effect stems are available. The browser game continues to use its separately authored synthesized audio approximation. Source cue timbre and exact timing remain unverified.
- **Fidelity remains NOT PASSED for the requested 80–90% target.** This pass corrects one measured Level 2 card-proportion/alignment gap and verifies a local touch sequence. It does not reproduce the source's irregular full board map, exact tile art/order, general scoring formula, full level catalog, or clean source audio. A single opening frame and three local pair clears cannot establish whole-game similarity.
