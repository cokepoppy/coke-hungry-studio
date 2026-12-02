# GOGO! Blast fidelity scorecard

Updated: 2026-12-02 · Branch: `codex/gogo-blast`

## Sources and evidence

- First-party references: [Nebula Studio / HURELAX site](https://www.hurelax.com/), [Google Play listing](https://play.google.com/store/apps/details?gl=US&id=com.nebula.arrows), and [Apple App Store listing](https://apps.apple.com/us/app/gogo-blast/id6776522053). They identify the game with Nebula Studio and describe directional arrows, blocked paths, changing levels, and no time pressure. The HURELAX site lists GOGO! Blast in its games catalogue.
- Gameplay reference: [GOGO! Blast Gameplay | Line Up & Clear Arrows Effectively](https://www.youtube.com/watch?v=FstZjKyfxXM), third-party recording by Empty Fellow. AVFoundation reports 290×640, 29.999998 nominal fps, 1255.867 seconds, and a 15360 time scale. Video SHA-256: `04c7bf4294adb7f062194dfeed8e3479598693db728c9fc513946217bee719c7`.
- The saved 1 fps review covers 0–90 s. Selected source frames: Level 1 at 0 s; Level 2 at 6 s; Level 3 at 16 s; the opening Level 4 board at 28 s; colored Level 4 at 31 s; a partially cleared Level 4 board with 22% and Combo 5 at 38 s. The 16-second Level 3 still has SHA-256 `7d6fd79f7a9295c8d878437d66dc494e47d8ff234994cf71cd24b3fed625377d`. The broad sample ledger and prior frame hashes are in [REFERENCE_NOTES.md](REFERENCE_NOTES.md); temporary source media and frames stay outside Git.

## Current comparison

| Dimension | Direct evidence and local counterpart | Status |
|---|---|---|
| UI and board geometry | Source frame 16 shows a 9-arrow monochrome Level 3 board with path bounds about 128×115 px. A same-size Chrome 158 capture was compared at 290×640. The thresholded navy path mask has exact IoU 51.5%, one-pixel tolerant F1 89.2%, and two-pixel tolerant F1 92.2%. At Level 4 frame 31 the path bounds span about 252×252 px; Level 4 mask IoU is 54.7% at frame 31 and 58.2% at frame 38, with 2 px tolerant F1 93.1% and 95.3%. Typography and smaller screen details still differ. | Path arrangements are closer after the Level 3 transcription, but exact mask overlap and whole-screen fidelity remain below the requested 80–90% target. |
| Rules and progression | Listing confirms directional exits and clearing blockers first. Level 3 now has nine traced routes. Sampled source frames show 11%, 22%, 33%, 44%, then 67%, 78%, 89%, and 100%; the 44→67 jump implies an unobserved 56% step with nine arrows. The local board reaches all nine percentage checkpoints in a safe sequence. Level 4 has 23 inferred routes (8 blue, 7 red, 7 orange, 1 green); a native-rate 30 fps audit of 31–38 s confirms opening exits R7, O7, B7, R3, O4 and 22% after five exits. | The Level 3 clear sequence and Level 4 opening sequence are reproducible. Later campaign progression remains unverified. |
| Touch interaction | Chrome mobile touchStart/touchEnd input cleared all nine Level 3 arrows in the source-compatible order and replayed the Level 4 opening. In this pass, pinch zoom expanded Level 4 to 1.95×; drag shifted the board 20×18 CSS px and later moved the offscreen first exit into view. Tapping that exit while zoomed produced 4% / 22 remaining. Inputs and captures are recorded in the [mobile review folder](mobile-review-2026-12-02/README.md). | Level 3/4 opening and zoom gestures verified in emulation; no physical Android device was used. |
| Animation and effects | Native-rate 30 fps source review locates Level 4 opening departures at approximately 32.90, 35.50, 36.00, 36.73, and 37.50 s. Local exits use a fixed 340 ms slide/fade and blocked taps use a 240 ms shake. | Exit order is frame-audited; local timing and easing still need same-action comparison. |
| Music and sound effects | The source M4A is a third-party mixed track. Its RMS/spectrum peaks cannot reliably distinguish game cues from soundtrack or editing. A Google Play review reports the spoken word “Excellent” after every arrow exit. The local exit now requests that phrase from device speech synthesis alongside the existing original Web Audio cue. | Phrase behavior is implemented from player-reported evidence, but the original voice, timing, and mix remain unverified; device speech voices vary. Overall audio is still not passed. |

## Change in this pass

- Level 3 source frames 16–25 revealed nine monochrome navy arrows, including long outer loops and nested bends. The local level now uses nine hand-traced polylines and the source's compact 11×10 layout; the initial paths are in [the mobile review folder](mobile-review-2026-12-02/README.md).
- A Chrome mobile capture at the source's 290×640 dimensions shows the Level 3 mask at 51.5% exact IoU, 89.2% one-pixel tolerant F1, and 92.2% two-pixel tolerant F1. Mask crop, threshold, counts, and method are recorded in `level3-path-mask.json`.
- The Level 3 comparison uses source frame 16, SHA-256 `7d6fd79f7a9295c8d878437d66dc494e47d8ff234994cf71cd24b3fed625377d`; the 14-second still was not clear enough for the full arrow count.
- The 31 s Level 4 frame now maps into 23 route polylines on a 15×15 grid. Their visible color counts and full-board bounds match the frame; line weights and arrowheads were increased for the denser source appearance.
- The default Level 4 colors were sampled from the source frame's saturated path pixels: blue `#467dcd`, red `#cb5254`, orange `#db8c2b`, green `#189d5a`.
- A 290×640 Chrome mobile viewport screenshot was matched to the source's 31 s colored board frame. The Level 4 outer bounds differ by only a few pixels; individual lines and UI details are not yet pixel-diffed.
- A thresholded color-path mask comparison, using HSV saturation >65/value >90 in the board crop and no image registration, yields exact IoU 54.7% at 31 s and 58.2% at 38 s. Allowing a 2 px square-neighborhood tolerance gives path-mask F1 of 93.1% and 95.3%. Run `python3 research/compare-frame-mask.py <source-frame.png> <local-capture.png>` to reproduce with the corresponding local screenshots.
- Source frames 33–38 show exits R7, O7, B7, R3, and O4, reaching 22% and Combo 5. Simulated mobile touch replay produced 4%, 9%, 13%, 17%, and 22% in that order, with Combo 5 after the final exit.
- A Google Play player review dated 2026-11-15 reports zoom and pan controls on later boards. Two-finger pinch and one-finger drag were added to the mobile web board; new levels reset to a fit view. Chrome touch replay produced 1.95× zoom; panning brought the source opening exit `l4-r7` into view and its zoomed touch reached 4% / 22 remaining arrows. A separate 20×18 px pan and Restart reset were also confirmed.
- The local viewport snapshots and touch coordinates are preserved in [the Level 4 touch trace](mobile-review-2026-12-02/level4-touch-trace.json). Zoom changes interaction and visibility only; it does not raise the source path-mask or full-game fidelity scores.
- A Google Play review by Sherri Zelinski dated 2026-09-02 reports the repeated spoken cue “Excellent” on each arrow exit. The local Web Speech call uses the device's `en-US` speech voice and remains tied to the Sound Effects setting. The wording is based on the review; no source voice sample was recovered for timbre, duration, or mix comparison.
- Chrome 158 mobile touch emulation cleared all nine Level 3 arrows, producing 11%, 22%, 33%, 44%, 56%, 67%, 78%, 89%, and 100%. The recorded coordinates and remaining-arrow counts are in the review folder. After the final exit, the local victory card advances to Level 4 as in the sampled source interstitial at 27 s.

The browser checks used Chrome at the source recording's 290×640 viewport with mobile touch emulation. A physical Android handset was not used. The voice cue check is an API-call verification; it is not an acoustic comparison against the original.

## Open campaign features

An Apple App Store player review dated 2026-09-02 describes animal-head arrows that can be tapped while blocked and leave automatically once their route opens. The sampled source video does not show this behavior and official text does not explain it. This remains an unverified mechanic and a fidelity gap; no guessed special-arrow placement was added to the source-traced opening levels. Later campaign layouts also repeat rotated versions of Level 4 rather than reproducing the original catalog.

## Decision

**Overall: Not passed for 80–90% fidelity.** The Level 3 and Level 4 path masks have high tolerant scores but much lower exact overlap, and no evidence supports an 80–90% whole-game match. Home screen, later-level progression, frame-accurate animation checks, and identifiable original audio remain open. Keep the status Not passed until those categories have reproducible evidence.
