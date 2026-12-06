# Rotate Rings — Pass 09: Level 12 opening geometry

## Decision

**NOT PASSED for 80–90% whole-game fidelity.** This pass calibrates one Level 12 opening against the retained source frame at 240.0 seconds, then verifies that the adjusted board remains touch-playable. The source clip does not show Level 12's later moves, so the local ten-release sequence is explicitly a local blueprint check, not a reconstruction of the source level solution.

## Reference and frame

- Reference: [IOSTouchplayHD's third-party Rotate Rings gameplay recording](https://www.youtube.com/watch?v=tJ0kVDFUmQU), 588×1280, 60 fps.
- Checkpoint: Level 12 opening at **240.0 s**, PTS **3,686,400 / 15,360**.
- Source PNG: [`frame-00030-req-240.000000-pts-3686400.png`](../../mobile-review-2026-12-04/pass-08/source-frames/opening-states/frame-00030-req-240.000000-pts-3686400.png), SHA-256 `6cc5e30211c2519b27f280866fce5abafe7cf2270d12c73973a5e9b59ee268ec`.
- The video SHA-256 is `41a79e76cda16a56d5d2769e6802c125de112719aae725408c82ac7c5a8e2dd8`. The requested frame and exact PTS are also listed in the Pass 08 source-frame manifest.
- Local captures use Chrome 158 headless CDP mobile emulation at 392×853 CSS px, DPR 1.5, resulting in 588×1280 PNGs. No crop, registration, or color correction was applied.

## Changes

- Repositioned the six Level 12 rings and four rods to fit the source-visible cluster: the upper blue/green rods move over the orange and violet rings; the red and violet lower rings align with their source centers; the middle and lower green rails follow the sampled line positions.
- Reduced the Level 12 tube, rod, and metal-sleeve widths to match the compact appearance in this source frame. These style changes are scoped to Level 12; Level 11's existing calibration remains separate.
- Bumped the service worker cache to `rotate-rings-v14`.

## Same-frame comparison

| Measure | Before Pass 09 | After Pass 09 | Change |
| --- | ---: | ---: | ---: |
| Full-frame RGB MAE / 255 | 15.9117 | **13.0943** | −2.8174 |
| Board RGB MAE / 255, crop x20–568 / y330–1050 | 25.8536 | **20.5071** | −5.3465 |
| Full-frame pixels with max-channel Δ≤16 | 83.4084% | **88.0790%** | +4.6706 pp |
| Board pixels with max-channel Δ≤16 | 70.6681% | **79.5930%** | +8.9249 pp |

These are pixel-error diagnostics for one frame, not a fidelity percentage. The cream background and HUD account for much of the full-frame pixel agreement; the board-only measurements are more informative for the targeted geometry change. The raw values and hashes are in [`comparison.json`](comparison.json); [`level-12-opening-comparison.png`](level-12-opening-comparison.png) shows the source, prior layout, and revised layout side by side.

## Mobile touch check

At 392×853 CSS px and DPR 1.5, the replay used 30 interpolated touch-move events per drag. The ten source-unverified but locally legal releases cleared all pieces and reached 1,000 points. Remaining-piece counts fell from 10 to 0; the result dialog and score details appeared, with **zero JavaScript/runtime errors**. The exact local ordering and scores are preserved in [`touch-replay.json`](touch-replay.json), along with screenshot hashes and viewport state. The route follows the authored Level 12 dependency graph because the video ends this sampled segment at its opening frame. A separate fresh-profile check confirmed the bumped `rotate-rings-v14` worker controls a 392×853 page and reloads Level 1, game.js, and styles.css with network access disabled; see [`service-worker-check.json`](service-worker-check.json) and [`service-worker-offline-level-1-588x1280.png`](service-worker-offline-level-1-588x1280.png).

## Remaining gaps

- The local Level 12 release order, source scoring, blockers, and later states are not observable in this recording.
- The current tube geometry is still SVG rather than the source's rendered 3D pieces; highlights, sleeve shape, occlusion, and result art remain different.
- Only four levels have exact source-frame catalogs, while Levels 1–8 and later campaign progression still lack comparable source coverage.
- The recording contains mixed audio; original music and individual effects cannot be isolated. Local Web Audio is not claimed to match it.
- This is Chrome touch emulation, not a physical Android Chrome run.

## Reproduction

From the review worktree root:

1. Serve the page with `python3 -m http.server 8429 --directory rotate-rings`.
2. Launch headless Chrome with a dedicated profile and CDP port `20451` (for example `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome --headless=new --remote-debugging-port=20451 --user-data-dir=/private/tmp/rotate-rings-pass9-profile --no-first-run --no-default-browser-check --disable-gpu about:blank`).
3. Run `node rotate-rings/research/mobile-review-2026-12-06/pass-09/touch-replay.mjs`.
4. Rebuild the same-frame metrics and contact sheet with `python3 rotate-rings/research/mobile-review-2026-12-06/pass-09/compare_frames.py` (requires Pillow and NumPy).
5. Verify the evidence with `shasum -a 256 -c rotate-rings/research/mobile-review-2026-12-06/pass-09/SHA256SUMS.txt`.
