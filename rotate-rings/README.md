# Rotate Rings

A mobile-first web recreation of Rotate Rings' early loop puzzles. Drag a colored ring or link to turn it; align its opening with the escape direction and release pieces in a workable order. Each freed piece adds 100 points. Clear the board to advance to the next level.

## Run

Serve this directory as a static site, then open it in mobile Chrome. For example, run `python3 -m http.server 8000` from this folder and visit `http://<computer-lan-ip>:8000/` on the phone. The game uses ES modules, local storage, Web Audio, and a service worker.

## Included

- Continuous touch/pointer ring rotation with angular snap, release checks, blocker ordering, and individual or linked-group clear animation.
- C rings and closed/near-closed loops, plus metal-coupled rods and later triangle, D, S, and U-shape variations.
- Source-like level and score header, cream background, concise early tutorial card, settings panel, fireworks/trophy result, and next-level button.
- Saved level/rotation progress; original synthesized ambient music and separate rotate, catch, release, and clear effects.
- Opening layouts for Levels 1–4 are calibrated against sampled portrait footage. Levels 9–12 now use separate source-observed ring/link counts, compact fittings, board positions, and blocker chains from the 60 fps recording.
- The shared Level/Score/settings HUD is calibrated against the recorded Level 12 opening; the before/after pixel diagnostics and two mobile touch replays are archived in Pass 10.
- The tubes now use a deeper lower-edge shadow, dark outer rim, and layered specular sheen to better suggest the molded 3D plastic visible in the reference recording. New same-size Chrome captures and a touch replay are recorded in the reference notes.

## References

- [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.rotaterings)
- [Apple App Store listing](https://apps.apple.com/us/app/rotate-rings/id6793924927)
- [HURELAX / Nebula Studio](https://www.hurelax.com/) is the publisher's official studio site; its current public game list does not yet show Rotate Rings.
- [IOSTouchplayHD gameplay recording on YouTube](https://www.youtube.com/watch?v=tJ0kVDFUmQU), a third-party 60 fps recording.
- See [reference notes](research/REFERENCE_NOTES.md) for timestamped observations, frame hashes, audio measurements, and the exact fidelity limits.

## Fidelity limits

The source video provides only sampled levels, not the full campaign. Levels 1–4 have 392×854 Chrome touch captures through a clear, result reveal, and Level 2 transition. Levels 9–12 are grounded in exact source checkpoints, while Levels 5–8 and later levels remain designed layouts. Level 10 has a complete mobile-emulated clear, its 800-point result, and touch-verified transition to Level 11; see the [pass-06 gameplay evidence](research/mobile-review-2026-12-04/pass-06/README.md) and [pass-07 result timing evidence](research/mobile-review-2026-12-04/pass-07/README.md). Pass 09 aligns the Level 12 board opening to the 240-second source frame and checks a local ten-piece touch clear; Pass 10 adjusts the Level/Score/settings HUD against that same frame and confirms the v15 shell reloads offline. The video does not show Level 12's later move order. SVG shading and connectors still approximate molded plastic and metal; the source recording has mixed audio, so the Web Audio score remains original synthesis. The game is not marked as an 80–90% pass: whole-campaign coverage, exact 3D physics/materials, isolated source stems, and a physical Android check remain open.

The 2026-12-02 palette pass sampled the same 392×854 Level 1 source frame and local render; a touch replay confirmed the 270° release, 200-point clear, delayed trophy details, and Level 2 transition. A 60 fps pass matched tutorial-card timing. On 2026-12-03, same-size Chrome captures at source Levels 9–12 recorded the board counts, layouts, and touch-verified Level 10 blocker order. The 2026-12-04 [pass-07 result review](research/mobile-review-2026-12-04/pass-07/README.md) corrected the Level 10 celebration backdrop and reveal timing against a dense 60 fps source window, with before/after hashes and touch replay. The 2026-12-06 [pass-09 review](research/mobile-review-2026-12-06/pass-09/README.md) reduces the Level 12 opening-frame RGB MAE and stores a mobile touch replay. The 2026-12-07 [pass-10 review](research/mobile-review-2026-12-07/pass-10/README.md) refines HUD geometry/scale and records its component-level comparisons and 360×640/392×853 touch replays.
