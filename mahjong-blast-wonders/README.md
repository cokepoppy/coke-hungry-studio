# Mahjong Blast — Wonders Solitaire

Mobile-first Mahjong solitaire for portrait Chrome.

## Run

From the repository root:

~~~sh
python3 -m http.server 4173
~~~

Open `http://localhost:4173/mahjong-blast-wonders/`. The app is touch-friendly and caches its files for offline play after the first successful load.

## Playable slice

- Match two identical free tiles. A tile is free when no tile covers it and at least one horizontal side is open.
- Clear the upper layer, then work from the outer edges inward. Clear the whole board to finish a level.
- The first board has a guided 14-tile layout. Its reference sequence awards 30 points per pair and reaches 393 on a perfect clear. Later boards add quick-combo scoring and denser layers.
- Hint, Shuffle, settings, restart, daily puzzle, sound and music toggles, vibration, score persistence, and level progression are included. Daily layouts rotate between three seeded layered silhouettes; this recreates the listing's daily-layout promise but does not claim to use the original boards.
- The blue gameplay screen, pale raised Mahjong tiles, gold selection feedback, combo message, confetti, home castle, and result screen are original CSS/SVG/HTML recreations. Audio uses an original Web Audio loop and synthesized effects.

## Mobile review, 2026-12-02

Level 1, Level 2, and the Daily Puzzle were played through Chrome touch events. The Level 1 tutorial demo now shows the same Crown pair as the highlighted board tiles. The Daily Puzzle changes its tile count and layered silhouette by date while keeping a planned legal clear sequence. The Level 2 board uses a narrow, raised top tier over a wider base; at 390×844 its 96-tile playable slice measures about 263×488 CSS pixels, close to the captured board's scaled bounds. The Level 1 first pair, one daily pair, and full 48-pair Level 2 clear were exercised; screenshots and measurements from the earlier review are saved in [the review folder](research/mobile-review-2026-12-02/).

This is a partial fidelity pass, not an 80–90% certification. The new Level 2 silhouette is less symmetric but still more regular than the recorded board. Original tile art and isolated audio are unavailable, and later levels, home, and settings have not been calibrated frame by frame. The final 183 points of the Level 1 score are inferred from the reference score trace and remain unverified as a general scoring rule; Level 2 combo scoring is also not fully established from the short sample.

## Second mobile review, 2026-12-03

The main 2025 capture was re-downloaded with the same SHA-256 and reviewed around the full Level 1 tutorial and the Level 2 opening. Chrome mobile touch emulation cleared all seven Level 1 pairs, reached the 393-point result, opened the 96-tile Level 2 board, and cleared its first pair. The Level 1 score/tutorial sequence tracks the sampled capture; the Level 2 `Matches` counter does not (local `0→2`, source `2→3`, then `3` after the first score). This counter's meaning is still unknown, so its behavior remains an open fidelity gap.

Six screenshots and the touch trace are in [the second-pass evidence folder](research/mobile-review-2026-12-03/pass-02/). The 2025 gameplay capture has visibly raised tiles and more dimensional face art than the local board; a separate 2026 Level 113–114 third-party video shows a green play surface and dense 3D tile layers. The later-level clip is not verified as the same app build or official footage. Original art and clean game-only music/effects are unavailable; the available YouTube AAC mixes music and effects. This review is **not passed** for 80–90% overall fidelity.

## Level 2 score recheck, 2026-12-03

A third mobile touch replay confirmed three legal Level 2 pairs score 30, 70, and 120, matching the three settled totals sampled in the 2025 capture. The run opened the 96-tile board at 390×844, DPR 2, and recorded no runtime errors. This closes the pending browser check on those three score checkpoints only; the `Matches` counter, exact source action timing, third-pair animation, dense 3D tile treatment, later levels, and original sound remain unverified. See the [pass-03 touch trace and screenshots](research/mobile-review-2026-12-03/pass-03/README.md). Overall fidelity remains **not passed**.

## Level 2 stack and animation pass, 2026-12-03

The Level 2 board now uses a five-column, three-layer 96-tile silhouette sized close to the source recording, and its third-pair score tween reaches a screenshot checkpoint of 94 before settling at 120. CDP mobile touch replay still records no runtime errors. The source and local `Matches` values differ, and the local face distribution and tapped pairs do not match the video. Home/settings/daily screens and clean original audio remain unverified. See the [pass-04 frame comparison and replay](research/mobile-review-2026-12-03/pass-04/README.md). This remains a partial pass and **not passed** at the requested 80–90% threshold.

## Level 2 available-pair counter pass, 2026-12-03

