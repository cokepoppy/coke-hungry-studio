# Splash Buster fidelity scorecard

**Status: NOT PASSED for the 80–90% target.** This scorecard separates observed matches from unresolved areas. It does not assign an unsupported overall percentage.

| Area | Evidence of match | Remaining gap | Status |
|---|---|---|---|
| Mobile HUD and tutorial | Source-tuned timer, balls counter, gear, dim layer, prompt size, and hand cue; compared at 3.4 s. | Fonts, exact art, and several small source controls differ. Tutorial full-frame MAE is 43.26/255. | Partial |
| Stage 1 gameplay and cannon composition | Touch taps spend balls 20→19→18 and clear 8 targets in two shots; source shot cues at 3.433 s and 12.833 s are replayed. Pass 06 replays the first-shot drag at 390×694 and 390×844. An official-store still comparison led to a restrained horizontal cannon scale adjustment; local cannon color-mask IoU increases 0.4140→0.5465, while full-frame MAE changes only 59.1908→59.0809. | The store still shows a different tower state and is only a shared-cannon composition reference. The numerical gain is local; source first collapse poses and actual 3D rigid-body behavior are not reproduced. | Partial |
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
- [`pass-06/README.md`](research/mobile-review-2026-12-04/pass-06/README.md): official-store cannon calibration, rejected x1.40 trial, and mobile touch replay at 390×694 / 390×844.
- [`pass-06/store-layout-comparison.json`](research/mobile-review-2026-12-04/pass-06/store-layout-comparison.json): same-aspect frame metrics, color-mask silhouette diagnostics, and rejected-trial measurements.
- [`pass-06/scale-trial-contact-sheet.png`](research/mobile-review-2026-12-04/pass-06/scale-trial-contact-sheet.png): official still, baseline, selected scale, and rejected wide scale.
- [`source-frame-manifests/`](research/source-frame-manifests/): source timestamps, PTS values, and PNG hashes. Source PNGs remain outside the repository.

### Decision

Do not count Splash Buster among games verified at 80–90%. Stages 1–2 and one Stage 6 segment now have source-timed replays, but full-screen pixel error, 3D art/physics, most later-stage coverage, and original audio still fall short or remain unmeasurable.
