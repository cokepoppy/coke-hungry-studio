# Match Out! mobile review — pass 05

**Result: not passed at the 80–90% whole-game target.** This pass narrows Level 2 to the five source-visible object families, makes its board repeatable, improves two SVGs, and rechecks touch/offline behavior against the recovered source frame.

## Source comparison

- The reference is the same third-party IOSTouchplayHD frame documented in [pass-04](../pass-04/README.md): requested 26.000 s, decoded 25.9853039412 s, 294×640, SHA-256 `6c29c2e9bba430f4e3f96c2363fb2309ecd79e98ad6b114fc0f4b982f856f04c`.
- It shows the Bunny objective (18), plus carrots, corn, broccoli-like green florets, and white/yellow/blue egg-like toys. The local board now uses these same visible families. The 45 filler objects are balanced locally as 12 carrot, 12 corn, 12 broccoli, and 9 egg-like pieces; the source does not publish their underlying counts.
- The Level 2 local layout uses seed `0x4D4F5532` for layer order, type order, tilt, and jitter. Other levels retain their previous generated layouts.
- Added `broccoli.svg` and revised `egg.svg` to a white molded toy with a gold ring and blue band. Both remain hand-drawn SVG approximations to the source's detailed 3D models.

## Pixel diagnostics

The source PNG in pass-04 was compared with the 390×844 local Chrome capture resized to 294×640 via Lanczos. There was no crop, registration, or color correction.

| Region | RGB MAE | Pixels within max-channel Δ16 |
|---|---:|---:|
| Full frame | 38.8762/255 | 44.32% |
| Header and goal | 9.4213/255 | 89.56% |
| Board and collection | 51.7621/255 | 26.29% |
| Boosters | 33.8314/255 | 41.19% |
| Bottom inset | 11.7745/255 | 87.45% |

Pass-04 measured full-frame MAE 39.9377 and board/collection MAE 53.4436. The lower error is a modest change, not a similarity percentage; the board remains the largest mismatch because the original items have detailed 3D geometry, material, lighting, and object placement.

Comparison artifacts:

- [Local Level 2 screenshot](level-2-reference-pool-opening-390x844.png)
- [Aligned local frame](aligned-local-reference-pool-294x640.png)
- [3× absolute-difference image](absolute-difference-reference-pool-x3.png)
- [Machine-readable comparison](comparison.json)
- [Touch/offline replay trace](review.json) and [replay script](review.mjs)
- [Comparison script](compare_frames.py)

## Mobile touch and offline check

Chrome 158.0.8127.91 was emulated at 390×844 CSS px / DPR 1 with CDP touch start/end. Level 2 loaded 63 objects, `Bunny: 18 left`, and `05:00`; the observed families were the only board types and all SVGs loaded. Touching Bunny IDs `0`, `1`, and `2` changed the objective `18→15`, cleared the three collection slots, and reduced the board from 63 to 60 objects. There was no viewport overflow or uncaught exception.

After disabling Chrome's HTTP cache and network, a fresh navigation remained controlled by `match-out-v16`. The Bunny, carrot, corn, broccoli, and egg SVGs all rendered offline.

## Remaining gaps

- The pile still differs in object positions, overlaps, scale variation, and density; the source uses 3D models and soft contact shadows while the local pieces use SVG.
- Filler counts are estimates, and only one Level 2 triple is replayed in this pass. Full Level 2 completion, other layouts, exact score/star rules, boosters, failure/retry, and campaign progression are not established by the available source frame.
- The third-party recording's audio is mixed with music and possible recording/video sound design; clean source game stems are unavailable, so local synthesized cues remain unverified.
- Chrome touch emulation was used; no physical Android device was tested.

**Fidelity remains not passed at 80–90%.**
