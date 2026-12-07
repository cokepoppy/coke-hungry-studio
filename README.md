# Hungry Studio mobile web game recreations

This repository holds the 15 mobile web games being recreated from the Hungry Studio 16-game collection. The existing Solitaire Master work is a separate reference project and is not counted here.

Each game lives in its own directory and is developed on its own branch. The target is a touch-friendly game that opens and plays in mobile Chrome. Each game has a two-day time cap; the implementation focuses on its core rules, progression where the original has it, distinctive screen layout, feedback animation, and sound.

## Games

| # | Game | Directory | Status |
|---|---|---|---|
| 1 | Block Blast! | [block-blast/](block-blast/) | Pass 13 aligns one official green right-edge clear frame at PTS 460288; focus-lane bright-green mask error drops 0.6140→0.0197, though baseline/revised captures differ by 16.1 ms, the board crop differs, and score/combo labels are seeded. Still not passed |
| 2 | Block Blast Lite | [block-blast-lite/](block-blast-lite/) | Pass 06 calibrates beveled block faces and five source colors to the official promo board; cropped board MAE 26.2881→25.1300 and touch placement works at two phone sizes. Natural game states and audio remain open |
| 3 | Block Journey! | [block-journey/](block-journey/) | Pass 09 adjusts the mode selector palette, logo and Classic icon; normalized screen MAE 14.4185→9.8366 and mode touch paths work at two phone sizes. Historical build, full campaign and audio remain open |
| 4 | Double Tile! Mahjong Puzzle | [double-tile/](double-tile/) | Pass 14 adds four source-cropped second-row Level 2 faces; board MAE improves 68.1969→63.4898 and a source-sprite pair clears at two phone sizes; v39 offline replay clears the pair at 390×844. Only 8/56 tiles use source crops; full-game fidelity remains below target |
| 5 | GOGO! Blast | [gogo-blast/](gogo-blast/) | Pass 11 makes the two source-observed Level 5 lanes touchable along their paths; 290×640 and 390×844 traces reproduce 0%→2%→4%. The other 48 inferred arrows remain static; still not passed |
| 6 | Mahjong Blast — Wonders Solitaire | [mahjong-blast-wonders/](mahjong-blast-wonders/) | Pass 09 verifies offline Level 2 play; Pass 10 records a rejected tile-geometry experiment; source deal/art and whole-game fidelity remain open |
| 7 | Match Out! — Triple 3D Puzzle | [match-out/](match-out/) | Pass 12 adjusts the source-frame Level 2 board highlight; board MAE 44.5317→43.7130 and full frame 33.7890→33.2865. Two-size Bunny triple-clear touch and v28 offline startup work; still not passed |
| 8 | MathCross Master! | [mathcross-master/](mathcross-master/) | Pass 08 corrects the current App Store Level 10 HUD and drag target; the official 7×7 board and local 9×9 seed differ, so full-game fidelity remains unresolved |
| 9 | Nut Sort GO! | [nut-sort-go/](nut-sort-go/) | Pass 09 redraws the Restart arrow; icon crop MAE 44.9964→44.3335, with the source-backed 13-move Level 4 touch route and v20 offline shell rechecked. Narrow control fix; still not passed |
| 10 | Rotate Rings | [rotate-rings/](rotate-rings/) | Pass 10 tunes the Level 12 HUD; full-frame MAE 13.0943→13.0310 and HUD 6.4388→6.1934, with ten-touch local route and v15 offline reload rechecked. Source solution remains unknown; still not passed |
| 11 | Splash Buster — Cannon Smash 3D | [splash-buster/](splash-buster/) | Pass 08 archives the current Apple v1.2.0 gallery and a 440×956 mobile touch capture; the promo state differs from local Level 1, so no product or whole-game match is claimed |
| 12 | Sudoku Blast! — Classic 9×9 Puzzle | [sudoku-blast/](sudoku-blast/) | Pass 06 matches one official Apple board and keypad state, verifies a correct entry, undo, and offline reload; mini-games, complete flow, and original audio remain unverified |
| 13 | Tap Tile! | [tap-tile/](tap-tile/) | Pass 09 matches a source-visible grouped tray sequence, tests Undo and a triple clear at two phone sizes; 20 hidden cards and full-game fidelity remain open |
| 14 | Word Solitaire Go | [word-solitaire-go/](word-solitaire-go/) | Pass 08 matches the stock-tray bounds and three-card waste fan to the current Apple still, adjusts word-only stock dealing, and checks group/word moves at 390×844 and 360×640; exact deal/audio remain unknown. Still not passed |
| 15 | Zoodoku! | [zoodoku/](zoodoku/) | Pass 04 matches the first tutorial victory reveal timing and verifies touch handoff into Level 1; full visuals, puzzle catalog and original audio remain below target |

See [RESEARCH_PLAYBOOK.md](RESEARCH_PLAYBOOK.md) for the reusable video, rules, animation, and audio study process.

See [FIDELITY_AUDIT.md](FIDELITY_AUDIT.md) for the current evidence-based status of the 15 fidelity retrofits. No game is marked 80–90% without a same-size visual comparison and a verified gameplay/audio sequence.
The Famicom-style launcher is on `codex/hungry-studio-arcade`, with an empty release catalog while 0/15 games meet the fidelity gate. Earlier public probes of `/coke-hungry-studio-arcade/` and a random path returned the same Coke Router shell, so they cannot confirm a free route. On 2026-12-07 the configured VPS host `111.230.16.32` refused direct connections on SSH/HTTP/HTTPS ports 22/80/443; a domain-backed route remains unverified. No game or launcher has been published to the VPS; regain access and inspect existing routes before deployment.
