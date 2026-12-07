# Tap Tile! — Pass 09: grouped tray order and mobile replay

**Whole-game verdict: NOT PASSED.** This pass follows one short, source-observed Level 3 sequence and updates the local tray ordering to match it. It verifies the mobile touch path and that Undo restores the latest tile after same-type grouping. It does not certify the complete game or an 80–90% fidelity score.

## Source and observed sequence

- Official references remain the [HURELAX studio listing](https://www.hurelax.com/), [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.tiles), and [Apple App Store listing](https://apps.apple.com/us/app/tap-tile/id6762776406).
- Gameplay reference: the third-party [Level 3 recording](https://www.youtube.com/watch?v=oS9VwToQfDk), SHA-256 `0f6ce7d692302c3348d965f624455c6482efd4e255b041cb374f75c84da808fa`. The portrait crop is 406×720 from source rectangle `(437,0)–(843,720)`. Its time scale is 15360.
- The source frame sequence is retained as [PTS 0](source-portrait-0000000-pts0.png), [PTS 7680 / 0.5 s](source-portrait-0007680-pts7680.png), [PTS 15360 / 1.0 s](source-portrait-0015360-pts15360.png), [PTS 23040 / 1.5 s](source-portrait-0023040-pts23040.png), [PTS 26880 / 1.75 s](source-portrait-0026880-pts26880.png), and [PTS 30720 / 2.0 s](source-portrait-0030720-pts30720.png).
- The tray sequence visible in those frames is `G,B` → `G,B,B` → `G,G,B,B` → `G,G,B,B,B` → B triple-match burst → settled `G,G`. The recording begins mid-level and does not show the five preceding picks or opening deal.

## Change and same-state observations

When a tile is selected, it is inserted next to the last tile of the same type, reproducing the grouping visible in the source clip. A separate `pickOrder` preserves chronological Undo behavior after the display order changes. The service-worker shell cache advances to `tap-tile-shell-v12` so the new logic is available after reload.

The source and local captures are both 406×720. Compare [source 0.5 s](source-portrait-0007680-pts7680.png) with [local after first B pick](local-406x720-after-pick-1.png), and [source 1.75 s burst](source-portrait-0026880-pts26880.png) with [local 175 ms after match begins](local-406x720-match-burst-175ms.png). The tray icons and grouping sequence are the comparison target. The background, board layout, tile illustrations, art style, controls, and particle appearance visibly differ; no pixel similarity percentage is claimed in this pass.

The replay adds three synthetic, source-positioned targets to the local Level 3 layer to exercise the observed sequence. They are test fixtures, not a reconstruction of the hidden source seed. Twenty covered cards in the underlying local board remain inferred from earlier review.

## Mobile Chrome touch replay

[replay.mjs](replay.mjs) drives Chrome 158 Android mobile touch emulation at 406×720 and 390×844. At both viewports it verifies the observed grouped tray states, performs Undo on the newly grouped B and confirms the tile returns to the board, taps it again, clears the B triple, and confirms the tray settles at `G,G`. Runtime error list is empty. At 390 px the document stays within the 390 px viewport. This is browser emulation, not a physical Android test.

The replay records touch coordinates, tile availability, tray state, match-burst screenshots and SHA-256 values in [touch-replay.json](touch-replay.json). The Undo interaction is a logic check added for this implementation; it is not visible in the source clip.

## Limits

- **NOT PASSED for the requested whole-game target.** Only one short, mid-level tray/match sequence is anchored to a video. The full cover graph and deal, board art, harbor background, exact match particles, level/economy flow, hint/shuffle/loss/retry, result screens, and progression remain incomplete or unverified.
- The source clip audio was previously decoded as zero-valued PCM. It provides no clean music or effect reference; local synthesized audio remains unverified.
- No physical Android device or sustained frame-rate test was used. No whole-game percentage is inferred from this local action replay.

## Reproduction and integrity

From the repository root, run `node tap-tile/research/mobile-review-2026-12-06/pass-09/replay.mjs`. All report, source-frame, and local-capture files are covered by [SHA256SUMS](SHA256SUMS).
