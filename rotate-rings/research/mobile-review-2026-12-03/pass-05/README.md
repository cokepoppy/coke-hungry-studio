# Rotate Rings — source-calibrated Levels 9–12

## Reference and discrepancy list

The source is [IOSTouchplayHD's Rotate Rings recording](https://www.youtube.com/watch?v=tJ0kVDFUmQU), a third-party capture, not an official studio upload. The source MP4 is 588×1280 at 60 fps and SHA-256 `41a79e76cda16a56d5d2769e6802c125de112719aae725408c82ac7c5a8e2dd8`. Its video/audio files and extracted source frames stay outside Git. The source frames used below were decoded with the AVFoundation zero-tolerance extractor; times, PTS and PNG hashes are in [`frame-comparison.json`](frame-comparison.json).

The current [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.rotaterings) describes drag rotation, gap alignment and layer-by-layer release. Its feature list includes D/S rings, hints and no timer pressure. That text confirms the broad play loop, but does not expose collision code or exact board data. The App Store listing is linked in the [main reference notes](../../REFERENCE_NOTES.md).

At source checkpoints 156.25, 185, 210 and 240 seconds, the earlier web build did not match Levels 9–12: Level 9 used unsupported D/S/triangle pieces, while Levels 10–12 were variations of generic layouts. Their board footprints, piece counts, hooks, S loop, U lock, and metal-coupled rods were not grounded in those frames. The whole-campaign level catalog and actual 3D release solver remain unknown.

## Implemented

- Replaced Level 9 with the observed eight colored loops and two links, including the red bent hook and vertical green rod.
- Added source-positioned Level 10 (six loops plus two hooks), Level 11 (seven loops plus a red U lock), and Level 12 (six loops plus four coupled rods).
- Added a smaller molded-tube/fitting scale for these compact later boards and made each board's blocker order explicit so a player can continue releasing pieces.
- Kept the saved progress version and reject a saved in-level run if its piece IDs no longer match the newly calibrated board; the saved level stays selected and the redesigned board starts at score 0.
- Bumped the offline shell cache from v4 to v6 so mobile Chrome can retrieve the updated files after a service-worker refresh.

## Frame comparison

Chrome 158.0.8127.91 rendered each opening board at 392×853 CSS px / DPR 1.5, producing 588×1280 PNGs. Each local image is compared directly against the same-size source frame without crop, registration or color correction. [`frame-comparison.json`](frame-comparison.json) records source/local SHA-256 and region metrics.

| Level | Source time / PTS | Source pieces | Local pieces | Full-frame RGB MAE | Board-region RGB MAE |
|---|---|---:|---:|---:|---:|
| 9 | 156.25 s / 2,400,000 | 10 | 10 | 12.8104 | 18.4604 |
| 10 | 185 s / 2,841,600 | 8 | 8 | 12.3829 | 18.1265 |
| 11 | 210 s / 3,225,600 | 8 | 8 | 18.1044 | 27.7473 |
| 12 | 240 s / 3,686,400 | 10 | 10 | 15.9117 | 24.2614 |

The full-frame `max-channel Δ ≤ 16` fraction is 83.2–86.7%, mostly because the cream background aligns. Board-only values are 72.7–78.3%. Neither figure is a game similarity percentage. The remaining board error is visible in ring geometry, tube/fitting material, and some piece spacing.

## Mobile touch replay

[`touch-replay.mjs`](touch-replay.mjs) and [`touch-replay.json`](touch-replay.json) preserve the Chrome CDP touch replay and screen-state trace. At Level 10, a 30-move drag released the free red rail for 100 points. Touching the blue loop before removing its orange blocker left the score at 100 and displayed “Still held by the orange piece”. Releasing the orange hook then raised the score to 200 and removed it. The replay ended with six pieces remaining, no runtime errors, and no modal open. Local screenshots include the four opening boards, both post-release frames and the blocked attempt.

The same replay seeded the old generated Level 10's piece IDs and score 800 into local storage. On reload, migration kept the player's Level 10 position but reset the obsolete in-level score and restored all eight pieces. The check is saved as `progressMigration` in the JSON report and `local-level-10-progress-migration.png`.

The normal service worker was also checked with Chrome's HTTP cache disabled. CacheStorage contained only the current `rotate-rings-v6`; at 392×853 CSS px / DPR 1.5 and with network emulation offline, a fresh navigation loaded Level 1, both pieces, `styles.css` and `game.js` from the worker cache. [`service-worker-replay.json`](service-worker-replay.json) records the result, and [`local-offline-level-1.png`](local-offline-level-1.png) is the 588×1280 offline capture.

This is browser touch emulation, not a physical Android phone test. The source audio is the same mixed track containing music, effects and recording audio; no source cue could be isolated or matched. The board hierarchy here is an evidence-informed approximation because exact source collision data is not published. Levels 5–8 and later levels still use designed/procedural boards. Rotate Rings remains **not passed** at the requested 80–90% threshold.
