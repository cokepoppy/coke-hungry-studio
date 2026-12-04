# Rotate Rings pass 06 — Level 10 clear and progression

## Scope and source

This pass closes one source-backed Level 10 play gap from pass 05: the visible run at 185–205 seconds of [IOSTouchplayHD's recording](https://www.youtube.com/watch?v=tJ0kVDFUmQU). The current [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.rotaterings) identifies Nebula Studio and describes tap-and-drag rotation, matching gaps, and layer-by-layer unlocking. The [HURELAX studio site](https://www.hurelax.com/) did not expose readable game-specific rules in this review. The store copy establishes the broad mechanic, not Level 10's exact board or collision solver.

The downloaded source is 588×1280 at 60 fps, SHA-256 `41a79e76cda16a56d5d2769e6802c125de112719aae725408c82ac7c5a8e2dd8`. AVFoundation decoded a 0.1-second sample from 185.0 to 205.0 seconds (201 samples; every sixth source frame) with zero seek tolerance and source time scale 15,360. [`frame-ledger.json`](frame-ledger.json) records the selected source PTS, PNG SHA-256, decoded time, source manifest SHA-256, and the matching local capture SHA-256. The source MP4, audio, extracted frames, and contact sheets remain outside Git at the paths in the ledger.

## Discrepancy and correction

The earlier Level 10 model removed each ring independently. The recording shows two linked releases that score 200 each: the blue/cyan pair changes the score from 200 to 400 around 194.9 seconds, then the rose/violet pair changes it from 600 to 800 around 202.4 seconds. Other visible clears add 100 points apiece. The source sequence is therefore `100 → 200 → 400 → 500 → 600 → 800` for eight pieces.

The Level 10 blueprint now clears `blue-north` and `cyan-west` together when the blue ring is released, and clears `rose-east` and `violet-south` together when the red ring is released. The dependency chain remains playable and all eight pieces still matter.

## Mobile touch replay

[`touch-replay.mjs`](touch-replay.mjs) replays this path in Chrome 158 mobile emulation at 392×853 CSS px / DPR 1.5. Chrome produced 588×1280 PNGs. The replay cleared the orange hook, bottom red rail, blue/cyan pair, green center, violet north, and rose/violet pair. Scores and remaining piece counts were:

| Touch | Score | Pieces remaining |
| --- | ---: | ---: |
| Orange hook | 100 | 7 |
| Bottom red rail | 200 | 6 |
| Blue/cyan pair | 400 | 4 |
| Green center | 500 | 3 |
| Violet north | 600 | 2 |
| Rose/violet pair | 800 | 0 |

The `Level Complete` dialog showed score 800 and a `Level 11` button. A mobile touch on that button opened Level 11 with score 0 and eight pieces. Full input coordinates, states, screenshot hashes, and runtime-error list are in [`touch-replay.json`](touch-replay.json). Before/after gameplay images are [`opening`](local-level-10-opening-588x1280.png), [`after the blue/cyan pair`](local-level-10-after-blue-cyan-pair-588x1280.png), and [`Level 10 result`](local-level-10-result-588x1280.png); [`Level 11 after touch`](local-level-11-after-touch-transition-588x1280.png) verifies progression.

The updated `rotate-rings-v7` service worker also activated in mobile Chrome. With browser cache disabled, a simulated offline reload loaded Level 1, both pieces, `styles.css`, and `game.js`; see [`service-worker-replay.json`](service-worker-replay.json) and [`offline screenshot`](local-offline-level-1-588x1280.png).

The opening screenshot and the source frame at 185.0 seconds are both 588×1280: full-frame RGB MAE is 12.3711 and board-region MAE is 18.1060. The stable source state at 195.8 seconds versus the local four-piece state has full-frame MAE 8.8369 and board-region MAE 11.0225. The source result at 204.5 seconds versus the local result has full-frame MAE 29.4850. The source Level 11 opening at 210.0 seconds / PTS 3,225,600 is also compared with the local touch-transition screenshot (full-frame MAE 18.0863; board-region MAE 27.7157). These describe pixel differences only; they are not fidelity scores. The result artwork and Level 11 board still differ in lighting, trophy/particle detail, and ring/fitting geometry.

## Limits

- The 60 fps source was sampled at 10 fps for this pass. Selected decoded frames have exact PTS and PNG hashes; this is not a frame-by-frame export of all 20 seconds.
- The recording shows the result and Level 11 button, but it is a third-party capture. The store listing confirms only broad rules; neither source publishes the original Level 10 state or solver.
- Source audio M4A SHA-256 is `6ae3c17ac455347fc2d514f5c58d583839f85f1f6770402d43da6deb667f38ac`. It is a mixed recording track without separable game/music stems. Local audio was muted for repeatable touch capture; no cue-by-cue audio match is claimed.
- This was Chrome touch emulation, not a physical Android phone test. Levels 5–8 and later campaign data, exact 3D collision physics, and the complete result animation/music remain unverified.

Rotate Rings remains **not passed** at the requested 80–90% whole-game fidelity target. This pass verifies one observed Level 10 clear and transition only.

## Reproduction

From the repository root on the review Mac, start `python3 -m http.server 8123 --directory rotate-rings`. Launch headless Chrome on port `19262` with profile `/private/tmp/rotate-rings-pass6-profile`, then run `node rotate-rings/research/mobile-review-2026-12-04/pass-06/touch-replay.mjs`. Launch a second headless Chrome on port `19263` with profile `/private/tmp/rotate-rings-pass6-sw-profile`, then run `node rotate-rings/research/mobile-review-2026-12-04/pass-06/service-worker-replay.mjs`. Finally run `python3 rotate-rings/research/mobile-review-2026-12-04/pass-06/build_evidence.py`. The gameplay replay bypasses the service worker to ensure current files load. The evidence builder verifies source video, selected source-frame and local screenshot hashes before writing the ledger and [`SHA256SUMS`](SHA256SUMS).
