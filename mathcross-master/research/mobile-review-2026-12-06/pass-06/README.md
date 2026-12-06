# Mobile review Pass 06 — source version boundary and touch replay

**Global fidelity verdict: NOT PASSED.** The newly surfaced reference is the same third-party YouTube video already used in Pass04/05. It confirms one observed Level 5 board and a touch placement, but it does not identify the current official app build or resolve the visual version mismatch.

## Source identity and frame evidence

- Third-party video: [IOSTouchplayHD — MathCross Master! (by Nebula Studio) IOS Gameplay Video (HD)](https://www.youtube.com/watch?v=ytm2llCmpsk). The title, uploader, and 2025-12-21 publication date are the metadata associated with the YouTube result. This is not an official studio capture.
- The video ID `ytm2llCmpsk` matches Pass04 and Pass05; this is a rediscovery of the same source, not a second independent recording.
- Pass04's source audit identifies the downloaded video-only stream as 294×640, 29.97 fps, time base 11988, frame duration 400 ticks, format 134, video SHA-256 `58959f17cc5bd91d5fe2797f7b7889eda4654759f20c0a6e5294176a123f976d`.
- Selected stable opening frame: PTS 88.521855 s. The exact PNG is included as [source-level5-88-5-294x640.png](source-level5-88-5-294x640.png), SHA-256 `971a8e914198a424c143b78b67d8192fd226e49277b8805fa79c6a6df05c1d07`. Pass04 inspected 91 consecutive frames from 87.521855 to 90.527 s; the initial board and nine-tile bank are stable from 88.521855 through 89.489 s. See [Pass04's frame audit](../../2026-12-03/pass-04/REVIEW.md).

## Version conclusion

The official [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.crossmath) reports an update on Aug 19, 2026. Its current description lists row/column arithmetic, dragging numbers, operation precedence, multiple difficulties, daily quests, collections, hints/notes, and endless play. Pass05's visual inspection of the store screenshot gallery recorded a pale-blue/white theme with hearts, timer/pause, and a green tile tray. The selected 2025 YouTube frame instead shows a wood-grain board and HUD.

This is a material visual mismatch. The video and current store listing do not expose a shared build/version identifier, so the exact app revision boundary remains unknown. Do not present the old wood-grain frame as the current official UI. Use it only as a legacy gameplay clue for the recorded Level 5 / Easy seed, the visible nine-number bank, and the observed placement of `19` in the lower-right blank. Do not infer the current art direction or unrecorded modes from it.

[comparison-source-vs-local-294x640.png](comparison-source-vs-local-294x640.png) places the source frame and the local Chrome capture side by side at native 294×640 pixels. The separate [pixel difference](difference-source-local-294x640.png) is unregistered and unscaled. Its full-frame RGB mean absolute error is 18.1517/255 ([metrics](comparison-metrics.json)); this is a pixel-difference diagnostic, not a similarity percentage or proof of current-version fidelity.

## Mobile touch replay

[replay-294x640.mjs](replay-294x640.mjs) and [replay-294x640.json](replay-294x640.json) record a fresh replay against the current local web build. It used isolated headless Chrome CDP port 19259, a 294×640 CSS-pixel viewport at DPR 1, and emulated touch input. The app launched from its service-worker cache while network emulation was offline.

The source-observed Easy Level 5 opened with nine tiles. One emulated touch drag moved tile `19` to `bottomRight`; the cell then contained `19` and the tray held eight tiles. There were zero runtime exceptions. This confirms one current-local touch path against the older recorded puzzle state; it does not verify a physical handset or the full game.

- Opening capture: [level-5-opening-294x640.png](level-5-opening-294x640.png), SHA-256 `0e967d6d860ffc98f0fa0a6c28f9faa0dbe4f0bebbad9a9ae6838e10c4a12187`.
- After-touch capture: [level-5-after-bottom-right-19-294x640.png](level-5-after-bottom-right-19-294x640.png), SHA-256 `7be85477af408477ec222c37396ced575842e56bd1223942ab30e983754aade7`.

## Limits and disposition

No production game files changed in this pass: the available footage is not enough to establish that its wood-grain art is current, and it supplies no current-version screenshot or build identifier. The selected reference stream is video-only; the uploader's mixed audio does not isolate game music/effects, so this pass makes no audio match claim. One level and one touch move do not support the requested whole-game 80–90% fidelity target. Keep MathCross Master **NOT PASSED**.

The checksums for this pass's files are in [SHA256SUMS](SHA256SUMS).
