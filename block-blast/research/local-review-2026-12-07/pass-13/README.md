# Block Blast — Pass 13: timed green column clear

Review date: 2026-12-07 · Branch: `codex/block-blast` · Whole game: **NOT PASSED**

## Source review

The source is the official Block Blast [“Challenging the highest score in 60s”](https://www.youtube.com/watch?v=v1fSYaYFghE), sampled at 30 fps around the right-edge green column event. The contact sheet [source-green-board-contact.png](source-green-board-contact.png) shows the sampled second; `source-green-board/manifest.json` preserves requested time, decoded PTS, and PNG hashes. The individual filenames encode the requested time, so use the PTS column for the actual frame time:

- PTS 459776 / 15360 = **29.933333 s** (`frame-00029-req-029.966657-pts-459776.png`): score 695, before the bright clear flash.
- PTS 460288 / 15360 = **29.966667 s** (`frame-00030-req-029.999990-pts-460288.png`): score 696, Combo 8, a bright green right-edge shaft, and square fragments.

The source promotional banner and Combo 8 animation obscure much of the board. The unseen cells and preceding deal cannot be recovered from this frame pair.

## Change

For a single green vertical clear in Classic mode, the local game now uses a saturated green shaft, a shorter beam, a fast cell fade, and one larger green fragment per cleared cell. Other color clears, row clears, and the existing timed double-column effect retain their previous rendering. The mobile cache is `block-blast-shell-v37`; the page requests `game.js?v=34`.

## Comparison

![Official source, local baseline, and revised green clear](green-clear-source-local-triptych.png)

The local capture is a real CDP touch at 390×693 CSS px using Chrome 158 with a Pixel 8 Android user agent. It is desktop emulation, not a physical Android phone. The captured board effect was requested at 16 ms after pointer-up and recorded at **44.7 ms** because the browser capture runs on animation frames. The baseline capture targeted the same offset but landed at 60.8 ms, so before/after mask values are directional diagnostics rather than a synchronized frame diff. The local fixture places a green vertical five-piece in column 7. It seeds score 691 and combo 7 so the touched frame shows score 696 and Combo 8; these visible values align the screenshot only and do not verify source scoring or combo rules.

The approximate 645×645 source board crop is resized to 540×540. In the manually selected right-edge lane ROI (`x=470..539`, `y=100..499`), green-chroma occupancy changes **0.8568→0.3353** toward the source reading **0.4460**; bright-green occupancy changes **0.7905→0.1962** toward source **0.1765**. Absolute diagnostic error falls by **73.1%** and **96.8%**, respectively. These are color-mask measurements, not pixel error: the source banner and Combo overlay differ from the local layout, the crop is approximate, and the fixture is inferred. Do not interpret them as whole-screen similarity or a game fidelity percentage. The machine-readable measurements and source frame hashes are in [green-clear-comparison.json](green-clear-comparison.json); touch events, clear state, screenshots, and runtime errors are in [pass13-green-touch-replay.json](pass13-green-touch-replay.json).

## Remaining gaps

- Source score moves 695→696 across the sampled event; the local fixture labels were deliberately aligned for the screenshot. Full scoring and combo rules remain unverified.
- Exact board state, opening, ordinary clears, loss/restart, complete Classic progression, Adventure levels, and source piece distribution remain unverified.
- No isolated source music or clear-effect audio was available in the promotional recording, so this pass makes no audio claim or audio changes.
- Physical Android Chrome and a whole-screen same-state comparison remain unverified.

This pass improves one effect only. Block Blast remains **NOT PASSED** against the 80–90% whole-game fidelity target.

## Reproduction

From the Block Blast review worktree root:

```sh
node block-blast/research/local-review-2026-12-07/pass-13/touch-replay.mjs
python3 block-blast/research/local-review-2026-12-07/pass-13/compare_green_clear.py
```

To capture the pre-pass renderer for the local baseline, run `git show 2b45807d0372c26aac2c5f6bd13a58ba867f448a:block-blast/game.js > /tmp/bb-pass13-before-game.js`, then run the replay with `BB_PASS06_RENDERER_PATH=/tmp/bb-pass13-before-game.js BB_PASS13_PREFIX=pass13-before`.
