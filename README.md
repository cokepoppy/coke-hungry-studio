# Hungry Studio mobile web game recreations

This repository holds the 15 mobile web games being recreated from the Hungry Studio 16-game collection. The existing Solitaire Master work is a separate reference project and is not counted here.

Each game lives in its own directory and is developed on its own branch. The target is a touch-friendly game that opens and plays in mobile Chrome. Each game has a two-day time cap; the implementation focuses on its core rules, progression where the original has it, distinctive screen layout, feedback animation, and sound.

## Games

| # | Game | Directory | Status |
|---|---|---|---|
| 1 | Block Blast! | [block-blast/](block-blast/) | [Pass 14](https://github.com/cokepoppy/coke-hungry-studio/blob/codex/block-blast/block-blast/research/mobile-review-2026-12-08/pass-14/README.md) lowers the five-cell red-tile MAE by 9.32%; full-game fidelity remains unverified |
| 2 | Block Blast Lite | [block-blast-lite/](block-blast-lite/) | Pass 04 calibrates short-screen board size to an official promo image and verifies row-clear plus offline play; Lite gameplay/audio fidelity remains open |
| 3 | Block Journey! | [block-journey/](block-journey/) | Pass 07 pins the Level 3 recording boundary; the clip does not show a third hand or result, so the full level remains unverified |
| 4 | Double Tile! Mahjong Puzzle | [double-tile/](double-tile/) | [Pass 16](https://github.com/cokepoppy/coke-hungry-studio/blob/codex/double-tile/double-tile/research/mobile-review-2026-12-07/pass-16/README.md) maps source art to 39/56 local fixture tiles; board MAE and crop seams remain too large for release |
| 5 | GOGO! Blast | [gogo-blast/](gogo-blast/) | [Pass 14](https://github.com/cokepoppy/coke-hungry-studio/blob/codex/gogo-blast/gogo-blast/research/mobile-review-2026-12-08/pass-14/README.md) verifies four Level 5 routes; remaining routes and whole-game/audio fidelity remain open |
| 6 | Mahjong Blast — Wonders Solitaire | [mahjong-blast-wonders/](mahjong-blast-wonders/) | [Pass 14](https://github.com/cokepoppy/coke-hungry-studio/blob/codex/mahjong-blast-wonders/mahjong-blast-wonders/research/mobile-review-2026-12-08/pass-14/README.md) calibrates Level 2 HUD colors; tile deal/art and whole-game fidelity remain open |
| 7 | Match Out! — Triple 3D Puzzle | [match-out/](match-out/) | Pass 09 improves Level 2 pile framing and verifies triple-clear touch plus offline launch; 3D art and full campaign remain below fidelity target |
| 8 | MathCross Master! | [mathcross-master/](mathcross-master/) | [Pass 09](https://github.com/cokepoppy/coke-hungry-studio/blob/codex/mathcross-master/mathcross-master/research/mobile-review-2026-12-08/pass-09/README.md) updates the nine-trophy gallery; campaign, board art and audio remain open |
| 9 | Nut Sort GO! | [nut-sort-go/](nut-sort-go/) | [Pass 28](https://github.com/cokepoppy/coke-hungry-studio/blob/codex/nut-sort-go/nut-sort-go/research/mobile-review-2026-12-09/pass-28/README.md) and [Pass 31](https://github.com/cokepoppy/coke-hungry-studio/blob/codex/nut-sort-go/nut-sort-go/research/mobile-review-2026-12-09/pass-31/README.md) refine early clears; [Pass 32](https://github.com/cokepoppy/coke-hungry-studio/blob/codex/nut-sort-go/nut-sort-go/research/mobile-review-2026-12-09/pass-32/README.md) adds Apple-store map/daily screens; [Pass 33](https://github.com/cokepoppy/coke-hungry-studio/blob/codex/nut-sort-go/nut-sort-go/research/mobile-review-2026-12-09/pass-33/README.md) adds official Play screenshot evidence and Level 8+ layout calibration. Android version parity, exact puzzle state, special mode, full catalogs, source audio and physical Android remain below release gate; not deployed to VPS |
| 10 | Rotate Rings | [rotate-rings/](rotate-rings/) | Pass 08 calibrates Level 11 to a source video and replays seven mobile touch drags through the 800-point result; full-game visual, campaign, and audio fidelity remain unverified |
| 11 | Splash Buster — Cannon Smash 3D | [splash-buster/](splash-buster/) | Pass 06 calibrates the shared cannon silhouette to an official store still and checks first-shot touch at two phone sizes; full 3D fidelity and audio remain open |
| 12 | Sudoku Blast! — Classic 9×9 Puzzle | [sudoku-blast/](sudoku-blast/) | First playable 9×9 slice with six difficulties, daily puzzles, notes, hints, Killer, and Super variant |
| 13 | Tap Tile! | [tap-tile/](tap-tile/) | Pass 07 calibrates Level 3 tray/tools and verifies responsive bounds at 390×844; the full deal, 3D art and original audio remain open |
| 14 | Word Solitaire Go | [word-solitaire-go/](word-solitaire-go/) | Pass 06 matches official toolbar control scale and verifies the core touch path at two phone sizes; exact tool rules, full campaign, and source audio remain open |
| 15 | Zoodoku! | [zoodoku/](zoodoku/) | Mobile first-playable slice with verified 4×4 tutorial board, animal placement, X marking, daily puzzle, hints, progression, original Web Audio and offline shell |

See [RESEARCH_PLAYBOOK.md](RESEARCH_PLAYBOOK.md) for the reusable video, rules, animation, and audio study process.

See [FIDELITY_AUDIT.md](FIDELITY_AUDIT.md) for the current evidence-based status of the 15 fidelity retrofits. No game is marked 80–90% without a same-size visual comparison and a verified gameplay/audio sequence.

## Sequential release queue

This is the work order, not a fidelity score. Only one game is active at a time. Nut Sort GO! is first by the user's instruction; do not start the next game until it has a source-backed release review and is deployed. The remaining games are ordered by the amount of usable source gameplay, exact-frame coverage, and core-route evidence already collected. Re-rank after each release if new official footage or store assets change the evidence.

| Order | Game | Why it is next in this queue |
|---:|---|---|
| 1 | Nut Sort GO! | Active. [`ea8452d`](https://github.com/cokepoppy/coke-hungry-studio/commit/ea8452d) is pushed on `codex/nut-sort-go`. [Pass 32](https://github.com/cokepoppy/coke-hungry-studio/blob/codex/nut-sort-go/nut-sort-go/research/mobile-review-2026-12-09/pass-32/README.md) records the Apple 1.1.2 map/daily screens and Android/iOS version gap. [Pass 33](https://github.com/cokepoppy/coke-hungry-studio/blob/codex/nut-sort-go/nut-sort-go/research/mobile-review-2026-12-09/pass-33/README.md) adds official Google Play screenshots and calibrates the Level 8+ scene against the 506×900 Level 11 image. Nut textures/stacks, exact puzzle state, clear/result routes, the special puzzle variant, source audio and physical-phone validation remain open. It is below the 80–90% whole-game gate and is not published to VPS. Do not start Rotate Rings until Nut Sort passes review and is deployed. |
| 2 | Rotate Rings | The 60 fps recording supports exact Level 10–12 checkpoints and a complete seven-drag Level 11 clear. |
| 3 | GOGO! Blast | Official listings and several source-timed levels/routes are available; a short gameplay route can be reviewed without inventing rules. |
| 4 | Double Tile! Mahjong Puzzle | A first-party listing, Level 1–20 capture, native-size frames, and a source-art fixture map support a focused board pass. |
| 5 | Zoodoku! | The observed Level 1 tutorial, handoff, and win path provide a bounded full-loop target. |
| 6 | Mahjong Blast — Wonders Solitaire | The 96-tile Level 2 capture supports a reproducible board and pair-match route. |
| 7 | Splash Buster — Cannon Smash 3D | The footage covers a Stage 2 transition and a six-shot tutorial route, though its 3D art remains a major gap. |
| 8 | Match Out! — Triple 3D Puzzle | Level 1–2 footage supports a seeded pile and triple-clear route; object geometry remains the main visual cost. |
| 9 | Block Blast! | Official rules and challenge footage support core placement/clear checks, but broader mode and source-deal coverage are still thin. |
| 10 | Block Journey! | Historical footage verifies only a narrow Level 2–3 segment and gives no complete later-level result. |
| 11 | Tap Tile! | One mid-session frame and a short tap sequence exist; the initial deal and progression are still unknown. |
| 12 | Block Blast Lite | Official store rules are available, but the retained gameplay clip is not Lite-specific. |
| 13 | Sudoku Blast! | It is playable, but the observed mini-game boards and rules are not source-matched. |
| 14 | MathCross Master! | Current store art and the older gameplay recording appear to represent different versions. |
| 15 | Word Solitaire Go | Official stills exist, but no attributable gameplay recording or audio source was found. |
