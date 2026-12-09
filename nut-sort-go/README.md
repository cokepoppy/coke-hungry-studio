# Nut Sort GO!

A mobile-first, installable web recreation of the core Nut Sort GO loop: move colored nuts between bolts, complete color stacks, earn screws, and restore a cozy room. The board supports touch, pointer, and mouse input.

## Run

Serve this directory as a static site, then open its URL in mobile Chrome. For example, from this directory run `python3 -m http.server 8000` and visit `http://<computer-lan-ip>:8000/` on the phone. The app uses ES modules, local storage, Web Audio, and a service worker.

## Included

- Seeded, solvable level generation with increasing colors, bolt counts, and puzzle length; sampled tutorial and Level 3 boards plus the six-bolt, four-color Level 4 opening are explicit.
- One-nut moves onto an empty bolt or a bolt topped by the same color; four matching nuts complete a stack.
- Tutorial, tap and drag controls, undo, hint, extra-bolt booster, restart, and progress persistence.
- Level-clear reward, screw wallet, and the observed one-hold, 12-screw room-restoration loop.
- CSS/SVG game UI and nut bodies, source-capture-derived metal bolt hardware for the Level 4 board, a detailed isometric room render for the fully restored room, animated sorting feedback, vibration, and original procedural Web Audio music/effects.

## References

