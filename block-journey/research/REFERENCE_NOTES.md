# Block Journey reference notes

Research date: 2026-12-03
Implementation branch: `codex/block-journey`
Fidelity status: **Not passed**. Classic has one source-matched visual revision. Journey has a close Level 2 opening comparison and one verified collection rule; broader progression, current-version matching, and audio remain open.

## First-party reference

- [Google Play: Block Journey - Puzzle Games](https://play.google.com/store/apps/details?hl=en_US&id=com.hungrystudio.block.puzzle.fun.brain.free) identifies HungryStudio and describes Classic and Journey modes. It documents placing colored blocks to fill rows or columns, and describes Journey as colorful illustrations in a cube-block jigsaw world with music and sound effects. It does not document Journey objectives, board size, map, level progression, or scoring. The listing was updated May 20, 2026.
- [Hungry Studio games page](https://www.hungrystudio.com/en/games) was checked but did not expose readable title-specific Block Journey documentation.
- No official HungryStudio gameplay video with frame-level footage was found in the reviewed YouTube results. The Google Play listing is the first-party source for mode names and broad descriptions; the detailed Classic observations below come from a third-party recording and are labeled as such.
- An App Store result for the name “Block Journey” belongs to Stickhero Limited (`com.puzzlegame.block.puzzle.free`), not HungryStudio; it was excluded as a gameplay reference.

## Historical same-package Journey gameplay — 2026-12-03

- [Block Journey — gameplay](https://www.youtube.com/watch?v=H10hwYY9xy0) is a third-party YouTube recording. Its description links the HungryStudio Google Play package and App Store product ID `6471839085`; an Apple lookup on 2026-12-03 returned no current product for that ID, so the iOS identity is unconfirmed. The Settings screen around 56 s displays version `1.1.1.12`.
- Source MP4 SHA-256: `b5438280f1fbb9400510ecbcc8c56b459527cb4e4fc30ba40af57f4c9e9bbc45`. The video is not committed. Selected whole-second frame hashes, source observations, and local touch evidence are in the [pass-03 review](mobile-review-2026-12-03/pass-03/REVIEW.md).
- The recording's YouTube description links the same package name as the current HungryStudio Google Play listing, providing a strong historical package association for version 1.1.1.12. Journey is an 8×8 colored-block puzzle with row/column clears and heart-marked collection cells. It does not prove that the current store build still uses the same Journey screens or rules.
- At 60–61 s the mode hub shows `Heart of Light`, a layered sunset-and-water scene, a seated kayaker, and a round play control. At 63–64 s Level 2 shows target 35, four fixed heart cells, and a red heart L, yellow diagonal pair, and blue horizontal three-block tray.
- At 92–93 s heart-marked cells fly toward the target icon after a line clear while the target remains at 1; ordinary colored cells clear without reducing that target. `Well Done!` appears at 95 s and `Level 2 Completed!` / `Collection` by 97 s. At 105 s the next level has two targets, heart 28 and leaf 27; the local game models its opening and the second hand visible at 111.5–112.5 s, while later Level 3 moves remain unknown.
- Source frame 64 is 720×1280. Scaling its full width to 390 px gives board bounds `(37.38, 183.63)`, size `315.25×315.25`. The local 390×844 board measures `(37.05,183.41)`, size `315.89×315.89`. This is a close geometry match for one screen; no whole-screen pixel metric was calculated.
- The local hub is a CSS/SVG composition based on the source frame, not the original background or character art. The source video audio is mixed; no isolated Journey stems were available.

## Other same-title review (not used for current mechanics)

- [PlayTruffle: Block Journey Review — Suitcases That Unpack New Tiles](https://playtruffle.com/reviews/block-journey-review/), published Nov 23, 2026, describes its own hands-on play: tap-three matching, a seven-slot tray, two boards per level with tray carry-over, covered tiles, numbered cases that release tiles into the empty cell beneath, a 10-coin level reward, and a free undo booster introduced after Level 3. It reports examples of one case with 5 drops on Level 3 board 1, two cases with 4 drops on board 2, and four cases marked 4/5/3/4 in Level 4.
- The review uses the same title but does not identify the package name or publisher. Its tap-match rules conflict with the official Google Play description of Journey as a cube-block jigsaw mode. They may describe a later variant, a redesigned mode, or a different same-title product. Treat this as recent same-title evidence, not first-party confirmation.
- The article's package identity is unknown and its tile-triple rules are not the ones shown in the same-package historical gameplay above. The 2026-12-03 implementation removed that tile-matcher prototype and does not use this article as a rules source.

## Video review and frame ledger

- [Block Journey - Puzzle Games - Gameplay (Android, iOS)](https://www.youtube.com/watch?v=1aSz5oSI_0s), BDP Droid, published 2023-12-17. Third-party footage, not an official HungryStudio upload.
- Source copy reviewed from `/tmp/block-journey-research/1aSz5oSI_0s-video.mp4`, SHA-256 `57589bf9cb27f116bd6f520a6e074ee652c11e6ac980c2173e892b6a57b67684`; 384×854, 30 fps, 579.638 seconds. The repository keeps frame timestamps and PNG hashes, not the video or extracted screenshots: [0–60 seconds, 2-second samples](classic-video-audit/0-60s-2fps/), [60–580 seconds, 20-second samples](classic-video-audit/60-580s-20s/), [7–10 seconds, 30 fps](classic-video-audit/7-10s-30fps/).
- The sampled footage shows Classic throughout. It uses an 8×8 square grid, warm cream page background, light tan empty cells with thin grid lines and a dark outline, flat red/blue/yellow blocks, a trophy and best score at upper left, settings at upper right, a centered score, and pieces below the board. At t=0 the grid is approximately x=22, y=198, w=340 in the 384×854 frame.
- At t=36 the screen displays `+60` and `Great!`; at t=42 it displays `+120` and `Great!`. The 60/120 clear awards and multi-line feedback are implemented from these observed cases. At approximately t=140, t=440, and t=560, combo text appears across the board. The detailed clear pass around 7–10 seconds includes an apparent edit/discontinuity (t=7 shows score 60, t=8 shows 24); do not infer a continuous score sequence from that interval. Around 9.7–10 seconds a blue-white beam and particle effect accompanies a clear.
- The earlier 390×844 preview geometry (board x=22, y=198.5, w=346) is no longer current after aligning the new 384×854 benchmark. The current responsive board measures x=22, y=190, w=346 at 390×844; that narrower/shorter viewport still needs its own first-party reference before claiming pixel alignment there. A real mobile touch path is simulated below.

## Audio review

- The recording contains game sounds mixed with music and possible edit audio. A WAV activity audit identifies candidate sound events but cannot separate placement, clear, combo, and music stems reliably. Current procedural Web Audio is original placeholder audio and is not a recreation of the original composition or exact samples.

## Classic clear and combo frame pass — 2026-12-01

- The 30 fps audit around 9.70–9.90 s shows two cleared rows and two cleared columns filling together with broad blue bands. By 9.90 s, pale square particles appear over the intersections as the cleared cells fade. The Classic effect now fills each affected row and column with a blue gradient band and pale center glint instead of sweeping a narrow beam diagonally across the board; the short-lived board-frame glow was removed because it is not visible in these frames.
- Combo banners at 140 s, 440 s, and 560 s align to the cleared row: respectively a middle row, two lower-middle rows, and the bottom row. The banner band and label now use the center of the cleared rows, scaled for multiple rows. The 140 s and 440 s frames show “Combo” while 560 s shows “Combo 2”; the local count remains based on the implemented streak state.
- The 36 s and 42 s screenshots show one `+60 Great!` and one `+120 Great!` message per clear. The recreation previously rendered both a floating score and the same score inside its feedback text; the duplicate floating score was removed. Combo clears show the combo label without an additional duplicate point string.
- These are observations from a third-party screen recording of Classic. The official Google Play listing confirms Classic and Journey modes, row/column clears, and illustrated Journey levels, but does not specify the exact Journey rules or art. The separate PlayTruffle article reports a tap-match Journey loop; its product identity is unverified as noted above.

## Implementation decisions and limits

- Classic follows the first-party row/column rules and sampled 8×8 board. Placement adds the number of cells in the piece; line-clear awards use the observed +60 and +120 examples. The exact score schedule and piece-generation sequence have not been recovered from the source.
- Journey's Level 2 source opening and heart-collection row-clear rule follow the same-package video. The local implementation reduces the target by the count of heart-marked cells in the cleared row/column union and updates the counter after their flight.
- Level 1 starts from a generated empty board because the video begins at Level 2. Level 2 and the sampled first hand of Level 3 are source-informed; levels after 3 and piece generation after the second visible Level 3 hand remain inferred.
- The Journey hub, heart sprites, clear animation, win overlay, colors, and block shading are CSS/SVG approximations. One Level 2 board geometry is measured; the entire hub or screen has not been pixel-scored.
- Original music and effects remain open. The current Web Audio is synthesized placeholder audio; it is not a transcription of the game mix.
- The initial mode screen and settings flow also need source comparison before this game can be marked 80–90% faithful.


## Static Classic screenshot benchmark — 2026-12-01

- Captured the local mobile layout at 384×854 CSS pixels and DPR 1, using the same tray arrangement as source frame 12 s. The source-only recorder timer and edge control were masked from the numerical comparison. No resizing was applied.
- Render: [local-12s.png](classic-visual-audit/local-12s.png). Machine-readable metrics and reference/render SHA-256 values: [local-12s-comparison.json](classic-visual-audit/local-12s-comparison.json).
- With a per-pixel maximum RGB-channel tolerance of 16, the whole screen is 97.4% within tolerance. Measured regions: header 91.4%, main score 81.7%, empty board 97.1%, and tray 89.5%. The score has a high raw color error because the video and browser rasterize text differently; strict exact-RGB matching is 62.5% for the whole screen.
- The score `148` was inserted into the local DOM after opening Classic, and the tray was seeded to match the frame. This is a static visual replay, not a replayed game action. It only clears the minimum visual benchmark for this single Classic state. It does not cover start/settings/game-over screens, gameplay transitions, clear animations, Journey mode, audio, or full-game 80–90% fidelity.
- Roboto variable font is bundled for Android-consistent numerals; its SIL Open Font License is in `../assets/fonts/OFL.txt`.
- Chrome mobile emulation at 384×854 and DPR 1 accepted a touch drag of a seeded vertical four-block piece into the top-left board cell. Score changed from 0 to 4 and the tray slot cleared. Responsive board bounds at 384×854, 390×844, 360×800, and 412×915 were respectively `[22,198,340]`, `[22,190,346]`, `[22,183,316]`, and `[22,214.5,368]` for x, y, and width.

## Superseded tile-matcher prototype and mobile check — 2026-12-01

- This initial implementation followed the package-unknown PlayTruffle review. It used a seven-slot tile matcher and tropical hub. Those Journey mechanics and assets were removed on 2026-12-03 after the same-package historical block-puzzle recording was identified.
- On the 384×854 mobile viewport, Level 1 opened with a covered center tile. Three apple taps cleared from the grouped tray. A UI-driven playthrough cleared both boards in 36 tile taps total (three manual taps plus 33 further taps), displayed `WELL DONE!` and `+10`, then returned to the hub at Level 2 with 10 coins. Level 2 cleared in 36 taps. Level 3, including both case boards, cleared in 36 taps total (one direct case test plus 35 further taps).
- A direct tap beneath a Level 3 case changed its count from 5 to 4 and replaced the selected tile with a newly released tile. Level 4 showed cases `4, 5, 3, 4` and a `Free` undo. Tapping under the first case changed 4 to 3; undo restored the original tile and count 4, emptied the tray, and changed the booster badge to `1`.
- Seven non-matching tiles filled the tray and opened the inferred “No more moves” retry result. The reference reviewer explicitly could not confirm the original full-tray recovery flow, so this screen is an implementation choice. These touch checks verify the local mechanics, not source equivalence. No Journey source-frame pixel comparison or original audio comparison exists, so they do not establish 80–90% fidelity.


## Classic combo timing recheck — 2026-12-02

- The 30 fps frame audit now records the 139–141 s `Combo` pop and the 559–560 s `Combo 2` pop, including decoded PTS and PNG hashes: [classic combo frame audit](classic-combo-frame-audit-2026-12-02.md). The source is the same third-party Classic gameplay recording; it provides no Journey footage.
- Classic's row banner now fills the exact board width with a vertical color ramp. `Combo` and `Combo 2` use separate horizontal anchors, then reveal `+20` and `+30` after the main word exits; at the 384×854 preview, manually staged text bounds are within about 1–2 px of the selected source frames. The source does not disclose the score formula, so the mapping is visual. This is a sampled animation improvement, not a full-screen fidelity pass.

## Superseded Journey tile art prototype — 2026-12-02

- This pass applied to the tile-matcher prototype. Its nine travel-themed SVGs were removed when Journey changed to the same-package 8×8 heart-collection mode on 2026-12-03.

## Level 2 source-frame and touch pass — 2026-12-03

- First-run mobile Chrome touch enters a generated Level 1 with three pieces on an empty board. The recording does not show Level 1, so its board seed is an implementation approximation.
- At saved progress 1, Level 2 opens with the four fixed hearts and three source-observed pieces. On a 390×844 CSS px viewport, the local board measures `(37.05,183.41)`, size `315.89×315.89`; source frame 64 scaled from 720 px to 390 px predicts `(37.38,183.63)`, size `315.25×315.25`.
- Touch dragging the red L to row 3, column 0 and the blue three-piece to row 5, column 5 completes row 5. Eight cells clear, including two heart cells. At 430 ms, the counter still reads 35 with two heart flyers active; after the flight it reads 33. This matches the source-observed heart-only collection rule. A bottom-right invalid placement leaves the diagonal piece intact; `touchCancel` produces one `pointercancel` and preserves the board and tray. No JavaScript errors were captured.
- Chrome version, viewport, source coordinates, touch trace, and local screenshot hashes are in [`mobile-review-2026-12-03/pass-03`](mobile-review-2026-12-03/pass-03/REVIEW.md). This was Headless Chrome 158 touch emulation on macOS, not a physical Android Chrome device.
- Source frames 92–97 show the heart flight and Level 2 win result. The local flow has the same target timing and result copy, but its heart animation, confetti, and result timing were not synchronized frame-by-frame. At 105 s the source's next level has heart 28 and leaf 27; this opening and the first subsequent hand now have touch/frame evidence, while the rest of its progression remains unverified.
- No clean source audio stems were available. The local Web Audio remains synthesized placeholder music and effects.
- Pass 04 transcribes the 105 s Level 3 opening: heart 28 / leaf 27, fixed hearts at (3,1)/(3,6), fixed leaves at (7,2)/(7,5), and the red pair / blue 2×3 / blue four-line tray. The source-scaled board bound differs from the 390×844 local screenshot by under 1 CSS px. The dual-goal update path was probed with a seeded mixed-collectible clear, but that test does not claim a full source-observed Level 3 solve. See [pass 04 evidence](mobile-review-2026-12-03/pass-04/REVIEW.md).
- **Not passed.** Evidence supports a tightly aligned Level 2 board, a sampled Level 2 result sequence, and the opening plus one source-visible hand for Level 3. Level 1, later Journey progression, current-build equivalence, full-screen art, and audio remain unverified.

## Level 2 result-sequence frame pass — 2026-12-03

- The same-package third-party recording was sampled at 30 fps around 92–100 s. The frame ledger records exact timestamps, decoded PTS, video SHA-256, and PNG hashes in [`source-frame-anchors.json`](mobile-review-2026-12-03/pass-05/source-frame-anchors.json). It shows the heart-flight state at 93.6 s, the reward/Well Done transition at 94.4–95 s, a Level 2 flash at 96.4–96.8 s, Completed/Collection at 97.5 s, and the reward tile/check/Next control by 99 s.
- At 390×844, a CDP touch replay places the final red T on a seeded source-informed Level 2 board. The four hearts fly while the target stays at 1, then the counter changes to a check; the staged result ends with Next. Tapping Next opens the local Level 3 checkpoint with heart/leaf targets 28/27 and the three source-observed piece shapes. This is not a replay of the earlier Level 2 moves.
- Source frame PNGs are indexed by hash rather than included in the repository. Local captures and replay state are recorded in [`pass 05`](mobile-review-2026-12-03/pass-05/REVIEW.md). The source is historical third-party footage and its audio is a mixed recording; no isolated stems were found. The local result art/confetti remain approximate, and no whole-screen pixel score is claimed because the source and local viewport aspect ratios differ.
- **Not passed.** This pass verifies sampled transitions only. Level 1, whole Journey progression, current build equivalence, physical Android Chrome, hub art, whole-screen pixel similarity, and original audio remain unverified.

## Level 3 second-hand frame and touch pass — 2026-12-03

- The same-package historical gameplay video continues beyond the 105 s Level 3 opening. At 106.5 s the blue 2×3 lands at row 3, column 4; by 109.5 s the heart-marked blue four-line is horizontal at row 6, column 4; by 111.5 s the red vertical pair is at row 6, column 3 and a second hand appears: yellow diagonal pair, blue L with a leaf marker at its first cell, and red vertical four. The board and tray remain stable at 112.5 s. Exact decoded PTS, source PNG SHA-256, and cell-map observations are in [`pass 06 source frame ledger`](mobile-review-2026-12-03/pass-06/source-level3-continuation-frames.json).
- The Level 3 local implementation previously generated a random hand after the initial three pieces. It now returns this source-observed second hand once, then returns to the existing random generator. A 390×844 Android/Pixel 8 UA touch replay placed the three opening pieces at the recorded rows and columns; the local board contains 16 occupied/marker cells, goals remain 28/27, and the next tray matches the source masks and marker. A repeatable before/after script, 390×844 screenshots, input coordinates, state, and hashes are in [`pass 06 review`](mobile-review-2026-12-03/pass-06/REVIEW.md).
- This is a state/sequence comparison, not a source-synchronized or whole-screen pixel comparison. It verifies only one Level 3 hand after a saved-progress setup; it does not solve Levels 2–3 or determine the original RNG. Historical version 1.1.1.12, mixed source audio, current-store equivalence, and physical Android Chrome remain unverified. Overall fidelity remains **not passed** for 80–90%.

## Mode selector palette and icon pass — 2026-12-07

- Pass 09 retunes the same 119.9893298 s / PTS 4,565,594 source selector. Pixel samples from the five logo tile fills change the local block palette to blue/red/yellow/red/blue; the Classic plus glyph becomes the source-visible T tetromino, the two flat button colors are adjusted, and the background gradient is closer to the source field.
- On a 390×844 width-normalized screenshot, full-frame RGB MAE improves from 14.4185 to 9.8366/255. The logo/title crop changes 34.1001→23.9284, mode buttons 13.1814→8.5622, and upper blue background 10.9916→7.5309. These are one-screen metrics, not a whole-game percentage. The comparison script, contact sheet, screenshots and source frame hash are in [Pass 09](mobile-review-2026-12-06/pass-09/REVIEW.md).
- Chrome CDP touch navigation opens Journey, returns with Back, and enters Classic at 390×844 and 360×640; the v26 service worker controls the page and loads `styles.css?v=25`. No physical-device run was made. The video remains third-party version 1.1.1.12, its audio is mixed, and texture/lettering/chapter scene are still approximate.
- **Not passed.** This is a localized mode-selector comparison. Whole Journey progression, exact full-screen campaign visuals and original audio remain unverified.
