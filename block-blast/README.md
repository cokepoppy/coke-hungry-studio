# Block Blast!

Mobile-first web recreation of Block Blast!'s mode menu, Classic puzzle, and opening Adventure levels.

## Run

From the repository root:

~~~sh
python3 -m http.server 4173
~~~

Open http://localhost:4173/block-blast/ in mobile Chrome. The page is designed to work offline after its first successful load.

## Reference and scope

- First-party sources, video timestamps, extracted-frame hashes, rule notes, and audio limits: [research/REFERENCE_NOTES.md](research/REFERENCE_NOTES.md); current dimension-by-dimension status: [research/FIDELITY_SCORECARD.md](research/FIDELITY_SCORECARD.md)
- Core loop: drag one of three pieces onto an 8×8 board, clear full rows and columns, build consecutive clear streaks, and continue until no current piece fits.
- Adventure currently has a four-step route: the observed 128-point Level 1, a six-diamond Level 2, a 380-point Level 3, and a three-token Level 4. Levels 3–4 are playable interpretations of later footage; their opening seeds and exact objective rules are not verified.
- Adventure scoring: a rechecked Level 1 move clears two adjacent rows yet awards one `30` bonus with `Good!`; progress moves from 20 to 53 after a three-cell placement. The build models one 30-point bonus per clear action for this observed path. Other Adventure reward cases remain unverified.
- Classic scoring: 1 point per placed block, plus an inferred clear reward of `10 × lines × current clear streak`. This reproduces the official challenge clip's sampled `+90` and `+220` popups if those events are one line at streak 9 and two lines at streak 11. The exact streak/line mapping and full score formula are still unverified.
- Best score and audio preferences persist locally.
- The 60-second challenge banner and timer seen in the official video are event-specific, so the base Classic board does not show them.
- The mobile version uses original Canvas drawing and procedural Web Audio cues; it does not bundle video footage or captured game audio.

## Latest mobile calibration

The Adventure intro silhouette now uses the 11-column cell map visible at 5.98 s in the cited walkthrough. The Level 1 board frame and opening tray were remeasured at 390×844: the board is 261.3 CSS px wide, and the 2×3 preview is 30×46 px. Those sizes align with the source after scaling its 810 px-wide game view to 390 px. A touch-emulated placement of that piece at row 5, column 0 changed progress from 0 to 6, matching the 11.99 s source frame. Screenshots and source-frame hashes are recorded in `research/REFERENCE_NOTES.md`.

Classic was also checked at 390×844 CSS px in Chrome mobile emulation using CDP touch events. Dragging the vertical three-cell piece to row 0, column 0 changed score 0→3 and removed its tray piece; tapping the gear opened settings. The outer board frame measured 348.27 px wide versus an approximately 350.28 px source target after width scaling. Screenshots, input coordinates, and measurements are in `research/local-review-2026-12-02/`.

The official challenge clip's Classic two-column clear was rechecked at 30 fps. Its blocks are already gone at 26.8667 s; thin gold beams appear at 26.9000 s and fade out by 27.2000 s. The Classic renderer now clears those cells immediately and runs a delayed gold beam/fragment effect over about 333 ms. Before/after 390×844 Android touch-emulation replays, 540×540 board crops, and source PTS/frame hashes are in [pass 06](research/local-review-2026-12-03/pass-06/REVIEW.md). Pass 07 moves the Classic `Combo` label to the measured source position and shortens its pop to track the three-frame size change at 27.500–27.567 s; it also records the overlapping green-piece move that makes the earlier score comparison inconclusive. See [pass 07](research/local-review-2026-12-04/pass-07/REVIEW.md). These checks cover specific events, not whole-game fidelity.

Pass 13 samples the official green right-edge clear at PTS 460288 (29.966667 s). A 390×693 Chrome mobile-touch emulation clears column 7, shows Combo 8, and runs without runtime errors. The fixture seeds score/combo labels for screenshot alignment, so this does not verify score rules. In the focused green lane, bright-green mask error drops from 0.6140 to 0.0197; the baseline and revised captures differ by 16.1 ms, the source banner and Combo overlay differ, and this is not a whole-game similarity score. See [Pass 13 evidence](research/local-review-2026-12-07/pass-13/README.md).

