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
