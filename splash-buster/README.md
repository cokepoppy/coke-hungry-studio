# Splash Buster

A mobile-first portrait web recreation of Splash Buster's cannon physics puzzle.

## Play on a phone

Serve this folder as a static site, then open it in mobile Chrome. For example, run `python3 -m http.server 8000` from this folder and visit `http://<computer-lan-ip>:8000/` on the phone. The game uses Canvas, Web Audio, local storage, vibration when available, and a service worker.

## Controls

- Tap a block to aim at it and fire.
- Drag to tune the angle and power; release to fire.
- Use the gear for sound settings and a stage restart.

The first stage starts with 20 balls, following the tutorial walkthrough. It is built around a weak-support shot followed by a clean-up shot. Level 6 now uses a 25-shot wood-crate stack and a one-time wood tutorial based on source video frames; its six target anchors and faster volley timing are local inferences because the recording does not expose the source objective counter or exact physics. Other later stages remix material families and keep the limited-ammo, collapse, and three-star loop.

## Included

- Portrait scene with a central foreground cannon, glossy striped targets, a generated carnival backdrop and carousel prop, ball counter, settings gear, and locked power-up badges.
- Gravity-compensated touch aiming, projectile travel, support cascades, material-specific impact/shatter feedback, barrel blasts, limited balls, three-star results, retry, and saved progression.
- Eight authored stage layouts, then deterministic remixes.
- Interactive pieces and physics use Canvas geometry; the carnival background and result carousel are original generated approximations, not source game assets. Original Web Audio music/effects are also approximations because the available gameplay recording had no audible soundtrack to compare.

## References and evidence

- [Google Play: Splash Buster](https://play.google.com/store/apps/details?id=com.nebula.splashbuster) — first-party screenshots and feature description.
- [Apple App Store: Splash Buster](https://apps.apple.com/us/app/splash-buster/id6793949299) — first-party drag-aim and weak-point description.
- [HURELAX / Nebula Studio](https://www.hurelax.com/)
- [Lim Shi San gameplay walkthrough, 2026-09-24](https://www.youtube.com/watch?v=PgVV58heLI4) — third-party capture, decoded frame audit.
- [Bamsi Gaming walkthrough](https://www.youtube.com/watch?v=SbghO7Bgf7k) — third-party source; descriptions only, not used as frame evidence.
- See [reference notes](research/REFERENCE_NOTES.md) and the [fidelity scorecard](FIDELITY_SCORECARD.md) for the frame ledger, audio limitations, current status, and unresolved gaps. The [`research/mobile-review-2026-12-02/`](research/mobile-review-2026-12-02/) folder contains official store screenshots and earlier local captures; [pass 04](research/mobile-review-2026-12-03/pass-04/README.md) records Stage 1/2 transitions, [pass 05](research/mobile-review-2026-12-03/pass-05/README.md) records the Stage 6 wood tutorial and six-touch replay, and [pass 06](research/mobile-review-2026-12-04/pass-06/README.md) records official-store cannon silhouette calibration and Level 1 touch replays at two viewports. [`research/source-frame-manifests/`](research/source-frame-manifests/) contains source timestamps, PTS values, and hashes.

## Fidelity limits

The [Pass 08 current Apple gallery audit](research/mobile-review-2026-12-07/pass-08/README.md) records the v1.2.0 screenshots and a 440×956 mobile touch replay. The selected promotional state differs from local Level 1, so it is logged as a source gap rather than merged into an inferred board.

The audited first-stage shot loop, sparse HUD, cannon/tower composition, and celebratory result have been brought closer to the available reference. The source uses a full 3D rigid-body simulation and richer authored level geometry; this build uses a grouped 2D cascade model. The recording's audio track decoded to silence, so original music and effects could not be compared. This branch is **not marked as meeting the 80–90% target**.
