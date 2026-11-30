# Splash Buster

A mobile-first, portrait web recreation of the cannon puzzle loop. Drag on the arena to tune a shot, tap **FIRE!**, and clear the target pieces before you run out of cannon balls.

## Run on a phone

Serve this folder as a static site, then open its address in mobile Chrome. For example, run `python3 -m http.server 8000` here and visit `http://<computer-lan-ip>:8000/` on the phone. The game uses Canvas, Web Audio, local storage, vibration when supported, and a service worker.

## Included

- Continuous cannon aiming with gravity-compensated angle and power, dotted trajectory preview, and touch-friendly fire controls.
- Limited shots, weak-point group collapses, glass and ice shatter, wood and stone impacts, explosive barrel blasts, target progress, three-star results, coin rewards, retry, and saved stage progression.
- Eight authored opening stages, followed by deterministic remixes with the same material and structure families.
- Glossy pseudo-3D object rendering, wobble and fall motion, impact chips, shards, burst particles, result flourish, and separate original synthesized music/effects.

## References

- [Google Play: Splash Buster: Smash Fest 3D](https://play.google.com/store/apps/details?id=com.nebula.splashbuster)
- [App Store: Splash Buster](https://apps.apple.com/us/app/splash-buster/id6793949299)
- [HURELAX / Nebula Studio](https://www.hurelax.com/)
- [Lim Shi San gameplay walkthrough, 2026-09-24](https://www.youtube.com/watch?v=PgVV58heLI4) — third-party recording.
- [Bamsi Gaming 1–50 walkthrough, 2026-09-11](https://www.youtube.com/watch?v=SbghO7Bgf7k) — third-party recording.
- See [reference notes](research/REFERENCE_NOTES.md) for evidence, video review limits, audio decisions, and fidelity gaps.

## Fidelity limits

Store descriptions directly support drag aiming, angle/power adjustment, limited ammunition, weak-point hits, material variety, barrels/traps, chain reactions, and three-star stage clears. The full campaign and the original 3D collision solver are not public. This build uses authored stage layouts, a grouped cascade model, and hand-drawn Canvas forms; it approximates the destruction rhythm rather than reproducing the original physics engine or every stage.
