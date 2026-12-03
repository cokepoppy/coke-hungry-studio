# Journey Level 2 source and touch review

Review date: 2026-12-03 · Branch: `codex/block-journey`

## Source identity and limits

- The historical source is a third-party [Block Journey gameplay recording](https://www.youtube.com/watch?v=H10hwYY9xy0), published in 2023. Its description links HungryStudio's Google Play package [`com.hungrystudio.block.puzzle.fun.brain.free`](https://play.google.com/store/apps/details?id=com.hungrystudio.block.puzzle.fun.brain.free) and App Store product ID `6471839085`. Apple's lookup returned no current product for that ID on 2026-12-03, so the iOS app identity is unconfirmed. The Settings screen at about 56 s displays version `1.1.1.12`.
- The reviewed MP4 copy has SHA-256 `b5438280f1fbb9400510ecbcc8c56b459527cb4e4fc30ba40af57f4c9e9bbc45`. The original MP4 and source frames are not committed to the repository. The PNG hashes below identify the extracted local copies; compare through the linked video timestamps.
- The matching package name in the video description strongly associates the footage with the current HungryStudio Google Play package. It does not prove that the current store build has the same Journey UI or rules. The current Google Play listing calls Journey a cube-block jigsaw but does not document its board, targets, or level maps.

## Frame-by-frame observations

| Video time | Observation | Extracted frame SHA-256 |
|---|---|---|
| 60–61 s | Journey hub: back arrow and `Heart of Light` title at the top; sunset, mountain silhouettes, water reflections, a seated kayaker, and a circular play control. | 60 s JPEG `9bbd341d76d7f538eaa8a72a228d78542496e7b4adf3e1953918c1f792640693`; 61 s JPEG `62f0f5ca132a208f88a05a4410430e7ce7861952d25e3cb0597adccb8c040be9` |
| 63–64 s | Level 2 opens on an 8×8 board, target 35, four fixed heart cells at (row 0, col 2), (0,5), (5,3), and (5,4). The tray contains a red heart L, yellow diagonal pair, and blue horizontal three-block piece. | 63 s `f0b2b862f3735dd84a943bb35bb4e5cbad3f46f897b2c4233360b4f07e9cb1fd`; 64 s `08e917d575fe75572dd7c3181fd469918b3473215bfa85d57af2d683b85acb03` |
| 92–93 s | With the target at 1, a full column clears. Heart-marked blocks fly toward the target while the number still reads 1; ordinary colored blocks disappear. | 92 s `06845ee08355dcc1e0597877ffbd767fd62071dbafbdd28b4e0300fd04055886`; 93 s `ac9895d7be3688681acf998cd2c04d7723a6362996e1756be61d20c200ebe44d` |
| 94–97 s | The source shows `Well Done!`, then `Level 2 Completed!` and `Collection`. | 94 s `0b5bd1b4ea9119f23d090f4259e980669b43f49d251a7560810ec47197f5c1dd`; 95 s `ddd7936849668fd7b6e5d8d991884861c819ed33a0d1f8b492d6244e43366904`; 96 s `4120d8d157bba6a023a5cde465da2b51ccf69f26a8691a88633dfcea59db4934`; 97 s `ec8075e0cb6c7da4e96de1e37cd100e82b7a42240c4e811576f95c5e249e245b` |
| 105 s | The next level has two collection targets: heart 28 and leaf 27. The current recreation does not implement this multi-target level. | `8dbb673af34c1e1a69664783aaee29e5f250d4cc614b0decbfabb8e396b84d59` |

These are whole-second frame exports; the review does not claim sub-frame PTS alignment. The extracted frames are available locally at `/private/tmp/blockjourney-keyframes/` and `/private/tmp/blockjourney-journey-frames/`.

## Visual comparison

The source Level 2 frame is 720×1280. At 390 CSS px, scaling by the video width gives source board bounds `(37.38, 183.63)`, size `315.25×315.25`. The local Level 2 screenshot reports `(37.05, 183.41)`, size `315.89×315.89`, so the measured board region differs by under 1 CSS px in each dimension. The four starting heart cells and three opening pieces also match.

This is geometry and opening-state evidence only. There is no whole-screen RGB comparison. The local hub scene uses CSS gradients, polygon mountains, and a hand-drawn SVG kayaker; it follows the observed composition but does not reproduce the source artwork. Heart blocks and their flight are also drawn approximations.

Local captures from this pass:

- [Journey hub at 390×844](journey-hub-390x844.png)
- [Level 2 opening at 390×844](level2-opening-390x844.png)
- [Two-heart flight during row clear](heart-flight-390x844.png)
- [After target settles at 33](after-heart-clear-390x844.png)

## Mobile touch replay

The replay ran against Chrome 158 on macOS with 390×844 CSS px, DPR 1, one emulated touch point, and the mobile viewport flag. It is Chromium touch emulation, not a physical Android Chrome device.

- A fresh profile enters the reconstructed Level 1: target 35, blank board, three generated pieces. No source Level 1 seed was found in the recording.
- Setting saved progress to Level 1 opens the source-backed Level 2 seed. Drag the red L to row 3, column 0, then drag the blue horizontal three-piece to row 5, column 5. This completes row 5, clearing eight cells including two heart cells.
- At 430 ms after the second drop, the local target is still 35 and two hearts are flying. After the flight it settles at 33. The tray pieces and board occupancy update as expected.
- Dragging the yellow diagonal piece to the bottom-right edge is rejected without consuming it. Sending `touchCancel` produces one `pointercancel` and leaves the board and tray unchanged. No JavaScript errors were recorded.

The exact viewport, DOM bounds, touch coordinates, event trace, screenshot hashes, and resulting state are in [`touch-replay.json`](touch-replay.json). To repeat it, run the project server, start a Chrome instance with CDP enabled on port 19250, then use:

~~~sh
BLOCK_JOURNEY_BASE_URL=http://127.0.0.1:4173/block-journey/ \
  node block-journey/research/mobile-review-2026-12-03/pass-03/touch-replay.mjs
~~~

Set `CHROME_DEBUG_PORT` if Chrome exposes CDP on another port.

## Sound and overall status

The YouTube audio is a mixed screen recording with music and game sounds together; no clean isolated Journey stems were obtained. The local effects and melody are generated with Web Audio and were not acoustically compared in this pass.

**Overall: Not passed for 80–90% fidelity.** The Level 2 opening and one collection rule have strong evidence, but Level 1 and Level 3, the current app version, full-screen/animation alignment, and original audio remain unverified.
