# Store screenshot 01 board transcription

Source: [store-screenshot-01-original.png](source/store-screenshot-01-original.png), Apple CDN 1320×2868 PNG; app version 1.0.7. The board was enlarged and indexed as seven rows (`r0`–`r6`) and seven columns (`c0`–`c6`). `·` is a background space; `?` is a visible empty number cell; `?*` is obscured by the dragged tile or glow.

| Row | c0 | c1 | c2 | c3 | c4 | c5 | c6 |
|---|---|---|---|---|---|---|---|
| r0 | ? | + | ? | = | 16 | · | · |
| r1 | · | · | − | · | · | · | · |
| r2 | ? | + | ? | = | ? | · | ? |
| r3 | + | · | = | · | − | · | + |
| r4 | 2 | · | 4 | ?* | ? (green target) | = | ? |
| r5 | = | · | · | · | = | · | = |
| r6 | 8 | − | ? | = | 6 | · | 13 |

The visible equations read as:

- `A + B = 16`
- `D + 2 = 8`
- `B − C = 4`
- `D + C = E`
- `E − F = 6`
- `4 + F = J` (the operator cell is under the moving `2` layer)
- `H + J = 13`
- `8 − G = 6`

There are nine visibly empty number cells (`A`, `B`, `C`, `D`, `E`, `F`, `G`, `H`, `J`) but only seven visible tray tiles: `2, 2, 6, 6, 8, 10, 11`. The visible rules imply `D=6` and `G=2`; after assigning those, five tray tiles remain for seven other empty cells. The still image therefore does not expose a complete one-tile-per-blank state. The moving tile also covers part of the r4 operator/target area.

This is enough evidence to copy the 7×7 visual arrangement and the observed drag action, but not enough to define a reliable playable Level 10 seed or to map every tile to its blank. Pass 08 does not invent that state. The local Level 10 board remains generated as 9×9, so its board cells and tray values are excluded from pixel comparison; the HUD and pure background ROIs are compared separately in [comparison-metrics.json](comparison-metrics.json).
