# Block Journey Level 3 continuation — pass 06

Date: 2026-12-03 · Branch: `codex/block-journey`

## Source-backed gap

Pass 05 confirmed the Level 3 opening (two goals at 28/27, four fixed markers, and the first tray) but did not verify what appears after that tray is spent. The local game immediately generated random pieces. The historical same-package recording shows the next tray in a stable state after three placements, so this pass adds only that observed second hand; subsequent hands still use the existing random generator.

The source is [the same-package Block Journey gameplay recording](https://www.youtube.com/watch?v=H10hwYY9xy0), a third-party historical capture associated with HungryStudio's package. Its Settings screen shows version 1.1.1.12. The video is 720×1280 and has SHA-256 `b5438280f1fbb9400510ecbcc8c56b459527cb4e4fc30ba40af57f4c9e9bbc45`. Requested frame times, actual decoded PTS, PNG hashes, and observations are in [`source-level3-continuation-frames.json`](source-level3-continuation-frames.json). The original video and source PNGs are not committed.

| Requested source time | Actual PTS / 38050 | Observation |
|---:|---:|---|
| 105.000 s | 3,993,748 | Level 3 opens at heart 28 / leaf 27 with red vertical pair, blue 2×3 rectangle, and heart-marked blue four-line. |
| 106.500 s | 4,051,850 | Blue rectangle is placed at row 3, column 4. |
| 109.500 s | 4,164,996 | Heart-marked blue line is placed at row 6, column 4. |
| 111.500 s | 4,241,446 | Red vertical pair is placed at row 6, column 3; the next tray is now yellow diagonal pair, blue L with leaf at the first cell, and red vertical four. |
| 112.500 s | 4,279,671 | Board and next tray remain stable. |

The source board is `(69,339)`, `582×582` px. Scaling by width to 390 px predicts `(37.375,183.625)`, `315.25×315.25`. The mobile replay board measured `(37.047,183.406)`, `315.891×315.891`; each bound differs by less than 1 CSS px. After the three source-observed placements, the source and local board both contain 16 occupied or marked cells, while the goals remain 28 / 27.

## Mobile touch replay

The repeatable script is [`touch-replay.mjs`](touch-replay.mjs). It launches Chrome 158 with Android/Pixel 8 mobile UA and CDP touch emulation at 390×844 CSS px, DPR 1. A saved-progress fixture opens Level 3 directly, then actual touch drags place the source opening hand in the observed order:

1. Blue 2×3 to row 3, column 4.
2. Heart-marked blue four-line to row 6, column 4.
3. Red vertical pair to row 6, column 3.

The baseline used the original `journey.js` from commit `2849d147994f599118cc52b5463978e72d5e7114` and a fixed `Math.random() = 0.25` to make the old generator reproducible. It produced three red horizontal three-block pieces, unlike the source tray. The updated replay leaves that same deterministic random source in place but returns the source-observed yellow diagonal pair, leaf-marked blue L, and red vertical four. This pins a demonstrated sequence difference without making a claim about the unknown original RNG.

| Capture | Before | After |
|---|---|---|
| Level 3 after first hand is placed | [baseline](baseline-level3-after-opening-hand-390x844.png) | [updated](tuned-level3-after-opening-hand-390x844.png) |
| Board after blue rectangle | [baseline](baseline-level3-after-blue-rectangle-390x844.png) | [updated](tuned-level3-after-blue-rectangle-390x844.png) |
| Board after marked line | [baseline](baseline-level3-after-heart-line-390x844.png) | [updated](tuned-level3-after-heart-line-390x844.png) |

Full touch traces, board data, piece masks, browser/runtime details, and PNG hashes are recorded in [`baseline-touch-replay.json`](baseline-touch-replay.json) and [`tuned-touch-replay.json`](tuned-touch-replay.json). Both runs produced the same source-matching board; only the next hand differs. Browser runtime errors: none. The v24 service-worker registration reached `activated` and created its shell cache in the fresh profile, but the headless page still reported a null controller, so this pass does not claim offline-control verification. The local source-hand capture was taken after the final touch settled; it is a state comparison, not a source-synchronized whole-screen pixel diff.

## Scope and remaining limits

- The implementation now fixes the second Level 3 hand visible at 111.5–112.5 s. It does not infer later hand contents; those return to the existing random generator.
- The video ends shortly after this state and does not establish a complete Level 3 solve, target-reduction result, later progression, or current-store build equivalence.
- The source frame is 720×1280 and local browser capture is 390×844. Board geometry is close, but no whole-screen similarity percentage is claimed. Hub art, collectible icon artwork, effects, and typography remain approximations.
- Source audio is mixed, with no clean Journey music or effect stems available. The local audio remains procedural. This was Chromium on macOS with Android touch emulation, not physical Android Chrome.

**Overall remains not passed for the 80–90% whole-game target.** This pass reproduces one source-visible Level 3 hand sequence only.
