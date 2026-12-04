# Rotate Rings pass 07 — Level 10 result reveal

## Scope and sources

This pass addresses one Level 10 result-screen gap. The current [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.rotaterings) describes drag rotation, aligning ring gaps, and unlocking layers; it does not publish the Level 10 reveal timing or exact board rules. The publisher's [HURELAX site](https://www.hurelax.com/) exposed no readable game-specific instructions in this review. The frame reference is a third-party [IOSTouchplayHD recording](https://www.youtube.com/watch?v=tJ0kVDFUmQU), not an official studio capture.

The downloaded source is 588×1280 at 60 fps, SHA-256 `41a79e76cda16a56d5d2769e6802c125de112719aae725408c82ac7c5a8e2dd8`. AVFoundation exported an 85-frame continuous window from 203.5 through 204.9 seconds with zero seek tolerance. A pass-06 60 fps/10 fps-sampled ledger supplies the preceding 202.4-second final-clear anchor. [`frame-ledger.json`](frame-ledger.json) records each selected source PTS, frame hash, external manifest hash, and same-size local comparison. Source video, audio, and source frame PNGs remain outside Git.

## Source-backed discrepancy and change

The previous result modal left a persistent green radial wash over the whole screen. At source PTS 3,141,120 (204.5 s), the result screen instead has a uniform warm charcoal field. The result timing was also compared against the dense source sequence: the final pair scores 800 at 202.4 s, the trophy/ribbon is visible at 203.7 s, and score details appear by 204.0 s.

Pass 07 replaces the green radial wash with a translucent warm charcoal overlay. It sets only Level 10's result-dialog delay to 785 ms after the clear animation and reveals the score details 300 ms after the ribbon; other levels keep their existing delays. A DOM mutation trace measured the ribbon at 1.304 s and score details at 1.606 s from the final mobile touch. Screenshots at 1.392 s and 1.858 s confirm the ribbon-only and score-visible states. This timing follows the source sequence without altering other levels.

| Source time | PTS (15,360 scale) | Visible source state |
| ---: | ---: | --- |
| 202.4 s | 3,108,864 | Final rose/violet pair starts clearing; score 800 |
| 203.5 s | 3,125,760 | Trophy enters the result transition |
| 203.7 s | 3,128,832 | Trophy and “Level Complete” ribbon are visible |
| 204.0 s | 3,133,440 | Score label and value are visible |
| 204.5 s | 3,141,120 | Stable result with Level 11 button |
| 204.9 s | 3,147,264 | Stable result remains |

The 588×1280 source-result to local-result full-frame RGB MAE changed from 29.4850 to 11.3995. On four blank background patches, source-to-local patch MAE changed from 28.0487 to 1.6337 (top), 26.2847 to 1.7005 (left), 24.9207 to 1.2513 (right), and 24.6205 to 1.9463 (bottom). These are image diagnostics for this one result state; they are not a fidelity percentage. The source overlay, trophy/wings, ribbon geometry, score placement/typography, particle animation, and light spill remain visibly different.

## Mobile touch and offline checks

[`touch-replay.mjs`](touch-replay.mjs) uses Chrome 158 CDP mobile touch emulation at 392×853 CSS px / DPR 1.5. It replays six Level 10 touch actions: amber hook (100), rose rail (200), blue/cyan pair (400), green center (500), violet north (600), and rose/violet pair (800). It then taps the `Level 11` result button. The local replay reached Level 11 with score 0 and eight pieces, with no runtime errors. Coordinates, timing probes, local screenshots and SHA-256 values are in [`touch-replay.json`](touch-replay.json).

The service worker cache was bumped from `rotate-rings-v7` to `rotate-rings-v8` so the revised Level 10 reveal code is precached. With the HTTP cache disabled, an offline reload opened Level 1 with both pieces and loaded the cached CSS and game script. The replay is in [`service-worker-replay.json`](service-worker-replay.json), with the offline PNG in this folder.

## Limits and status

- The video is a third-party 60 fps recording. Google Play verifies only broad mechanics; the publisher site did not expose exact Level 10 rules.
- The source M4A (SHA-256 `6ae3c17ac455347fc2d514f5c58d583839f85f1f6770402d43da6deb667f38ac`) is a mixed track. Music and effect stems cannot be separated for a cue-by-cue comparison. Local audio was muted during touch capture.
- Chrome's mobile emulation is not a physical Android device check.
- Result trophy/wings, layout, remaining particle and lighting details still differ. Levels 5–8 and later campaign coverage, exact 3D interaction physics, and complete source audio remain unverified.

Rotate Rings remains **NOT PASSED** for the requested 80–90% whole-game target. This pass verifies a bounded Level 10 result correction and a playable transition only.

## Reproduction

From the review worktree root, start the static server with `python3 -m http.server 8123 --directory rotate-rings`, launch headless Chrome on port `19262` with a dedicated profile, then run `node rotate-rings/research/mobile-review-2026-12-04/pass-07/touch-replay.mjs`. For the offline check, run the service-worker replay with a second Chrome profile on port `19263`. Run `python3 rotate-rings/research/mobile-review-2026-12-04/pass-07/build_evidence.py` to rebuild the source-frame ledger, PNG metrics, and `SHA256SUMS`; source video/frame files are referenced at their external `/private/tmp` paths.
