# Splash Buster fidelity scorecard

**Status: NOT PASSED for the 80–90% target.** This scorecard separates observed matches from unresolved areas. It does not assign an unsupported overall percentage.

| Area | Evidence of match | Remaining gap | Status |
|---|---|---|---|
| Mobile HUD and tutorial | Source-tuned timer, balls counter, gear, dim layer, prompt size, and hand cue; compared at 3.4 s. | Fonts, exact art, and several small source controls differ. Tutorial full-frame MAE is 43.26/255. | Partial |
| Stage 1 gameplay | Touch taps spend balls 20→19→18 and clear 8 targets in two shots; source shot cues at 3.433 s and 12.833 s are replayed. | Source first collapse poses and actual 3D rigid-body behavior are not reproduced; first shot is 0.3 s later in the harness. | Partial |
| Win animation and transition | Stage 1/2 progression and Stage 6 empty-board / reveal states have source-timed mobile replays. | Logo, fireworks, carousel, lighting, and park remain generated approximations. Stage 6 clear/reveal full-frame MAE is 39.14–60.06/255. | Partial |
| Stage 2 | 20-ball reset, continuous `00:20` clock, purple striped tower and candy backdrop are checked against 20.8 s. | Objects, paver material, camera rendering, and exact tower geometry differ. Full-frame MAE is 60.19/255. | Partial |
| Stage 6 wood tutorial | Source frames show 25 ammo, a New Item / Wood card, six ammo spends, empty stage, and the following clear transition. The local 360×800 tutorial/card and six-tap replay are timed to these frames. | Six local target anchors are inferred; exact source objectives/support rules are unknown. Board MAE is 62.30/255; wood-card MAE is 27.56/255. | Partial |
| Other later levels | Eight authored layouts and deterministic remix behavior exist in the web game. | Source layouts/counts/objectives for stages other than 1, 2, and this Stage 6 segment remain unverified. | Unverified |
| Music and sound effects | Mobile touch activates Web Audio; the context runs and generates oscillator/noise nodes with both toggles on. | The available 573.9 s YouTube AAC track decodes to zero PCM; original mix and timbres cannot be compared. | Unverified |

## Auditable evidence

- [`pass-04/README.md`](research/mobile-review-2026-12-03/pass-04/README.md): source timeline, local timeline, full-frame metrics, and notes.
- [`pass-04/touch-trace.json`](research/mobile-review-2026-12-03/pass-04/touch-trace.json): Chrome version, mobile viewport, touch events, state snapshots, audio node evidence, exceptions, screenshot hashes.
- [`pass-04/offline-check.json`](research/mobile-review-2026-12-03/pass-04/offline-check.json): Service Worker v8 and Stage 2 after offline reload.
- [`pass-05/README.md`](research/mobile-review-2026-12-03/pass-05/README.md): Stage 6 source timeline, mobile replay, pixel-error measurements, and remaining gaps.
- [`pass-05/replay.json`](research/mobile-review-2026-12-03/pass-05/replay.json): CDP touch trace and local screenshot hashes.
- [`pass-05/source-stage6-wood.json`](research/mobile-review-2026-12-03/pass-05/source-stage6-wood.json): source MP4/frame hashes, actual timestamps, and PTS values.
- [`source-frame-manifests/`](research/source-frame-manifests/): source timestamps, PTS values, and PNG hashes. Source PNGs remain outside the repository.

### Decision

Do not count Splash Buster among games verified at 80–90%. Stages 1–2 and one Stage 6 segment now have source-timed replays, but full-screen pixel error, 3D art/physics, most later-stage coverage, and original audio still fall short or remain unmeasurable.
