# Nut Sort GO! — Pass 05: Level 4 board and clear sequence

## Decision

**Not passed** for the requested 80–90% whole-game fidelity. This pass improves the Level 4 opening and clear presentation and replays its 13 source-observed moves, but the source's 3D hardware, burst art, win screen, other levels, and source-separated audio still differ or lack evidence.

The 392×854 opening frame's unscaled, full-frame RGB MAE improves from **18.2226** in Pass 04 to **12.2590** in Pass 05. This is an image-error diagnostic, not a similarity percentage. Across the six matched source states, full-frame MAE is 12.2590, 26.0991, 26.9339, 27.8409, 41.9584, and 40.4744. The high win-screen values expose the remaining art/layout gap.

## Reference material

- [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.nutsort) and [Apple App Store listing](https://apps.apple.com/us/app/nut-sort-go/id6754952717) describe moving nuts between bolts, sorting colors, collecting screws, and decorating rooms.
- [HURELAX publisher site](https://www.hurelax.com/).
- [IOSTouchplayHD gameplay video](https://www.youtube.com/watch?v=IMDGCcRem4s), a third-party capture rather than a developer recording. This pass uses a 392×854, 30 fps proxy whose SHA-256 is `31b8e31b5959a0096927fd99e47e4c1c61464f28909e470625652c67ef826fb0`.

The six selected source PNGs are saved under [source-frames](source-frames/), with their requested times, PTS values, hashes, source URL, and proxy hash in [manifest.json](source-frames/manifest.json). The local/source contact sheet is [level4-checkpoints-source-vs-local.png](level4-checkpoints-source-vs-local.png). It is a compact visual index; MAE uses the original, unscaled 392×854 images.

## Source-to-local checkpoints

| Source time | PTS / 29,909 | Observed source state | Local replay state | Full-frame RGB MAE |
| ---: | ---: | --- | --- | ---: |
| 46.3 s | 1,384,000 | Level 4 opening; four colors, six bolts, two empty bolts, score 0 | Same opening layout and score | 12.2590 |
| 52.0 s | 1,555,000 | First sorted tube; run counter 4 | Move 6; run counter 4 | 26.0991 |
| 54.1 s | 1,618,000 | Second sorted tube; run counter 8 | Move 9; run counter 8 | 26.9339 |
| 57.1 s | 1,707,000 | Clear burst with `EXCELLENT`; run counter 16 | Move 13; clear banner and counter 16 | 27.8409 |
| 58.1 s | 1,737,000 | Result shows wallet 12 and `x16` | Result shows wallet 12 and `x16` | 41.9584 |
| 60.0 s | 1,794,000 | Wallet is 28; `x16` reward cue is gone | Wallet is 28; reward cue settles | 40.4744 |

[frame-comparison.json](frame-comparison.json) stores every source/local screenshot hash, native dimensions, PTS, and the reproducible MAE values. [opening-pixel-comparison.json](opening-pixel-comparison.json) also keeps the previous-pass opening comparison.

## Changes

- Repositioned the Level 4 bolt field and adjusted the HUD spacing and multicolor progress badge to better match the recorded opening.
- Refined the bolt shaft material, nut spacing, booster icons, and disabled-control appearance.
- Replaced the green angled `WELL DONE` clear graphic with a blue `EXCELLENT` banner and source-timed radial light/particle feedback.
- Showed Level 4's current-run screw count separately from the saved wallet, and removed the extra `Color sorted!` toast when the last sort wins the level.
- Bumped the service worker cache from `nut-sort-go-v13` to `nut-sort-go-v17`.

The opening still reveals major art differences: the source has rounded, shaded 3D nuts and bolts with metallic highlights; the local scene uses flatter CSS geometry and gradients. The local HUD and boosters remain simplified. The source's animated cyan result plaque and illustrated reward/win art are also different from the local result panel. The whole-game similarity cannot be inferred from this Level 4 sample.

## Mobile touch, timing, offline, and audio evidence

[level4-touch-replay.json](level4-touch-replay.json) records a Chrome 158 mobile-emulation touch run at 392×854 CSS pixels, DPR 1. It performs 13 source/destination selections through CDP touch events and reaches the recorded counters: 4 after move 6, 8 after move 9, 12 after move 12, and 16 after the final clear. The source clear frame is 10.8 seconds after the opening; local clear feedback appears at 10.841 seconds. The source result transition is sampled at 11.8 seconds after opening; local result visibility is recorded at 11.893 seconds and the reward settles at 13.794 seconds, about 0.094 seconds after the 13.7-second source checkpoint. There are zero JavaScript/runtime errors. This is desktop Chrome mobile emulation, not a physical Android test.

[service-worker-replay.json](service-worker-replay.json) verifies that `nut-sort-go-v17` controls the page and that a 390×844 mobile-emulated offline reload loads the page, CSS, and game script. The resulting screenshot is [level4-offline-reload-390x844.png](level4-offline-reload-390x844.png).

The touch replay also captures the local Web Audio output in [level4-local-audio-capture-392x854.webm](level4-local-audio-capture-392x854.webm). The source video audio is a mixed AAC recording (Pass 04 records hash `c59314a82d07754b8d24438eae520eb1b82cf1e74c2796766a3e91d13fd16b77`); its cues cannot be separated reliably into music and nut/clear/result effects. This pass verifies that local audio plays during the clear sequence; it does **not** claim an original-audio match.

## Remaining gaps

- Only one Level 4 sequence has comparable source-frame and touch evidence; other puzzle seeds, level progression, room decoration, boosters, and failure/retry flows are not validated here.
- 3D nut/bolt models, exact material highlights and shadows, the animated result illustration, and particle choreography remain visibly different.
- The source soundtrack/effects stems are unavailable, and physical Android Chrome behavior is untested.

## Reproduction

Run from the review worktree root:

1. `node nut-sort-go/research/mobile-review-2026-12-04/pass-05/replay.mjs` starts its own local server and Chrome instance, replays the 13 touch moves, writes the 392×854 screenshots, and records local audio.
2. `node nut-sort-go/research/mobile-review-2026-12-04/pass-05/service-worker-replay.mjs` launches a fresh profile and verifies the offline reload.
3. `python3 nut-sort-go/research/mobile-review-2026-12-04/pass-05/compare_frames.py` rebuilds source/local hashes, full-frame MAE, the frame manifest, and the comparison sheet (requires Pillow and NumPy).
4. Source-frame PNGs can be re-extracted with `swift nut-sort-go/research/mobile-review-2026-12-04/pass-05/extract-source-frames.swift /private/tmp/nut-sort-youtube-IMDGCcRem4s-392x854.mp4 nut-sort-go/research/mobile-review-2026-12-04/pass-05/source-frames`.
