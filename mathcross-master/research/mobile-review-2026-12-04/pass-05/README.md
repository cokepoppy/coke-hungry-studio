# Mobile review pass 05 — native-size Level 5 comparison

**Global fidelity verdict: Not passed.** This pass corrects one source-visible mobile layout mismatch and verifies one real touch-drag path. The source/local frame still has clear art and HUD differences, and a single level is not enough evidence for a full-game 80–90% claim.

## References

- Official store reference: [MathCross Master! on Google Play](https://play.google.com/store/apps/details?id=com.nebula.crossmath). Its listed mechanics include placing numbers in row and column equations, dragging numbers, order of operations, difficulty options, daily and endless play, hints, and notes.
- Official iOS reference: [MathCross Master! on the App Store](https://apps.apple.com/us/app/mathcross-master/id6752387377).
- Official studio website: [HURELAX / Nebula Studio](https://www.hurelax.com/). It lists MathCross Master, but no separate game-specific page or playable web build was found there.
- Available gameplay recording: [IOSTouchplayHD — MathCross Master! (by Nebula Studio) IOS Gameplay Video (HD)](https://www.youtube.com/watch?v=ytm2llCmpsk). It is a third-party recording, not an official capture. The source video-only stream is 294×640 at 29.97 fps with a 11988 Hz time base and 400-tick frame duration.
- The studio site, store listings and recording above are the references used for this pass.

## Source-version conflict

On 2026-12-04, the current Google Play screenshot gallery was inspected in the browser. Its gameplay cards show a pale-blue cloud theme around a white phone panel, a heart/life row, a timer and pause control, a green tile bank, and three bottom tool icons. That visual revision differs materially from the wood-grain UI in the available YouTube recording. The recording’s exact Level 5 board and its 6+3 bank layout remain useful for studying board data and one drag, but they do not establish the current official art direction. This pass has **not** resolved the version boundary or matched the current store-gallery visuals.

## Frame and layout comparison

The selected source opening frame is PTS 88.521855 s. It is [stored in pass 04](../../2026-12-03/pass-04/source-level5-88-5-294x640.png), SHA-256 `971a8e914198a424c143b78b67d8192fd226e49277b8805fa79c6a6df05c1d07`. The local capture uses 294×640 CSS pixels at DPR 1, with one emulated touch point. Both images are shown at their native pixel dimensions in [comparison-native-294x640.png](comparison-native-294x640.png); [difference-native-294x640.png](difference-native-294x640.png) is a direct per-channel subtraction image.

The source puzzle is the observed Level 5 / Easy board documented in [pass 04](../../2026-12-03/pass-04/REVIEW.md). The board bounds in the local capture are x=39, y=133.95, width=216, height=264 CSS px. The nine-number bank now lays out six tiles on row one and three on row two, matching the source’s 6+3 grouping and left alignment. Before this pass’s CSS correction, the local 294 px layout wrapped as 5+4 and the tiles were too large.

The comparison script is [compare-source-local.py](compare-source-local.py). It performs raw RGB comparison without registration, crop, scaling, or color correction against the older YouTube frame. Its full-frame RGB mean absolute error is 18.1517/255; the header/HUD is 27.9295/255, the board crop is 17.4545/255, and the shelf crop is 26.7220/255. These are diagnostic pixel differences, **not** visual similarity percentages; they do not indicate an 80–90% pass or a match to the current Google Play gallery.

Visible gaps remain even against the older video frame:

- Source wood grain, board cell bevels, and dark blank-cell texture differ from the flatter local backdrop and tile shading.
- The source uses a round back control, a star coin badge, and two bottom-right power-up icons. The local header has a different back treatment and coin mark; the bottom row shows Notes plus one hint control.
- The source Level 5 opening alone does not establish the home screen, full level progression, standard/hard/expert boards, daily puzzles, endless play, or win/reward presentation.

The larger unresolved gap is current-version artwork: the local wood UI follows the third-party recording while the official Google Play gallery displays the pale-blue/white version. The store listing also depicts hearts, a timer and pause button, and a row of three tools; those exact current-version screen states have not yet been implemented or source-matched.

## Touch, offline, and sound evidence

[replay-294x640.mjs](replay-294x640.mjs) launches the observed Level 5 seed with the coin display set to 125 for source comparison. It reloads through the active service worker while CDP network emulation is offline, starts the puzzle from the cached page, then drags tile `19` onto `bottomRight`. The cell becomes `19`, completing `1 + 18 = 19`; the remaining tile bank shrinks from 9 to 8. The replay reports zero JavaScript exceptions and records each board/tile bounding box and screenshot SHA-256 in [replay-294x640.json](replay-294x640.json). The browser is headless Chrome with emulated touch, not a physical phone.

The local cache version was advanced to `mathcross-master-v10`; the replay confirms an activated, controlling worker and the v10 cache during an offline page reload. This verifies local cached launch under Chrome network emulation, not installation or behavior on a physical Android device.

Audio was not compared in this pass. The source reference used for the opening image is video-only; the separately available recording audio is uploader-mixed, with no clean music or effect stems. The local Web Audio music and effects remain approximations and are not evidence of a sound match.

## Verdict

The tray fit and drag behavior now agree with this one observed opening segment, but the raw image comparison and the visible art/HUD mismatches leave the game below the requested 80–90% fidelity threshold. Keep MathCross Master **Not passed** until broader source coverage, visual comparisons, and separately verifiable sound evidence are available.

| Artifact | SHA-256 |
|---|---|
| [local opening screenshot](level-5-opening-294x640.png) | `0e967d6d860ffc98f0fa0a6c28f9faa0dbe4f0bebbad9a9ae6838e10c4a12187` |
| [local screenshot after dragging 19](level-5-after-bottom-right-19-294x640.png) | `7be85477af408477ec222c37396ced575842e56bd1223942ab30e983754aade7` |
| [native-size comparison](comparison-native-294x640.png) | `4f64c954347943e18686c71dd14f5194eca78d1fcbce59a4228648299978fa55` |
| [raw difference image](difference-native-294x640.png) | `172db189ccf22ef60ef0e5bd48770462b571fd421a1166ceae25290534148e49` |
