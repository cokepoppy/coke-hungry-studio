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

- Confirmed in the tutorial: upper tiles unlock lower tiles, and tiles along the sides are matched to unlock blocked tiles. Matching identical exposed tiles clears a pair. The implementation blocks lower tiles while covered and blocks a row tile when it has neighbors on both sides; only the tutorial proves that edge rule here.
- Hint and Shuffle are shown as boosters. Their source selection, counts, and refill rules were not fully documented in the footage, so their local implementation is a playable approximation.
- Level 1 is the three-pair instructional row shown in the video: a lotus pair covers a T pair and a butterfly pair. The local score path now shows the sampled transition from 7 to 240 after the lotus clear, adds 158 for the T pair, then applies the 322-point completion award for the observed result total of 720. The stable totals are frame-calibrated and do not verify the game's general scoring formula.
- Level 2 is a five-column, eight-row layered board in the footage. The local board uses the same broad footprint with a smaller center stack, but tile coordinates and randomized face distribution are not established as exact source data.
- Later board patterns, scoring rules, booster costs/refills, and pair animation timing remain approximations. The video exposes only Levels 1–20 and does not give a complete level catalog.

## Audio limits

- The third-party video's audio M4A SHA-256 is `2482949ef6bd33324a3dce0ea3238ccdab01b8177a29e040e53e4c8373a7780e`; decoded PCM16 WAV SHA-256 is `445ec56faf692d1174f5a6c183ede16142bdc3a5d26e29cde006a371ee2e8f3f`. A full-pass 100 ms RMS/spectrum audit found sharp events but cannot reliably assign them to tap, pair clear, combo, or edit audio.
- The web version uses a low-volume original pentatonic ambient loop and short synthesized tap, mismatch, match, hint, shuffle, and level-complete cues. It does not bundle any captured soundtrack or effect.

## Frame comparison and revision — 2026-12-01

- Rechecked the home at 0 s, the tutorial at 4–7 s, the victory screen at 8–10 s, and Level 2 at 14–15 s. The home redesign follows the visible Double Tile logo, three locked challenge badges, green Level 1 control, and blue Adventure control. The victory layout now follows the dark brown screen, gold `Well Done` title, score band, `Finish Level 5` progress strip and chest, green Level 2 button, and tagline. It retains a faint local Home affordance that is not visible in the source frame.
- The tutorial transitions from “Match upper tiles to unlock the lower ones!” to “To unlock blocked tiles, match the ones along the sides!” and then “Match Identical Tiles!”. After the lotus pair clears, the local version briefly shows 7, reveals the edge T pair, then settles at 240 and switches to the final instruction. The T pair brings the total to 398; the butterfly pair leads to the 720 result. The T pair's card dimensions and the final butterflies' wide spacing were measured from the recorded frames and matched in the local layout.
- Level 2's source board has roughly the same 5-by-8 footprint and layered tile density. The first local preview had a CSS grid placement error that compressed the board; the grid now spans the free board rows. At 346×640 the local board measures x=50–296, y=95–569, compared with about x=51–295, y=95–568 in the source; the booster buttons begin at y=574.5 and no longer clip the last row. Holiday faces now use small authored SVG drawings instead of platform-dependent emoji. Their shapes and colors are approximations of the original illustrations, not extracted artwork.
- Manual browser interaction cleared the three tutorial pairs, exercised the level transition and opened Level 2. Syntax and diff checks are recorded at commit time. These checks establish the local interaction path and compare key screens at one recording resolution; they do not establish exact source coordinates for every tile, catalog content, all level rules, or source-matched audio.
- **Fidelity decision: not passed for the 80–90% target.** The screen hierarchy, tutorial sequence, first-level score outcome, and Level 2 board footprint now match sampled evidence more closely. The full art set, unsampled screens/levels, detailed source gameplay, and original sound remain incomplete or unavailable, so this is not a pixel-level or 80–90% claim.
