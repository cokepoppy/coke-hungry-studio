# Block Journey Pass 08 — source-aligned mobile mode selector

**Result: NOT PASSED for 80–90% whole-game fidelity.** This pass aligns the local mobile mode selector to the source-visible 120-second selector. It also records the separate 113.2-second chapter transition and checks that the local Journey hub can be opened and exited by touch. It does not infer why the source clip leaves Level 3 or claim that the mid-transition chapter frame is the same state as the steady local hub.

## Source frames

- First-party reference: [HungryStudio Google Play listing](https://play.google.com/store/apps/details?id=com.hungrystudio.block.puzzle.fun.brain.free).
- Detailed gameplay source: [historical Block Journey recording](https://www.youtube.com/watch?v=H10hwYY9xy0). It is third-party footage; the prior audit identifies the Settings version as 1.1.1.12.
- At **120.0 s**, the recording shows the Block Journey / Classic mode selector. Requested time 120.0 s decodes at **119.9893298 s**, PTS **4,565,594 / 38,050**. The retained source image is 720×1280, SHA-256 `3d8aa9e36bee5479ff8865a6eb9919a8d7bef313f7d538ff271dffd3bca618b6`.
- At **113.2 s**, between two black frames at 112.8 and 113.0 s, the recording shows the Heart of Light illustration. It decodes at **113.1982392 s**, PTS **4,307,193 / 38,050**, SHA-256 `15066fd5aa2e76bd3448f7dd1f4d8267bd7efdf00acca7c902ebd5bd3f547481`.

## Changes

- Replaced the cream local home background with a blue field and adjusted the BLOCK tiles, logo/title position, and flat yellow/green mode-button geometry to the 120.0-second source frame.
- Replaced the heart/grid glyphs with simple picture and T-block icons. These are semantic approximations: the picture icon is only locally similar, and the source Classic piece silhouette is not pixel-matched. Removed the local subtitle, stat pill, and caption that do not appear in the source selector.
- Updated the stylesheet URL to `styles.css?v=24` and the shell cache to `block-journey-shell-v25` so returning mobile Chrome clients receive the change.
- No gameplay, chapter transition trigger, or audio behavior was changed. The source frames do not reveal what caused the cut from Level 3 to the chapter scene.

## Same-size comparison

The fresh local capture is 390×844 CSS px / DPR 1 in Chrome 158 headless CDP mobile emulation. Source frames are scaled to the local viewport width, top-aligned, and bottom-padded with the source bottom-center color; no crop or color correction is applied. The comparison is a single static menu checkpoint, not a full-screen fidelity score.

| Region | RGB MAE / 255 | Pixels with max-channel Δ≤16 |
|---|---:|---:|
| Whole phone frame, 390×844 | 14.4185 | 85.8109% |
| Logo and title crop, x60–330/y175–290 | 34.1001 | 57.4010% |
| Mode buttons crop, x55–335/y475–655 | 13.1814 | 83.5357% |
| Top blue background crop, x0–390/y0–180 | 10.9916 | 90.7692% |

These diagnostics describe a single menu still only. The mode buttons' size, placement, and flat colors are locally close, but their surface treatment and icons are approximate. The source has a noticeably textured, vertically varying blue background; the local background is much smoother and remains visibly different across much of the screen. Logo tile proportions and lettering also differ. The close top-background score is limited to a flat-color crop and does not establish a full background match. For the 113.2-second chapter checkpoint, the local hub is a steady screen while the source image is mid-transition; its whole-frame MAE is 66.3959/255. That measurement is deliberately not treated as a same-state match. See [`home-comparison.json`](home-comparison.json) and the two side-by-side images.

## Mobile touch and service-worker check

A fresh Chrome profile at 390×844 and 360×640 / DPR 1 uses actual CDP touch events to tap Journey, open the chapter hub, tap Back, then tap Classic and confirm the board opens. Both viewport sizes end with the expected visible screen and no viewport overflow. The page is controlled by `block-journey-shell-v25`; the active stylesheet is `./styles.css?v=24`. The captures include home, hub, and initial Classic board at both sizes. Viewport and interaction records are [`local-hub-layout-390x844.json`](local-hub-layout-390x844.json) and [`local-hub-layout-360x640.json`](local-hub-layout-360x640.json).

This is Chrome mobile emulation, not a physical Android device. The more complete Level 2/3 placement path and source-second-hand check remain in the earlier [Pass 07 review](../../mobile-review-2026-12-04/pass-07/REVIEW.md).

## Remaining gaps

- Only one source mode-selector still was directly aligned. The background texture/gradient, logo lettering, button finish, and icons are not pixel matches. The local chapter hub art is still a simplified CSS/SVG approximation; the 113.2-second source frame is mid-transition and does not establish a matching local trigger or animation phase.
- The recording does not show a Level 3 result, third hand, or source-confirmed transition cause. It cuts to black before the chapter illustration and returns to mode selection at 120.0 s.
- The full Journey campaign, source-matched board sequences beyond the sampled hands, original scene art and 3D/transition animation, source physics details, physical Android behavior, and isolated music/effects remain unverified. The recording contains mixed audio, so the game music and effects cannot be separated or acoustically matched from it.

**Overall whole-game fidelity remains NOT PASSED.**

## Reproduction

From the repository root:

```sh
node block-journey/research/mobile-review-2026-12-06/pass-08/capture-hub.mjs
BJ_PASS08_USE_SW=1 node block-journey/research/mobile-review-2026-12-06/pass-08/capture-hub.mjs
BJ_PASS08_USE_SW=1 BJ_PASS08_WIDTH=360 BJ_PASS08_HEIGHT=640 node block-journey/research/mobile-review-2026-12-06/pass-08/capture-hub.mjs
PYTHONDONTWRITEBYTECODE=1 python3 block-journey/research/mobile-review-2026-12-06/pass-08/compare-home.py
shasum -a 256 -c block-journey/research/mobile-review-2026-12-06/pass-08/SHA256SUMS.txt
```
