# GOGO! Blast reference notes

Research date: 2026-11-30; frame audits: 2026-12-01 and 2026-12-02
Implementation branch: `codex/gogo-blast`

## Publisher and first-party reference

- [Google Play: GOGO! Blast](https://play.google.com/store/apps/details?gl=us&hl=en&id=com.nebula.arrows) lists Nebula Studio as the developer; support is HURELAX. It says players tap arrows in the correct order, each arrow moves only in its direction, blocked paths must be avoided, and all arrows must be cleared. It describes thousands of levels, offline play, and no time pressure. The page was updated 2026-11-26.
- The repository lists GOGO! Blast among its 16 titles, but the source examined here does not attribute it to HungryStudio. This implementation records the listing's publisher accurately.
- No readable GOGO! Blast documentation was found on [Hungry Studio's games page](https://www.hungrystudio.com/en/games) in this pass.

## Video review record

- [GOGO! Blast Gameplay | Line Up & Clear Arrows Effectively](https://www.youtube.com/watch?v=FstZjKyfxXM) by Empty Fellow was published 2026-07-21. This is third-party gameplay footage, not an official Nebula Studio or HungryStudio upload.
- Temporary source copies are in `/tmp/gogo-blast-research/`. Video SHA-256: `04c7bf4294adb7f062194dfeed8e3479598693db728c9fc513946217bee719c7`. AVFoundation reports 290×640, 29.999998 nominal fps, 1255.867 seconds, and a 15360 time scale. The earlier 578×1280 / 60 fps / 628 second metadata was incorrect. Audio-only M4A SHA-256: `7f23fd338c833c295bbfd63c5ee1a775b17a8f63375cb0e347a2999d53689324`.
- Frame passes sample 0–90 seconds every second (91 frames) and 120–600 seconds every 60 seconds (9 frames). The key frames at 4 seconds (first `Well done`), 6 seconds (outlined arrows), 15 seconds (the `NORMAL` banner), 38 seconds (Level 4 with bent paths), and 64 seconds (next victory screen) have SHA-256 values `7c7fe1cb6f3453a376ab41b14a1cdcd8e10f8a0c8befc28776277637f41269cc`, `e8a63a36bb5ec20bf4e9640dafc614ff2f24bd510d97fb6796f4b1e737e42cd5`, `58e2521b448170470f24aca80c379943270b56c45025afc1b8e8ea4abdf56e9e`, `2ba63558fe858b34e5ae1ece612aa8d122b902aa8465e948b7017b114c98a0c8`, and `5b27b11df4a1b1632d0a4ee0eef003b484667f2b590ca4f54a5e767106a6d0ac`, respectively. Full requested/actual times, PTS values, and PNG hashes are in temporary manifests outside Git.
- The first 90 seconds include quick tutorial levels, `Well done` interstitials, a level with a green `NORMAL` banner, and larger puzzle layouts. By about 31 seconds, colored polylines are visible; at 38 seconds, several arrow paths bend while each has one directional head. Later samples show changing layouts and growing percentage progress.
- Frame-by-frame review at 0–7 seconds shows Level 1 starts with three straight arrows. At 1 second the right arrow is gone and progress is 33%; at 2 seconds the center arrow is gone, progress is 67%, and `Combo 2` is visible; at 3 seconds the board is cleared with 100% and `Combo 3`; at 4 seconds the full-screen `Well done!` interstitial appears. The local 290×640 build was manually played in that same order and matched the progress values, both combo callouts, the cleared-board dot pattern, and the Level 2 victory card.
- The 6-second Level 2 board contains five arrows. At 7 seconds the upward arrow is leaving and progress reads 20%. The local board has five paths, and a manually cleared upward arrow produced the same 20% state. The visible line geometry is traced from these frames, but the complete original Level 2 solution order and later layouts remain unknown.
- Level 3 was transcribed from the static source board at 16 seconds and the clearing sequence at 18–25 seconds. The initial board has nine navy arrows and a compact 11×10 lattice. Sampled frames show 11%, 22%, 33%, 44%, then 67%, 78%, 89%, and 100%; the 44-to-67 jump implies an unobserved 56% step with nine arrows. The local level has nine traced routes and was touch-replayed through each percentage checkpoint, followed by the Level 4 victory card seen at source second 27. Evidence is in [the Level 3 review folder](mobile-review-2026-12-02/README.md). The thresholded board mask has exact IoU 51.5%, one-pixel tolerant F1 89.2%, and two-pixel tolerant F1 92.2%; this does not measure whole-screen fidelity.
- The 28-second Level 4 opening is a much larger path puzzle; paths are colored by 31 seconds, and the 38-second frame shows 22% progress with Combo 5. The local Level 4 now uses 23 hand-traced polylines on a 15×15 grid. The source frame visibly contains 8 blue, 7 red, 7 orange, and 1 green arrow. A native-rate 30 fps extraction shows the five opening exits as R7 at about 32.90 s, O7 at 35.50 s, B7 at 36.00 s, R3 at 36.73 s, and O4 at 37.50 s. Chrome mobile touch replay produced 4%, 9%, 13%, 17%, and 22% progress in that order. Exact color-mask IoU is 54.7% at frame 31 and 58.2% at frame 38, while 2 px tolerant path-mask F1 is 93.1% and 95.3%. Coordinates are inferred from the source recording; full-screen and exact-pixel comparison remain open.
- The default Level 4 palette uses median saturated source pixels from the 31-second frame: blue `#467dcd`, red `#cb5254`, orange `#db8c2b`, and green `#189d5a`.
- The footage contains mixed music and game/edit sounds. A mixed audio track cannot reliably map a sound to an individual arrow exit or blocked tap.

## Rules and implementation decisions

- Confirmed by the listing: tap arrows in a sequence; arrows move in their indicated direction; blocked routes must be cleared in the correct order; finish by clearing all arrows.
- Inferred from the listing and on-screen movement: a bent arrow keeps its shape while translating along its head direction. The local build tests the arrowhead's outward ray for blockers. The listing does not define the collision model formally; this rule still needs more source interactions to confirm.
- Scoring details beyond observed percentage steps, hint behavior, and the full level catalog are unverified. Level 1, the Level 2 opening, the Level 3 puzzle and clear order, and the Level 4 opening have source comparisons; later levels still use representative patterns and rotations.

## Audio limits

- Third-party audio M4A SHA-256: `7f23fd338c833c295bbfd63c5ee1a775b17a8f63375cb0e347a2999d53689324`; decoded PCM16 WAV SHA-256: `796aa881466c1731267b3a4f5a7af41696e65ed1456b2272620fae92f1511c5b`. A full-pass 100 ms RMS/spectrum audit found sharp peaks but cannot reliably map them to an arrow exit versus soundtrack/edit audio. The app uses an original low-volume synth loop plus tap, blocked, exit, hint, and victory cues. No captured recording is shipped.

## Fidelity decision

The checked Level 1 sequence and visible Level 2 start state are close frame matches at the sampled mobile resolution. The complete game does not meet the requested 80–90% threshold: its home screen, most puzzle data, extended progression, collision edge cases, and audio remain unverified or approximated. Do not mark this title as fully replicated.
