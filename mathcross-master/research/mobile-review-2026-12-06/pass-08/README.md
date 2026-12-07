# MathCross Master — Pass 08: current store gameplay screen

**Whole-game verdict: NOT PASSED.** This pass resolves Pass 07's Apple screenshot access blocker and makes one bounded, source-backed correction to the gameplay screen and number-drag feedback. The evidence does not support an 80–90% whole-game fidelity claim or a release-ready verdict.

## Source identity and version boundary

The official Apple lookup API returned **MathCross Master!**, App Store ID `6752387377`, by Nebula Studio / HURELAX PTE. LTD., version **1.0.7** (release date `2026-02-09T03:51:47Z`). The raw response, all five thumbnail URLs, all five 1320×2868 PNG URLs, local files, and SHA-256 hashes are recorded in [source-manifest.json](source-manifest.json). The original PNGs and API response are in [source](source/).

Official references:

- [Apple App Store listing](https://apps.apple.com/us/app/mathcross-master/id6752387377)
- [Apple iTunes lookup API](https://itunes.apple.com/lookup?id=6752387377&country=us)
- [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.crossmath)
- [HURELAX / Nebula Studio portfolio](https://www.hurelax.com/)
- [Older third-party YouTube gameplay capture](https://www.youtube.com/watch?v=ytm2llCmpsk)

The Google Play listing provides gameplay text (crossing row/column equations, drag placement, and operation precedence) and reports an Aug 19, 2026 update. The HURELAX portfolio lists MathCross Master but does not provide a game-specific UI reference. The current-art pixels in this pass come from Apple's versioned 1.0.7 screenshot API response; the older YouTube capture is kept separate as a legacy wood-grain build.

The selected anchor is **store-screenshot-01**: Level 10, 1900 coins, two red hearts and one grey heart, with a `2` being dragged toward a green-highlighted blank. `store-screenshot-02` is a separate Level 10 screenshot: it has 12180 coins, three red hearts, another board, and another number tray. The two images are not merged into a single assumed state. The heart row in the local build is a static visual element; this evidence does not establish a life-count rule or heart decrement behavior.

The older wood-grain YouTube capture remains a legacy-version clue for gameplay only. It is not used to identify the current art style. Pass 07's no-go report is retained as historical evidence and is **superseded only on the screenshot-download blocker**: the official Apple API/CDN assets now provide direct pixels. It is not rewritten and its broader audio/version limitations remain valid.

## Implementation

The gameplay screen now follows visible details supported by screenshot 01: a pale blue textured field; a white circular back button and coin pill; the centered `Level10` title and 2-red/1-grey heart row; pale cream equation cells; mint number tiles with green borders; and a green drag-target halo. The screen's clock and difficulty text are not shown in this reference state; the existing pause button remains available. The touch path now highlights an unfilled cell while a number is dragged over it, then places the number on release.

The changes are limited to the gameplay screen, its HUD markup, and drag-target feedback. No other screens, board generator, hint/notes logic, or audio code was changed in Pass 08.

## Same-size ROI comparison

[comparison-metrics.json](comparison-metrics.json) and [compare-screen-roi.py](compare-screen-roi.py) contain the repeatable measurements. The source is the Apple 221×480 JPEG. Local Chrome captures are 294×640 CSS pixels, DPR 1, resampled to 221×480 with Lanczos; there is no crop or registration. The metric is mean absolute per-channel RGB difference on 8-bit values, **not a similarity percentage**.

| ROI | Pass 07 HEAD baseline | Pass 08 | Change |
|---|---:|---:|---:|
| Header HUD `(0,0)–(221,55)` | 76.257 | 22.110 | −54.147 |
| Empty blue background strip `(0,55)–(9,290)` | 74.029 | 11.360 | −62.669 |

The HUD values for this comparison are aligned to screenshot 01: Level 10, 1900 coins, and two red plus one grey heart. The background ROI is a narrow empty margin beside the source board. [Header ROI before/after](header-hud-roi-before-after.png), [full source/local view](official-01-vs-local-level10.png), and [drag frame view](official-01-vs-local-drag.png) are included for review.

The board and tray contents are explicitly excluded from the ROI score. [The original-resolution board transcription](source-board-transcription.md) records the visible 7×7 cell layout and arithmetic. It also finds nine visible empty number cells but only seven tray tiles; the still image does not provide a complete playable seed. The local generated Level 10 is a 9×9 layout with values `2, 7, 7, 11, 13, 15, 19`. Those source/local puzzle states are not equivalent. The store screenshots also include promotional clouds and taglines at the bottom; those pixels are not treated as a gameplay footer. No whole-screen MAE is used to claim fidelity.

## Mobile Chrome touch replay

[replay-294x640.mjs](replay-294x640.mjs) records the mobile Chrome emulation: 294×640 CSS pixels, DPR 1, one emulated touch point, local Level 10 with 1900 coins, and the store screenshot 01 heart row. A `2` was dragged from the number tray onto an empty cell. During the drag the floating number was visible and the cell had class `is-drag-target`; after release the cell contained `2`, the tray count went from 7 to 6, and there were no JavaScript runtime errors. The replay status is `mobile-touch-drag-target-and-drop-verified`. This is Chrome touch emulation, not a physical-device test.

Captures: [opening](level-10-opening-294x640.png), [drag target](level-10-drag-target-294x640.png), and [after drop](level-10-after-drop-294x640.png). The prior-commit baseline capture and metadata are [here](local-level10-before-294x640.png) and [here](baseline-294x640.json).

## Remaining limits

- **NOT PASSED for the whole game.** The official Level 10 board remains the main unresolved visual gap: screenshot 01's 7×7 cell data cannot be recovered as a complete seed from the still image, and the local Level 10 is currently 9×9. Other levels, win/reward screens, quest/collection screens, and broader interaction sequences are not audited in this pass.
- The official App Store screenshots do not provide clean original music/effect stems or enough evidence to validate audio reproduction. The local Web Audio approximation remains unverified.
- The source screenshots are curated App Store compositions; this report does not assume the bottom clouds and taglines are in-game widgets.

## Reproduction and integrity

From the repository root:

```sh
node mathcross-master/research/mobile-review-2026-12-06/pass-08/replay-294x640.mjs
python3 mathcross-master/research/mobile-review-2026-12-06/pass-08/compare-screen-roi.py
shasum -a 256 -c mathcross-master/research/mobile-review-2026-12-06/pass-08/SHA256SUMS
```

The comparison inputs and generated artifacts are covered by [SHA256SUMS](SHA256SUMS). The baseline capture was made from the pre-Pass08 Pass07 HEAD (`4370f7ac85b42a3612e57ae2bed754ac739b63bd`) on the same 294×640 Chrome emulation.
