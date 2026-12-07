# Block Journey Pass 09 — home logo and Classic icon refinement

**Result: NOT PASSED for 80–90% whole-game fidelity.** This pass makes a bounded correction to the source-matched 120-second mode selector: its logo block palette, background gradient, flat button colors, and Classic T-piece icon now follow pixels visible in the source frame more closely. It verifies mobile touch entry paths at two viewport sizes. It does not claim full-game fidelity.

## Source frame

- Official context: [HungryStudio Google Play listing](https://play.google.com/store/apps/details?id=com.hungrystudio.block.puzzle.fun.brain.free) identifies the current package and the Classic/Journey modes.
- Visual checkpoint: third-party [historical Block Journey gameplay recording](https://www.youtube.com/watch?v=H10hwYY9xy0), associated with the same package; its Settings screen identifies version `1.1.1.12`. Current-store equivalence is unverified.
- The 120-second frame decodes at **119.9893298 s**, PTS **4,565,594 / 38,050**, size 720×1280, SHA-256 `3d8aa9e36bee5479ff8865a6eb9919a8d7bef313f7d538ff271dffd3bca618b6`. It is archived as `source-req-120.000-pts-4565594.png` in the prior [Pass 07 source frame set](../../2026-12-04/pass-07/source-frames/).

## Changes

- Sampled the five logo tile fills from the source still and changed the local palette from blue/teal/yellow/coral to blue/red/yellow/red/blue.
- Rebuilt the Classic icon as the source-visible pixel T silhouette instead of a plus-shaped glyph.
- Retuned the home background's vertical blue gradient and the flat Journey/Classic button colors from the same source still. The source's video texture and compression grain remain un-recreated.
- Changed the browser theme color to the source blue, updated the stylesheet URL to `styles.css?v=25`, and advanced the service-worker shell to `block-journey-shell-v26`.
- No level, scoring, Journey hub, or audio behavior changed.

## Same-size comparison

The source image is scaled from 720 px to 390 px wide with Lanczos, aligned to the top, and padded to 844 px using its bottom-center color. The local image is a fresh 390×844 CSS-pixel Chrome 158 headless CDP mobile capture at DPR 1. There is no crop, registration, or color correction. Values are raw RGB diagnostics on a 0–255 scale; they are not similarity percentages.

| Region | Pass 08 MAE → Pass 09 MAE | Pixels with max-channel Δ≤16, Pass 08 → Pass 09 |
|---|---:|---:|
| Whole normalized phone frame | 14.4185 → 9.8366 | 85.8109% → 88.1599% |
| Logo and title `(60,175)–(330,290)` | 34.1001 → 23.9284 | 57.4010% → 67.7424% |
| Mode buttons `(55,475)–(335,655)` | 13.1814 → 8.5622 | 83.5357% → 89.5933% |
| Top blue background `(0,0)–(390,180)` | 10.9916 → 7.5309 | 90.7692% → 91.2806% |

The repeatable comparison and hashes are in [home-comparison.json](home-comparison.json). The source/local side-by-side is [here](home-source-local-comparison.png). The separate source checkpoint at 113.2 s is still mid-transition while the local hub is steady; its unchanged 66.3959/255 whole-frame MAE is not interpreted as a same-state comparison.

## Mobile touch and cache check

[capture-home.mjs](capture-home.mjs) uses fresh Chrome 158 mobile CDP emulation and actual CDP touch events. At **390×844** and **360×640**, it taps Journey to open the chapter hub, taps Back to return to the selector, and taps Classic to open the board. Both runs end on the expected screen without horizontal or vertical overflow. The v26 service-worker run confirms that the active controller has `block-journey-shell-v26` and that it serves `styles.css?v=25`. These are emulated browser checks, not physical Android-device checks.

Captures include [390×844 home](local-home-390x844.png), [360×640 home](local-home-360x640.png), and both viewport sizes' hub and Classic-entry screens. Layout and touch results are recorded in the two `local-hub-layout-*.json` files.

## Remaining gaps

- **NOT PASSED for 80–90% whole-game fidelity.** The current store build is not established as the same version as the historical recording. The source background texture, lettering, button/icon edge treatment, and chapter scene are still visibly approximate.
- Journey Level 1 and later campaign states, full board generation, results and transitions are not source-complete. Existing captured states cover only selected Level 2/3 sequences and the mode selector.
- The source video has mixed audio; original music and effects cannot be isolated or compared. Local Web Audio remains synthesized placeholder audio.
- No physical Android test or frame-rate profile was performed in this pass.

## Reproduction and integrity

From the repository root:

```sh
node block-journey/research/mobile-review-2026-12-06/pass-09/capture-home.mjs
BJ_PASS09_USE_SW=1 node block-journey/research/mobile-review-2026-12-06/pass-09/capture-home.mjs
BJ_PASS09_USE_SW=1 BJ_PASS09_WIDTH=360 BJ_PASS09_HEIGHT=640 node block-journey/research/mobile-review-2026-12-06/pass-09/capture-home.mjs
PYTHONDONTWRITEBYTECODE=1 python3 block-journey/research/mobile-review-2026-12-06/pass-09/compare-home.py
shasum -a 256 -c block-journey/research/mobile-review-2026-12-06/pass-09/SHA256SUMS.txt
```

All Pass 09 source-derived comparison files, local captures, scripts, and this report are covered by [SHA256SUMS.txt](SHA256SUMS.txt).
