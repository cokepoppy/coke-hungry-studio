# Block Blast Lite — Pass 04: short-screen board calibration

## Decision

**Not passed** for the requested 80–90% whole-game fidelity. This pass brings the short-screen board canvas close to the approximate dimensions and top edge in a first-party Lite store image, and rechecks a mobile row-clear loop plus the offline cold-open. The source still lacks a Lite-specific gameplay recording, so there is no source-backed full gameplay sequence or audio comparison.

## What counts as source evidence

- The [official Google Play listing](https://play.google.com/store/apps/details?id=com.blockblast.lite) describes Lite as the official lightweight version and identifies the 8×8 board, drag/drop, row and column clears, combos, high score, and offline play.
- Its gallery card 02 ([original 1080×1920 image](../pass-02/google-play-02-official.png)) is a promotional phone composite containing an in-game board. This pass estimates the phone-screen crop and board bounds from that still; it is **not** a native gameplay screenshot or a valid whole-screen pixel reference.
- HungryStudio's official replies on the listing say the Beta control opens custom photo selection. Prior passes verified the local picker with a test image; this pass does not claim to match an unseen picker screen.
- A search of the [official Block Blast YouTube channel](https://www.youtube.com/@BlockBlastOfficial) and Lite-specific gameplay terms did not surface a Block Blast Lite gameplay upload. The [official 60-second challenge clip](https://www.youtube.com/watch?v=v1fSYaYFghE) remains shared standard Block Blast evidence only, as recorded in Pass 01; it is edited and has mixed audio, so it is not treated as Lite-specific visual or audio ground truth.

## Layout measurement and change

The estimated 390×640 crop maps the store card's board to about **x=9.5, y=146.5, 366.0×365.5 CSS px**. In Pass 02 the local canvas measured **x=20, y=150, 350×350 px**. Pass 04 adjusts the short-screen layout; the local canvas now measures **x=12, y=147, 366×366 px**. That is about 2.5 px to the right, 0.5 px lower, and 0.5 px larger than the approximate source estimate. Because the source is a perspective-rendered ad composite, these are geometry checks with a few-pixel uncertainty, not pixel similarity claims.

![Official screenshot crop beside local mobile opening](store-crop-vs-local-layout.png)

The source screen shows a high-score, mid-session arrangement with 3D glossy pieces; the local image shows a blank opening board with simplified Canvas pieces. Their different states and promotional rendering make a whole-frame MAE invalid. [`layout-comparison.json`](layout-comparison.json) preserves the crop, estimates, screenshot dimensions, and hashes without inventing a similarity percentage.

## Touch and offline replay

[`native-touch-replay.json`](native-touch-replay.json) records Chrome 158 touch emulation at 390×640 CSS px / DPR 2. Eight single-cell placements fill the bottom row; the score reaches 8 during the clear and settles at 18 after the +10 clear reward. All eight cells return to the sampled empty-cell RGB `(36,44,84)`. The v13 service worker activated and cached the shell, but the ordinary reload did not report a controller; that replay therefore keeps offline as unverified. There were zero JavaScript or console errors.

The separate [`offline-play-replay.json`](offline-play-replay.json) uses a fresh Chrome profile, navigates to `about:blank`, then cold-opens the app with the browser offline. The v13 worker controlled the offline page; the board and all three tray pieces loaded, and a touch-drag placed the first single cell at `[0,0]`, scoring 0→1 while offline. There were zero runtime or console errors. This confirms a previously cached installation can reopen and accept a move offline in this Chrome setup, not fresh first-visit availability or every browser. Both are desktop Chrome mobile emulations, not physical Android tests.

## Changes and remaining gaps

- Calibrated the 390×640 board canvas size and vertical placement against the approximate Play-card crop. The rule board remains 8×8.
- Bumped the service-worker cache to `block-blast-lite-shell-v13` so the revised short-screen CSS is fetched.
- Replayed the row-clear interaction and reverified cached offline play after that version change.

Still open: a Lite-specific natural gameplay recording; matched source frames for ordinary placements, full clears, game over, and restart; random piece-generation/scoring parity across a session; source 3D block art and exact lighting; the real Beta photo picker presentation; physical Android Chrome behavior; and original music/effect stems. The official challenge video's mixed soundtrack cannot establish Lite audio. The procedural Web Audio remains unverified against the original. This pass **does not** establish 80–90% whole-game similarity.

## Reproduction

From the review worktree root:

1. Start the project server: `python3 -m http.server 4246 --bind 127.0.0.1`.
2. With Chrome DevTools listening at `127.0.0.1:19254`, run `node block-blast-lite/research/mobile-review-2026-12-04/pass-04/mobile-play-replay.mjs` to replay the row clear and capture screenshots. The script checks cache v13 and records the ordinary-reload controller nuance.
3. With a fresh Chrome instance listening at `127.0.0.1:19356`, run `BLOCK_BLAST_URL=http://127.0.0.1:4246/block-blast-lite/ CHROME_DEBUG_PORT=19356 node block-blast-lite/research/mobile-review-2026-12-04/pass-04/offline-play-replay.mjs` for the offline cold-open and placement.
4. Run `python3 block-blast-lite/research/mobile-review-2026-12-04/pass-04/compare_store_layout.py` to rebuild the promo crop comparison and geometry report.
