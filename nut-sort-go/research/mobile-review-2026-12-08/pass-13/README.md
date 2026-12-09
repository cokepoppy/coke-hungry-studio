# Nut Sort GO! Level 4 fidelity review — Pass 13 (2026-12-08)

## Decision

**NOT PASSED for the requested 80%–90% whole-game fidelity. Do not publish or deploy this build.** This pass adjusts the color-stack completion aura and clear burst, then records frame-timed captures and mobile-emulated routes. It does not provide a controlled before/after image baseline for those CSS changes, and the remaining visual, game-catalog, and audio gaps are substantial.

## Sources and method

- Product references: [Google Play](https://play.google.com/store/apps/details?id=com.nebula.nutsort), [App Store](https://apps.apple.com/us/app/nut-sort-go/id6754952717), and [HURELAX](https://www.hurelax.com/).
- Gameplay footage: [YouTube recording](https://www.youtube.com/watch?v=IMDGCcRem4s). The compared frames were decoded from the review proxy at source times 46.3, 52.0, 54.1, 57.1, 58.1 and 60.0 seconds. Source PTS, SHA-256 and proxy identity are retained in [the Pass 12 source manifest](../pass-12/source-manifest.json); the source media itself is not committed.
- `comparison.png` places each source frame beside its local capture. `comparison.json` records the native-size 392×854 RGB diagnostics and source/local hashes. No scaling, registration, or color correction was applied. RGB MAE is a pixel-error measure, **not** a fidelity percentage.
- The route replay uses Chrome 158 desktop with mobile metrics and CDP touch events. The video has no touch overlay, so the 16 individual gestures are inferred from visible source checkpoints.

## Pass 13 changes

- Completed stacks now get color-tinted green/yellow halos, a pulsing aura and a stronger shaft glow; the game screen adds a cool edge glow and twinkling stars while a stack is complete.
- The clear burst uses a broad radial streak treatment with brighter particles to better match the visible source clear frame.
- Service Worker cache advances to `nut-sort-go-v40` so the CSS is refreshed on install and offline reload.

The comparison does not include a pre-change capture made from the same renderer at the same source phases, so the listed MAE values describe this build's remaining difference; they do not prove a numeric gain from Pass 12.

## Same-size source comparison

Raw RGB mean absolute error, scale 0–255; lower is closer. Board, HUD and full-frame regions are listed in that order.

| Source checkpoint | Board MAE | HUD MAE | Full-frame MAE |
|---|---:|---:|---:|
| Opening, 46.3 s | 51.3981 | 10.3224 | 15.9854 |
| Red stack complete, 52.0 s | 25.0516 | 14.7914 | 13.0468 |
| Green/cyan stacks, 54.1 s | 33.5871 | 14.4892 | 14.9719 |
| Clear, 57.1 s | 40.4908 | 18.4720 | 25.6748 |
| Result / wallet 12, 58.1 s | 22.4469 | 29.5678 | 24.1695 |
| Settled / wallet 28, 60.0 s | 19.7851 | 30.9794 | 24.0004 |

These diagnostics show material differences in the playfield and result UI. The local clear frame contains a more pronounced radial burst than the source. Result typography and illustration remain visibly different. Inspect [the paired comparison](comparison.png) and [raw measurements](comparison.json).

## Source-timed play and capture evidence

A 16-transfer Level 4 route reaches stack counts `[4,4,0,0,4,4]`, shows progress `16`, displays wallet `12` with reward `x16`, then settles at wallet `28`.

| Source target (relative to 46.3 s opening) | Local event/capture | Evidence |
|---|---:|---|
| Clear at 10.800 s | Clear event at 10.781 s; screenshot request at 10.832 s (+32 ms) | The captured frame shows the `EXCELLENT` banner. [Replay](pass13-clear-replay.json), [capture](pass13-level4-clear-banner-local-392x854.png) |
| Result at 11.800 s | Result event at 11.779 s; wallet/reward capture at 11.903 s (+102.8 ms) | Wallet 12, reward x16. [Capture](pass13-level4-result-wallet12-local-392x854.png) |
| Settled at 13.700 s | Reward settles at 13.331 s; screenshot request at 13.701 s (+1.1 ms) | Wallet 28. [Capture timing](pass13-phase-captures.json), [capture](pass13-level4-settled-wallet28-local-392x854.png) |

Individual route transfers are documented in [pass13-touch-replay.json](pass13-touch-replay.json). The animation-frame set covers the clear burst from 10.635 to 12.902 seconds; [pass13-animation-frames.json](pass13-animation-frames.json) retains frame timing. The result and settled capture request times are recorded separately from screenshot response/encoding latency.

## Mobile and offline evidence

- At 360×640 with Chrome touch emulation, all 16 transfers complete without horizontal overflow, the wallet/reward sequence reaches 12/x16 then 28, and there are no app runtime or browser-context errors. See [online route JSON](pass13-level4-360x640-online.json) and [screenshot](pass13-level4-360x640-online.png).
- At 390×844, a fresh offline reload is controlled by `sw.js` cache `nut-sort-go-v40`; CSS, game code and required sprites load, all 16 transfers complete, and there are no app runtime errors. See [offline route JSON](pass13-level4-390x844-offline.json) and [screenshot](pass13-level4-390x844-offline.png).
- The offline browser log separately records a `localStorage` `SecurityError` from `chrome-error://chromewebdata/` while probing an error document. The game page itself completes its route; this browser-context exception is retained rather than omitted.
- These checks run in desktop Chrome emulating mobile dimensions and touch, not on a physical Android handset.

## Audio and remaining gaps

The available YouTube soundtrack is a mixed recording, not isolated game audio. This pass does not copy source music or effects. [The WebM capture](pass13-level4-local-audio-capture-392x854.webm) contains only this build's synthesized Web Audio; its presence is evidence of local audio output, not a source match.

The result art and typography, bolt/nut rendering, exact clear-effect particles and timing, source level/room catalogs, and later progression remain unverified or visibly different. Physical Android play and clean isolated source audio are unavailable. **No 80%–90% score is claimed; do not deploy.**

## Reproduce

From the repository root:

```sh
node nut-sort-go/research/mobile-review-2026-12-08/pass-13/replay.mjs
python3 nut-sort-go/research/mobile-review-2026-12-08/pass-13/compare.py
```

Route-check artifacts and SHA-256 values are stored with this report.
