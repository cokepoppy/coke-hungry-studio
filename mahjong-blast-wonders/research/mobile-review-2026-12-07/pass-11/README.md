# Mahjong Blast — Pass 11 tile-face detail pass

**Result: small, evidence-backed improvement; game not passed.** The one-bamboo tile now uses a bird emblem and dot tiles use layered enamel-like rings with blue, green, and red accents. This addresses two visible differences in the archived Level 2 board. It does not reproduce the exact source deal or the complete game's art and flow.

## Reference and capture

- Gameplay reference: the third-party [IOSTouchplayHD recording](https://www.youtube.com/watch?v=81miCoAAznE), Level 2 at 39.000 s / PTS `1167000/29939`; the archived 294×640 frame is SHA-256 `b0a63cf3aa5acf3b229a24ed5537e936d11edcd6eeb63033b7f6ffc06f08ba63`.
- First-party pages checked in prior passes: [HURELAX](https://www.hurelax.com/) and the [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.mahjongtile). Store-gallery pixels were unavailable; no store-screenshot match is claimed.
- Local capture: Headless Chrome 158, 294×640 CSS px, DPR 1, one emulated touch point. This is not a physical Android handset capture.
- The source video has mixed music/effects audio and no available stems. This pass makes no audio comparison claim.

## Comparison

`comparison.json` compares the same source frame and Level 2 opening against Pass 10, with no crop registration, resize, or color correction. The board ROI is x=25–270, y=105–510. Its raw RGB MAE improved from 49.1879 to 47.9752 (2.47% reduction); the fraction of pixels within a maximum-channel delta of 16 moved from 21.04% to 21.13%. These are raw-image diagnostics, not perceptual similarity scores. Overall progress is small because the local deal, silhouette, and tile positions still differ substantially.

![Pass 11 local Level 2 opening](level-2-source-counter-opening-294x640.png)

## Touch and runtime check

The mobile touch replay completed three legal pairs with scores `30 → 70 → 120`, remaining tile counts `96 → 94 → 92 → 90`, and observed available-pair counts `2 → 3 → 3 → 2`, matching the source video's available-pair checkpoints. There were no JavaScript runtime exceptions. The service worker activated and cached v20, but this Headless Chrome page was not controlled after reload; offline reopening remains unverified.

Reproduce with:

```sh
node mahjong-blast-wonders/research/mobile-review-2026-12-07/pass-11/native-touch-replay.mjs
python3 mahjong-blast-wonders/research/mobile-review-2026-12-07/pass-11/compare_native.py
```

## Remaining gaps

- The source uses an irregular, overlapping pile; the local Level 2 opening remains a regular layout with different exact faces and ordering.
- Source tile bevel, lighting, fonts, animations, home/settings/daily/result screens, and full level progression are not matched in this pass.
- No physical Android/Chrome capture or cue-by-cue audio comparison; the source soundtrack cannot isolate original music and effects.
- Overall 80–90% fidelity is not demonstrated. Mahjong Blast remains **not passed**.
