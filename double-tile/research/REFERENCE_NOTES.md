# Double Tile! reference notes

Research date: 2026-11-30
Implementation branch: `codex/double-tile`

## First-party reference

- [Google Play: Double Tile! - Mahjong Puzzle](https://play.google.com/store/apps/details?id=com.hungrystudio.mahjong) identifies HungryStudio and says players tap two identical tiles, plan ahead, and can use Hint and Shuffle boosters. It describes hundreds of levels, an offline mode, large tiles, and a calm audio/visual theme. The listing was updated 2026-11-27.
- The store page does not publish board coordinates, tile accessibility rules, special tile behavior, scoring, combo timing, booster prices, or level data.
- [Hungry Studio games page](https://www.hungrystudio.com/en/games) was checked. It did not expose readable title-specific documentation in this research pass.

## Video review record

- [Double Tile! - Levels 1-20](https://www.youtube.com/watch?v=SMKgqPO_QaE) by KHG was published 2026-01-26. This is third-party gameplay footage, not an official HungryStudio upload.
- A temporary source copy is in `/tmp/double-tile-research/`. Video SHA-256: `a782ff2f674be95be1f8f5d7e7787f0f707e1cd4da2d2d2fc7148e1b649a9abd`. It is 346×640, 29 fps, 1,254.8 seconds. Audio-only M4A SHA-256: `2482949ef6bd33324a3dce0ea3238ccdab01b8177a29e040e53e4c8373a7780e`.
- A 1-second sampling pass covers 0–90 seconds (91 frames); a second pass samples 100–1,200 seconds every 60 seconds (19 frames). A dense pass samples 16–18 seconds every 0.1 seconds (21 frames). Selected source frames: the Level 1 tutorial at 4.0 seconds is `a9f6cdb248fc94606627c1091e2a66fea64237d4b055b39f999344e691414179`; Level 2 HUD at 15 seconds is `8cdc042adbb0c170c26f827817d3da3154e5e2f728d26047411e1f09d06b1c33`; the combo at 17.2 seconds is `45086756740834276699f95b9259d0e54ad52898784cb06690eeff439fc1f6e7`; Level 1 victory at 8 seconds is `5ed304ab5e2da158d1ea2aea6bfe41fbfc03445763e4190cc79039ce4bdc24be`. PNG hashes and source PTS values for all samples are in temporary manifests outside the repository.
- The Level 1 tutorial visible around 4 seconds says to match upper tiles to unlock lower ones. The next board shows face-up illustrated and letter tiles stacked in overlapping rows. At 15 seconds the HUD reads Level, Score, Matches, with Back and Settings controls; two boosters sit below the board. The first clear sequence around 17.2 seconds displays `COMBO 3`, sparkles, and a character illustration. Victory uses a darkened screen, large gold `Well Done` copy, score, and a green level button.
- Sampled levels vary in layout and face art. Later boards add or change holiday, fruit, letter, and other tiles. A current store review mentions pink tiles, but footage and listing text in this pass do not establish what they do.

## Rules and implementation decisions

- Confirmed: two identical tiles make a pair; upper tiles can block tiles below; hints and shuffles are available.
- Inferred from the tutorial plus the rendered stack: the implementation locks a tile while a higher tile occupies the same cell. It does not model unverified left/right free-edge rules from other Mahjong games.
- The first three board sizes/layer patterns, later generated boards, point values, booster replenishment, and pair-clearing animation timings are original approximations. Only the first 20 levels were visible in the sampled reference video, and the first three were used for closer visual review.

## Audio limits

- The third-party video's audio M4A SHA-256 is `2482949ef6bd33324a3dce0ea3238ccdab01b8177a29e040e53e4c8373a7780e`; decoded PCM16 WAV SHA-256 is `445ec56faf692d1174f5a6c183ede16142bdc3a5d26e29cde006a371ee2e8f3f`. A full-pass 100 ms RMS/spectrum audit found sharp events but cannot reliably assign them to tap, pair clear, combo, or edit audio.
- The web version uses a low-volume original pentatonic ambient loop and short synthesized tap, mismatch, match, hint, shuffle, and level-complete cues. It does not bundle any captured soundtrack or effect.
