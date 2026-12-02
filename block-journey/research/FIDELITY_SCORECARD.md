# Block Journey fidelity scorecard

Updated: 2026-12-02 · Branch: `codex/block-journey`

## Evidence used

- First-party product scope: [Google Play listing](https://play.google.com/store/apps/details?hl=en_US&id=com.hungrystudio.block.puzzle.fun.brain.free).
- Classic gameplay: [BDP Droid YouTube recording](https://www.youtube.com/watch?v=1aSz5oSI_0s), frame ledger and screenshot comparison in this folder; [new 30 fps combo timing audit](classic-combo-frame-audit-2026-12-02.md).
- Journey rules and screen descriptions: [PlayTruffle hands-on review](https://playtruffle.com/reviews/block-journey-review/). This source does not name an Android package, and its tile-match description conflicts with the official listing’s jigsaw wording. Mechanics are therefore treated as a working same-title/version assumption.

## Dimensions

| Dimension | Current evidence | Status |
|---|---|---|
| Classic visual UI | One static 384×854 screenshot: 97.4% of whole frame and 81.7%–97.1% of measured regions within max per-channel RGB delta 16. | Partial pass for this frame only |
| Journey visual UI | Mobile captures were inspected for hub, level, case release, and result. Tile symbols now use bundled hand-drawn SVGs instead of system emoji for repeatable rendering. No source image was aligned or pixel-compared; the layout and icon art remain approximations. | Not verified |
| Core rules and scoring | Classic row/column clearing, placement scoring, and +60/+120 examples are implemented; a touch path cleared three rows consecutively. Piece generation and the broader score schedule remain unrecovered. Journey's seven-slot tray, triple clear, two boards, carry-over, cases, and 10-coin reward follow an independent review. | Classic partial; Journey source identity unresolved |
| Interaction and progression | 384×854 touch UI cleared Levels 1–3, returned +10 coins after wins, carried the tray across boards, and verified Level 4 one-use undo restores the prior tile and case count. Level layouts and later progression are reconstructed. | Partial; levels and progression inferred |
| Animation | Classic `Combo` / `Combo 2` text position, overshoot, settle, exit, and delayed `+20` / `+30` labels now follow sampled source frames at 139–141 s and 559–560 s. The mapping to the second and third consecutive clears is inferred from the clip's incomplete pre-history. Journey tile flight, tray match pulse, case release, board transition, and result overlay still have no source-frame timing comparison. | Partial for sampled Classic states; Journey not verified |
| Music and sound effects | Journey has synthesized tile-drop, match, suitcase, win, and loss cues; existing background melody is generated. No clean Journey source recording was available for matching. | Not verified |

## Decision

**Overall: Not passed for 80–90% fidelity.** A strong Classic screenshot and working Journey logic do not establish whole-game similarity. The next evidence required is a confirmed HungryStudio app/version for the tile-match Journey, matching source screenshots or footage for each major screen and animation, and a clean source audio reference.
