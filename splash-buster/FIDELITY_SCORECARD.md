# Splash Buster fidelity scorecard

**Status: NOT PASSED for the 80–90% target.** This scorecard separates observed matches from unresolved areas. It does not assign an unsupported overall percentage.

| Area | Evidence of match | Remaining gap | Status |
|---|---|---|---|
| Mobile HUD and tutorial | Source-tuned timer, balls counter, gear, dim layer, prompt size, and hand cue; compared at 3.4 s. | Fonts, exact art, and several small source controls differ. Tutorial full-frame MAE is 43.26/255. | Partial |
| Stage 1 gameplay | Touch taps spend balls 20→19→18 and clear 8 targets in two shots; source shot cues at 3.433 s and 12.833 s are replayed. | Source first collapse poses and actual 3D rigid-body behavior are not reproduced; first shot is 0.3 s later in the harness. | Partial |
| Win animation and transition | Clear reveal aligned at 16.5–17.6 s; empty stage at 19.5 s; automatic Stage 2 at 20.8 s. | Logo, fireworks, carousel, lighting, and park remain hand-built/generated approximations. Clear-scene full-frame MAE is 41.12/255. | Partial |
| Stage 2 | 20-ball reset, continuous `00:20` clock, purple striped tower and candy backdrop are checked against 20.8 s. | Objects, paver material, camera rendering, and exact tower geometry differ. Full-frame MAE is 60.19/255. | Partial |
| Later levels | Eight authored layouts and remix behavior exist in the web game. | Source layouts, counts, order, objectives, and progression after Stage 2 have not been frame-audited. | Unverified |
| Music and sound effects | Mobile touch activates Web Audio; the context runs and generates oscillator/noise nodes with both toggles on. | The available 573.9 s YouTube AAC track decodes to zero PCM; original mix and timbres cannot be compared. | Unverified |

## Auditable evidence

- [`pass-04/README.md`](research/mobile-review-2026-12-03/pass-04/README.md): source timeline, local timeline, full-frame metrics, and notes.
- [`pass-04/touch-trace.json`](research/mobile-review-2026-12-03/pass-04/touch-trace.json): Chrome version, mobile viewport, touch events, state snapshots, audio node evidence, exceptions, screenshot hashes.
- [`pass-04/offline-check.json`](research/mobile-review-2026-12-03/pass-04/offline-check.json): Service Worker v8 and Stage 2 after offline reload.
- [`source-frame-manifests/`](research/source-frame-manifests/): source timestamps, PTS values, and PNG hashes. Source PNGs remain outside the repository.

### Decision

Do not count Splash Buster among games verified at 80–90%. The first two stages and transition are now grounded in a reproducible recording, but full-screen pixel error, 3D art, physics, later-stage coverage, and original audio still fall short or remain unmeasurable.
