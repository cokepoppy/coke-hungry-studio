# Rotate Rings

A mobile-first web recreation of Rotate Rings' early loop puzzles. Drag a colored ring or link to turn it; align its opening with the escape direction and release pieces in a workable order. Each freed piece adds 100 points. Clear the board to advance to the next level.

## Run

Serve this directory as a static site, then open it in mobile Chrome. For example, run `python3 -m http.server 8000` from this folder and visit `http://<computer-lan-ip>:8000/` on the phone. The game uses ES modules, local storage, Web Audio, and a service worker.

## Included

- Continuous touch/pointer ring rotation with angular snap, release checks, blocker ordering, and per-piece clear animation.
- C rings and closed/near-closed loops, plus metal-coupled rods and later triangle, D, S, and U-shape variations.
- Source-like level and score header, cream background, concise early tutorial card, settings panel, fireworks/trophy result, and next-level button.
- Saved level/rotation progress; original synthesized ambient music and separate rotate, catch, release, and clear effects.
- Opening layouts for Levels 1–4 are calibrated against sampled 392×854 footage. Ring openings, visible connector tabs, Level 4's full-height board, and the two-step clear/result timing follow the reviewed footage.
- The tubes now use a deeper lower-edge shadow, dark outer rim, and layered specular sheen to better suggest the molded 3D plastic visible in the reference recording. New same-size Chrome captures and a touch replay are recorded in the reference notes.

## References

- [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.rotaterings)
- [Apple App Store listing](https://apps.apple.com/us/app/rotate-rings/id6793924927)
- [HURELAX / Nebula Studio](https://www.hurelax.com/) is the publisher's official studio site; its current public game list does not yet show Rotate Rings.
- [IOSTouchplayHD gameplay recording on YouTube](https://www.youtube.com/watch?v=tJ0kVDFUmQU), a third-party 60 fps recording.
- See [reference notes](research/REFERENCE_NOTES.md) for timestamped observations, frame hashes, audio measurements, and the exact fidelity limits.

## Fidelity limits

The source video provides the starting levels, not the full level data. Levels 1–4 now have 392×854 Chrome captures and an emulated touch replay through the first clear, delayed result reveal, and Level 2 transition. Later boards are deterministic designed layouts with similar piece families and dependency structure. SVG shading and connectors approximate the original molded plastic and metal art. The recording's audio is mixed, so original Web Audio cues are composed to match the light, tactile feedback without copying source recordings. The game is not yet marked as an 80–90% pass: full campaign data and isolated source audio stems remain unavailable, and the 3D material treatment is still approximated.

The 2026-12-02 palette pass sampled the same 392×854 source frame and local render: the orange and green tube body samples match at two recorded points, and background samples differ by only a few RGB levels. The touch replay confirmed the 270° release, 200-point clear, delayed trophy details, and Level 2 transition. A 60fps timing pass also keeps the Level 1 tutorial card visible through the clear, then hides it just before the trophy/ribbon screen. See [the measured comparison and screenshots](research/REFERENCE_NOTES.md#palette-sampling-and-result-timing-pass--2026-12-02).
