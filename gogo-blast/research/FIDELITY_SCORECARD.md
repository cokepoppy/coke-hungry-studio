# GOGO! Blast fidelity scorecard

Updated: 2026-12-02 · Branch: `codex/gogo-blast`

## Sources and evidence

- First-party rules: [Google Play listing](https://play.google.com/store/apps/details?gl=us&hl=en&id=com.nebula.arrows). It describes directional arrow exits, blocked paths, order-dependent clearing, and thousands of levels. The listing attributes the game to Nebula Studio; no HungryStudio first-party game page or official gameplay upload was found in the recorded search.
- Gameplay reference: [GOGO! Blast Gameplay | Line Up & Clear Arrows Effectively](https://www.youtube.com/watch?v=FstZjKyfxXM), third-party recording by Empty Fellow. The reviewed source is 578×1280 at 60 fps; the frame audit was downscaled to 290×640. Video SHA-256: `04c7bf4294adb7f062194dfeed8e3479598693db728c9fc513946217bee719c7`.
- The saved 1 fps review covers 0–90 s. Selected source frames: Level 1 at 0 s; Level 2 at 6 s; Level 3 at 14 s; the opening Level 4 board at 28 s; colored Level 4 at 31 s; a partially cleared Level 4 board with 22% and Combo 5 at 38 s. PNG hashes and the broad sample ledger are recorded in [REFERENCE_NOTES.md](REFERENCE_NOTES.md); temporary source media and frames stay outside Git.

## Current comparison

| Dimension | Direct evidence and local counterpart | Status |
|---|---|---|
| UI and board geometry | The source shows a pale portrait board, compact Level 1–3 puzzles, then a much larger Level 4 board. At 14 s the Level 3 path bounds are about 120×111 px in the 290×640 frame. Scaled to a 390×844 viewport, that is about 161×146 CSS px. The local SVG template spans 9×9 cells; this pass scales it to 0.57 of its natural viewBox size. | Level 3 scale corrected from source geometry; local browser screenshot comparison after this change is pending. Whole-screen pixel match not verified. |
| Rules and progression | Listing confirms directional exits and clearing blockers first. The clip directly shows Level 1 progress at 0%, 33%, 67%, and 100%, followed by Levels 2–4. Current code uses the observed early tutorial layouts, but repeats/rotates three layouts after them; the observed large Level 4 path set is not implemented. | Main rule is represented; only early level geometry is close. Campaign progression not verified. |
| Touch interaction | The listed input is tap-to-exit. Existing controls use SVG hit paths and touch-compatible click events. A full local touch replay of Level 1 through the Level 4 sequence has not been recorded for this pass. | Not verified across a complete source sequence. |
| Animation and effects | Source capture is 60 fps, but current notes contain sparse 1 fps overview frames rather than a dense per-frame action audit. Local exits use a 340 ms slide/fade and blocked taps use a 240 ms shake. | Timing and easing are not compared frame by frame. |
| Music and sound effects | The source M4A is a third-party mixed track. Its RMS/spectrum peaks cannot reliably distinguish game cues from soundtrack or editing. Local Web Audio is original synthesis. | Original audio match is unverified; no claim of copied source cues. |

## Change in this pass

- Level 3 source frame 14 s is monochrome navy, while the local renderer previously switched to color at Level 3. The local threshold now keeps Levels 1–3 navy and begins the four-color palette at Level 4.
- The measured Level 3 source board bounds are much smaller than the natural SVG board; the renderer now applies a 0.57 board scale at Level 3.
- The default Level 4 palette now uses the observed blue, pink, orange, and green family.

These are source-grounded corrections, but the local screenshot and touch checks could not be rerun through the computer-use browser because browser access is disabled in Work settings.

## Decision

**Overall: Not passed for 80–90% fidelity.** Level 4 path data, later-level progression, same-state local pixel diff, full touch replay, frame-accurate animation checks, and identifiable original audio remain open. Keep the status Not passed until those categories have reproducible evidence.
