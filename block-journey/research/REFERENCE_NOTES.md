# Block Journey reference notes

Research date: 2026-12-01
Implementation branch: `codex/block-journey`
Fidelity status: **Not passed**. Classic has a source-matched visual revision; Journey and audio remain unverified.

## First-party reference

- [Google Play: Block Journey - Puzzle Games](https://play.google.com/store/apps/details?hl=en_US&id=com.hungrystudio.block.puzzle.fun.brain.free) identifies HungryStudio and describes Classic and Journey modes. It documents placing colored blocks to fill rows or columns, and describes Journey as colorful illustrations in a cube-block jigsaw world with music and sound effects. It does not document Journey objectives, board size, map, level progression, or scoring. The listing was updated May 20, 2026.
- [Hungry Studio games page](https://www.hungrystudio.com/en/games) was checked but did not expose readable title-specific Block Journey documentation.
- No official HungryStudio gameplay video with frame-level footage was found in the reviewed YouTube results. The Google Play listing is the first-party source for mode names and broad descriptions; the detailed Classic observations below come from a third-party recording and are labeled as such.
- An App Store result for the name “Block Journey” belongs to Stickhero Limited (`com.puzzlegame.block.puzzle.free`), not HungryStudio; it was excluded as a gameplay reference.

## Recent Journey evidence and identity caveat

- [PlayTruffle: Block Journey Review — Suitcases That Unpack New Tiles](https://playtruffle.com/reviews/block-journey-review/), published Nov 23, 2026, describes its own hands-on play: tap-three matching, a seven-slot tray, two boards per level with tray carry-over, covered tiles, numbered cases that release tiles into the empty cell beneath, a 10-coin level reward, and a free undo booster introduced after Level 3. It reports examples of one case with 5 drops on Level 3 board 1, two cases with 4 drops on board 2, and four cases marked 4/5/3/4 in Level 4.
- The review uses the same title but does not identify the package name or publisher. Its tap-match rules conflict with the official Google Play description of Journey as a cube-block jigsaw mode. They may describe a later variant, a redesigned mode, or a different same-title product. Treat this as recent same-title evidence, not first-party confirmation.
- The local Journey implementation follows the tile-matcher mechanics as a working reconstruction. Level layouts, tile sequences, exact board shapes, home art, colors, animation timing, and post-Level-4 progression are inferred. The implementation is not labeled source-accurate until the Android package/version and corresponding first-party gameplay can be matched.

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
- Journey now implements the PlayTruffle-observed tile loop: bottom-accessible tiles enter a seven-slot grouped tray, triples clear, two boards share one tray, cases release tiles below, and a win awards 10 coins. The Android package/version was not established from that review, so these mechanics remain a source identity assumption.
- Journey's level maps, exact tile sequence, case release sequence, board art, tropical home art, lives behavior, booster effects, loss recovery, and progression beyond Level 4 are reconstructed. The “bag”, “ADS”, and locked tab are visual-only affordances; lives are displayed but not spent.
- The Journey UI is a CSS and custom SVG approximation. The tile icons now render consistently across Android browsers, but they are not recovered source art. No source-frame pixel comparison exists for its home, gameplay, board transition, case animation, reward, loss, settings, or boosters.
- Original music and effects remain open. The current Web Audio is synthesized placeholder audio; it is not a transcription of the game mix.
- The initial mode screen and settings flow also need source comparison before this game can be marked 80–90% faithful.


## Static Classic screenshot benchmark — 2026-12-01

- Captured the local mobile layout at 384×854 CSS pixels and DPR 1, using the same tray arrangement as source frame 12 s. The source-only recorder timer and edge control were masked from the numerical comparison. No resizing was applied.
- Render: [local-12s.png](classic-visual-audit/local-12s.png). Machine-readable metrics and reference/render SHA-256 values: [local-12s-comparison.json](classic-visual-audit/local-12s-comparison.json).
- With a per-pixel maximum RGB-channel tolerance of 16, the whole screen is 97.4% within tolerance. Measured regions: header 91.4%, main score 81.7%, empty board 97.1%, and tray 89.5%. The score has a high raw color error because the video and browser rasterize text differently; strict exact-RGB matching is 62.5% for the whole screen.
- The score `148` was inserted into the local DOM after opening Classic, and the tray was seeded to match the frame. This is a static visual replay, not a replayed game action. It only clears the minimum visual benchmark for this single Classic state. It does not cover start/settings/game-over screens, gameplay transitions, clear animations, Journey mode, audio, or full-game 80–90% fidelity.
- Roboto variable font is bundled for Android-consistent numerals; its SIL Open Font License is in `../assets/fonts/OFL.txt`.
- Chrome mobile emulation at 384×854 and DPR 1 accepted a touch drag of a seeded vertical four-block piece into the top-left board cell. Score changed from 0 to 4 and the tray slot cleared. Responsive board bounds at 384×854, 390×844, 360×800, and 412×915 were respectively `[22,198,340]`, `[22,190,346]`, `[22,183,316]`, and `[22,214.5,368]` for x, y, and width.

## Journey mode reconstruction and mobile interaction check — 2026-12-01

- The initial screen now opens on a tropical beach-style Journey hub with coins, lives, a level button, a settings button, and a three-item bottom bar. The board screen has two progress dots, a responsive tile field, seven tray slots, and three turquoise booster buttons; the first undo is enabled from Level 4. This arrangement follows the PlayTruffle descriptions but has not been pixel-compared with its screenshots.
- On the 384×854 mobile viewport, Level 1 opened with a covered center tile. Three apple taps cleared from the grouped tray. A UI-driven playthrough cleared both boards in 36 tile taps total (three manual taps plus 33 further taps), displayed `WELL DONE!` and `+10`, then returned to the hub at Level 2 with 10 coins. Level 2 cleared in 36 taps. Level 3, including both case boards, cleared in 36 taps total (one direct case test plus 35 further taps).
- A direct tap beneath a Level 3 case changed its count from 5 to 4 and replaced the selected tile with a newly released tile. Level 4 showed cases `4, 5, 3, 4` and a `Free` undo. Tapping under the first case changed 4 to 3; undo restored the original tile and count 4, emptied the tray, and changed the booster badge to `1`.
- Seven non-matching tiles filled the tray and opened the inferred “No more moves” retry result. The reference reviewer explicitly could not confirm the original full-tray recovery flow, so this screen is an implementation choice. These touch checks verify the local mechanics, not source equivalence. No Journey source-frame pixel comparison or original audio comparison exists, so they do not establish 80–90% fidelity.


## Classic combo timing recheck — 2026-12-02

- The 30 fps frame audit now records the 139–141 s `Combo` pop and the 559–560 s `Combo 2` pop, including decoded PTS and PNG hashes: [classic combo frame audit](classic-combo-frame-audit-2026-12-02.md). The source is the same third-party Classic gameplay recording; it provides no Journey footage.
- Classic's row banner now fills the exact board width with a vertical color ramp. `Combo` and `Combo 2` use separate horizontal anchors, then reveal `+20` and `+30` after the main word exits; at the 384×854 preview, manually staged text bounds are within about 1–2 px of the selected source frames. The source does not disclose the score formula, so the mapping is visual. This is a sampled animation improvement, not a full-screen fidelity pass.

## Journey tile art consistency pass — 2026-12-02

- Replaced Unicode emoji tile symbols with nine local SVG illustrations (apple, orange, banana, flower, leaf, acorn, mushroom, shell, and gem) for the board, tray, and tile-flight animation. This avoids OS and emoji-font changes on mobile Chrome and makes the art scale consistently with the tile size.
- These vector icons are drawn approximations based on the travel/fruit theme described by the PlayTruffle article. The article does not confirm the HungryStudio package, and the official Google Play page describes Journey as a cube-block jigsaw instead. The SVGs are not source assets and do not resolve that identity conflict.
- No Journey screenshot was pixel-aligned in this pass. Do not treat the visual improvement as evidence of 80–90% fidelity; the mode remains **not verified**.

## Second-pass source and touch recheck — 2026-12-03

- Rechecked the first-party [Google Play listing](https://play.google.com/store/apps/details?id=com.hungrystudio.block.puzzle.fun.brain.free): the HungryStudio package describes Classic and Journey and calls Journey a cube-block jigsaw. The official [HungryStudio games page](https://www.hungrystudio.com/en/games) exposed no detailed mode instructions or title-specific playthrough. No official gameplay video was confirmed.
- The third-party [PlayTruffle review](https://playtruffle.com/reviews/block-journey-review/) still describes a tile-triple tray and numbered suitcase loop but does not identify package/publisher. This cannot establish that its version is the HungryStudio package. Keep the local Journey tile-matcher mechanics marked as an unverified same-title assumption.
- No new code change was justified. The repository's existing Classic 00:12 source-frame comparison remains the only quantified screen match: 384×854, 97.4% within per-channel RGB tolerance 16 after recorder-only masks, with manually seeded local score/tray. This is a single static Classic screen and does not establish full-game fidelity. The source MP4 has expired from `/tmp`; this pass reused the checked-in frame ledger and prior comparison measurements rather than asserting a new decode.
- A fresh Chrome 158 emulated-touch test at 390×844 CSS px / DPR 1 cleared local storage, started Classic in the harness, and dragged a four-cell yellow L piece into the top-left cell. Score changed 0→4, the tray slot was consumed, and the opening hint disappeared. Screenshot, coordinates, and result are in [`mobile-review-2026-12-03/pass-02`](mobile-review-2026-12-03/pass-02/README.md). This pass rechecked one placement only; the earlier line-clear and Journey progression touch checks remain in the 2026-12-01 entry above.
- No new acoustic test was run. The previous WAV activity scan remains inconclusive because music, possible voice, game events and recording treatment are mixed. The local sound is still synthesized placeholder audio.
- **Not passed.** The official Journey description and recent same-title review conflict without package identity; Journey source frames, whole-game progression, original art and isolated audio remain missing or unverified.
