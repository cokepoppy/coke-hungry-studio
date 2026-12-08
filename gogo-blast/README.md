# GOGO! Blast — Arrow Puzzle

Mobile-first arrow escape puzzle for portrait Chrome.

## Run

From the repository root:

~~~sh
python3 -m http.server 4173
~~~

Open http://localhost:4173/gogo-blast/ in mobile Chrome. The page is designed to work offline after its first successful load.

## Gameplay slice

- Tap an arrow. The arrowhead's outgoing ray must be clear; then its full polyline slides offscreen. A blocked ray shakes the path and reports the blocker.
- Blocked arrows shake and explain that another arrow must be cleared first. Find a safe removal sequence until every path exits.
- Level 1 recreates the three-arrow tutorial. Level 2 recreates the five-arrow outline puzzle. Level 3 uses nine monochrome routes transcribed from the source's compact board. Level 4 uses a 23-arrow, 15×15 route layout and now records the full source-visible clear order through 100%. Level 5 now shows the source's 32×32 star-shaped board crop and wires two video-observed exits; the remaining lanes are not yet individual interactive arrows, so this is a preview rather than a complete playable Level 5. Levels 6+ remain approximations. Hints follow the recorded Level 4 or Level 5 move order when evidence is available, then fall back to another legal exit. Reset restarts the current level, and Color cycles the palette.
- Board progress, level, coins, hint count, palette, and audio settings persist locally. The screen uses a light dotted grid, colored path strokes, exit motion, combos, vibration, and original synthesized audio.
- A Google Play player review reports an “Excellent” voice cue on each clear. The local build requests that phrase from the device speech synthesizer when Sound Effects are enabled; this is a functional approximation, not the original voice recording. See the [audio review record](research/audio-review-2026-12-02/README.md).

The [official Nebula Studio / HURELAX site](https://www.hurelax.com/) lists GOGO! Blast as an arrow puzzle. Its [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.arrows&hl=en) and [Apple App Store listing](https://apps.apple.com/us/app/gogo-blast/id6776522053) describe directional movement, blocked paths, and changing levels; both identify Nebula Studio, with HURELAX PTE. LTD. as the support company or seller. This is the game from the user's 16-title list, although its store publisher is Nebula Studio rather than HungryStudio.

The available first-party listing and third-party gameplay demonstration informed the movement rule. Exact original puzzle data and progression logic are not published; most included layouts are representative approximations.

## Fidelity status

Level 1, the 33% / 67% / 100% progress sequence, Combo 2 / Combo 3 feedback, the first victory screen, and Level 2's five-arrow board have been compared with the sampled video. Pass 05 removes radial rays from the Level 1 result card, matching the flat pale-blue source frame at 4 seconds, and keeps the ray treatment on the later Level 3 result path. Level 3 has nine hand-traced monochrome routes from the 16-second source frame; mobile Chrome touch input cleared all nine and matched the observed percentage checkpoints. Level 4's route geometry is transcribed from the 31-second frame; its opening board was compared in a 290×640 Chrome mobile viewport, and the source's five-arrow exit sequence was replayed with simulated touch input. Level 3's two-pixel-tolerant path F1 is 92.2%; Level 4's is 93.1–95.3%. These are board-mask and individual-frame comparisons, not whole-screen scores. This branch does **not** claim 80–90% fidelity across the whole game: the home screen, rest of the campaign, hint and collision edge cases, detailed animation timing, and identifiable source music/effects remain unverified. Music and effects remain procedural approximations. See the [pass 05 touch replay and frame comparison](research/mobile-review-2026-12-03/pass-05/README.md).

Pass 07 calibrates Level 2's board scale and vertical placement against the source's 6-second frame and repeats the arrow touch sequence at 390×844 Chrome mobile emulation. The opening board crop's RGB MAE changes from 35.2483 to 20.8896; these sampled-frame measurements do not change the whole-game NOT PASSED status. See the [pass 07 report](research/mobile-review-2026-12-04/pass-07/README.md).

Pass 08 matches the blue trail on Level 3's first exit against the 18-second source frame: source/local same-size full-screen MAE improves 6.6319→6.1211 and the focused trail mask IoU improves 0→0.9771. Chrome Android touch emulation at 290×640 and 390×844 clears the Level 3 route and reaches the Level 4 result with no runtime errors. This is sampled evidence; the opening and result remain unchanged and the whole-game status remains NOT PASSED. See the [Pass 08 report](research/mobile-review-2026-12-04/pass-08/README.md) and [comparison sheet](research/mobile-review-2026-12-04/pass-08/source-local-comparison.png).

Pass 09 adds the full 23-arrow Level 4 clear order from source frames 38–62, makes its hints prefer that legal sequence, and delays the result card so the cleared 100% board remains visible. Headless Chrome Android touch emulation replays all 23 moves and matching hints at 290×640 and 390×844, with no runtime errors. At 290×640 the source 62-second empty-board frame compares to the local pre-result state at RGB MAE 5.2071 (96.37% of pixels within max-channel Δ16); the source 64-second Level 5 card compares to the local result at MAE 6.4825 (94.37% within Δ16). These are two stills, not whole-game scores. The video also reveals a large distinct Level 5 board, while this build still rotates Level 4 there. The game remains **NOT PASSED**. See the [Pass 09 report](research/mobile-review-2026-12-06/pass-09/README.md).

Pass 10 replaces the reused Level 4 image at Level 5 with a native-resolution crop of the 67-second source board and connects two source-observed exit directions (blue down, then coral up) to the hint/touch path. The 50-arrow total is an inference from 2% progress increments, not an explicit source count. Remaining lanes are still static artwork without verified blockers, so Level 5 is a visual preview and two-move slice, not a complete level. Audio remains mixed in the source video and unverified. The game remains **NOT PASSED**. See the [Pass 10 report](research/mobile-review-2026-12-06/pass-10/README.md).

Pass 11 makes those two source-observed Level 5 lanes selectable along their full visible route centerlines. Chrome mobile touch replays at 290×640 and 390×844 tap the lanes away from the arrowheads and reproduce 0%→2%→4%, with no runtime errors. This changes hit geometry only; the other 48 arrows and blocker data remain static or inferred. The service worker was bumped to v35, but this pass bypassed the worker and did not verify an offline v35 reload. Original music/effect stems remain unavailable and mixed in the third-party video. The game remains **NOT PASSED**. See the [Pass 11 report](research/mobile-review-2026-12-07/pass-11/README.md).

Pass 14 transcribes the fourth source-observed Level 5 exit, the upper blue arrow that moves right between 79.300 s (6%) and 79.400 s (8%). The complete 4-move touch route reaches 8% at 290×640 and 390×844; both replays first reload the v37 service-worker shell with network disabled. The source camera has panned and zoomed during this sequence, so measurements compare the source's adjacent frames and the local state transition separately; they are not a full-screen similarity score. The route's 50-arrow total remains inferred, 46 routes remain unmodeled, and the current screenshot sprite plus exit effect are still approximations. Audio remains mixed and unverified. Overall status stays **NOT PASSED**. See the [Pass 14 report](research/mobile-review-2026-12-08/pass-14/README.md).

## Research

See [research/REFERENCE_NOTES.md](research/REFERENCE_NOTES.md) for the listing, video review, frame hashes, and audio limits; see the [fidelity scorecard](research/FIDELITY_SCORECARD.md) for the evidence-gated pass status.

Run `node research/verify-level-four.mjs` to check the transcribed board's path count, colors, overlaps, clear sequence, and observed 22% milestone.
