# Mobile fidelity review — pass 05

Date: 2026-12-03. Target: Splash Buster Stage 6 wood tutorial, six ammo spends, empty platform, and the beginning of the clear transition.

## Source access and confidence

- The first-party [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.splashbuster) and [Apple App Store listing](https://apps.apple.com/us/app/splash-buster/id6793949299) were reachable. Their current descriptions confirm drag aiming, trajectory/power adjustment, limited ammo, wood crates, and chain-reaction destruction. They do not specify Stage 6's exact layout or target count.
- The [developer site](https://www.hurelax.com/) returned no readable text in the browser fetch. The [YouTube recording](https://www.youtube.com/watch?v=PgVV58heLI4) could not be opened by the web text fetch, but the local source MP4 was readable. Its SHA-256 is `09a4926f50e6aaaa5cd5a5e437cb79060876739f87f71ec85448139e8154f6e3`, matching prior audits. This is third-party gameplay footage, not an official developer capture.
- Source PNGs are stored outside this repository. [`extract-source-frames.swift`](extract-source-frames.swift) re-extracts them with AVFoundation at zero time tolerance. [`source-stage6-wood.json`](source-stage6-wood.json) and [`source-stage6-wood.csv`](source-stage6-wood.csv) record the MP4 hash, requested and decoded times, 15,360 timebase PTS values, and PNG SHA-256 hashes.
- The Stage 6 timer already reads `01:05` in the source at the first board frame, while the local harness seeds the stage clock at `00:00`; times below are compared relative to the source board's appearance at 66.0 s and the local Stage 6 load.

## Source frame observations

| Requested time | Decoded time | PTS | Observation |
|---:|---:|---:|---|
| 66.00 s | 66.000 s | 1,013,760 | Wood tower, pool scene, and 25 ammo; tutorial is not yet visible. |
| 66.25 s | 66.233 s | 1,017,344 | Dark tutorial fade begins. |
| 66.75 s | 66.733 s | 1,025,024 | “New Item / Wood” prompt and the “Hit the wood to knock it down!” instruction are visible. |
| 68.25 s | 68.233 s | 1,048,064 | The prompt remains; the next sampled frame at 68.5 s is back to the playfield. |
| 70.50 s | 70.500 s | 1,082,880 | Ammo 25→24. |
| 70.75 s | 70.733 s | 1,086,464 | Ammo 24→23. |
| 72.00 s | 72.000 s | 1,105,920 | Ammo 23→22. |
| 72.25 s | 72.233 s | 1,109,504 | Ammo 22→21. |
| 73.75 s | 73.733 s | 1,132,544 | Ammo 21→20. |
| 74.00 s | 74.000 s | 1,136,640 | Ammo 20→19. |
| 76.25 s | 76.233 s | 1,170,944 | Empty poolside platform, 19 ammo. |
| 76.50 s | 76.500 s | 1,175,040 | Clear-scene fade begins. |
| 77.25 s | 77.233 s | 1,186,304 | Splash Buster logo and carousel are visible. |

The source spends happen in pairs, separated by time for the wood stack to fall. The source footage does not show a target counter or expose the exact weak-point/support data.

## Local mobile touch replay

[`replay.mjs`](replay.mjs) seeds the web app at Level 6, sets 390×844 and 360×800 mobile viewports, and dispatches real CDP `touchStart` / `touchEnd` events. It writes every local screenshot, trace state, and SHA-256 to [`replay.json`](replay.json). To rerun, serve the repository root on port 4347 and expose a Chrome DevTools Protocol page on port 9257; override `SPLASH_BUSTER_BASE_URL` or `SPLASH_BUSTER_DEBUG_PORT` if needed.

| Local elapsed | Action/result | Source-relative time |
|---:|---|---:|
| 0.101 s | 25 ammo, wood tower, no card; 390×844. | 66.0 s board frame. |
| 1.464 s | Full card at 360×800, 25 ammo; no viewport overflow. | 67.5 s card frame (1.5 s after board entry). |
| 2.533 s | Card dismissed with touch at 390×844. | 68.5 s card-off frame (2.5 s after board entry). |
| 4.464 / 4.796 / 6.120 / 6.436 / 7.979 / 8.297 s | Six touches spend 25→19 ammo. | Source spends at 4.5 / 4.733 / 6.0 / 6.233 / 7.733 / 8.0 s after board entry; local input is 0.04–0.30 s later. |
| 10.564 s | Empty platform, 19 ammo, zero targets. | 76.233 s source frame is 10.233 s after board entry; local capture is about 0.33 s later. |
| 10.981 / 11.711 s | Clear-reveal start / expanded local celebration capture. | Source fade starts at 10.5 s after board entry; logo and carousel are visible by 11.233 s. |

There were no uncaught browser errors. Stable states at both viewports fit without overflow. Shot-4 and shot-6 captures briefly reported document overflow while the existing screen-shake animation was active; later settled/clear states did not. The source uses a continuous run timer, so local Stage 6's per-stage timer is not a direct display match.

## Pixel comparison

Local PNGs were resized to 288×640 with Lanczos and compared to the closest source frame. No registration, crop, or color correction was applied.

| Frame | Raw RGB mean absolute error | Channels within 16/255 |
|---|---:|---:|
| Board, source 66.0 s | 62.30/255 | 8.36% |
| Wood card, source 67.5 s | 27.56/255 | 31.72% |
| Empty platform, source 76.233 s | 39.14/255 | 37.48% |
| Reveal start, source 76.5 s | 60.06/255 | 19.52% |
| Expanded clear scene, source 77.233 s | 47.93/255 | 39.58% |

These are image-error measurements, not similarity percentages. The card is the closest frame; the playfield and clear art still differ substantially.

## Changes and remaining gaps

- Replaced the old Level 6 fruit-stand layout with a wood-crate tower, poolside backdrop, 25-shot counter, source-like wooden intro card, and touch-to-dismiss flow.
- Tuned Stage 6-only shot speed/cooldown and settle/reveal timing to replay the observed paired ammo spends and the empty-platform/clear timing. The local six target anchors are inferred from the six visible ammo spends; the source's actual target logic is unobservable.
- The source has detailed 3D props, wood textures, perspective, and full rigid-body debris. The local tower, pool, slide, cannon, and debris are 2D Canvas approximations; full-stage MAE remains high.
- The local clear scene uses existing generated carousel/garden artwork. Its lighting, logo reveal, fireworks, and 3D carousel do not match the source frame sequence exactly.
- The original audio stream in the available recording decoded to silence in the previous pass; no original stems were found. Local Web Audio remains synthesized and cannot be judged against the unavailable original mix.
- Only this Stage 6 segment was replayed. Other levels, progression after Stage 2, exact objective rules, and full-run audio remain unverified. This pass does **not** establish 80–90% fidelity.

See [`SHA256SUMS.txt`](SHA256SUMS.txt) for local capture/trace checksums and [`../../../FIDELITY_SCORECARD.md`](../../../FIDELITY_SCORECARD.md) for the overall decision.
