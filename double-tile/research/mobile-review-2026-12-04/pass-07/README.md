# Double Tile — Level 2 source-frame and touch pass 07

Date: 2026-12-04 · branch `codex/double-tile`

## Reference and frame recovery

- Primary gameplay reference: [KHG — Double Tile! Levels 1–20](https://www.youtube.com/watch?v=SMKgqPO_QaE), a third-party recording rather than an official HungryStudio upload. The currently recovered source is the first 25.3290 seconds of HLS rendition itag 230, 346×640 at 29 fps. It is partial media; this review does not claim a complete local video.
- Eight source PNGs were decoded with AVFoundation from the recovered segments. [`comparison.json`](comparison.json) records requested time, actual presentation timestamp, exact PTS, frame SHA-256 and a same-size source/local comparison for each pair. Source and local screenshots remain at native 346×640 pixels; no image alignment, crop tuning, or color correction was applied.
- Concatenated partial transport stream SHA-256: `48d9cad213c84a52dd7b36e366b3b51c22ab03c80dfb8fc246f5f050575da9fc`. Segment hashes: `d54490529f776d50793257664690c29945aabf28fa16b3a4fa7e93cb0f70e76b`, `47ab748da9d7feb8b169dfbff38d35f8994d3305b2e890c2d33aa42f34b1f53d`, `be2978faa2f070fc76d0bc0840cc6d6be12aa3f3624236aa5c6b9f09cedd1d2c`, `3ef90eff6d014f793ee2dc4eda9c452c13713285da699119efd3257eb92d42e8`, `21c4bab4ab3d6310b7019b02f367e46368318058c12dadb9540bff177a782c0d` (segments 000–004, respectively). The video and TS remain temporary source material; only selected PNG evidence is committed.

## What changed

- Fixed a `ReferenceError` in `renderBoard()` where the previous calibration referenced an undefined `level` variable. Level 2 was entering gameplay but failing to render its board; the first replay caught this because it timed out waiting for 56 tiles.
- Tuned the Level 2 tile width/height, horizontal and vertical steps, and HUD placement at the source viewport. The new local tile union measures x=55–291, y=94.05–567.22; source screenshot bounds are approximately x=51–295, y=95–568 when card shadows are included.
- Calibrated the sampled Level 2 HUD anchors to `Matches 3 → 4 → 5 → 4` and score states `0 → 240 → 240 → 520`. The first `+240` appears before the HUD settles at 240. This supersedes the earlier approximate `0 → 240 → 360 → 520` trace. Local score increments `[240, 0, 280]` reproduce only these visible checkpoints; they are not claimed as the game's general formula.
- Added a short +score/Santa-like reward at the first clear and the second-match character motion; Combo 3 retains the existing illustrated banner. Local transient captures at 200/600/1000 ms are paired with source frames at 17.2/17.6/18.0 seconds.
- Bumped the shell cache to v28. The active v28 worker controlled the page, and the offline-emulated replay opened Level 2 with 56 tiles from the cached shell.

## Touch and score evidence

- Chrome 158 headless used CDP viewport emulation at 346×640 CSS pixels / DPR 1 and `Input.dispatchTouchEvent`; one simulated touch point was enabled. This is not a physical Android handset test.
- The Level 2 opening state rendered 56 tiles with 26 exposed. Three legal pairs were cleared: snowflake IDs 30+54, reindeer IDs 0+14, and snowflake IDs 1+19. Score states were `0, 240, 240, 520`; visible Matches states were `3, 4, 5, 4`. No uncaught runtime exceptions were recorded.
- Full tile geometry, selected pair IDs, screenshot hashes, service worker status and offline screenshot are in [`source-level2-touch-replay.json`](source-level2-touch-replay.json). [`source-level2-touch-replay.mjs`](source-level2-touch-replay.mjs) reproduces the run. The normal syntax and whitespace checks passed.

## Pixel comparison and remaining gaps

- [`source-local-comparison-sheet.png`](source-local-comparison-sheet.png) presents the eight source/local pairs at native screenshot size. [`compare_frames.py`](compare_frames.py) calculates RGB MAE and the fraction of pixels with maximum-channel delta ≤16 in fixed full-frame, HUD, board and booster regions. These raw diagnostics are not similarity percentages.
- After the geometry pass, the opening comparison has full-frame RGB MAE 55.5030 and board-region RGB MAE 78.8823 (0–255 channel scale). The HUD remains visibly high by raw error (47.0541); the source board's irregular overlap, exact tile arrangement, lettering and illustrations still differ from the local generated pyramid/grid. Three sampled score checkpoints and a source-like reward sequence do not establish whole-game fidelity.
- The audio source is mixed with the third-party video's music, effects and recording path. It does not provide separable original stems. This pass did not change the synthesized local music/effects; source timbre, exact cues, levels and timing remain unverified.
- The sample only covers Level 2 opening through three matches. Later boards, special tiles, general scoring, booster economy, full progression, physical-device Chrome, exact original art and source-matched audio are still open.

**Fidelity decision: not passed for the requested 80–90% target.** This pass improves a broken board render, sampled score/HUD behavior and measured board geometry. The high board-region pixel error and unresolved art/layout/audio/full-game behavior prohibit a whole-game similarity claim.
