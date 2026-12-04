# Block Journey pass 07 — Level 3 source boundary

**Result: not passed for the 80–90% whole-game target.** This pass adds fresh source-frame and mobile-touch evidence. It makes no gameplay code change: the recording stops showing Level 3 before a third hand, objective clear, or result appears, so a new sequence or trigger cannot be reproduced from this source without guessing.

## Sources and sampled end state

- First-party mode/product reference: [HungryStudio Google Play listing](https://play.google.com/store/apps/details?id=com.hungrystudio.block.puzzle.fun.brain.free).
- Detailed gameplay source: [historical Block Journey recording](https://www.youtube.com/watch?v=H10hwYY9xy0). It is third-party footage; the prior pass records the Settings screen as version 1.1.1.12. The local source MP4 SHA-256 matches the prior ledger: `b5438280f1fbb9400510ecbcc8c56b459527cb4e4fc30ba40af57f4c9e9bbc45`.
- `source-frames/` retains unscaled 720×1280 PNGs; `source-scan.json` records exact requested time, decoded time, PTS at timescale 38050, PNG SHA-256, and the tail probe. `extract_source_frames.swift` uses AVFoundation with zero time tolerance.

| Requested time | Decoded time / PTS | Observed frame | PNG SHA-256 |
|---:|---|---|---|
| 112.5 s | 112.4749277 s / 4279671 | Last stable Level 3 state: second hand, hearts/leaves 28/27 | `0554a5b8dd0886bab4294d66541cc8be8fbe649e6a8e48a19c19011c3f0a0845` |
| 112.8 s | 112.7963995 s / 4291903 | Black transition | `b69d35e8632279e638982810759bef403edf58c780848b0bda160952af8cefd1` |
| 113.0 s | 112.9973193 s / 4299548 | Black transition | `8fc4a421b20c6d1c6243b118d53053a095e9097ce4a2cff8163d0584a9765bc9` |
| 113.2 s | 113.1982392 s / 4307193 | “Heart of Light” chapter illustration, no Level 3 result shown | `15066fd5aa2e76bd3448f7dd1f4d8267bd7efdf00acca7c902ebd5bd3f547481` |
| 115.0 s | 114.9663338 s / 4374469 | Chapter animation and progress ring | `a2344133cc10a68b80e2cfafa9b57e3d7eceee62d67eb456551c7d4f3cd01511` |
| 120.0 s | 119.9893298 s / 4565594 | Block Journey / Classic mode selector | `3d8aa9e36bee5479ff8865a6eb9919a8d7bef313f7d538ff271dffd3bca618b6` |
| 122.28 s | 122.2798160 s / 4652747 | Last distinct decoded image is black | `094df94d761bd8e2df8e56f30458eb4a1921d0aba6b517e988bd4feff367b518` |

Requests from 125 through 240 seconds all decode to that same last black frame/hash. AVAsset reports 244.64 seconds overall, but this longer duration does not provide later gameplay frames. The frame strip is [source-timeline-contact.png](source-timeline-contact.png).

The footage therefore does **not** establish a Level 3 result or the third hand. It also does not show whether the jump from the board to the chapter scene came from level completion, a manual navigation, or an edit. The local generator remains unchanged after the one source-confirmed second hand; no random later hand was inferred.

## Same-size source/local replay

- Repeated the pass-06 Level 3 path with actual CDP touch drags at Chrome 158.0.8127.108, Android 14 / Pixel 8 UA, 390×844 CSS px, DPR 1. This is macOS Chromium touch emulation, not a physical Android phone.
- The local replay placed the blue 2×3, marked blue four-line, and red vertical pair in the recorded positions. Final state: 16 occupied/marker cells, goals 28/27, and the source-observed second hand (yellow diagonal pair, leaf-marked blue L, red vertical four). State and all pointer coordinates are in `pass07-touch-replay.json`; browser runtime errors: none.
- `source-local-comparison.py` makes a source canvas at 390×844 by scaling the 720×1280 frame to 390 px width and padding only below it. Both review images are 390×844: [`source-level3-after-hand-390x844.png`](source-level3-after-hand-390x844.png) and [`pass07-level3-after-opening-hand-390x844.png`](pass07-level3-after-opening-hand-390x844.png). The source board predicts `(37.375,183.625)`, size `315.25`; local measures `(37.047,183.406)`, size `315.891`. Bounds differ by under 0.7 px. The canvas is a geometric comparison aid, not a whole-screen similarity score.

## Audio and remaining limits

- The historical capture mixes game audio and recording audio; no isolated Journey music/effect stems or reliable sound-event attribution are available. This pass does not alter or claim a sound match.
- The third hand, Level 3 collection/clear progression, result/next-level trigger, later random sequence, current-store build equivalence, physical Android behavior, and source-matched audio remain unknown. Hub/scene art and several animation details are still approximations.

**Whole-game fidelity remains not passed at 80–90%.**
