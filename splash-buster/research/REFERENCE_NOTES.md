# Splash Buster reference notes

Audit date: 2026-12-02. Product: **Splash Buster: Smash Fest 3D**, Nebula Studio. The game was reviewed from first-party store material and a decoded third-party gameplay recording. Three official Google Play screenshots and local 390×844 mobile captures are stored under [`mobile-review-2026-12-02/`](mobile-review-2026-12-02/). Source gameplay frame PNGs and the downloaded video are not stored here; selected timestamps, PTS values, and PNG hashes are preserved in [`source-frame-manifests/`](source-frame-manifests/) for rechecking.

## Sources and confidence

| Source | Evidence used | Confidence |
|---|---|---|
| [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.splashbuster) | Official feature copy and three official portrait screenshots. The screenshots show a top-left ball count, top-right settings button, centered stacked tower, centered foreground cannon, and a bright green carnival/garden background. | First-party; strong visual evidence for the play screen, not a complete rulebook. |
| [Apple App Store listing](https://apps.apple.com/us/app/splash-buster/id6793949299) | Drag changes angle, power, and trajectory; players target weak points; limited ammo, material families, traps/barrels, and three-star clears. | First-party rules summary. |
| [HURELAX / Nebula Studio](https://www.hurelax.com/) | Developer site linked by the stores. No detailed stage guide was located. | First-party company/support source. |
| [Lim Shi San gameplay walkthrough](https://www.youtube.com/watch?v=PgVV58heLI4) | Decoded 288×640, 30 fps gameplay frames from the tutorial and the first clear. This is a third-party recording, not developer footage. | Direct frame evidence for one stage and result sequence. |
| [Bamsi Gaming 1–50 walkthrough](https://www.youtube.com/watch?v=SbghO7Bgf7k) | Listing title and description only. | Third-party; not used for exact frame claims. |

The Play page's three linked screenshots were inspected at 166×296 display size and saved as `google-play-screen-1.jpg` through `google-play-screen-3.jpg`. They show the sparse HUD and centered composition. One store screenshot reads **Balls 28**; the first-stage tutorial recording reads **Balls 20**. The web build uses 20 for the first stage, matching the tutorial sequence; the store screenshot may be another stage or a different build.

## Verified first-stage frame audit

The YouTube gameplay recording was inspected as a 288×640 / 30 fps stream. The source video SHA-256 is `09a4926f50e6aaaa5cd5a5e437cb79060876739f87f71ec85448139e8154f6e3`; its source time scale is 15,360. Sampled frame manifests and per-frame PNG hashes are in [`source-frame-manifests/`](source-frame-manifests/) (`shot-01.*`, `shot-02.*`, `clear.*`). The decoded source frames and video remain outside this repository; the local web captures are kept in `mobile-review-2026-12-02/`.

| Requested time | Decoded actual time | Source PTS | Observed event |
|---:|---:|---:|---|
| 0.00–3.40 s | Sampled every 0.5 s; 3.400 s keyframe | 52,224 | Tutorial bubble says “Tap to shoot a ball!”; ball count stays at 20. |
| 3.45 s | 3.433333 s | 52,736 | Ball count changes 20→19; muzzle flash begins. |
| 3.90 s | 3.900000 s | 59,904 | First projectile reaches the tower. |
| 4.00 s | 4.000000 s | 61,440 | Tower pieces have begun to separate and fly. |
| 4.45 s | 4.433333 s | 68,096 | The follow-up prompt “Knock everything down before your balls run out!” appears while the first cascade continues. |
| 7.00–12.75 s | 12.733333 s keyframe | 195,584 | Scene settles with a small remainder on the pedestal; ball count is still 19. The settings drawer appears briefly during the pause. |
| 12.80 s | 12.800000 s | 196,608 | Second ball is spent: 19→18. |
| 13.30–13.35 s | 13.300000–13.333333 s | 204,288–204,800 | Second shot reaches the remaining stack; pieces scatter. |
| 14.50 s | 14.500000 s | 222,720 | Loose blocks have cleared the play area. |
| 16.50 s | 16.500000 s | 253,440 | Screen fades into the “Splash Buster” celebration. |
| 17.60 s | 17.600000 s | 270,336 | Logo, fireworks/confetti, and carousel are fully visible. |
| 19.70 s | 19.700000 s | 302,592 | Celebration transitions back toward play. |

The timestamps come from frame requests at 50 ms intervals around both shots and 100 ms intervals around the result. `actual_seconds` and PTS values were read from `tools/extract_video_window.swift` output with zero requested time tolerance. The exact selected frame hashes are preserved in the manifests. No original gameplay frame image is committed.

## Rules and control interpretation

| State/action | Observed or stated behavior | Evidence |
|---|---|---|
| Aim | Store copy explicitly says drag adjusts angle, power, and trajectory. | First-party App Store text. |
| Fire | The gameplay tutorial says “Tap to shoot a ball!”; the ball count drops on the tap. | Video frame sequence above. |
| Practical mobile control | Tap a block to aim/fire; drag to tune the shot, then release to fire. | Implementation that reconciles the tutorial with the store's drag-aim description. |
| Impact | Shots break supports and trigger a larger fall; the first shot leaves a small remainder, then a second shot clears it. | One decoded first-stage playthrough. The full 3D collision rules remain unknown. |
| Clear | Limited balls, target destruction, and up to three stars are supported by the store descriptions. | First-party store copy. Exact star thresholds were not listed. |
| Material/obstacle set | Colorful blocks, jars/cans, wood, ice, glass, barrels, and traps are mentioned by the store. | First-party feature copy; not all are visible in this first-stage clip. |

The first-party screenshots and recording agree on the key screen composition: a centered tower above a raised platform, a large cannon in the lower foreground, open sky/grass, a ball count, and a settings control. The recording also shows four locked power-up badges and a small tutorial bubble. The web play screen was rearranged around those elements; the timer bubble present in the third-party capture was not copied because it is absent from the first-party screenshots and may be capture/build-specific.

## Local mobile touch check

Chrome mobile emulation used a 390×844 viewport and actual CDP touch events. The first-stage sequence was:

1. Drag/release from screen point `(200, 460)` to `(200, 398)`: visible ball count 20→19; the tutorial bubble disappears; the upper support group falls; three bottom targets remain.
2. Tap at `(200, 462)`: ball count 19→18; the remaining target group clears and the full-screen celebration appears.

The local stage therefore clears in two shots, matching the audited shot count and staged clear pattern. The settings rail also opened by touch, the music toggle changed state, and the gear closed the drawer. Touching **Next Stage** changed the level to 2 (Glass Garden) and reset the ammo counter from 18 to 24. Screenshot evidence produced by the recreation is kept under `research/mobile-review-2026-12-02/`; these are local web-build screenshots, not source assets. The second pass is normalized to 390×844 and includes its [capture manifest](mobile-review-2026-12-02/pass-02/manifest.json), first-impact, second-impact, result-reveal, and Level 2 states.

## Visual and gameplay gap list

| Area | Change in this pass | Remaining source gap |
|---|---|---|
| Play HUD | Removed the invented stage/coin/goal panels and separate FIRE button. Added sparse Balls counter and gear, plus the recorded tutorial cue. | Exact typography, counters, and all settings details have not been measured against a device capture. |
| Camera/layout | Centered the tower and foreground cannon; added a generated 3D-style carnival background with source-like tent, coaster, trees, and Ferris wheel; repainted the first-stage colored pieces as glossy striped cylinders and changed the cannon body to source-like red with gold stars. | The background is an original generated approximation guided by the store screenshot, not a source asset. Tower pieces and cannon remain hand-drawn 2D Canvas forms; the source has true perspective, exact meshes, richer lighting, and authored props. |
| Controls | Tap-to-shoot and drag-release aiming are supported. | The source's precise drag sensitivity, auto-aim correction, and device physics remain unknown. |
| First level | Rebuilt the stage so the first weak-support hit drops the upper group and a second shot clears the three remaining targets. | The cascade is a connected-group approximation rather than the source rigid-body solver. Remaining block poses do not match each source frame. |
| Clear scene | Added the “Splash Buster” logo, a generated carousel cutout, a perspective walkway, fireworks-like glow, and a delayed celebration. | Carousel art is a generated approximation guided by the third-party reference frame, not a source asset. The source fireworks, exact lighting, environment, animation timing, and transition are not pixel-matched; the web build retains a result/continue UI. |
| Later stages | Eight existing authored layouts remain, with deterministic remixes after them. | No frame-by-frame source level audit has been done for these layouts. |
| Music/SFX | Kept original Web Audio synthesis for music, firing, impacts, shattering, barrels, and win cues. | The YouTube audio stream (SHA-256 `6795a5c34b4299181c493779bc4449bd4197a17f8e1229d34c67fa8ad4de5966`) is AAC, 44.1 kHz, 128 kbps, 573.9 s, but decoded to all-zero PCM across the full downloaded track (zero non-zero samples after 48 kHz stereo PCM conversion). No original stems or audible reference samples were available. Exact source music/effects are unverified. |

## Second-pass clear-scene comparison (2026-12-02)

The third-party recording's clear frames were re-opened from the saved timestamp/hash ledger. At 16.0 s the target has cleared and the empty park platform remains; at 16.5 s the screen dims and the logo begins revealing; at 17.6 s the complete logo, carousel, fireworks/confetti, garden ring, flags, fence, lamps and path are visible; at 19.6 s the overlay has faded back to the empty play scene. See the selected [frame ledger](source-frame-manifests/clear.json) and [pass-03 review](mobile-review-2026-12-02/pass-03/README.md) for PTS values, hashes and local captures.

The local pass-02 result screen used a separate starfield and plain walkway, with the cleared stage objects still underneath. Pass 03 instead dims the same park background used during play, hides the game canvas on the result screen, and adds CSS scenery for the circular pad, flags, fence, lamps, bushes and tiled path. A small inline cannon mark was added to the title; title and carousel positions were moved against the 17.6 s source frame. The original video frames remain outside the repository; only the source video URL and reproducible timestamps/PTS/frame hashes are committed.

Chrome 159 touch emulation at 390×844 / DPR 2 replayed the whole first-stage clear: 20 balls and 8 targets; drag `(200,460)→(200,398)` spent one ball and left 3 targets; tap `(200,462)` spent the second ball, left 0 targets, and opened the clear screen. Four local JPEG captures and their SHA-256 hashes are in `mobile-review-2026-12-02/pass-03/`. The next-stage button appears after the scene reveal so the mobile web build remains navigable. The third-party clip does not establish whether the original waits for a tap; the exact progression trigger therefore remains unverified.

The carousel, background, lights and garden shapes are still generated or CSS approximations rather than the source's rendered 3D assets. The source screenshot/recording is too limited to verify full geometry, exact typography and animation timing, and the initial tower plus later stages still differ. Source audio remains unavailable: the prior AAC stream decoded to all-zero PCM, and no original music/effect stems were found. This pass makes **no 80–90% overall fidelity claim**.

## Fidelity status after pass 03

The first-stage touch sequence remains consistent with the available recording, and the victory scene now follows more of its observed park-and-carousel composition. The stored local captures cover tutorial setup, first-shot cascade, clear reveal and delayed navigation. This game remains **not passed** toward the 80–90% target: the core 3D physics, source meshes/materials, exact tower/level data, later layouts, full settings/progression UI and original soundtrack/effects remain unverified or approximate.

## Mobile source-aligned replay pass 04 (2026-12-03)

This pass reopened dense source frames from the same third-party [YouTube gameplay recording](https://www.youtube.com/watch?v=PgVV58heLI4) and added the 19–22 s transition window to [`source-frame-manifests/transition.json`](source-frame-manifests/transition.json). The recording is 288×640 at 30 fps with a 15,360 time scale. Source PNGs and the video remain outside the repository; the manifest retains exact timestamps, PTS, and PNG hashes.

The new recording resolved progression behavior that pass 03 had left uncertain: after the two-shot clear, the celebration fades to an empty playfield around 19.5 s; Stage 2 appears at 20.8 s with 20 balls and the timer continuing at `00:20`. Pass 04 now mirrors that interval, removes the web-only stars/continue controls, resets the empty platform, preserves the run timer, and automatically loads the observed purple tower/candy backdrop as Stage 2. The older pass-03 manual-next/24-ball behavior is historical and superseded.

Chrome 158 mobile emulation (390×844 CSS px, DPR 1) replayed real CDP touch taps. The first tap spent ball 20→19 at local 3.733 s (source cue 3.433 s; roughly 0.3 s harness delay); the second spent 19→18 at 12.835 s (source cue 12.833 s). The clear result appeared at 16.503 s, the comparison capture was at 17.603 s, the empty field at 19.504 s, and Stage 2 at 20.811 s. The final Stage 2 state was level 2 / timer `00:20` / 20 balls / 8 targets. There were no browser exceptions or viewport overflow. The v8 service-worker cache also reloaded Stage 2 while network emulation was offline with no exceptions. See the [pass-04 review](mobile-review-2026-12-03/pass-04/README.md), [touch trace](mobile-review-2026-12-03/pass-04/touch-trace.json), [offline check](mobile-review-2026-12-03/pass-04/offline-check.json), and [local screenshot hash ledger](mobile-review-2026-12-03/pass-04/SHA256SUMS.txt).

The first-shot tip is dimmed and resized against the 3.4 s source frame. The clear-scene logo, HUD visibility, fireworks, carousel width, timing, empty return, and automatic transition were tuned from the new frame sequence. Stage 2 was rebuilt from the 20.8 s frame with 20 balls and a continuous timer.

Full-frame RGB error was measured after resizing each 390×844 local capture to 288×640 with Lanczos, without further registration: tutorial 43.26/255 MAE, clear scene 41.12/255, empty transition 48.18/255, Stage 2 60.19/255. These raw errors are not similarity percentages; they confirm substantial artwork differences and do not establish the 80–90% target.

Audio check: the AAC reference decodes to zero-valued PCM (the prior full-track decode and this pass's 3–19 s sample both had zero peak/RMS). With touch activation, the local AudioContext reached `running` at 48 kHz and generated 103 oscillator / 12 buffer-source nodes with both music and effects enabled. This verifies the web audio path only. The source music and effect timbres remain unverifiable because the available recording is silent and no original stems were found.

### Decision after pass 04

The mobile touch flow and the first two level transitions now have replayable evidence, but **Splash Buster is still not passed**. The source uses richer rendered 3D art, full physics and collapse poses differ, only two levels have been audited, and source audio is unavailable. The [scorecard](../FIDELITY_SCORECARD.md) records the current differences without claiming 80–90% fidelity.

## Stage 6 wood tutorial / mobile replay pass 05 (2026-12-03)

The official [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.splashbuster) and [Apple App Store listing](https://apps.apple.com/us/app/splash-buster/id6793949299) were reachable on this date. Their current copy confirms trajectory/angle/power aiming, limited ammunition, destructible wood crates, and chain reactions; neither listing documents Stage 6 geometry or its tutorial sequence. The [HURELAX developer page](https://www.hurelax.com/) returned no readable text in the browser fetch. The [YouTube gameplay page](https://www.youtube.com/watch?v=PgVV58heLI4) was not readable through the web text fetch, but the existing local MP4 was readable and its SHA-256 still matches the prior source record (`09a4926f50e6aaaa5cd5a5e437cb79060876739f87f71ec85448139e8154f6e3`). The frame claims below therefore remain evidence from third-party footage, not an official developer capture.

The source extract uses a zero-tolerance AVFoundation frame generator and writes source-frame PNGs outside this repository. [`pass-05/extract-source-frames.swift`](mobile-review-2026-12-03/pass-05/extract-source-frames.swift) can recreate them from the same MP4; [`pass-05/source-stage6-wood.json`](mobile-review-2026-12-03/pass-05/source-stage6-wood.json) and `.csv` store actual decoded timestamps, 15,360 timebase PTS values, and PNG SHA-256 hashes. The first source board frame is 66.000 s (PTS 1,013,760); the wood card starts at 66.233 s (request 66.25), is fully present at 66.733 s (request 66.75), and is gone by 68.500 s. The source timer is continuous from earlier stages, while the local seeded Stage 6 timer begins at 00:00.

| Source clip time (requested; decoded actual) | Source observation | Local replay observation |
|---:|---|---|
| 66.00 s | Wood tower, pool scene, 25 shots; no tutorial yet. | 390×844 Stage 6 starts with 25 shots and the authored wood stack. |
| 66.25–68.50 s | “New Item / Wood” fades in; the prompt is fully present by 66.733 s; “Tap to Continue” is gone by 68.5 s. | Card is visible at local 1.464 s in 360×800 and dismissed by touch at 2.533 s. |
| 70.50, 70.733, 72.00, 72.233, 73.733, 74.00 s | Ammo decrements 25→19 across six spends; the pile falls between pairs. | Touches at local 4.464, 4.796, 6.120, 6.436, 7.979, and 8.297 s decrement 25→19. Target counts at the immediate snapshots are 6, 6, 4, 4, 2, 2; falling targets continue clearing after the sixth tap. |
| 76.233 s (request 76.25) | Empty poolside platform with 19 ammo. | Empty local platform is captured at 10.564 s, about 0.33 s after the source-relative timestamp, with 19 ammo and no targets. |
| 76.500 and 77.233 s (request 77.25) | Clear-reveal starts, then the logo and carousel become visible. | Local reveal start is captured at 10.981 s and the expanded scene at 11.711 s. |

The CDP replay is in [`pass-05/replay.mjs`](mobile-review-2026-12-03/pass-05/replay.mjs); [`pass-05/replay.json`](mobile-review-2026-12-03/pass-05/replay.json) records the browser, viewport, touch points, state snapshots, screenshots, hashes, and uncaught errors. Chrome 158 mobile emulation used 390×844 and 360×800 viewports. No uncaught browser errors occurred. Stable states at both viewports fit without overflow; shot-4 and shot-6 captures briefly reported overflow while the existing screen-shake animation was active.

Unregistered full-frame RGB comparisons resize local captures to 288×640 with Lanczos. Raw MAE is **62.30/255** for the board, **27.56/255** for the wood tutorial, **39.14/255** for the empty platform, **60.06/255** for the reveal start, and **47.93/255** for the expanded celebration. These are image-error measurements, not similarity percentages. The tutorial frame is closest; the 3D waterpark, wood assets, lighting, textures, and celebration art remain visibly different.

Local six-target anchors and faster Stage 6-only projectile/cooldown settings are calibrated to the observed six ammo spends. The source clip does not reveal its target counter or exact weak-point/support data, so this is a playable inference, not verified source logic. The local physics remains a 2D grouped-cascade approximation. Original music/effect stems remain unavailable; the same source audio check documented in pass 04 decoded to silent PCM. Only this Stage 6 segment was replayed; this does **not** establish 80–90% fidelity for the game.
