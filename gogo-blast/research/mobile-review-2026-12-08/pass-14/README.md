# GOGO! Blast Pass 14 — fourth Level 5 exit

**Date:** 2026-12-08  
**Branch:** `codex/gogo-blast`  
**Status:** **NOT PASSED** — this is a source-backed improvement to one sampled Level 5 interaction, not an 80–90% whole-game replication.

## Sources

- The official [Nebula Studio / HURELAX site](https://www.hurelax.com/), [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.arrows&hl=en), and [Apple App Store listing](https://apps.apple.com/us/app/gogo-blast/id6776522053) identify the game and its arrow-puzzle premise. The listings do not provide a complete level layout, animation reference, or clean soundtrack.
- Frame-level evidence comes from Empty Fellow's [third-party gameplay recording](https://www.youtube.com/watch?v=FstZjKyfxXM), not an official studio upload. The reviewed video copy is 290×640 at approximately 30 fps with PTS timescale 15360; SHA-256 `04c7bf4294adb7f062194dfeed8e3479598693db728c9fc513946217bee719c7`.
- Source captures for 79.300–79.800 s are included in `source-frames/`. The 79.300 s frame shows 6%; at 79.400 s the upper blue arrow has moved right and progress reads 8%. Frames through 79.700 s show its exit trail continuing off the right edge. The capture sequence also shows the source camera zooming/panning, so only adjacent same-size motion and progress are compared here.

| Source time | PTS | Observed progress | SHA-256 |
| --- | ---: | ---: | --- |
| 79.300 s | 1218048 | 6% | `e098ac8b3d5a313177fff112d1d47586a07e55dcde1511c9a5d9bcd8b08b2434` |
| 79.400 s | 1219584 | 8% | `f7aca95bb6b63537d4a6bdf5f9d7d9301b671e5405eb93c293c9c1b2aff9503d` |
| 79.500 s | 1221120 | 8% | `8c26e7b82d45134763551d6a63d5dd453e9b114f264c1af5132e8cc1f5a738ee` |
| 79.600 s | 1222656 | 8% | `ddad1b6a8474cbdb71a1060f6409160707736769d6c6d95fbec861e25a23c7db` |
| 79.700 s | 1224192 | 8% | `7ff3fb926c10b188a96c7e370551319bbc8800d9277b76436f3e6678f2c3fcf8` |
| 79.800 s | 1225728 | 8% | `bacd2dd901981ee7b862df7ce33ba58437d6ca2140713b6fdaf569bcb6cd0662` |

The transcribed route is `l5-blue-upper-east-right`, a blue right-facing upper horizontal route. Its centerline in the Level 5 board-image coordinates is `[[3, 90], [185, 90]]`; this line is visible in the earlier 67.000 s board crop, while the adjacent 79.300/79.400 s frames establish the move direction, exit, and 6%→8% progress change. Its arrow-head source position is recorded as `(185, 90)` in `level-five.mjs`.

## Change

- Added the source-observed blue route to the Level 5 selectable lane set, erase geometry, hint/clear order, and evidence record.
- Added a fourth-route in-flight capture and a replay that verifies the v37 service-worker shell can reload with the network disabled before replaying the moves.
- Bumped the game asset query versions and service-worker cache version so the new route is not hidden by a previous mobile cache.

The four observed exits now replay in the recorded order at 0%→2%→4%→6%→8%. This improves the observable Level 5 slice; it does not establish the complete puzzle or its blocker graph.

## Frame and touch replay

The source transition metrics in [comparison.json](comparison.json) are raw same-size pixel-change diagnostics. Between source frames at 79.300 and 79.400 s, the 40×35 px blue-head ROI `(170, 280)–(210, 315)` has RGB MAE 6.3586 and 121 pixels with a maximum channel delta over 16; the changed-pixel bounding box is `[177, 291, 198, 304]`. The whole-frame delta is 195 pixels over that threshold. These figures describe motion between source frames, not source-to-game similarity.

The local 290×640 transition from 6% to 8% has route ROI `(15, 288)–(205, 303)` RGB MAE 12.9806 and 599 pixels over the same threshold, bounding box `[16, 292, 204, 299]`. Here the local implementation erases nearly the full horizontal lane, whereas the source frame pair shows the arrowhead advancing while the visible horizontal lane remains. The local exit/raster treatment is therefore still visibly approximate; no pixel-fidelity percentage is inferred from these diagnostics.

Chrome Android mobile-touch emulation results:

| Viewport | Completed moves | Final state | Offline reload | Runtime errors |
| --- | --- | --- | --- | --- |
| 290×640 | 4/4, 0%→2%→4%→6%→8% | no result card | v37 worker controlled the page and reloaded its shell offline | 0 |
| 390×844 | 4/4, 0%→2%→4%→6%→8% | no result card | v37 worker controlled the page and reloaded its shell offline | 0 |

Both traces record actual `pointerdown`/`pointerup` events with `pointerType: touch`. The fourth tap is on the centerline, 82 px from the head at 290×640 and 111 px at 390×844. These are desktop Chrome device/touch emulation runs, not physical Android handset tests. Reproduce with `node gogo-blast/research/mobile-review-2026-12-08/pass-14/level-five-source-replay.mjs`; set `GOGO_PASS14_WIDTH` and `GOGO_PASS14_HEIGHT` for another emulated viewport.

Replay traces and screenshots:

- [290×640 trace](level-five-touch-replay-290x640.json): [initial](level5-initial-290x640.png), [after 1](level5-after-1-290x640.png), [after 2](level5-after-2-290x640.png), [after 3](level5-after-3-290x640.png), [fourth exit in flight](level5-after-4-inflight-290x640.png), [after 4](level5-after-4-290x640.png).
- [390×844 trace](level-five-touch-replay-390x844.json): [initial](level5-initial-390x844.png), [after 1](level5-after-1-390x844.png), [after 2](level5-after-2-390x844.png), [after 3](level5-after-3-390x844.png), [fourth exit in flight](level5-after-4-inflight-390x844.png), [after 4](level5-after-4-390x844.png).

`compare_routes.py` regenerates the source/local pixel-change diagnostic. `SHA256SUMS.txt` contains SHA-256 digests for every report artifact, source frame, trace, and screenshot in this directory.

## Remaining gaps

- Level 5 has only 4 interactive routes in this build; 46 are unmodeled. The 50-arrow total is inferred from two-percentage-point increments, not directly shown as a source count.
- The source board and camera framing at the sampled 79 s window do not match the local static star-shaped board. The source's complete blocker relationships, remaining clear sequence, and later level progression remain unknown.
- The current board raster, route erasure, exit trail timing/shape, and combo animation remain approximations. No whole-level or whole-game pixel score was established.
- Available video audio is mixed with music, game effects, and recording audio. Original music and effect stems, timing, and the voice cue have not been reproduced or verified in this pass.
- Home/menu states, the full 16-game studio collection, and physical Android Chrome behavior are not certified by this change.

The project remains **NOT PASSED** against the user's requested 80–90% fidelity threshold. This pass is not ready for VPS publication based on the evidence gathered here.
