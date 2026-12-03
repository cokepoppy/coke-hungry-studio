# GOGO! Blast visual pass 05 — Level 1 result background

This pass fixes the largest immediately visible mismatch in the sampled opening: the source's Level 1 victory frame has a flat pale-blue backdrop, but the local victory style was drawing radial rays on every level. Radial rays now appear only on the Level 3 completion card, which is the later victory state visible in the source. The Level 3 check below exercises the completion styling hook; it does not replay Level 3 gameplay.

## References

- First-party mechanics reference: [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.arrows&hl=en) and [Apple App Store listing](https://apps.apple.com/us/app/gogo-blast/id6776522053). The listings describe directional arrows, blocked paths, clearing in sequence, and no time pressure. They do not give frame timing or exact result-screen artwork.
- Frame reference: [GOGO! Blast Gameplay | Line Up & Clear Arrows Effectively](https://www.youtube.com/watch?v=FstZjKyfxXM), a third-party recording by Empty Fellow, not an official studio upload. Video SHA-256: `04c7bf4294adb7f062194dfeed8e3479598693db728c9fc513946217bee719c7`. It reports 290×640, approximately 30 fps, and a 15360 time scale. Frame offsets, PTS, visible state, and file hashes are in [source-frame-manifest.json](source-frame-manifest.json). The source images/video are intentionally not committed; this machine's extracted PNGs are in `/private/tmp/gogo-pass05-source/first40`.

## Change

`completeLevel()` now adds `result-level-three` only when Level 3 completes; closing a modal clears that class. The default result card stays flat. This follows the source's 4.000 s Level 1 result frame, which has no radial rays, while preserving the radial treatment for the Level 3 result shown at 27.000 s. The latter comparison still shows a style gap: the local treatment uses regular conic rays, while the source has softer, irregular geometric shapes and a different animated confetti phase.

## Touch replay and frame comparison

The replay launched the local app in Chrome 158 with Android Pixel 8 user-agent/mobile viewport emulation at 290×640 CSS px, DPR 1. It cleared site storage, bypassed the service worker/cache, tapped Play, then sent actual CDP touch events to the three Level 1 arrows in the source-observed right, center, left order. The pointer trace records touch start/end coordinates and timestamps relative to the replay start. Browser runtime/console errors: zero. This is an emulated viewport, not a physical Android Chrome session.

| Source time | Local capture time | Local state | RGB MAE | Pixels within 16 max-channel levels | Local capture |
|---:|---:|---|---:|---:|---|
| 0.000 s | Level opened | 0%, 3 arrows | 5.3059 | 97.09% | [level1-start-290x640.png](level1-start-290x640.png) |
| 1.000 s | 1.014 s | 33%, right arrow exited | 5.0621 | 97.21% | [level1-01s-290x640.png](level1-01s-290x640.png) |
| 2.000 s | 2.050 s | 67%, `Combo 2` | 5.0465 | 97.30% | [level1-02s-290x640.png](level1-02s-290x640.png) |
| 3.000 s | 3.049 s | 100%, `Combo 3`, empty board | 4.7557 | 97.40% | [level1-03s-290x640.png](level1-03s-290x640.png) |
| 4.000 s | 4.048 s | `Well done!`, Level 2 / Normal result card | 6.1421 | 95.92% | [level1-04s-290x640.png](level1-04s-290x640.png) |

The 4.000 s source PNG SHA-256 is `7c7fe1cb6f3453a376ab41b14a1cdcd8e10f8a0c8befc28776277637f41269cc`; the corresponding local PNG is `3f3b40a27093cec3bfae2a6a76490f74a6c66ca1a6d298e3ea160901cfad4c5d`. The local Level 1 result is now flat like the source. Confetti placement, tiny text/button details, and animation phase still differ.

The 27.000 s contextual source frame is SHA-256 `63c9191152f61ee7709c09f491f0d445df02e1ffc7e09682ec9dc3620f8d9d38`. A test-only hook opened the Level 3 completion path to confirm rays remain scoped there; it did not clear that level. Its same-size style probe has RGB MAE 6.6959 and 95.16% of pixels within 16 max-channel levels. This whole-screen statistic is dominated by the similar pale background and is not a fidelity score; the source has irregular geometric shapes and the local has regular rays.

Pixel metrics compare unscaled 290×640 RGB images at exact source timestamps with no image registration. The video is compressed and animated particles move between frames, so per-frame error also reflects capture and animation timing. These percentages describe only the named stills; they do not represent the full game.

## Reproduction

Run the touch replay and regenerate the local screenshots and trace:

```sh
node gogo-blast/research/mobile-review-2026-12-03/pass-05/level1-touch-replay.mjs
```

With the extracted source PNGs present, regenerate the per-frame comparison:

```sh
python3 gogo-blast/research/mobile-review-2026-12-03/pass-05/compare-level1-frames.py \
  /private/tmp/gogo-pass05-source/first40 \
  --context-frame /private/tmp/gogo-pass05-source/first40/frame-27-27.000s.png \
  > gogo-blast/research/mobile-review-2026-12-03/pass-05/pixel-comparison.json
```

The scripts need Chrome at `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome` and Python Pillow/numpy for image comparison. The comparison script expects source frames named `frame-00-0.000s.png` through `frame-04-4.000s.png`; `source-frame-manifest.json` lists the expected SHA-256 values. Local screenshot and trace hashes are recorded in [SHA256SUMS](SHA256SUMS).

## Remaining gaps

- The official store text verifies the broad directional-clear mechanic, not the exact collision model or full catalog.
- Source music and effects are mixed into the third-party recording; no isolated original audio was found or acoustically matched. The replay runs headless and does not validate audible output.
- Later campaign layouts, the animal-head arrow behavior reported by an App Store reviewer, and physical Android touch behavior are not verified here.
- Level 3 result effects remain an approximation; the style probe is not a replay or validation of the Level 3 gameplay/transition animation.
- This is a focused opening/result-screen pass. It does not support an 80–90% whole-game fidelity claim. The game remains **Not passed** on the requested whole-title target.