The Level 2 `Matches` HUD now counts currently free equal-face pairs, an interpretation inferred from five source frames where the count changes `2→3→3→2`. Seed `mahjong-level-2-7417` makes that counter sequence repeatable while the first three legal pairs score `30→70→120`. The source and local counter values align at the sampled checkpoints, although the local score has settled to 120 by the time the source frame at 42.486s still shows 70. See the [pass-05 source frames and touch trace](research/mobile-review-2026-12-03/pass-05/README.md). The 3D board art/deal, complete progression, physical-device behavior, and original audio remain open; **not passed** at 80–90%.

## Level 2 tile-depth pass, 2026-12-03

Added a cooler tile bevel and layered gray-blue sidewall/contact shadows to the Level 2 reference stack. In the same-size comparison with the 39.000s source frame, board-region raw RGB MAE improved from 66.19 to 59.86; this is a pixel-error diagnostic, not a similarity score. Three touch-cleared pairs still score 30→70→120, the Matches trace is 2→3→3→2, and v13 reloads Level 2 while offline. The exact deal, tile art, irregular stack silhouette, complete game screens, and original audio remain open. See the [pass-06 comparison and replay](research/mobile-review-2026-12-03/pass-06/README.md). Overall fidelity remains **not passed**.

## Level 2 board and tool placement, 2026-12-04

The 390×844 board is now closer to the 39.000s capture in footprint, and the shuffle/hint controls use the larger rounded-square blue-and-gold presentation. Same-size diagnostics improve full-frame RGB MAE from 36.47 to 33.15 and board MAE from 59.86 to 57.41; the powerup crop moves from 26.90 to 11.29. These are pixel-error diagnostics, not similarity percentages. Touch still clears three legal pairs at 30→70→120 with Matches 2→3→3→2 and no runtime errors. The fresh v16 worker activates and caches files but this Headless Chrome session reports no controller, so fresh offline reopen is unverified. See the [pass-07 evidence](research/mobile-review-2026-12-03/pass-07/README.md). Exact board deal/art, whole-game screens/progression, original audio, and physical Android behavior remain open; **not passed**.

## Level 2 responsive geometry, 2026-12-08

Level 2 now scales its tile width with the stage instead of staying at 38.5px on larger phones. The opening stack moved up toward the 39s source frame. Same-size unregistered board ROI RGB MAE improves from 47.9752 to 46.8470; full-frame MAE improves from 31.8148 to 31.2198. At 390×844, the tile union is about 268×488 CSS px, close to the width-scaled 2025 frame. Fresh-profile v23 offline touch replays at 294×640 and 390×844 open 96 tiles and clear one pair with score `0→30`, Matches `2→3`, and zero runtime errors. See [Pass 13](research/mobile-review-2026-12-08/pass-13/README.md). This is a responsive-geometry improvement, not an 80–90% fidelity pass.

## Level 2 HUD color calibration, 2026-12-08

Pass 14 matched the Level 2 metric label/value colors more closely to the 39.000s gameplay frame. At 294×640, raw RGB MAE improves from 31.2198 to 31.1315 across the full frame and 22.9918 to 22.0498 in the HUD ROI; the board stays at 46.8470. These are pixel-error diagnostics, not similarity percentages. Fresh v24 offline touch replays at 294×640 and 390×844 still open 96 tiles and clear a pair at `0→30`, Matches `2→3`, with no runtime errors. The official current store gallery has eight unique promotional compositions among 24 slots, but no unobstructed live-play screen; the newest third-party video did not play in review. Current-version screens, exact board/deal, original audio, later levels, and physical Android behavior remain open. See [Pass 14](research/mobile-review-2026-12-08/pass-14/README.md). Overall fidelity is **not passed**.

## Reference and limits

The project keeps the directory title `Mahjong Blast — Wonders Solitaire`. The current Google Play listing is `Mahjong Blast` by Nebula Studio (package `com.nebula.mahjongtile`); the iOS-era title and sampled gameplay video use `Mahjong Wonders`. The Hungry Studio collection name remains the user's catalogue label; these publisher names are not represented as the same studio.

See [research/REFERENCE_NOTES.md](research/REFERENCE_NOTES.md) for official source links, sampled video timing, frame and audio hashes, observed rules, and fidelity gaps. The layouts are representative boards, not the original level data. The video is a third-party 2025 capture and its audio mixes game cues with a soundtrack, so the original recording and full music track were not extracted or reused.


## Level 2 booster silhouette, 2026-12-09

Pass 15 restores the circular Level 2 booster buttons visible in the 39.000s Mahjong Wonders gameplay frame. At 294×640, full-frame RGB MAE changes 31.1315→31.0714 and the booster ROI changes 13.1825→12.7551; the tile board remains unchanged at 46.8470. Fresh v25 offline touch-emulation replays at 294×640 and 390×844 open the 96-tile board and clear one pair without app runtime errors. These are localized pixel diagnostics, not a whole-game fidelity score; the current-build boundary, board faces/layout, full result flow, physical Android and isolated source audio remain open. **NOT PASSED; not deployed.** See [Pass 15](research/mobile-review-2026-12-09/pass-15/README.md).