Pass 14 samples the visible lower-left red cells at PTS 459776 (29.933333 s). Changing the Classic red main color from `#CB2F2E` to `#C32D2F` lowers the matched five-cell interior RGB MAE from 13.2007 to 11.9702 (9.32%). A Chrome 158, 390×693 Android-touch emulation still clears the green right-edge column with no runtime errors; it is a seeded test fixture, not an exact source deal or a physical-device check. The comparison covers five red cells only and does not establish full-screen or whole-game fidelity. See [Pass 14 evidence](research/mobile-review-2026-12-08/pass-14/README.md).

Pass 08 adds the source-observed horizontal travel of Combo 7: the local center moves from 55% to 60% of board width at peak and settles at 58%, while the existing width curve stays unchanged. A 390×844 CDP touch replay compares identical seeded clears before and after, seeks the 80 ms CSS callout animation at 0/33/67 ms for deterministic screenshots, and records zero runtime errors. The source width/center triplet is approximately 47%/55%, 79%/60%, 64%/58%; local after is 49.1%/55.1%, 78.2%/60.1%, 65.2%/58.2%. The source and local board states differ, so this is a callout geometry correction only. Evidence and hashes are in [pass 08](research/local-review-2026-12-04/pass-08/REVIEW.md).

The sampled two-row Adventure clear was replayed with Chrome 158 Android mobile/touch emulation at 390×844. Before the fix, the same seeded touch produced progress 83, `60`, and `Great!`; after the fix it produced 20→53, `30`, then `30 Good!`, while clearing both rows. A subsequent single-cell touch moved 53→54 and left the win/game-over result screens closed. Touch coordinates, source PTS and hashes, and local screenshot hashes are in [the 2026-12-03 review](research/local-review-2026-12-03/adventure-double-line-touch-cdp.json). This was a seeded emulated replay, not a physical-device check.

## Current fidelity gaps

**Not yet at the 80–90% target.** A frame-by-frame recheck found that the earlier implementation and notes incorrectly described Adventure Level 1 as 10×10. The observed board is 8×8, and several seeded red-block coordinates were also wrong. The code now uses the observed 8×8 size and corrected seed; the sampled double-row clear now matches its one `30` reward. The Level 2 diamond objective and later multi-objective HUD are represented, but collection behavior and Level 3–4 opening layouts remain partly inferred.

A separate Classic visual pass sampled official challenge frames and tuned the 8×8 board width, dark blue surfaces, measured block colors, square bevels, crown/score size, tray blocks, and the transient score flare. Follow-up frame checks repositioned the lower-board Combo 7 callout, matched its horizontal movement, and gave the yellow number its own growth curve. The piece-tinted clear beam and score flare also follow sampled timing and color. The challenge timer and banner remain excluded from the base Classic screen. A 384×683 geometry check places the board frame within about 3 CSS pixels of the source after aspect-ratio scaling; a focused green-lane mask comparison exists, but whole-screen pixel comparison is still pending. This does not verify the ordinary Classic opening screen or establish a similarity percentage. See [pass 09](research/local-review-2026-12-04/pass-09/REVIEW.md) for numeral measurements and the [Pass 13 effect review](research/local-review-2026-12-07/pass-13/README.md).

Still open: Level 5 onward, daily-puzzle flow, rewards outside the sampled Adventure clear, the exact ordinary Classic opening screen, other Classic clear types, the full scoring curve, game-over and restart, and clean original music/effect recordings. The available gameplay audio is mixed; the current Web Audio loop uses measured frequency bands as a pitch guide and remains an approximation. Current touch checks use Chrome emulation, not a physical Android handset. See the [frame ledger and source limits](research/REFERENCE_NOTES.md), and the [current fidelity scorecard](research/FIDELITY_SCORECARD.md).
