# Block Journey fidelity scorecard

Updated: 2026-12-03 · Branch: `codex/block-journey`

## Evidence used

- First-party product scope: [Google Play listing](https://play.google.com/store/apps/details?hl=en_US&id=com.hungrystudio.block.puzzle.fun.brain.free).
- Historical Journey gameplay from the same package: [Block Journey gameplay (YouTube)](https://www.youtube.com/watch?v=H10hwYY9xy0), with the same Google Play package and App Store product linked in the video description. The Settings screen shows version 1.1.1.12. This is third-party and older than the current listing.
- Classic gameplay and score animation: [BDP Droid YouTube recording](https://www.youtube.com/watch?v=1aSz5oSI_0s), the [Classic frame ledger](classic-video-audit/), and [combo timing audit](classic-combo-frame-audit-2026-12-02.md).
- Reproducible touch and local screenshots: [pass 03 review](mobile-review-2026-12-03/pass-03/REVIEW.md), [pass 04 Level 3 opening](mobile-review-2026-12-03/pass-04/REVIEW.md), [pass 05 result-sequence review](mobile-review-2026-12-03/pass-05/REVIEW.md), and [pass 06 Level 3 continuation](mobile-review-2026-12-03/pass-06/REVIEW.md).

## Dimensions

| Dimension | Current evidence | Status |
|---|---|---|
| Classic visual UI | One static 384×854 screenshot: 97.4% of the whole frame and 81.7%–97.1% of measured regions within max per-channel RGB delta 16. | Partial pass for this frame only |
| Journey visual UI | Source frame 64 shows the 8×8 Level 2 board at (69,339), size 582×582 in a 720×1280 frame. Frame 105 shows Level 3’s 28/27 dual-goal HUD, four fixed markers, and three opening pieces. Frames 111.5–112.5 show its second hand after three placements. At 390 px width the local Level 2 and Level 3 board bounds differ by under 1 CSS px. Pass 05 adds the sampled reward pop, Well Done, Level 2 flash, Completed/Collection, and Next states. Pass 06 matches the source-visible Level 3 second hand. The leaf gem and reward tile are hand-built SVGs. Aspect ratios differ, so no whole-screen pixel score is reported; background color/texture, type placement, check mark, hub art, and confetti remain approximations. | Strong match for measured board geometry, sampled result order, and one Level 3 sequence checkpoint; whole mode not verified |
| Core rules and scoring | Source frames 63–64 show 35 hearts, four fixed heart cells, a red heart-L, yellow diagonal pair, and blue three-block line. Frames 92–93 show heart-marked cells flying after a line clear while the target remains at 1; the Level 2 touch replay collects two hearts, changing 35→33 after the flight. Frame 105 confirms separate heart 28 / leaf 27 goals; frames 105–112.5 show the first three Level 3 placements and the exact next tray. A browser integration probe clears one seeded heart plus one seeded leaf and independently decrements the counters to 27/26; Level 3 moves after that observed second hand and its full scoring remain unverified. | Partial for source-observed Level 2 rules and one source-visible Level 3 hand sequence |
| Interaction and progression | Headless Chrome 158 Android/Pixel 8 touch emulation at 390×844 now replays the first three Level 3 placements from the source video and verifies the next tray. Pass 05 seeds the source-informed Level 2 final column, places the final red T by touch, and taps Next into the local 28/27 Level 3 opening. An invalid edge placement leaves the piece intact; `pointercancel` preserves state. Level 1 starts from a generated approximation. | Touch paths verified for sampled checkpoints; full progression partial |
| Animation | Pass 05 compares source timestamps 93.6–99 s with local captures: four heart flyers while the target remains 1, target check, Well Done, Level 2 flash, Completed/Collection, then reward and Next. The local order matches the sampled order; visual placement, background, confetti and timing still differ, and the replay is not synchronized from source player input. | Partial for a source-informed final move and sampled result sequence |
| Music and sound effects | The historical video audio is a mixed recording. No isolated stems or clean source samples were available. Local Journey reuses synthesized Web Audio effects and melody from the recreation; they are placeholders, not a matched transcription. | Not verified |

## Decision

**Overall: Not passed for 80–90% fidelity.** A closely aligned Level 2 board and one source-visible Level 3 hand do not establish Level 1, later Journey progression, full hub and result art, all transitions, or source-matched audio. The YouTube recording is historical and does not prove that the current store build is visually identical.
