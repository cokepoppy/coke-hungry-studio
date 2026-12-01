# Rotate Rings

A mobile-first web recreation of Rotate Rings' early loop puzzles. Drag a colored ring or link to turn it; align its opening with the escape direction and release pieces in a workable order. Each freed piece adds 100 points. Clear the board to advance to the next level.

## Run

Serve this directory as a static site, then open it in mobile Chrome. For example, run `python3 -m http.server 8000` from this folder and visit `http://<computer-lan-ip>:8000/` on the phone. The game uses ES modules, local storage, Web Audio, and a service worker.

## Included

- Continuous touch/pointer ring rotation with angular snap, release checks, blocker ordering, and per-piece clear animation.
- C rings and closed/near-closed loops, plus metal-coupled rods and later triangle, D, S, and U-shape variations.
- Source-like level and score header, cream background, concise early tutorial card, settings panel, fireworks/trophy result, and next-level button.
- Saved level/rotation progress; original synthesized ambient music and separate rotate, catch, release, and clear effects.
- Opening layouts for Levels 1–4 are calibrated against the sampled 392×854 footage, including the lower tutorial-card position and the taller Level 3 diamond.

## References

- [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.rotaterings)
- [Apple App Store listing](https://apps.apple.com/us/app/rotate-rings/id6793924927)
- [HURELAX / Nebula Studio](https://www.hurelax.com/) is the publisher's official studio site; its current public game list does not yet show Rotate Rings.
- [IOSTouchplayHD gameplay recording on YouTube](https://www.youtube.com/watch?v=tJ0kVDFUmQU), a third-party 60 fps recording.
- See [reference notes](research/REFERENCE_NOTES.md) for timestamped observations, frame hashes, audio measurements, and the exact fidelity limits.

## Fidelity limits

The source video provides the starting levels, not the full level data. The first four layouts now use positions measured from sampled footage; later boards are deterministic designed layouts with similar piece families and dependency structure. Vector shapes approximate the original molded plastic and metal art. The recording's audio is mixed, so original Web Audio cues are composed to match the light, tactile feedback without copying audio. The coordinate pass still needs a same-size browser screenshot and full gesture/result-loop comparison before any 80–90% pass can be claimed.
