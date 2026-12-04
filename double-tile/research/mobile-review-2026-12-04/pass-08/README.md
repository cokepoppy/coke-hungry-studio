# Double Tile! Level 2 backdrop and touch pass 08

Date: 2026-12-04 · branch `codex/double-tile`

## Reference and chosen difference

- The first-party [Google Play listing](https://play.google.com/store/apps/details?id=com.hungrystudio.mahjong) confirms identical-pair matching, levels, Hint/Shuffle, offline play, and a calm audio/visual theme. Its static store screenshots do not expose the Level 2 map or its exact gameplay layout.
- The usable Level 2 gameplay source remains KHG's third-party [Levels 1–20 recording](https://www.youtube.com/watch?v=SMKgqPO_QaE), not a HungryStudio capture. The recovered source covers only the first 25.3290 seconds of a 346×640 HLS rendition.
- I left all pass-07 evidence unchanged. Its exact Level 2 opening frame is requested at 12.6817s, decoded at 12.681656s, PTS `1141349/90000`, PNG SHA-256 `039f6511fb21273666e17989a6e439a8642943c8936da183c9d7fe7bf3a49b85`.

The largest broad-area visual difference that this short pass could safely fix was the Level 2 wood backdrop. In the source opening, the top and bottom have strong dark shading and the middle is warmer and brighter. The old local backdrop was too bright at both edges. At source pixel `(8,8)`, RGB was `(125,65,31)` versus local-before `(194,125,69)`; at `(15,620)`, source was `(53,25,16)` versus local-before `(135,75,37)`. The mid-board backdrop was already close. I added a Level 2-only sampled vertical gradient and subtle vertical grain; tile geometry, board map, Level 1 and gameplay rules are unchanged.

## Same-size source / before / after

All gameplay images below are 346×640 at DPR 1, with no scaling or alignment. The source PNG is RGBA; comparisons convert both sides to RGB without changing their dimensions.

| Image | SHA-256 |
|---|---|
| Source frame, PTS `1141349/90000` | `039f6511fb21273666e17989a6e439a8642943c8936da183c9d7fe7bf3a49b85` |
| Local before, copied unchanged from pass-07 | `b0ba1a5dc0c31fff6aa61549fe7b59b639cbcf4e61a6d6ae539009f9f1fc1470` |
| Local after backdrop fix | `e2d139fd640a5f47d309e6708c2f9b0e8aa9a04fd36b8e751bb1144f7702793d` |
| Three-panel source/before/after sheet (1038×668) | `0327e5e680bc23edbf3849bf3f4f4c85c3d4a4306b6f20a1a38a1f890ba96392` |

![Source opening beside local before and after captures](./source-before-after-background-sheet.png)

Raw RGB MAE below uses the same exact source frame for both local captures; lower values mean fewer per-channel differences in that crop. These are pixel-error diagnostics, not similarity percentages.

| Crop | Before MAE | After MAE |
|---|---:|---:|
| Full frame | 55.5030 | 48.7974 |
| HUD and top region | 47.0541 | 9.8988 |
| Board crop | 78.8823 | 78.1971 |
| Booster region | 31.3839 | 21.4457 |
| Top background `(0,0)-(346,20)` | 53.4691 | 1.8129 |
| Left side background `(0,60)-(45,570)` | 8.4236 | 3.0443 |
| Right side background `(301,60)-(346,570)` | 9.6047 | 6.0651 |
| Bottom corners | 36.1905 / 36.4272 | 9.4540 / 10.0010 |

`comparison.json` carries the after-frame hashes and all eight source PTS pairs; `background-metrics.json` defines the focused crops and records sampled RGB values. The full after comparison sheet is [`source-local-comparison-sheet.png`](./source-local-comparison-sheet.png), SHA-256 `c7bb9413bf7e14ae64128037d1350a33b4fa61ca3d163202770014336e83b837`.

## Mobile touch replay

Chrome 158 Headless used CDP mobile viewport emulation at 346×640 CSS pixels, DPR 1 and one emulated touch point. The replay entered the deterministic 56-tile Level 2 state (26 exposed) and tapped the centers of three legal identical pairs:

| Match | Tile IDs | Touch centers (CSS px) | Score / Matches after clear |
|---|---|---|---|
| Snowflakes | 30 + 54 | `(77,478.89)`, `(189,340.28)` | 240 / 4 |
| Reindeer | 0 + 14 | `(77,123.09)`, `(269,241.69)` | 240 / 5 |
| Snowflakes | 1 + 19 | `(125,123.09)`, `(269,300.98)` | 520 / 4 |

The local trace reproduces only the previously observed checkpoints `score 0→240→240→520` and `Matches 3→4→5→4`; it is not evidence for a general scoring formula or recovered source board map. It reported `source-level2-hud-and-score-check-passed` with no runtime exceptions. The active worker created the v30 cache and an offline-emulated reload rendered 56 tiles, but the recorded `navigator.serviceWorker.controller` flag was false, so this pass does not claim a service-worker-only offline guarantee. This is desktop Chrome touch emulation, not physical Android Chrome.

The replay script, local captures, all source frames, PTS/hash entries, touch geometry, and completion state are preserved in this directory. The original pass-07 folder remains untouched.

## Audio and remaining gaps

No audio code changed. The source video is third-party footage with mixed music, effects and recording path; it provides no clean Double Tile music/effects stems. Existing browser audio remains a synthesized approximation. See [`audio-review-2026-12-02`](../../audio-review-2026-12-02/README.md) for the earlier mixed-audio analysis.

**Fidelity remains Not passed for the requested 80–90% target.** This pass materially improves the Level 2 background crop, but the board-crop MAE remains 78.1971 and the source's irregular tile positions, overlap, ordering and illustration style are still visibly different. Later level maps, special-tile rules, complete progression, physical Android behavior and original audio remain unverified.
