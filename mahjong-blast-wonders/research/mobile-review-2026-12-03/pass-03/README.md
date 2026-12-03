# Mahjong Level 2 score and touch replay — pass 03

Review date: 2026-12-03. The replay checks the recent Level 2 score rule against three settled source checkpoints. It does not certify overall fidelity.

## Reference checkpoints

The source is a third-party 2025 [Mahjong Wonders gameplay recording](https://www.youtube.com/watch?v=81miCoAAznE), not an official studio capture. The decoded frames and PNG hashes are recorded in [REFERENCE_NOTES.md](../../../REFERENCE_NOTES.md): at 40.281907 s the score is 30; at 41.484352 s it is 70; at 43.989445 s it settles at 120. The video rendition is 294×640 at 30 fps. Its audio mixes music and effects, so it does not provide isolated sound references.

## Local mobile touch replay

- Headless Chrome 158 through CDP, 390×844 CSS px, DPR 2, mobile viewport and touch emulation enabled. This is not a physical Android phone.
- Level 2 opened with 96 tiles, 24 free tiles, score 0, and board bounds `(63.48, 173.70)`, size `263.02×487.59` CSS px.
- Three legal identical free pairs were tapped in order: White Dragon (`0→30`), West Wind (`30→70`), and 9 Dots (`70→120`). Remaining tile counts were `94`, `92`, and `90`; there were no JavaScript runtime errors.
- The third local pair displays `Combo 3` and locally rearranges remaining faces. The exact timing and source combo treatment were not measured against corresponding touch actions, so the matching settled score checkpoints alone do not prove the full score/animation behavior.

Run the repository server at port 4244 and Chrome with remote debugging at port 19254, then run:

~~~sh
node mahjong-blast-wonders/research/mobile-review-2026-12-03/pass-03/touch-replay.mjs
~~~

The script saves `touch-replay.json` and screenshots. The opening screenshot SHA-256 is `cb6ded14b7d6947d9c1d143ab2bc3f955f4131d2e966ce109e723c98e743b9b4`; the third-pair screenshot SHA-256 is `0bb123697eeb05b372231fb41776f443c55f348a25d1a9df8159334a6d551544`.

## Decision

**Not passed** for the requested 80–90% overall fidelity. Three sampled Level 2 settled scores now match in a reproducible mobile touch replay. The local board still differs in 3D depth, face art and source deal; HUD `Matches` semantics remain unresolved; current home/settings/daily screens, the full level library, result-animation synchronization, physical-device behavior, and original audio remain open.