- [Nut Sort GO! on Google Play](https://play.google.com/store/apps/details?id=com.nebula.nutsort)
- [HURELAX / Nebula Studio games](https://www.hurelax.com/)
- [Nut Sort GO! gameplay capture on YouTube](https://www.youtube.com/watch?v=IMDGCcRem4s) — third-party recording by IOSTouchplayHD, used for visual and interaction study.
- See [reference notes](research/REFERENCE_NOTES.md) for frame timestamps, evidence, hashes, audio analysis, and known limits.

## Fidelity limits

The source video exposes only a short tutorial, early levels, and one room loop. This recreation models the observed rules and progression shape with generated levels; it does not reproduce the original full level catalog, 3D assets, ads, purchases, or complete room catalog. The video audio is a mixed track, so the web music and effects are original synthesized cues with similar light, bright feedback rather than copied recordings.

## Release status

Pass 17 matches the Level 8 clear layout and orange `AWESOME` banner visible in the [Google Play gallery](https://play.google.com/store/apps/details?id=com.nebula.nutsort). Pass 18 replayed early routes but misread the Level 3 result reward; Pass 19 supersedes that interpretation using direct Level 1-2 and Level 3 frames from the [third-party gameplay video](https://www.youtube.com/watch?v=IMDGCcRem4s). Level 1-2 and Level 3 now finish at wallet 0 / x12, with their observed score progression and clear layouts. [Pass 20](research/mobile-review-2026-12-09/pass-20/README.md) tightens early clear timing and effects; five same-size image diagnostics improve from Pass 19 in three clear frames while the two result frames remain unchanged. [Pass 21](research/mobile-review-2026-12-09/pass-21/README.md) adds static video-frame layers for the two captured early result sequences and verifies their local Home/NEXT hit targets. [Pass 22](research/mobile-review-2026-12-09/pass-22/README.md) aligns the fresh Level 1-2 rule tip with its sampled timing, fixes the tutorial hand target edge case, and compares the opening/mid-play/clear frames. The image-distance values remain frame diagnostics rather than a whole-game score. Fresh routes cover 294×640 and 392×854 online, 390×844 offline, and Level 4/8 regressions on cache v57; Pass 22 advances the app cache to v58. Source-like 3D assets, the full level and room catalogs, original audio stems, and physical Android Chrome validation remain incomplete. Nut Sort GO! remains **below the 80%–90% release target and is not release-ready**. Do not deploy it or begin Rotate Rings until the source-backed release gate is passed. [Pass 23](research/mobile-review-2026-12-09/pass-23/README.md) supersedes Pass 22’s clear-phase timing: adjacent 30 fps frames show the clear at 18.1 s, the +4 score at 18.3 s, and the result at about 20.6 s. It fixes an asynchronous opening-capture race, matches the rule-tip typography to a 392×854 frame, and rechecks Level 1-2, Level 3, NEXT, the first 12-screw room hold, and 360×640 layout on cache v61. The source/local comparison still shows clear-effect and board-render gaps; no whole-game percentage is claimed. Audio stems and physical Android Chrome remain unverified, so Nut Sort is still not published and Rotate Rings remains queued.

[Pass 24](research/mobile-review-2026-12-09/pass-24/README.md) retimes the early green clear to the video, adds the brief screw-reward nut, reduces the 900–2100 ms clear-frame MAEs, and replays Level 1-2, Level 3, the first room build, and 360×640 layout on cache v80. The capture report preserves actual screencast offsets, and the image distances remain diagnostics, not a whole-game percentage. Full level/room catalogs, original audio stems, source 3D rendering, and physical Android Chrome validation remain incomplete. Nut Sort is **still below the 80%–90% release target and is not release-ready**; it has not been sent to the VPS. Rotate Rings remains queued.

**Status:** the 390×844 Chrome flow was replayed for room restoration and again with touch input for the tutorial board. Tap selection, tap transfer, and drag transfer all work. A visual pass added faceted nut shading and more reflective bolt details; screenshots, hashes, touch results, and frame-level comparison notes are under [mobile review](research/mobile-review-2026-12-02/). Earlier checks cover both observed tutorial boards, the 0→4→6→8→12 counter sequence, reward screen, and sampled Level 3 board. The bolt metal crop now follows a source gameplay frame on the Level 4 board, while colored nuts, the result illustration, intermediate room designs, and later original levels remain approximations or incomplete; source-separated original audio is unavailable. The game is still below the 80%–90% fidelity target; no acceptance score is claimed. See [reference notes](research/REFERENCE_NOTES.md) for source-frame times, capture details, and remaining gaps.

The 2026-12-03 Level 4 pass encodes its observed six-bolt/four-color board and score progression. A fresh 392×854 Chrome touch-emulation replay solved it and reached the observed final total of 28; matched screenshots and frame/audio observations are in [pass 03](research/mobile-review-2026-12-03/pass-03/README.md). The 58.1-second result display, source 3D hardware, remaining level catalog, and isolated source audio are still unmatched. Nut Sort GO remains below the 80%–90% gate.


The 2026-12-06 Level 4 hardware pass replaces the empty-bolt metal silhouette with source-capture-derived sprites and reduces the source opening’s bolt-field RGB MAE from 34.0914 to 27.5549 at 392×854. It preserves the 13-move touch solve and verifies the sprites are cached for offline reload. These are localized diagnostics only; the whole game remains below the 80%–90% gate. See [Pass 08](research/mobile-review-2026-12-06/pass-08/README.md).

The 2026-12-08 Level 4 review reconstructs the source's 16-move route from frames, adjusts the transient progress counter, and replays all moves with mobile touch emulation. The board and final wallet/reward state are reproduced, and cache v36 reloads offline at 390×844. Source-aligned frame differences remain visible in stack completion glows, the clear burst/banner, and the result artwork; local animation timing also trails the video by up to about 0.75 seconds in the recorded run. Pass 11 does **not** meet the 80%–90% release target. See [Pass 11](research/mobile-review-2026-12-08/pass-11/README.md).


The 2026-12-08 Pass 12 review adds a cool completed-stack halo, keeps the source 54.1 s progress value visible, and aligns the clear-to-result delay to about one second. A 16-transfer 392×854 mobile-emulated replay reaches the source wallet/reward states; 390×844 offline and 360×640 online routes also complete without app runtime errors. The clear animation still has a phase-mismatched local capture, raw pixel errors remain high, original audio stems and full catalogs are unavailable, and the requested 80%–90% target is not met. **NOT PASSED; not deployed.** See [Pass 12](research/mobile-review-2026-12-08/pass-12/README.md).


The 2026-12-08 Pass 13 refines the completed-stack aura and the clear burst, captures the clear banner 32 ms after its source checkpoint, and aligns result/settled captures to within 103 ms / 2 ms of their checkpoints. The 16-transfer route completes at 360×640 online and 390×844 offline with Chrome touch emulation. Same-size comparison still shows visible board, clear-effect and result-art differences; audio is synthesized locally because the source recording has no isolated stems. One offline probe also logged a Chrome error-document storage exception separate from the game route. **NOT PASSED; not deployed.** See [Pass 13](research/mobile-review-2026-12-08/pass-13/README.md) for timings, comparisons, artifacts and limits.
