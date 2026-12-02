# GOGO! Blast fidelity scorecard

Updated: 2026-12-02 · Branch: `codex/gogo-blast`

## Sources and evidence

- First-party rules: [Google Play listing](https://play.google.com/store/apps/details?gl=us&hl=en&id=com.nebula.arrows). It describes directional arrow exits, blocked paths, order-dependent clearing, and thousands of levels. The listing attributes the game to Nebula Studio; no HungryStudio first-party game page or official gameplay upload was found in the recorded search.
- Gameplay reference: [GOGO! Blast Gameplay | Line Up & Clear Arrows Effectively](https://www.youtube.com/watch?v=FstZjKyfxXM), third-party recording by Empty Fellow. The reviewed source is 578×1280 at 60 fps; the frame audit was downscaled to 290×640. Video SHA-256: `04c7bf4294adb7f062194dfeed8e3479598693db728c9fc513946217bee719c7`.
- The saved 1 fps review covers 0–90 s. Selected source frames: Level 1 at 0 s; Level 2 at 6 s; Level 3 at 14 s; the opening Level 4 board at 28 s; colored Level 4 at 31 s; a partially cleared Level 4 board with 22% and Combo 5 at 38 s. PNG hashes and the broad sample ledger are recorded in [REFERENCE_NOTES.md](REFERENCE_NOTES.md); temporary source media and frames stay outside Git.

## Current comparison

| Dimension | Direct evidence and local counterpart | Status |
|---|---|---|
| UI and board geometry | The source shows a pale portrait board, compact Level 1–3 puzzles, then a much larger Level 4 board. At 14 s the Level 3 path bounds are about 120×111 px in the 290×640 frame. At 31 s, the Level 4 path bounds span about 252×252 px. Same-size local mobile Chrome captures were compared against source frames 31 and 38. A thresholded color-path mask has exact unregistered IoU of 54.7% and 58.2%, while a generous 2 px tolerance F1 is 93.1% and 95.3%. The local UI also differs in typography and small details. | Path geometry is close within a 2 px tolerance; exact colored-pixel overlap and the rest of the screen remain below the requested fidelity. This is not an 80–90% whole-screen score. |
| Rules and progression | Listing confirms directional exits and clearing blockers first. The Level 4 board now contains 23 inferred routes (8 blue, 7 red, 7 orange, 1 green). A native-rate 60 fps audit of 31–38 s confirms opening exits R7, O7, B7, R3, O4; a data check confirms this sequence is playable, along with 22% after five exits. | Level 4 opening sequence now matches source states through 22% / Combo 5. Later campaign progression remains unverified. |
| Touch interaction | The listed input is tap-to-exit. Existing controls use SVG hit paths and touch-compatible click events. A mobile Chrome touch replay of the first five Level 4 source exits is recorded below; Level 1–3 and later progression are not included in that replay. | Level 4 opening touch sequence verified; complete campaign replay is still open. |
| Animation and effects | The 60 fps source audit locates the five opening departures at approximately 32.90, 35.50, 36.00, 36.73, and 37.50 s. Local exits use a fixed 340 ms slide/fade and blocked taps use a 240 ms shake. | Exit order is frame-audited; local timing and easing still need same-action comparison. |
| Music and sound effects | The source M4A is a third-party mixed track. Its RMS/spectrum peaks cannot reliably distinguish game cues from soundtrack or editing. Local Web Audio is original synthesis. | Original audio match is unverified; no claim of copied source cues. |

## Change in this pass

- Level 3 source frame 14 s is monochrome navy, while the local renderer previously switched to color at Level 3. The local threshold now keeps Levels 1–3 navy and begins the four-color palette at Level 4.
- The measured Level 3 source board bounds are much smaller than the natural SVG board; the renderer now applies a 0.57 board scale at Level 3.
- The 31 s Level 4 frame now maps into 23 route polylines on a 15×15 grid. Their visible color counts and full-board bounds match the frame; line weights and arrowheads were increased for the denser source appearance.
- The default Level 4 colors were sampled from the source frame's saturated path pixels: blue `#467dcd`, red `#cb5254`, orange `#db8c2b`, green `#189d5a`.
- A 290×640 Chrome mobile viewport screenshot was matched to the source's 31 s colored board frame. The Level 4 outer bounds differ by only a few pixels; individual lines and UI details are not yet pixel-diffed.
- A thresholded color-path mask comparison, using HSV saturation >65/value >90 in the board crop and no image registration, yields exact IoU 54.7% at 31 s and 58.2% at 38 s. Allowing a 2 px square-neighborhood tolerance gives path-mask F1 of 93.1% and 95.3%. Run `python3 research/compare-frame-mask.py <source-frame.png> <local-capture.png>` to reproduce with the corresponding local screenshots.
- Source frames 33–38 show exits R7, O7, B7, R3, and O4, reaching 22% and Combo 5. Simulated mobile touch replay produced 4%, 9%, 13%, 17%, and 22% in that order, with Combo 5 after the final exit.

The browser checks used Chrome at the source recording's 290×640 viewport with mobile touch emulation. A physical Android handset was not used.

## Decision

**Overall: Not passed for 80–90% fidelity.** The opening Level 4 board still measures 54.7–58.2% color-mask overlap, and no evidence supports an 80–90% whole-game match. Home screen, later-level progression, frame-accurate animation checks, and identifiable original audio remain open. Keep the status Not passed until those categories have reproducible evidence.
