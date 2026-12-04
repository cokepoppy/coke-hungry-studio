# Nut Sort GO! — Level 4 reward staging pass (2026-12-04)

## Sources checked

- [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.nutsort) and [Apple App Store listing](https://apps.apple.com/us/app/nut-sort-go/id6754952717) describe the broad loop: move nuts between bolts, collect screws, and use them to decorate a room. Their store copy also advertises smooth animations and sound effects. Neither listing specifies Level 4's exact reward staging or animation timing.
- The sampled Level 4 gameplay is from [IOSTouchplayHD's third-party YouTube capture](https://www.youtube.com/watch?v=IMDGCcRem4s), not a developer recording. A 392×854, 30 fps review proxy has SHA-256 `31b8e31b5959a0096927fd99e47e4c1c61464f28909e470625652c67ef826fb0`; the source upload is advertised as 60 fps, which the proxy cannot verify. The source proxy and extracted frames remain outside Git under `/private/tmp/`.

## Source-frame evidence and implementation change

Source frames are unscaled captures from the 392×854 proxy. PTS uses the 29,909 time scale noted in pass 03.

Extracted frames are retained outside Git at `/private/tmp/nut-sort-level4-frames/` and `/private/tmp/nut-sort-level4-clear-frames/`. The 46.3 s frame is `frame-00003-req-046.300000-pts-1384000.png` in `nut-sort-level4-frames`; the 52.0, 54.1, 57.1, 58.1, and 60.0 s frames are respectively `frame-00005-req-052.000000-pts-1555000.png`, `frame-00026-req-054.100000-pts-1618000.png`, `frame-00056-req-057.100000-pts-1707000.png`, `frame-00066-req-058.100000-pts-1737000.png`, and `frame-00085-req-060.000000-pts-1794000.png` in `nut-sort-level4-clear-frames`. Checksums were recomputed before this pass. The video proxy SHA-256 above identifies the input used to extract them.

| Source time / PTS | Source observation | Source PNG SHA-256 | Local behavior after this pass |
|---|---|---|---|
| 46.3 s / 1,384,000 | Level 4 opens at score 0 with four colors, six bolts in a 3×2 grid, and two empty bolts. | `e17c169e6cb0a0df6e19ba91c910a27f122ffee8e6f0f14e0d78afd2229cf513` | Same sampled board remains in place. Local screenshot: [level4-opening-local-392x854.png](level4-opening-local-392x854.png), SHA-256 `77caf0cd8ebf0d80639267845aa4c1a80e9fe37e5d9e5eb5dc184db622c6154b`. |
| 52.0 s / 1,555,000 | First sorted stack; counter reads 4. | `96fee9df0c08aa96b01743154906db1dfe91689797fbc5d72f3c814ab725b491` | Local touch replay reaches 4 on move 6. The local “Color sorted!” feedback still differs from the source burst. |
| 54.1 s / 1,618,000 | Second sorted stack; counter reads 8. | `631cbd765bd7394e97a773d5f836637e4cafcb3e13e8ab46133fffb74814193f` | Local replay reaches 8 on move 9. |
| 57.1 s / 1,707,000 | Clear banner is active and run counter reads 16. | `7859814dd8f3d859611f034533470b7f9ff99a85d831da32d471d65f8a40b765` | Local replay reaches 16 on move 13 before the separate 12-screw clear bonus is staged. |
| 58.1 s / 1,737,000 | Win screen shows `x16`; the upper-left wallet reads 12. | `92df3cc3fa8562d9bdfcaa53bfd622549abd8482adce7b717b0599a435376826` | Local result now shows wallet 12 and prize `x16`: [result frame](level4-result-wallet12-prize16-local-392x854.png), SHA-256 `cb6f1c3a5e8a602e9abfe436344622695a9819f58a8ad6b5652f3956f96bf5e0`. |
| 60.0 s / 1,794,000 | Wallet reads 28 and the `x16` prize cue has disappeared. | `36a6f4f2cddbae6f32761f7c18225c02e7ca82311168dbe6f08fe9d1f222d8d3` | Local wallet becomes 28 and the prize cue fades out: [settled frame](level4-result-wallet28-settled-local-392x854.png), SHA-256 `ca0cb5d19f481fe1cd297e6d3bb8dc0ec383e0608a3cf996557c88a2aa4263b2`. |

The change adds a wallet readout to the result layer, displays the current-run amount (`runScrews`) separately from the accumulated wallet, then transfers the visual emphasis after 1.9 seconds. Existing score and reward accounting remain unchanged: Level 4 stacks contribute 16 and the clear bonus contributes 12, for 28 total. The first-stack capture is [here](level4-first-stack-local-392x854.png), SHA-256 `a220e12e749ad636e0513f4478c9d4a4a3a1b54e4ef861cd3c30717a760974fe`.

The source still has materially different 3D bolt/nut art, win background, result icon, clear burst, and timing details. Screenshots are the same 392×854 pixel dimensions and DPR 1, but no full-frame similarity percentage is claimed.

## Touch replay record

[level4-touch-replay.json](level4-touch-replay.json) records the viewport, all 13 source/destination bolt coordinates, touch event type, board counts after each move, local clear/result/settlement times, result state, and JavaScript errors. Replay used Chrome 158.0.8127.108 in headless CDP mode with mobile metrics 392×854, DPR 1, and touch emulation enabled; it did not use a physical Android device. The app started from Level 4 with stored screws 0 and tutorial already seen. Every move used touch start/end on the source bolt followed by touch start/end on the destination bolt (26 taps total). Checkpoints were 4 at move 6, 8 at move 9, 12 at move 12, and 28 after the final clear bonus. All four colors ended in full tubes, two bolts remained empty, the result modal appeared, and the error list was empty. The local result appeared 1,047 ms after the clear effect, and the wallet settled 1,902 ms after result visibility. These local timestamps are independent of source video PTS; the source result frame is sampled at 1.0 s after the sampled clear frame.

## Audio and fidelity decision

The third-party video includes a mixed AAC stereo soundtrack, not isolated music or effect stems. The reviewed M4A is 44.1 kHz with SHA-256 `c59314a82d07754b8d24438eae520eb1b82cf1e74c2796766a3e91d13fd16b77`. Its mixed sound peaks cannot be assigned reliably to nut drops, stack clears, or the result transition. This pass did not change audio and does not claim a music/effect match; `audio.js` remains procedural.

This fixes one sampled Level 4 result discrepancy. Other levels and later puzzle seeds, source-style 3D hardware, the clear burst, booster rules, and isolated audio remain incomplete or unverified. Nut Sort GO remains **Not passed** at the requested 80–90% whole-game fidelity threshold; this pass is not evidence for a whole-game percentage.
