# Hungry Studio mobile web game recreations

This repository holds the 15 mobile web games being recreated from the Hungry Studio 16-game collection. The existing Solitaire Master work is a separate reference project and is not counted here.

Each game lives in its own directory and is developed on its own branch. The target is a touch-friendly game that opens and plays in mobile Chrome. Each game has a two-day time cap; the implementation focuses on its core rules, progression where the original has it, distinctive screen layout, feedback animation, and sound.

## Games

| # | Game | Directory | Status |
|---|---|---|---|
| 1 | Block Blast! | [block-blast/](block-blast/) | Pass 12 audits official clear windows but cannot tie the complete board, triggering placement, clear, and score together; no whole-game pass |
| 2 | Block Blast Lite | [block-blast-lite/](block-blast-lite/) | Pass 05 reduces 390×640 tray-center RMS error from 19.04px to 3.07px against an estimated official promo layout and verifies touch placement at two phone sizes; Lite gameplay/audio fidelity remains open |
| 3 | Block Journey! | [block-journey/](block-journey/) | Pass 08 aligns the 120-second mode selector and verifies Journey/Classic touch paths at two phone sizes; logo, background texture, and full campaign remain below target |
| 4 | Double Tile! Mahjong Puzzle | [double-tile/](double-tile/) | Pass 12 source-anchors 39 visible Level 2 cards and improves board MAE 75.2369→72.9353; three touch clears still work, while unknown backfield, 3D art and audio remain below target |
| 5 | GOGO! Blast | [gogo-blast/](gogo-blast/) | Pass 10 adds the distinct Level 5 source board and verifies two directly observed moves (0%→4%); the remaining inferred routes are not playable and the game remains below release target |
| 6 | Mahjong Blast — Wonders Solitaire | [mahjong-blast-wonders/](mahjong-blast-wonders/) | Pass 09 verifies offline Level 2 play; Pass 10 records a rejected tile-geometry experiment; source deal/art and whole-game fidelity remain open |
| 7 | Match Out! — Triple 3D Puzzle | [match-out/](match-out/) | Pass 11 source-anchors 42 visible Level 2 pieces and improves board MAE 49.4088→44.5317; 21 hidden-layer pieces and the full game remain unverified |
| 8 | MathCross Master! | [mathcross-master/](mathcross-master/) | Pass 06 confirms the wood-grain YouTube clip is the same legacy video; current official gallery remains a different pale-blue version, so whole-game fidelity remains unresolved |
| 9 | Nut Sort GO! | [nut-sort-go/](nut-sort-go/) | Pass 08 replaces empty-bolt hardware with source-cropped sprites, reducing same-frame full MAE 12.2590→10.9688; it does not close the 3D nut, campaign, or audio gaps |
| 10 | Rotate Rings | [rotate-rings/](rotate-rings/) | Pass 09 aligns the Level 12 opening to the source frame and replays a local ten-piece clear; the recorded source shows no Level 12 solution, so full-game fidelity remains below target |
| 11 | Splash Buster — Cannon Smash 3D | [splash-buster/](splash-buster/) | Pass 07 adds an official-still-inspired orange/yellow projectile trail and impact flash; it is a localized effect match, while 3D gameplay and audio remain open |
| 12 | Sudoku Blast! — Classic 9×9 Puzzle | [sudoku-blast/](sudoku-blast/) | Pass 05 matches short-screen 9×9 board geometry and corrects row/column highlights and pencil-note color to one Google Play still; the puzzle state, full modes, and original audio remain unverified |
| 13 | Tap Tile! | [tap-tile/](tap-tile/) | Pass 08 places 28 source-visible Level 3 faces within 0.9 px of annotated centers and verifies a three-match; remaining cover cards are inferred and full-board fidelity remains open |
| 14 | Word Solitaire Go | [word-solitaire-go/](word-solitaire-go/) | Pass 07 adjusts five official-still toolbar symbols; only three icon-core regions improve, while the full toolbar and game still lack source-matched evidence |
| 15 | Zoodoku! | [zoodoku/](zoodoku/) | Pass 04 matches the first tutorial victory reveal timing and verifies touch handoff into Level 1; full visuals, puzzle catalog and original audio remain below target |

See [RESEARCH_PLAYBOOK.md](RESEARCH_PLAYBOOK.md) for the reusable video, rules, animation, and audio study process.

See [FIDELITY_AUDIT.md](FIDELITY_AUDIT.md) for the current evidence-based status of the 15 fidelity retrofits. No game is marked 80–90% without a same-size visual comparison and a verified gameplay/audio sequence.
The Famicom-style launcher is on `codex/hungry-studio-arcade`, with an empty release catalog while 0/15 games meet the fidelity gate. Both `/coke-hungry-studio-arcade/` and a random probe return the same Coke Router shell, so public HTTP cannot confirm an unused route. Read-only SSH route inspection was rejected because public-key authentication is unavailable in this environment. No game or launcher has been published to the VPS; verify the VPS route configuration with valid access before deployment.
