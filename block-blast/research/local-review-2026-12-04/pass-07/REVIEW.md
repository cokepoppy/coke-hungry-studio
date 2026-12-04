# Block Blast fidelity pass 07

Review date: 2026-12-04 · Branch: `codex/block-blast` · Scope: Classic combo callout position and source-score audit

## Official references and source capture

- [Official Block Blast site](https://www.blockblast.com/) describes drag-and-drop mobile play; the [Apple App Store listing](https://apps.apple.com/us/app/block-blast/id1617391485) describes placing colored cubes on an 8×8 board, clearing rows or columns, and earning points/combos. Google Play lists the same game: [Block Blast!](https://play.google.com/store/apps/details?id=com.block.juggle&hl=en_US).
- Source gameplay is the official channel's [“Challenging the highest score in 60s”](https://www.youtube.com/watch?v=v1fSYaYFghE). The original video hash is `57d438a879d984f98e038bec6dcda1e32dfa03f3e8d98b12e944336e22b3b045`. The 608×1080 HLS review copy hash is `796ff0495e4489e6a70482a1bec425e1c5691d095782b1d4cd7dd140ce62adc5`.
- This pass retains 23 decoded 30 fps frames from 26.833333–27.566667 s. The PTS timescale is 15360; each frame advances 512 PTS. Per-frame PTS, PNG SHA-256, score and notes are in [`source-frames.csv`](source-frames.csv); source metadata and limits are in [`source-manifest.json`](source-manifest.json). Three useful anchors: [26.833333 s / PTS 412160](source-frames/frame-17.png), [26.900000 s / PTS 413184](source-frames/frame-19.png), and [27.500000 s / PTS 422400](source-frames/frame-37.png).

## Evidence-based gap table

| Dimension | Official observation | Local before pass 07 | Pass 07 result |
|---|---|---|---|
| Classic two-column clear | 26.833333 s: both yellow columns still occupied, score 451. At 26.866667 s: cells gone, score 454, no beam. At 26.900000 s: score 456 and thin amber beams. Beam/fragment effect fades through 27.166667 s and is gone by 27.200000 s. | Pass 06 already made cells disappear immediately, then grew a gold two-column beam/fragment effect over 333 ms. Its seeded touch replay clears columns 2 and 3. | Retained unchanged; replayed again by mobile touch. This is a single timed challenge clear, not all Classic clear types. |
| `Combo 7` position and pop | In source frames at 27.500000, 27.533333 and 27.566667 s, the approximate width grows from 47% to 79% and settles near 64%. The text center shifts from about x=55% to 60% as the yellow numeral grows, then settles near 58%; y remains near 70%. Exact onset relative to the green move is not visible. | Old center was x=50.00% / y=75.44%. The 420 ms pop yielded normalized width ratios 0.265 at 13.5/34.1 ms, 0.505 at 80.1 ms, and 0.521 at 102.1 ms. | CSS anchor changed to 55%/70%, with an 80 ms pop from 1× to 1.6× and down to 1.32×. Local center measures x=55.09% / y=70.35%; sampled width ratios are 0.491 at 13.5/36.2 ms, 0.717 at 80.9 ms, and 0.653 at 103.2 ms. The size trajectory is closer to source, though the captured peak is smaller than the approximate source bound; independent yellow-number scaling and exact source onset remain open. |
| Score path | Score is 456 from 26.900000 through 27.166667 s, 471 at 27.200000 s as a subsequent green-piece move begins, then rises during that action to 600 at 27.500000 s. | The prior single-clear fixture shows 594 at its 333 ms completion. This had been compared to the source's earlier 456 frame. | That comparison is now marked inconclusive: it crosses different source moments and the source's later move overlaps the evolving score. We did not change the score formula from this ambiguous sequence. |
| Touch and responsive layout | Official footage shows drag placement on an 8×8 board. | The source-derived fixture is played at a 390×844 CSS viewport. | Chrome 158 Android/Pixel 8 user-agent and mobile touch emulation, DPR 1. Pointer sequence starts at (59.83,754), moves via (95.51,519.56), and ends at (131.19,285.13), placing at row 0/column 2. The two columns clear, score/board state matches between the two local replays, and no runtime errors occur. This is emulation, not a physical Android handset. |
| Music and effects | The available challenge promo has mixed audio; no clean source stems are available in this pass. | Existing background and effects are synthesized with Web Audio. | No audio code changed. Music/effect fidelity remains unverified; source/audio limits are recorded in the manifest. |

## Before and after

Both captures are 390×844 full-screen PNGs from the same seeded board and CDP touch sequence. The before-state control uses the pass 07 build with the prior anchor and 420 ms pop forced inline; the after-state uses the stylesheet's 55%/70% anchor and 80 ms pop. Score, cleared columns, tray count and the normalized 540×540 board/effect crop remain identical; both 333 ms board crops have SHA-256 `f5918c95df9585ae2597389b1d45c53308edb45b367a7694c1f8308db8467862`. Only the HTML combo callout's anchor and size animation changed. This is a measured UI-region correction, not a whole-screen similarity score.

| Capture | Before | After |
|---|---|---|
| Full screen | [before-end-390x844.png](before-end-390x844.png) | [after-end-390x844.png](after-end-390x844.png) |
| Board effect at 333 ms | [before-board-333ms-540x540.png](before-board-333ms-540x540.png) | [after-board-333ms-540x540.png](after-board-333ms-540x540.png) |
| Touch and runtime record | [before-touch-replay.json](before-touch-replay.json) | [after-touch-replay.json](after-touch-replay.json) |

The local touch replay is repeatable with [`touch-replay.mjs`](touch-replay.mjs): run `BB_PASS07_PREFIX=before BB_PASS07_PREVIOUS_COMBO_ANCHOR=1 node touch-replay.mjs` for the previous-position/420 ms control, then `BB_PASS07_PREFIX=after node touch-replay.mjs` for the current CSS. It uses a test-only suffix in the locally served `game.js` to seed a visible surviving board and nearly complete columns; the inferred three-cell corner piece is not claimed to be the source's hidden preceding move. Sampled local offsets are stored with their actual `performance.now()` time. The source and local screens are not in the same game state, so no whole-screen pixel similarity score is claimed.

## Change made

- Positioned `.combo-pill` at `left: 55%; top: 70%` of the board frame, matching the visible `Combo 7` center in the official 27.500 s frame. The old anchor was 50%/75%.
- Shortened the pop from 420 ms to 80 ms and matched the observed compact → enlarged → settled size range across source frames 27.500–27.567 s. The source's yellow numeral scales more than the word and shifts the group center slightly right at peak; this pass does not separate those scales. Source move/animation onset remains inferred from the edited clip.
- Bumped the web shell and stylesheet query to v33 so mobile Chrome does not retain the prior CSS from its v32 cache.
- Updated the scorecard to correct the earlier score comparison: the value 594 in the local single-clear replay and 456 in the earlier source frame do not represent the same point in the source action sequence.

## Remaining gaps and decision

**Not passed for 80–90% whole-game fidelity.** This pass improves one visual element and records one source-specific Classic clear, but does not cover an ordinary Classic opening, all clear types, score formula/reward timing, end/restart, Adventure progression beyond existing sampled events, clean source audio, or physical-device behavior. The source challenge banner and timer are promo UI, not an ordinary gameplay screen. The YouTube page itself could not be reopened by the web lookup service during this pass; the evidence uses the identified video and the already hashed review rendition. Audio in the available promo is mixed and cannot isolate original music or effects.
