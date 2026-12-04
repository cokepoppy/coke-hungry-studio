# Block Blast Lite fidelity pass 02 — 2026-12-04

## Reference material

- [Official Block Blast Lite Google Play listing](https://play.google.com/store/apps/details?hl=en-US&id=com.blockblast.lite), checked 2026-12-04. It specifies an 8×8 board, drag-and-drop placement, row/column clears, combos, high scores, offline play, and no timer. This pass saved three listing gallery cards at their original 1080×1920 resolution. They are promotional stills, with a phone frame and extra marketing art over parts of the game screen.
- [Hungry Studio games page](https://www.hungrystudio.com/en/games), checked 2026-12-04. The page describes the shared Block Blast drag-match-clear game but provides no Lite-specific screen or rule capture.
- YouTube queries for HungryStudio / Block Blast Lite returned no Lite-specific gameplay recording that can verify move timing, screen layout, or audio. The official-channel standard Block Blast challenge clip used in [pass 01](../pass-01/README.md) is cross-mode and edited; it is not treated as Lite ground truth.

The saved source image hashes and pixel samples are in [`source-observations.json`](./source-observations.json). The store page confirms product claims, but its static advertising composition cannot establish whole-screen pixel similarity or a complete gameplay session.

## Comparison and change

This pass targeted the first playable screen at 390×640 CSS pixels (DPR 2), including the short-viewport layout, the board surface, and tile colors. The three source images share a 1080×1920 canvas. In gallery card 05, the phone's playable screen is approximately 861×1415 px; its 8×8 board is approximately 808×808 px. Scaling that screen crop to 390 CSS px gives a board about 366 px wide. The local board frame is 358 px and its canvas is 350 px: the canvas is about 4% narrower than the approximate store-image board. Board top placement is about 3–4 CSS px lower than the scaled source estimate. The promotional crop makes these measurements approximate.

The source game's sampled blank-cell center is `(36,44,84)` and the local canvas now returns the same RGB value. Five clear background samples in the source average about `(60,86,184)`; a corresponding local background point is `(56,85,181)`, an RGB mean absolute difference of about 2.7. Sampled red, yellow, green, cyan, blue, and purple source face colors informed the local `PALETTE`; the sampling coordinates and local palette values are recorded in the JSON. These are color/layout diagnostics, not an image-wide similarity score.

Changes in this pass:

- Recolored the background to match the blue gradient in the store screenshots and recalibrated the compact 640 px-tall layout for the source's high-score, center-score, board, and tray proportions.
- Updated the board's empty-cell and frame colors to the sampled navy values.
- Recalibrated the seven block-face colors from the official gallery samples.
- Bumped the shell cache from v9 to v10 so changed CSS, HTML, and game code load together.

## Mobile touch replay

[`native-touch-replay.mjs`](./native-touch-replay.mjs) drove eight drags with Chrome DevTools Protocol touch events in a 390×640 mobile emulation viewport (DPR 2, one touch point). It placed a single-cell piece into each cell of the bottom row. Score moved 1–8 as pieces landed, was 8 during the line-clear effect, then settled at 18 after the +10 clear reward. The row became eight sampled `(36,44,84)` blank cells. The replay saved an opening screen, a seven-cell pre-clear screen, a 120 ms clear-effect screen, and the settled screen. Raw geometry, per-touch states, screenshots, SHA-256 hashes, and console/runtime errors are in [`native-touch-replay.json`](./native-touch-replay.json).

![Official Google Play screenshot card 05](./google-play-05-offline.png)

![Local mobile screen with seven placed blocks](./local-before-clear-390x640-dpr2.png)

The replay recorded no runtime or console errors. It ran in headless desktop Chrome with mobile/touch emulation, not on a physical Android handset. The service worker activated and created `block-blast-lite-shell-v10`, but `navigator.serviceWorker.controller` remained false after reload in this headless run, so offline reopen was not verified.

## Audio and remaining differences

The current `audio.js` creates tones with Web Audio oscillators. The accessible store media is silent still imagery, and no Lite-specific source recording with isolated original music/effects was available. The existing synthesized loop and sound effects therefore remain an approximation; this pass does not claim an audio match.

The promotional screenshots do not provide comparable natural board states, animation timing, game-over/settings flow, or a clean account of random piece generation and scoring. No broad image-difference percentage is reported. **Fidelity remains Not passed**: this pass verifies a narrower palette/layout alignment and one real touch-driven clear, but does not support the required 80–90% whole-game claim.
