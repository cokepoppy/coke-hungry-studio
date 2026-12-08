# Nut Sort GO! — Level 4 replay and visual audit (Pass 11)

## Decision

**Not passed; not ready to publish or deploy to the VPS.** The Level 4 board and 16-move solve now follow the observed source board and reward progression. The matched-frame comparison still shows visible art, animation, and result-screen differences, so this pass does not claim the requested 80%–90% fidelity.

## References and method

- Official product references: [Google Play](https://play.google.com/store/apps/details?id=com.nebula.nutsort), [App Store](https://apps.apple.com/us/app/nut-sort-go/id6754952717), and [HURELAX](https://www.hurelax.com/). These establish the sort/reward/room loop; they do not document Level 4's seed or detailed scoring timing.
- Gameplay comparison: [third-party YouTube recording](https://www.youtube.com/watch?v=IMDGCcRem4s), reviewed at 392×854 from the 46.3 s opening through the result and settled-wallet frames. Native source frames and checksums remain under `research/mobile-review-2026-12-04/pass-05/source-frames/`.
- `replay.mjs` uses Chrome's 392×854 mobile viewport, touch emulation, and `Input.dispatchTouchEvent` to replay the route from a clean Level 4 save. There is no visible touch overlay in the source recording, so individual gesture times are inferred from board transitions.
- `compare.py` compares source and local screenshots at native dimensions and records raw RGB MAE for the board, HUD, and full frame. These are pixel-error diagnostics, **not** perceptual-similarity percentages.

## Reconstructed Level 4 route

Bolts are numbered row-major, starting at 0. Each pair is `[from, to]`:

```text
[3,4], [3,4], [0,5], [0,5], [0,5], [0,4],
[1,0], [1,0], [1,4], [1,0],
[2,1], [2,1], [3,1], [3,0], [2,1], [2,5]
```

This sequence completes red, then green/cyan, then the final yellow stack. The latest touch replay reached counts `[4,4,0,0,4,4]`, progress `16`, clear state, and a result with wallet `12` and reward `x16`; the wallet settled at `28`. It recorded 16 move checkpoints and no browser errors. A brief progress-display delay was added so the 54.1 s frame shows `8`, matching the video while the cyan completion glow is visible; the final clear flushes the counter to `16`.

## Evidence and remaining differences

`pass11-touch-replay.json` contains the touch trace, checkpoint states, screenshot capture times, result values, and synthesized-audio capture metadata. In the latest replay, the source-aligned capture calls landed at 6.125 s, 8.433 s, and 11.548 s after the 46.3 s opening anchor, versus source targets 5.7 s, 7.8 s, and 10.8 s. Board states match the reconstructed route, but the local animation cadence is still late by roughly 0.4–0.75 s. The timing drift is retained here rather than represented as a precise animation match.

| Source checkpoint | Board RGB MAE | HUD RGB MAE | Full-frame RGB MAE |
|---|---:|---:|---:|
| Opening, 46.3 s | 20.1640 | 10.3245 | 9.5747 |
| Red complete, 52.0 s | 23.6039 | 14.9189 | 16.7237 |
| Green/cyan, 54.1 s | 31.0518 | 14.7514 | 18.6258 |
| Clear, 57.1 s | 41.1499 | 15.5561 | 22.9405 |
| Result, 58.1 s | 22.7281 | 29.5678 | 24.4632 |
| Settled wallet, 60.0 s | 19.7851 | 30.9794 | 24.0004 |

The largest visible gaps are the missing source-like blue side glow and bright burst around completed stacks, the clear screen's white/cyan starburst and banner treatment, and the result screen's central logo, token art, home button, and typography. The local game preserves the observed board and reward logic but still uses approximated nut/bolt rendering and result artwork. The source audio is a mixed video soundtrack; no clean music stem or isolated effect recordings were available, so exact audio matching cannot be assessed. Audio captured from this build is only evidence of its synthesized cues.

This is desktop Chrome mobile emulation, not a physical Android Chrome touch test. Do not mark Nut Sort GO! as meeting the 80%–90% release gate based on this pass.

The separate offline check confirms cache v36 reloads the app at 390×844 with the CSS, game script, bolt hardware, bolt tip, progress token, and all four nut sprites available while Chrome is offline. Its result and screenshot are `service-worker-replay.json` and `pass11-offline-reload-390x844.png`.

## Reproduce

From the repository root:

```sh
node nut-sort-go/research/mobile-review-2026-12-08/pass-11/replay.mjs
python3 nut-sort-go/research/mobile-review-2026-12-08/pass-11/compare.py
```

The native-size screenshots, comparison image/metrics, source-aligned replay JSON, and local audio capture are stored in this directory. `SHA256SUMS` records the evidence-file hashes.
