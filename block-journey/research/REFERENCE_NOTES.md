# Block Journey reference notes

Research date: 2026-12-01
Implementation branch: `codex/block-journey`
Fidelity status: **Not passed**. Classic has a source-matched visual revision; Journey and audio remain unverified.

## First-party reference

- [Google Play: Block Journey - Puzzle Games](https://play.google.com/store/apps/details?hl=en_US&id=com.hungrystudio.block.puzzle.fun.brain.free) identifies HungryStudio and describes Classic and Journey modes. It documents placing colored blocks to fill rows or columns, and describes Journey as colorful illustrations in a cube-block jigsaw world with music and sound effects. It does not document Journey objectives, board size, map, level progression, or scoring. The listing was updated May 20, 2026.
- [Hungry Studio games page](https://www.hungrystudio.com/en/games) was checked but did not expose readable title-specific Block Journey documentation.
- An App Store result for the name “Block Journey” belongs to Stickhero Limited (`com.puzzlegame.block.puzzle.free`), not HungryStudio; it was excluded as a gameplay reference.

## Video review and frame ledger

- [Block Journey - Puzzle Games - Gameplay (Android, iOS)](https://www.youtube.com/watch?v=1aSz5oSI_0s), BDP Droid, published 2023-12-17. Third-party footage, not an official HungryStudio upload.
- Source copy reviewed from `/tmp/block-journey-research/1aSz5oSI_0s-video.mp4`, SHA-256 `57589bf9cb27f116bd6f520a6e074ee652c11e6ac980c2173e892b6a57b67684`; 384×854, 30 fps, 579.638 seconds. The repository keeps frame timestamps and PNG hashes, not the video or extracted screenshots: [0–60 seconds, 2-second samples](classic-video-audit/0-60s-2fps/), [60–580 seconds, 20-second samples](classic-video-audit/60-580s-20s/), [7–10 seconds, 30 fps](classic-video-audit/7-10s-30fps/).
- The sampled footage shows Classic throughout. It uses an 8×8 square grid, warm cream page background, light tan empty cells with thin grid lines and a dark outline, flat red/blue/yellow blocks, a trophy and best score at upper left, settings at upper right, a centered score, and pieces below the board. At t=0 the grid is approximately x=22, y=198, w=340 in the 384×854 frame.
- At t=36 the screen displays `+60` and `Great!`; at t=42 it displays `+120` and `Great!`. The 60/120 clear awards and multi-line feedback are implemented from these observed cases. At approximately t=140, t=440, and t=560, combo text appears across the board. The detailed clear pass around 7–10 seconds includes an apparent edit/discontinuity (t=7 shows score 60, t=8 shows 24); do not infer a continuous score sequence from that interval. Around 9.7–10 seconds a blue-white beam and particle effect accompanies a clear.
- The local 390×844 Classic preview was manually compared at the same portrait aspect ratio: board x=22, y=198.5, w=346. This is within a few scaled pixels of the sampled source geometry. The preview was then touch-dragged once; the two-cell piece was placed, score increased by 2, and the tray slot cleared.

## Audio review

- The recording contains game sounds mixed with music and possible edit audio. A WAV activity audit identifies candidate sound events but cannot separate placement, clear, combo, and music stems reliably. Current procedural Web Audio is original placeholder audio and is not a recreation of the original composition or exact samples.

## Classic clear and combo frame pass — 2026-12-01

- The 30 fps audit around 9.70–9.90 s shows two cleared rows and two cleared columns filling together with broad blue bands. By 9.90 s, pale square particles appear over the intersections as the cleared cells fade. The Classic effect now fills each affected row and column with a blue gradient band and pale center glint instead of sweeping a narrow beam diagonally across the board; the short-lived board-frame glow was removed because it is not visible in these frames.
- Combo banners at 140 s, 440 s, and 560 s align to the cleared row: respectively a middle row, two lower-middle rows, and the bottom row. The banner band and label now use the center of the cleared rows, scaled for multiple rows. The 140 s and 440 s frames show “Combo” while 560 s shows “Combo 2”; the local count remains based on the implemented streak state.
- The 36 s and 42 s screenshots show one `+60 Great!` and one `+120 Great!` message per clear. The recreation previously rendered both a floating score and the same score inside its feedback text; the duplicate floating score was removed. Combo clears show the combo label without an additional duplicate point string.
- These are observations from a third-party screen recording of Classic. The official Google Play listing confirms Classic and Journey modes, row/column clears, and illustrated Journey levels, but does not specify the exact Journey rules or art. Journey remains an unverified four-level placeholder mode.

## Implementation decisions and limits

- Classic follows the first-party row/column rules and sampled 8×8 board. Placement adds the number of cells in the piece; line-clear awards use the observed +60 and +120 examples. The exact score schedule and piece-generation sequence have not been recovered from the source.
- Journey's illustration/jigsaw framing is verified only at a high level by the Play listing. The current four-level implementation seeds marked cells and asks players to clear lines through them; this mechanic, titles, artwork, seeds, goals, and progression are original placeholders, not verified original rules.
- The initial mode screen, settings layout, loss flow, Journey artwork, exact level logic, and original music still need direct comparison before this game can be marked 80–90% faithful.
