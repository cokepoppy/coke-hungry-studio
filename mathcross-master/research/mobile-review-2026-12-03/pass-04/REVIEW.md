# Mobile review pass 04 — observed Level 5

**Global fidelity verdict: Not passed.** This pass replaces the Easy Level 5 approximation with the single source-observed puzzle below. It does not establish data or mechanics for other levels.

## Source and frame audit

The source is IOSTouchplayHD’s third-party recording, [MathCross Master! (by Nebula Studio) IOS Gameplay Video (HD)](https://www.youtube.com/watch?v=ytm2llCmpsk), not an official game capture. The 294×640 video-only format 134 was downloaded again; its SHA-256 is `58959f17cc5bd91d5fe2797f7b7889eda4654759f20c0a6e5294176a123f976d`, matching the prior ledger. The stream is 29.97 fps with a 11988 Hz time base and 400-tick frame duration.

The selected initial-state frame is PTS 88.521855 s (00:88.522). Its PNG is [source-level5-88-5-294x640.png](source-level5-88-5-294x640.png), SHA-256 `971a8e914198a424c143b78b67d8192fd226e49277b8805fa79c6a6df05c1d07`. I inspected the 91 consecutive decoded frames from PTS 87.521855 through 90.527 s as contact sheets. The board and tile bank finish entering by 88.522 s and remain stable through 89.489 s; at 89.522 s the lower-right blank is selected, and the subsequent frames show 19 placed in the bottom equation. This separates the stable starting state from the start of play.

## Transcribed board

The source board occupies an 11-row × 9-column grid (zero-based coordinates). It has eleven five-cell equations:

| Start | Direction | Equation visible in the source |
|---|---|---|
| r0c0 | across | `9 + □ = □` |
| r0c0 | down | `9 + 12 = □` |
| r0c2 | down | `□ + 16 = 22` |
| r0c4 | down | `□ − 13 = □` |
| r2c2 | across | `16 + 13 = □` |
| r2c6 | down | `□ − 20 = 9` |
| r4c2 | across | `22 − □ = 20` |
| r4c8 | down | `□ + □ = 25` |
| r6c4 | across | `14 − 9 = □` |
| r6c4 | down | `14 − □ = 1` |
| r10c4 | across | `1 + 18 = □` |

The fixed numbers visible at the start are 9, 12, 16, 13, 22, 20, 14, 9, 25, 1, and 18. The visible nine-tile bank is `[2, 5, 6, 13, 15, 19, 20, 21, 29]`. Solving these equations with that bank gives one distinct value assignment:

| Blank cell | Value | Blank cell | Value | Blank cell | Value |
|---|---:|---|---:|---|---:|
| r0c2 | 6 | r0c4 | 15 | r2c6 | 29 |
| r4c0 | 21 | r4c4 | 2 | r4c8 | 20 |
| r6c8 | 5 | r8c4 | 13 | r10c8 | 19 |

Only **Level 5 / Easy / level mode** uses this observed seed. Other levels, difficulties, daily puzzles, and endless puzzles retain their existing generated data; no unknown original level bank is implied.

## Local comparison and validation

[Source/local comparison](comparison-source-local.png) scales the source frame to 390×844 next to the local Chrome screenshot at 390×844 CSS pixels, DPR 2. The replay seeds the local coin display at 125 only to match the source frame; this is test progression data and does not change gameplay. The board bounds, topology, visible clues, nine blanks, and six-plus-three tile wrap align. All nine tiles are visible without horizontal clipping. Wood texture, typography, icons, and other app artwork still differ.

The CDP replay is [replay.mjs](replay.mjs). It used the local server on port 4248, Chrome CDP port 19256, normal service-worker handling (not bypassed), and cache `mathcross-master-v9`. The touch replay placed all nine values and completed all eleven equations. The solver counted one distinct numeric solution, the win panel appeared, and no JavaScript runtime exceptions were recorded. `node --check` passed for `game.js` and `replay.mjs`.

| Capture | SHA-256 |
|---|---|
| [Level 5 initial state](level-5-observed-390x844-dpr2.png) | `39eeed47b3ec328ec62210136192fa1f23b433d57128891f51f130a96bb0e91d` |
| [Level 5 win after touch replay](level-5-observed-win-390x844-dpr2.png) | `7e3fc689d7cec7d720a98f9f14293ef7662628f8b1deea0587788bb1c972d8b7` |
| [Source/local comparison](comparison-source-local.png) | `d4279567150c5ffa94affab47bfe995b0fb91dcc16bc0f946db172093fb37edf` |

The full image hash list, including the source frame and home capture, is [SHA256SUMS](SHA256SUMS).

## Audio and fidelity limits

This pass used video-only format 134 and did not assess sound. The source listing has a separate uploader-mixed AAC track, not clean game music or effect stems; the recording cannot establish which audible layer belongs to the game. The web build’s Web Audio music and cues remain original approximations. Home/quest/collection artwork, the complete level bank, other difficulty variants, and original game audio remain unverified. The one exact Level 5 puzzle is not enough evidence for the requested global 80–90% fidelity target, so the result remains **Not passed**.
