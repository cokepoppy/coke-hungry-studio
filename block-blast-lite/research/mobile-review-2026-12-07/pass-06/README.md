# Block Blast Lite — Pass 06: promotional board cube calibration

**Whole-game verdict: NOT PASSED.** This pass uses the official Google Play promo board as a narrow visual reference. It corrects the Canvas block bevel, face gradient, edge tones, and five visible color palettes. It does not establish 80–90% whole-game fidelity.

## Source and state reconstruction

- Official source: [Google Play listing](https://play.google.com/store/apps/details?id=com.blockblast.lite), screenshot 2/15, asset captured in Pass 05 on 2026-12-06. Source SHA-256 is `11ba320d507f0400ac57071af46ddfb6449f7652f4bec45677b04df3b9ec24c4`; the image is retained at [the Pass 05 source](../../../../mobile-review-2026-12-04/pass-05/google-play-screenshot-02-2026-12-06.png).
- The source is a promotional phone composite rather than a raw app capture. Pass 05 estimates the phone screen at `(119,180,861,1415)` and the board at `(140,504,808,808)` source pixels. The board maps to 365.99×365.46 CSS px on a 390×640 screen; local board bounds are 366×366 at `(12,147)`, DPR 2. The [retained source image](../../mobile-review-2026-12-04/pass-05/google-play-screenshot-02-2026-12-06.png) is in Pass 05.
- A manual center-sample transcription reconstructs the visible 8×8 board colors, 38 occupied cells, score `360`, and best score `3602`. The four highlighted center cells, upper sparkles, clear glow, and promotional composition are not treated as stable gameplay state. This fixture is for same-state diagnostics only; it is not a natural Level 360 seed or a claim that the source promo is a live play capture.
- [Palette sample coordinates and RGB medians](source-palette-samples.json) retain the official source pixel evidence for yellow, green, cyan, blue, purple, and the red 2×2 tray piece. Each value is a median from a small source crop and therefore a sampled color, not a reverse-engineered game asset.

## Change and comparison

The Canvas cube now uses a 15% bevel, source-sampled face-bottom and right-edge tones, source-sampled light/main colors for the five board colors, and no narrow white gloss stroke across the face. The CSS tray/drag cube uses the sampled face-bottom tone as well. Board and placement-preview cell spacing was reduced from 2.6% to 2.0% of a cell. Red uses the sampled promo tray values; orange remains unchanged because this screenshot does not show an orange gameplay block.

The [same-state comparison](board-before-after-comparison.png) pairs the official promo board crop with local renders before and after the change. Both local renders use the same manually mapped 38-cell fixture and the same 390×640 CSS viewport / DPR 2. Raw RGB MAE over the 732×732 board crop improves **26.2881→25.1300/255**. Mean MAE over five 24×24 central face patches improves **3.9773→3.1982/255** (about 19.6% lower). These are pixel-error diagnostics for this cropped board, not fidelity percentages. The source crop includes a promotional clear glow and four highlighted cells that the local fixture deliberately omits, so the board-wide error remains substantial.

## Mobile Chrome touch check

[replay.mjs](replay.mjs) captures the identical board fixture, clears it for a controlled interaction replay, sets the first tray piece to one cyan cell, and dispatches a CDP touch drag onto cell `(0,0)`. At both 390×640 and 390×844 CSS px / DPR 2, score changes `0→1`, the target cell is occupied, and no runtime/console errors are recorded. The fixture and deterministic piece are injected by the review server only; production initialization and random piece selection are unchanged. This is desktop Chrome mobile/touch emulation, not a physical Android test.

Captured board renders, post-touch screens, replay outputs, the comparison script, palette samples, and the [SHA-256 manifest](SHA256SUMS) are stored in this directory.

## Remaining limits

- **NOT PASSED for the whole game.** The reference is one promotional still. Lite-specific natural piece distributions, exact full-session scoring/combo rules, clear and game-over timing, home/settings/result flow, and longer progression remain unverified.
- The official channel has no Lite-specific gameplay recording identified in the project review. The shared Block Blast challenge video is a cross-version clue, not proof of Lite UI or audio behavior.
- No clean Lite music/effect stems are available from the reviewed sources. Local procedural Web Audio is not source-matched.
- No physical Android Chrome behavior or frame-rate test was performed. No whole-game similarity percentage is claimed.

## Reproduction

From the review worktree root:

```sh
git show 8990994470e4a7e3664930b21c86deb803fdb025:block-blast-lite/game.js > /tmp/block-blast-lite-pass05-game.js
GAME_JS_PATH=/tmp/block-blast-lite-pass05-game.js STAGE=before HEIGHT=640 node block-blast-lite/research/mobile-review-2026-12-07/pass-06/replay.mjs
STAGE=after HEIGHT=640 node block-blast-lite/research/mobile-review-2026-12-07/pass-06/replay.mjs
STAGE=after HEIGHT=844 node block-blast-lite/research/mobile-review-2026-12-07/pass-06/replay.mjs
python3 block-blast-lite/research/mobile-review-2026-12-07/pass-06/compare_board.py
shasum -a 256 -c block-blast-lite/research/mobile-review-2026-12-07/pass-06/SHA256SUMS
```
