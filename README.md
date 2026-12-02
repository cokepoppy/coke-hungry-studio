# Hungry Studio mobile web game recreations

This repository holds the 15 mobile web games being recreated from the Hungry Studio 16-game collection. The existing Solitaire Master work is a separate reference project and is not counted here.

Each game lives in its own directory and is developed on its own branch. The target is a touch-friendly game that opens and plays in mobile Chrome. Each game has a two-day time cap; the implementation focuses on its core rules, progression where the original has it, distinctive screen layout, feedback animation, and sound.

Playable does not mean 80–90% fidelity. A game is only marked as meeting that target after its main screens, touch loop, progression, animations, and audio have been compared with source footage. No game is currently marked as having passed that fidelity audit; the table below tracks implementation and audit progress.

## Games

| # | Game | Directory | Status |
|---|---|---|---|
| 1 | Block Blast! | [block-blast/](block-blast/) | Classic first playable slice |
| 2 | Block Blast Lite | [block-blast-lite/](block-blast-lite/) | Classic with Beta skin; first playable slice |
| 3 | Block Journey! | [block-journey/](block-journey/) | Classic and inferred Journey; first playable slice |
| 4 | Double Tile! Mahjong Puzzle | [double-tile/](double-tile/) | First playable layered-pair slice |
| 5 | GOGO! Blast | [gogo-blast/](gogo-blast/) | First playable arrow-path slice; Play publisher is Nebula Studio |
| 6 | Mahjong Blast — Wonders Solitaire | [mahjong-blast-wonders/](mahjong-blast-wonders/) | First playable layered Mahjong solitaire slice; current Play publisher is Nebula Studio |
| 7 | Match Out! — Triple 3D Puzzle | [match-out/](match-out/) | Level 1 layout and completion loop checked; original 3D art/audio still missing; below target |
| 8 | MathCross Master! | [mathcross-master/](mathcross-master/) | Home, Level 1, and result flow calibrated; 3D rose art refined; runtime comparison open; below 80–90% |
| 9 | Nut Sort GO! | nut-sort-go/ | Queued |
| 10 | Rotate Rings | rotate-rings/ | Queued |
| 11 | Splash Buster — Cannon Smash 3D | splash-buster/ | Queued |
| 12 | Sudoku Blast! — Classic 9×9 Puzzle | sudoku-blast/ | Queued |
| 13 | Tap Tile! | tap-tile/ | Queued |
| 14 | Word Solitaire Go | word-solitaire-go/ | Queued |
| 15 | Zoodoku! | zoodoku/ | Queued |

See [RESEARCH_PLAYBOOK.md](RESEARCH_PLAYBOOK.md) for the reusable video, rules, animation, and audio study process.
