# Block Journey result sequence review — pass 05

Date: 2026-12-03 · Branch: `codex/block-journey`

## Sources and replay scope

- First-party product description: [Google Play listing](https://play.google.com/store/apps/details?hl=en_US&id=com.hungrystudio.block.puzzle.fun.brain.free).
- Same-package Journey gameplay: [YouTube recording](https://www.youtube.com/watch?v=H10hwYY9xy0). It is third-party historical footage; the Settings screen identifies version 1.1.1.12. It does not prove equivalence with the current store build.
- The recording is 720×1280. `source-frame-anchors.json` records the source video SHA-256, requested timestamps, decoded PTS values, and SHA-256 for each sampled PNG. The source PNGs themselves are not checked in; this keeps the review reproducible from the linked recording without duplicating the video.
- Local replay: Headless Chrome 158.0.8127.91 at 390×844 CSS px, DPR 1, touch emulation enabled. This is Chromium on macOS, not a physical Android Chrome device.
- The replay seeds the source-informed Level 2 board immediately before the final red T placement, then sends one real CDP touch drag. It verifies the result sequence and taps `Next`; it does **not** replay the preceding Level 2 moves or prove the level is solvable from a fresh start.

## Frame-by-frame comparison

| Source time | Source observation | Local replay evidence |
|---:|---|---|
| 93.6 s | Board is still active during the heart-collection transition. | At +852 ms, the column is clearing, four heart flyers are active, and the target still reads `1`. See [heart-flight capture](heart-flight-390x844.png). |
| 94.4 s | Dark result transition begins; the reward tile and diamond appear and “Well Done!” starts entering. | At +2252 ms the target is checked and the result shade is pending; at +2752 ms the intro stage is visible. The exact elapsed values are measured from the replay script's interaction clock, not synchronized to a source input event. See [goal check](goal-check-390x844.png) and [intro](well-done-intro-390x844.png). |
| 95.0 s | Full “Well Done!” message with the heart tile. | At +3102 ms, the full message and heart tile are visible. See [local capture](well-done-full-390x844.png). |
| 96.4–96.8 s | A faint “Level 2” flash appears with falling confetti. | At +4453 ms the Level 2 flash stage is active, with 48 deterministic confetti pieces. See [flash capture](level-flash-390x844.png). |
| 97.5 s | “Level 2 / Completed! / Collection” replaces the flash while confetti continues. | At +5703 ms the same copy and order are visible. See [local capture](level-completed-source-97-5-390x844.png). |
| 99 s | A reward tile and green check appear above the yellow Next button. | At +7353 ms the reward, check, and button are visible. Local button bounds are `(109.20,520.30)`, size `171.59×38` CSS px. The source button is about 172 px wide when scaled from the 720 px frame to 390 px. See [local capture](next-button-390x844.png). |
| 100–105 s | The video proceeds into Level 3; at 105 s the HUD shows 28 hearts and 27 leaves. | Tapping Next enters local Level 3 with goals `28/27`, two fixed hearts, two fixed leaves, and the three observed tray shapes. See [Level 3 capture](level3-next-390x844.png). |

## Measurements and remaining gaps

- At the source Level 2 opening (video frame 64), the board measures `(69,339)`, `582×582` in 720×1280. Scaling by width to 390 px predicts `(37.38,183.63)`, `315.25×315.25`; the local opening measures `(37.05,183.41)`, `315.89×315.89`. Each bound differs by less than 1 CSS px.
- The source and local screenshots have different aspect ratios after scaling to 390 px width (source height becomes about 693 px; local viewport is 844 px). No whole-screen pixel score is reported. The board geometry and Next button are individually measurable; the hub art, background texture/color, reward icon, typography, check mark, and confetti are still approximations. The side-by-side frame review shows a residual difference in title placement and particle distribution.
- The source target remains at `1` while all four heart markers fly, then changes to a check. The local replay reproduces that order; the counter's accessible label becomes `0 hearts left to collect` at completion.
- Browser runtime errors: none. The replay output, all local PNGs, and SHA-256 values are in [`touch-replay.json`](touch-replay.json); the repeatable script is [`touch-replay.mjs`](touch-replay.mjs).
- Audio cannot be compared reliably from this recording: music and effects are mixed together, and no isolated source stems or clean samples were available. The local Web Audio remains procedural placeholder sound, not a transcription or acoustic match.

## Decision

**Not passed for the 80–90% whole-game target.** This pass improves and checks the Level 2 completion sequence and confirms the Level 3 opening after `Next`. It does not establish Level 1, full Journey progression, current-build equivalence, whole-screen pixel similarity, physical Android behavior, or source-matched audio.
