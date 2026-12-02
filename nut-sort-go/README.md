# Nut Sort GO!

A mobile-first, installable web recreation of the core Nut Sort GO loop: move colored nuts between bolts, complete color stacks, earn screws, and restore a cozy room. The board supports touch, pointer, and mouse input.

## Run

Serve this directory as a static site, then open its URL in mobile Chrome. For example, from this directory run `python3 -m http.server 8000` and visit `http://<computer-lan-ip>:8000/` on the phone. The app uses ES modules, local storage, Web Audio, and a service worker.

## Included

- Seeded, solvable level generation with increasing colors, bolt counts, and puzzle length.
- One-nut moves onto an empty bolt or a bolt topped by the same color; four matching nuts complete a stack.
- Tutorial, tap and drag controls, undo, hint, extra-bolt booster, restart, and progress persistence.
- Level-clear reward, screw wallet, and the observed one-hold, 12-screw room-restoration loop.
- CSS/SVG bolt-and-nut artwork, a detailed isometric room render for the fully restored room, animated sorting feedback, a short clear banner before the reward screen, vibration, and original procedural Web Audio music/effects.

## References

- [Nut Sort GO! on Google Play](https://play.google.com/store/apps/details?id=com.nebula.nutsort)
- [HURELAX / Nebula Studio games](https://www.hurelax.com/)
- [Nut Sort GO! gameplay capture on YouTube](https://www.youtube.com/watch?v=IMDGCcRem4s) — third-party recording by IOSTouchplayHD, used for visual and interaction study.
- See [reference notes](research/REFERENCE_NOTES.md) for frame timestamps, evidence, hashes, audio analysis, and known limits.

## Fidelity limits

The source video exposes only a short tutorial, early levels, and one room loop. This recreation models the observed rules and progression shape with generated levels; it does not reproduce the original full level catalog, 3D assets, ads, purchases, or complete room catalog. The video audio is a mixed track, so the web music and effects are original synthesized cues with similar light, bright feedback rather than copied recordings.

**Status:** the 390×844 Chrome flow was replayed for room restoration and again with touch input for the tutorial board. Tap selection, tap transfer, and drag transfer all work. A visual pass added faceted nut shading and more reflective bolt details; screenshots, hashes, touch results, and frame-level comparison notes are under [mobile review](research/mobile-review-2026-12-02/). Earlier checks cover both observed tutorial boards, the 0→4→6→8→12 counter sequence, reward screen, and sampled Level 3 board. The hardware is still CSS artwork, and intermediate room designs, later original levels, and isolated original audio remain approximations or incomplete. The game is still below the 80%–90% fidelity target; no acceptance score is claimed. See [reference notes](research/REFERENCE_NOTES.md) for source-frame times, capture details, and remaining gaps.

The 2026-12-03 second-pass source audit found no new source-supported rule difference and did not rerun touch input; earlier 390×844 touch and room-flow evidence remains in the 2026-12-02 mobile review. The current pass is documentary, not a new device-validation claim. See [second-pass findings](research/mobile-review-2026-12-03/pass-02/README.md). Nut Sort GO remains below the 80%–90% gate.
