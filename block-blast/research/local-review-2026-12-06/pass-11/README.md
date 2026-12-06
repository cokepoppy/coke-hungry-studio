# Block Blast! — Pass 11: classic clear-beam color and width

Review date: 2026-12-06 · Branch: `codex/block-blast` · Scope: source-inspired colored beam during a Classic green-column clear.

## Decision

This pass improves one visible clear effect and remains **NOT PASSED** for the requested 80–90% whole-game fidelity. It does not verify the exact hidden board state, score reward, full Classic route, Adventure progression, audio, or physical Android rendering.

## Reference and measured state

The first-party reference is the official Block Blast channel's [“Challenging the highest score in 60s”](https://www.youtube.com/watch?v=v1fSYaYFghE). Source frame 33 is at **27.366667 s**, PTS **420352** on the 15360 timescale; its SHA-256 is `8b7ff2faf153201dde6595866bdaf8d18a76fec1a8526fa04d446572dd122911`. The source screenshot is archived at [frame-33.png](../../local-review-2026-12-04/pass-07/source-frames/frame-33.png). It shows a green vertical piece and a green-tinted vertical clear glow. A promotional banner covers the top of the board, and an amber glow also appears on an adjacent lane; the exact source move and full underlying board cannot be recovered from this frame alone.

The test-only fixture places three inferred cells above a green vertical five-piece in column 4, then sends a real CDP touch drag to row 3, column 4. The hidden cells are explicitly inferred because the banner covers them. This verifies the local single-column path and its colored effect, not an exact recreation of the source deal or score logic. The event duration is 250 ms locally; the measured source-to-touch offset is approximate because the video does not reveal the drag start or exact placement frame.

## Change

`drawClassicClearBeam` now draws ordinary row and column clears with a broader halo colored from the placed piece's palette, plus a thinner bright center. The previous generic beam used a narrow, mostly white center. The earlier source-timed amber double-column branch is unchanged. The mobile shell cache is now v36 and the app requests `game.js?v=33`.

## Comparison evidence

The source and local board crops are shown below for visual inspection. The touch replay uses Chrome 158 with an Android/Pixel 8 user agent at 390×693 CSS px, DPR 1; this is desktop browser emulation, not a physical handset.

![Source and local green clear effect, matched to 540 px board width](green-clear-source-local-triptych.png)

Numeric evidence is **green-color occupancy only**, not pixel error. In a selected effect lane (`x=240..364`, `y=160..539` after scaling the source board crop to 540×540), green-chroma occupancy changes from **0.3796** in the baseline to **0.4423** after the change; bright-green occupancy changes from **0.3335** to **0.3951**. The source lane reads **0.7567** and **0.5279**, respectively. This shows that the revised local beam adds green energy to the selected ROI, while also showing a remaining gap. Since the source board above the banner is hidden, the local seed is inferred, and the source includes adjacent amber light, these distributions are not a same-state pixel comparison or a similarity percentage.

Touch events, board state, source time/hash, screenshot hashes, and errors are recorded in [the local replay JSON](pass11-green-touch-replay.json). The baseline uses the committed pre-pass renderer, served from `git show HEAD:block-blast/game.js`; the revised capture uses the current `game.js`. `compare_green_clear.py` rebuilds the ROI metrics and triptych.

## Remaining gaps

- The source event's exact board, preceding green placement, and adjacent amber lane are not resolved. Classic scoring remains an approximation; local score rises from 471 to 476 on placement and reaches 546 after the inferred combo reward, unlike the source numbers.
- Full-screen same-state comparisons, other clear types and colors, ordinary opening, loss/restart, piece-generation distribution, later Adventure levels, and physical Android behavior remain unverified.
- The official gameplay video has mixed promotional audio. No isolated music or clear-effect stems were available, so this pass makes no audio claim.

## Reproduction

From the review worktree root:

1. Capture the revised 390×693 touch path: `BB_PASS10_PREFIX=pass11-green node block-blast/research/local-review-2026-12-06/pass-11/touch-replay-390x693.mjs`.
2. Capture the baseline by setting `BB_PASS06_RENDERER_PATH` to a file created with `git show HEAD:block-blast/game.js` and `BB_PASS10_PREFIX=pass11-before`.
3. Rebuild comparison metrics: `python3 block-blast/research/local-review-2026-12-06/pass-11/compare_green_clear.py`.
4. Validate artifacts: `shasum -a 256 -c block-blast/research/local-review-2026-12-06/pass-11/SHA256SUMS`.
