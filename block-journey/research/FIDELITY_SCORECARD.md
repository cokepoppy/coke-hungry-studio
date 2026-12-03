# Block Journey fidelity scorecard

Updated: 2026-12-03 · Branch: `codex/block-journey`

## Evidence used

- First-party product scope: [Google Play listing](https://play.google.com/store/apps/details?hl=en_US&id=com.hungrystudio.block.puzzle.fun.brain.free).
- Historical Journey gameplay from the same package: [Block Journey gameplay (YouTube)](https://www.youtube.com/watch?v=H10hwYY9xy0), with the same Google Play package and App Store product linked in the video description. The Settings screen shows version 1.1.1.12. This is third-party and older than the current listing.
- Classic gameplay and score animation: [BDP Droid YouTube recording](https://www.youtube.com/watch?v=1aSz5oSI_0s), the [Classic frame ledger](classic-video-audit/), and [combo timing audit](classic-combo-frame-audit-2026-12-02.md).
- Reproducible touch and local screenshots: [pass 03 review](mobile-review-2026-12-03/pass-03/REVIEW.md) and [`touch-replay.mjs`](mobile-review-2026-12-03/pass-03/touch-replay.mjs).

## Dimensions

| Dimension | Current evidence | Status |
|---|---|---|
| Classic visual UI | One static 384×854 screenshot: 97.4% of the whole frame and 81.7%–97.1% of measured regions within max per-channel RGB delta 16. | Partial pass for this frame only |
| Journey visual UI | Source frame 64 shows the 8×8 Level 2 board at (69,339), size 582×582 in a 720×1280 frame. Scaled to 390px width, expected bounds are (37.38,183.63), size 315.25; local Chrome bounds are (37.05,183.41), size 315.89. The four heart cells and three opening shapes match. No whole-screen pixel score was produced; hub art and tile shading remain drawn approximations. | Strong match for one Level 2 state; whole mode not verified |
| Core rules and scoring | Source frames 63–64 show 35 hearts, four fixed heart cells, a red heart-L, yellow diagonal pair, and blue three-block line. Frames 92–93 show heart-marked cells flying after a line clear while the target remains at 1; the Level 2 completion appears at 95–97. A mobile touch replay clears a row containing two hearts: eight cells disappear, the target stays at 35 during the flight, then changes to 33. Ordinary blocks do not reduce the target. Later generation and rules remain inferred. | Partial for observed Level 2 rules |
| Interaction and progression | Headless Chrome 158 with touch emulation at 390×844/DPR 1 successfully starts a fresh Level 1, places the Level 2 red L, then clears a row with the blue line. An invalid edge placement leaves the piece intact; `pointercancel` also preserves state. Level 1 starts from a generated approximation. Source Level 3 at 105 s has heart 28 and leaf 27 goals, which are not implemented. | Touch path verified; progression partial |
| Animation | Local row clear removes eight cells and animates only its two heart cells; target updates after their flight. Source frames show that sequence and a Level 2 completion, but no frame-synchronized pixel or duration comparison has been completed for clear, heart flight, confetti, or result transitions. | Partial for one interaction |
| Music and sound effects | The historical video audio is a mixed recording. No isolated stems or clean source samples were available. Local Journey reuses synthesized Web Audio effects and melody from the recreation; they are placeholders, not a matched transcription. | Not verified |

## Decision

**Overall: Not passed for 80–90% fidelity.** A closely aligned Level 2 board and verified heart-collection touch path do not establish the missing Level 1 and Level 3 content, full hub and result art, all transitions, or source-matched audio. The YouTube recording is historical and does not prove that the current store build is visually identical.
