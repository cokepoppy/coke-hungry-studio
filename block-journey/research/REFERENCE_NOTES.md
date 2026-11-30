# Block Journey reference notes

Research date: 2026-11-30
Implementation branch: `codex/block-journey`

## First-party reference

- [Google Play: Block Journey - Puzzle Games](https://play.google.com/store/apps/details?hl=en_US&id=com.hungrystudio.block.puzzle.fun.brain.free) identifies HungryStudio and describes two modes: Classic Block Puzzle and Journey Mode. It specifies placing colored blocks on a limited board to fill rows or columns. The listing describes Journey's scenes as colorful illustrations and a cube-block jigsaw world, and mentions pleasant music and effects. It does not explain the level objectives, board dimensions for Journey, level map, scoring, or progression rules.
- [Hungry Studio games page](https://www.hungrystudio.com/en/games) was checked, but did not expose readable title-specific Block Journey documentation in this research pass.

## Video review record

- [Block Journey - Puzzle Games - Gameplay (Android, iOS)](https://www.youtube.com/watch?v=1aSz5oSI_0s) by BDP Droid was published 2023-12-17. This is third-party footage, not an official HungryStudio upload.
- A temporary source copy is in `/tmp/block-journey-research/`; video SHA-256 `57589bf9cb27f116bd6f520a6e074ee652c11e6ac980c2173e892b6a57b67684`. It is 480p (384×854), 30 fps, approximately 579.6 seconds.
- A coarse pass sampled the first minute every 2 seconds. A long pass sampled from 60 to 580 seconds every 20 seconds. Both show the Classic 8×8 board and tray; no Journey screen was observed in those samples.
- A dense 30 fps pass covers 7–10 seconds, when a filled cross clears. The board is warm cream/tan, with small rounded colored blocks, a crown/best score at upper left, settings at upper right, a large score above the board, and three pieces below it. Around 9.7–10.0 seconds, a blue-white beam/glow crosses the clearing line, followed by the blocks fading/shrinking.
- The reviewed video contains mixed music, game sounds, and possible edit audio. Its audio cannot reliably identify isolated placement, clear, or combo cues. The web version uses original synthesized tones and a quiet loop rather than captured audio.

## Implementation decisions and limits

- The Classic rules follow the store description and reviewed video: place pieces, fill rows or columns, clear them, and continue until the available pieces no longer fit.
- Journey's visual puzzle-jigsaw framing is confirmed by the listing, but its actual puzzle mechanic is not. The current four-level implementation seeds marked cells and asks players to clear lines through them. That is a clearly labeled gameplay inference to provide a complete playable mode, not a claim about the original's rules.
- Level titles, illustration motifs, seeds, target counts, and local scoring values are original placeholders. No official Journey footage or isolated audio was found in this pass to verify them.
- Video capture and extracted images/audio are temporary research material outside the repository. The app does not bundle them.
