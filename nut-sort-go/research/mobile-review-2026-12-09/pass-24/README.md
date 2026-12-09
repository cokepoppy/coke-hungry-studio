# Nut Sort GO! — Pass 24

**Decision: not release-ready. Do not deploy to the VPS or start Rotate Rings.** This pass improves the early clear animation against timed video frames and replays the early game and room loop. It does not meet the requested whole-game 80–90% fidelity target.

## Reference and capture method

First-party references are the [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.nutsort), [Apple App Store listing](https://apps.apple.com/us/app/nut-sort-go/id6754952717), and [HURELAX / Nebula Studio site](https://www.hurelax.com/). The closest playable visual reference found remains the third-party [IOSTouchplayHD YouTube recording](https://www.youtube.com/watch?v=IMDGCcRem4s). Its review copy is 392×854 at 30 fps; the source-frame manifest, source stills, and video hash are retained in [Pass 23](../pass-23/README.md).

Local captures use desktop Chrome in 392×854 and 360×640 mobile viewport/touch emulation. The route harness now records every screencast frame and saves the frame nearest each page-clock checkpoint. The capture reports include the requested time, frame timestamp, and offset. For the final runs, most clear frames are within 2 ms of the target, with score checkpoints up to 52 ms early and the 1300 ms settled checkpoint about 99–101 ms late. This is browser emulation, not a physical Android Chrome test.

## Changes

- Added the small green screw-reward nut seen at the 200 ms checkpoint and preserved the observed 8→12 counter change.
- Removed the extra CSS polygon mask from the source-cropped nut sprites so their transparent source silhouettes define the edges.
- Tuned the Level 1-2/Level 3 green ribbon and its text phases. The short `WELL DONE` pop now appears during the source's 400–900 ms window, fades before the settled 1300 ms frame, and leaves the narrower ribbon label.
- Faded the blue side light and edge stars after the opening burst, then added a later soft glow and clustered star flares for the 2100 ms phase.
- Updated the route harness to sample the full 30 fps screencast and retain per-frame timing evidence.

## Same-size RGB comparison

The table compares Pass 23 to Pass 24 at the same 392×854 CSS viewport. RGB MAE is an image-distance diagnostic, not a fidelity percentage. Full frame values and comparison montages are in [`pass24-image-diagnostics.json`](pass24-image-diagnostics.json), [`pass24-l12-source-local-comparison.png`](pass24-l12-source-local-comparison.png), and [`pass24-l3-source-local-comparison.png`](pass24-l3-source-local-comparison.png). Pass 23 values are in [`pass23-image-diagnostics.json`](../pass-23/pass23-image-diagnostics.json).

| Source phase | Level 1-2 MAE Pass 23 → 24 | Level 3 MAE Pass 23 → 24 |
|---|---:|---:|
| Clear onset, +0 ms | 9.784 → 9.888 | 12.868 → 12.851 |
| Reward, +200 ms | 8.297 → 8.756 | 10.887 → 11.024 |
| Ribbon starts, +400 ms | 7.599 → 7.588 | 10.839 → 10.994 |
| Wordmark expanded, +900 ms | 12.370 → 7.048 | 15.431 → 9.865 |
| Settled ribbon, +1300 ms | 12.124 → 6.577 | 20.594 → 16.269 |
| Effects continue, +2100 ms | 18.227 → 11.759 | 25.473 → 18.247 |

The first room result frames are rendered from retained source-frame layers, so their low error does not measure independently recreated result art. The board, ribbon shape and green shade, reward particles, 3D materials, and animation details still differ. A few early checkpoints became slightly worse while the expanded, settled, and late-effect checkpoints improved.

## Mobile interaction routes

| Route | Evidence | Result |
|---|---|---|
| Level 1-2, 392×854 | [`pass24-level1-392x854-online.json`](pass24-level1-392x854-online.json) | Five tap transfers complete the sampled board (`0/4/4`). The counter moves 8→12, the result shows x12 and wallet 0, and NEXT leads to the Level 3/12-screw room prompt. No overflow or app runtime errors. |
| Level 3, 392×854 | [`pass24-level3-392x854-online.json`](pass24-level3-392x854-online.json) | Ten tap transfers complete the sampled board (`4/0/4/4/0`), reach x12 and wallet 0. No overflow or app runtime errors. |
| First room build, 392×854 | [`pass24-level1-392x854-online-room-loop.json`](pass24-level1-392x854-online-room-loop.json) | The result → NEXT route opens wallet 12, stage 0, cost 12. A 2.7 s touch hold reaches wallet 0, stage 3, and shows Play. |
| Level 1-2, 360×640 | [`pass24-level1-360x640-online.json`](pass24-level1-360x640-online.json) | Route completes with no overflow or app runtime errors. |

The harness dispatched touch input in Chrome emulation. It did not verify taps, drag feel, audio playback, or layout on a physical phone.

## Audio and remaining release gaps

The available YouTube track is a mixed stereo recording; no isolated original music or effect stems were found. [`audio.js`](../../../audio.js) continues to synthesize original Web Audio cues. Exact source music, note transcription, and sound-effect matching are not verified. The prior spectrum/timing observations and limitations are in [reference notes](../../REFERENCE_NOTES.md).

The video exposes only early levels and one room loop. Later level layouts, the full room/decor catalog, original 3D nut/bolt materials, source lighting and motion, and the complete economy remain unavailable or approximated. The Level 3 ribbon and completion effects still show large visible differences from the source. Physical Android Chrome and isolated source audio remain unverified.

**Release gate remains closed:** this build has not been published to the VPS, no game URL is available, and Rotate Rings remains next in the queue after Nut Sort is reviewed and deployed.
