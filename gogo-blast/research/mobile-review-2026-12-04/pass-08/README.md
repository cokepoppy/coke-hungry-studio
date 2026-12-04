# GOGO! Blast Pass 08 — Level 3 first exit

Date: 2026-12-04  
Branch: `codex/gogo-blast`  
Baseline: `7e648b36f3b0258ed2c18a8fd554351ccd52c316` (Pass 07)

## What changed

Pass 08 corrects one source-visible Level 3 exit beat. In the available recording, the first clear at 18.000 seconds leaves a narrow blue trail reaching from the top edge down to the board while the first dark arrow route has left the board. The baseline had no blue trail at that point. The Level 3 first arrow now clears from the board and leaves a palette-blue trail for 760 ms.

This change is intentionally limited to the observable sample. The 16.000-second Level 3 opening, the 26.000-second empty board and the 27.000-second result card are unchanged; the before and after Chrome captures for those states are pixel-identical. The sampled still does not establish the original trail's full animation duration.

## Reference and frame ledger

- Official identity and gameplay summaries: [HURELAX / Nebula Studio](https://www.hurelax.com/), [Google Play](https://play.google.com/store/apps/details?gl=US&id=com.nebula.arrows), [Apple App Store](https://apps.apple.com/us/app/gogo-blast/id6776522053).
- Gameplay capture: [GOGO! Blast Gameplay | Line Up & Clear Arrows Effectively](https://www.youtube.com/watch?v=FstZjKyfxXM), Empty Fellow (third-party recording).
- Downloaded source SHA-256: `04c7bf4294adb7f062194dfeed8e3479598693db728c9fc513946217bee719c7`.
- Video track: 290×640, 29.999998 fps, PTS timescale 15360.
- First-exit source frame: 18.000 s, PTS 276480, SHA-256 `ace147f5385b4a492701d1f63b265350316eee058698d5dbf89c4944b19caa91`.
- Level 3 opening: 16.000 s, PTS 245760, SHA-256 `7d6fd79f7a9295c8d878437d66dc494e47d8ff234994cf71cd24b3fed625377d`.
- Empty board: 26.000 s, PTS 399360, SHA-256 `a52c7a0d75b9f3257f1d102c3173a1d770bd7ec6b67bf4b893ee5b088515c6df`.
- Victory: 27.000 s, PTS 414720, SHA-256 `63c9191152f61ee7709c09f491f0d445df02e1ffc7e09682ec9dc3620f8d9d38`.
- All 12 extracted source frame hashes and same-size screen metrics are in [pixel-comparison.json](pixel-comparison.json). Source/local/baseline/Pass 08 panels are in [source-local-comparison.png](source-local-comparison.png).
- Focused first-exit source/before/after crop: [level3-first-exit-source-local.png](level3-first-exit-source-local.png).

## Before and after evidence

The screenshot is taken about 310.4 ms after the first Level 3 touch-up in the after replay (pointer-up at Chrome `performance.now()` 7848.3 ms; screenshot snapshot at 8158.7 ms). The baseline sample was about 328.2 ms after touch-up. The source frame is a video timestamp, not a synchronized live capture.

| Comparison at 290×640 | Pass 07 baseline | Pass 08 | Change |
| --- | ---: | ---: | ---: |
| Source 18 s full-frame RGB MAE | 6.6319 | 6.1211 | lower by 0.5108 |
| Source 18 s pixels within 16 max-channel levels | 95.41% | 95.73% | +0.32 pp |
| Blue-trail ROI RGB MAE (x=78–92, y=95–239) | 23.1235 | 8.6523 | lower by 14.4712 |
| Trail blue-mask IoU | 0.0000 | 0.9771 | +0.9771 |
| Trail blue pixels | 0 | 393 (source 384) | local trail now matches sample |
| Opening 16 s full-frame RGB MAE | 6.2971 | 6.2971 | unchanged |
| Result 27 s full-frame RGB MAE | 6.6991 | 6.6991 | unchanged |

These are sampled-frame image comparisons. The trail mask is a color-thresholded region and the full-frame values are not a score for the whole game. The contact sheet also shows remaining HUD, board geometry, background and animation differences.

## Touch replay

The replay uses Chrome 158.0.8127.108 with Android 14 / Pixel 8 user-agent, mobile viewport emulation and CDP touch events. It is not a physical handset run. It taps Level 1 to completion, chooses a legal Level 2 sequence, enters Level 3, and clears Level 3 in source-observed order `a, b, c, f, h, i, e, d, g`. The replay reports Level 3 checkpoints 11%, 22%, 33%, 44%, 56%, 67%, 78%, 89%, 100%, then `Well done! / Level 4 / Normal / Back`, with 40 touch pointer events and no runtime errors.

Recorded traces and screenshots:

- [Before, 290×640](touch-replay-before-290x640.json)
- [After, 290×640](touch-replay-after-290x640.json)
- [After, 390×844](touch-replay-after-390x844.json)
- [First exit baseline screenshot](level3-first-exit-255ms-before-290x640.png)
- [First exit Pass 08 screenshot](level3-first-exit-255ms-after-290x640.png)

From the repository root, rerun the baseline and updated 290×640 captures, then the updated 390×844 capture:

```sh
node gogo-blast/research/mobile-review-2026-12-04/pass-08/level3-mobile-replay.mjs --before --size=290x640
node gogo-blast/research/mobile-review-2026-12-04/pass-08/level3-mobile-replay.mjs --size=290x640
node gogo-blast/research/mobile-review-2026-12-04/pass-08/level3-mobile-replay.mjs --size=390x844
```

The replay script launches `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`, serves the project locally, disables cache/service-worker use for the capture and records its input trace. The baseline source is read from commit `7e648b3`.

To re-extract the checked-in stills from a local copy of the source video with macOS AVFoundation:

```sh
python3 -m yt_dlp -f 134 -o /tmp/FstZjKyfxXM.mp4 \
  'https://www.youtube.com/watch?v=FstZjKyfxXM'
# Expected source MP4 SHA-256: 04c7bf4294adb7f062194dfeed8e3479598693db728c9fc513946217bee719c7
swift gogo-blast/research/mobile-review-2026-12-04/pass-08/extract-source-frames.swift \
  /tmp/FstZjKyfxXM.mp4 /tmp/gogo-blast-source-pass08 16 17 18 19 20 21 22 23 24 25 26 27
```

AVFoundation returned exact requested/actual PTS for the key frames: 245760, 276480, 399360, and 414720. Then run `python3 gogo-blast/research/mobile-review-2026-12-04/pass-08/compare-level3-evidence.py` from the repository root to recreate the metrics JSON and comparison sheet. From the pass folder, verify all evidence files with `shasum -a 256 -c SHA256SUMS`.

## Audio and scope limits

No audio code changed in Pass 08, and no acoustic comparison is claimed. The public listing/site and the referenced recording do not provide isolated original music or effects stems. This review did not produce a trustworthy isolated source mix or a captured local mix for direct loudness, timing or timbre comparison; the project's existing procedural audio remains an approximation.

The source frames establish sampled Level 3 visuals and an observed clearing order, not every level's puzzle data, the complete hint/block rules, all transition animation timing, home/settings fidelity, physical-phone touch feel, or the campaign's full progression. Level 3's sampled first-exit change is not evidence for 80–90% whole-game similarity.

## Decision

**NOT PASSED.** Pass 08 improves one evidenced Level 3 exit frame and the natural touch route still reaches its result state. The whole game remains short of a defensible 80–90% match; original audio, other screens, full animation timing and broad campaign coverage remain insufficiently verified.
