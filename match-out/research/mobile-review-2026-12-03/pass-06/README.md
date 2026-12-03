# Match Out! mobile review — pass 06

**Result: not passed at the 80–90% whole-game target.** This pass source-calibrates the locked booster row's scale and vertical position, then repeats the same Level 2 comparison and mobile touch path.

## Reference and method

- Reference: the 294×640 IOSTouchplayHD frame requested at 26.000 s and decoded at 25.9853039412 s. Its SHA-256 is `6c29c2e9bba430f4e3f96c2363fb2309ecd79e98ad6b114fc0f4b982f856f04c`; the source image is retained in [pass-04](../pass-04/source-level-2-25.9853.png). The video and official store links are recorded in `review.json`.
- Local capture: Chrome 158 at 390×844 CSS px / DPR 1, resized to 294×640 with Pillow Lanczos. The comparison uses no crop, registration, or color correction. The source view therefore remains a single-frame comparison, not a whole-game similarity score.
- The four source padlocks occupy roughly 40×45 px after width-scaling to the local viewport and their row centers near y=760. The local Level 2 icons are now 45×45 px; the first measures x=44.25, y=737.58, and the local booster row remains centered around the same vertical anchor. Other level controls are unchanged.

## Pixel diagnostics

| Region | RGB MAE | Pixels within max-channel Δ16 |
|---|---:|---:|
| Full frame | 38.3528/255 | 45.04% |
| Header and goal | 9.4213/255 | 89.56% |
| Board and collection | 51.7621/255 | 26.29% |
| Boosters | 29.6326/255 | 46.50% |
| Bottom inset | 10.0323/255 | 91.12% |

Compared with pass 05, full-frame MAE fell from 38.8762 to 38.3528; booster-region MAE fell from 33.8314 to 29.6326. Board/collection MAE is unchanged at 51.7621, so this is a localized improvement. A separate vertical-stretch trial raised the full-frame error to 38.9415 and board/collection error to 52.6132; that layout change was discarded.

These are raw pixel-error diagnostics, not similarity percentages. The board remains the dominant mismatch: source 3D pieces have soft contact shadows and irregular overlaps while the local pieces are SVGs on a grid-based pile.

## Mobile touch and offline evidence

- CDP touch replay opens Level 2 with 63 pieces, Bunny goal 18, and a five-minute timer. Bunny goes `18→15`, the three collection slots clear, and the board count becomes `60` without viewport overflow or browser exceptions.
- Chrome's HTTP cache is disabled for the offline reload. The active `match-out-v19` service worker controls the page and serves the app plus Bunny, carrot, corn, broccoli, and egg SVGs; all images load.
- `review.json` records measured board/control bounds, source and screenshot hashes, cache entries, and touch outcomes. `compare_frames.py` generates the aligned frame and difference image.

## Remaining gaps

- The board/collection still has only 26.29% of pixels within Δ16. Exact object coordinates, overlap order, 3D model geometry/materials, lighting, and pile physics remain approximate.
- This pass replays one Level 2 triple only; complete level completion, score/star thresholds, boosters, failure/retry, and campaign progression remain unverified.
- The third-party video has mixed audio; original music and effect stems are unavailable for a direct sound comparison. No physical Android phone was tested.

**Fidelity remains not passed at 80–90%.**
