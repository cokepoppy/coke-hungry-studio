# Mahjong Level 2 stack and score-tween review — pass 04

Review date: 2026-12-03. This pass brings the Level 2 board silhouette and one score animation checkpoint closer to the available recording. It does not certify overall fidelity.

## References

- Main reference: third-party [IOSTouchplayHD gameplay capture](https://www.youtube.com/watch?v=81miCoAAznE), uploaded 2025-09-18. It is not an official studio capture. Reviewed rendition: 294×640 at 30 fps; video SHA-256 `0212d5cfaaafe89f006b44d838dc27c31c5485aba95d450a680fab102435235a`.
- Exact-decoded source frames use time scale 29,939. Frame PNGs remain in the local review temp folder rather than being copied into this repository; the URL, PTS and hashes below identify the frames for re-decoding.
- The current first-party [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.mahjongtile) promotes 3D-style tiles and daily layouts. Its 24 screenshot links were visible to the page reader, but image pixels could not be fetched here, so this pass makes no store-image comparison claim.

## Frame checkpoints

| Source time | Source display | Local touch replay | Review |
|---:|---|---|---|
| 39.000s | Level 2, Score 0, Matches 2; stacked board | Level 2, Score 0, Matches 0; 96 tiles, 22 free | Board silhouette now uses five columns and three layers; local counter differs. |
| 40.281907s | Score 30, Matches 3 | First legal local pair settles at 30, Matches 2 | Score aligns; the touched face/pair is not proven to match the source action. |
| 41.484352s | Score 70, Matches 3 | Second legal local pair settles at 70, Matches 4 | Score aligns; counter and face order differ. |
| 42.987408s | Score tween 94, Matches 2, Combo 3 | Local screenshot visibly shows Score 94, Matches 6, Combo 3 | Displayed score aligns; `Matches` remains wrong. |
| 43.989445s | Score 120, Matches 2 | Third local pair settles at 120, Matches 6 | Final sampled score aligns; counter differs. |

Source frame PNG hashes: 39.000s `b0a63cf3aa5acf3b229a24ed5537e936d11edcd6eeb63033b7f6ffc06f08ba63`; 40.281907s `bb7a0b4ba335e4209925dce1417e79d41cd845f35c3e1006c3f3522a76bb772f`; 41.484352s `4bc44e7747af2176f853651a17e23b1b2268780aa114f6f74e0a9d005c53dedd`; 42.987408s `7beb38fe75983b03871230e34ad3402e5ca874fb5e297259ca11c282b8ba7a15`; 43.989445s `5f8f644a0d48d618ca7e0a1a09c53aa5474e4f4e69d99c75a30e71c82a2e7336`. PTS values are respectively `1167000/29939`, `1206000/29939`, `1242000/29939`, `1287000/29939`, and `1317000/29939`. See the parent `REFERENCE_NOTES.md` for the nearby 42.486s and 43.488s frames.

## Local touch replay

- Headless Chrome 158 through CDP, 390×844 CSS px, DPR 2, mobile viewport and one-point touch emulation. This is browser emulation, not a physical phone.
- Opening board bounds: `(x=57.70, y=164.45)`, `274.59×506.08` CSS px; 96 tiles, 22 free tiles. Approximate source board bounds, scaled from 294×640 to 390 px wide: `267×496` CSS px.
- Three legal pairs selected by the replay from locally free tiles: `3 Bamboo` (`0→30`), `6 Characters` (`30→70`), `South Wind` (`70→120`). Remaining tile counts: `94`, `92`, `90`. There were no JavaScript runtime errors.
- The third-pair score-tween screenshot was captured after a 555 ms script delay and visibly reads 94 while `Combo 3` is active. The replay's final state settles at 120. The screenshot itself is the evidence for the intermediate displayed score; the later DOM state is not treated as a synchronized frame value.
- `touch-replay.json` records the browser configuration, local state trace and screenshot hashes. Rerun with the repository static server on port 4244 and Chrome remote debugging on port 19254:

~~~sh
node mahjong-blast-wonders/research/mobile-review-2026-12-03/pass-04/touch-replay.mjs
~~~

## Remaining gaps and decision

- The source uses a more irregular layered deal and different face distribution. The local first three legal pair faces do not reproduce the source's exact sequence.
- `Matches` states differ in every compared Level 2 checkpoint, and the underlying source counter semantics remain unknown.
- Home, settings, daily/event screens, later-level layouts, full win/result timing, and on-device Android Chrome behavior remain unverified.
- The source recording mixes music and effects. No clean official audio stems were found; local audio remains synthesized and approximate.

**Decision: not passed** for the requested 80–90% overall visual, interaction and core gameplay fidelity. The layout and sampled score/tween checkpoint improved, but the evidence above does not support a whole-game pass.
