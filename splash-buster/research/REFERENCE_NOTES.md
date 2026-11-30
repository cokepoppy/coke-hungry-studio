# Splash Buster reference notes

Research date: 2026-11-30. Product: **Splash Buster: Smash Fest 3D**, Nebula Studio. The review focused on first-party store descriptions and the available YouTube gameplay listings. Keep any original app assets out of this repository.

## Sources and confidence

| Source | Evidence used | Confidence |
|---|---|---|
| [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.splashbuster) | Exact title, Nebula Studio, cannon/ball physics puzzle description, limited ammunition and three-star clears; examples include jars, crates, stones, ice, barrels, and traps. | First-party listing; useful feature summary, not a full rules manual. |
| [Apple App Store listing](https://apps.apple.com/us/app/splash-buster/id6793949299) | Explicitly describes drag adjustment for angle, power, and trajectory; aiming for structural weak points; explosive barrels and traps; limited ammo; three-star stage rating; glass, wood, stone, and ice. | First-party listing; clearest public control and objective description. |
| [HURELAX / Nebula Studio](https://www.hurelax.com/) | Official developer website linked from the store listings. No game-specific public level guide was found in search. | First-party corporate/support source; no detailed game mechanics located. |
| [Lim Shi San gameplay walkthrough](https://www.youtube.com/watch?v=PgVV58heLI4) | YouTube result title “Splash Buster Smash Fest 3D - Gameplay walkthrough - 2026/09/24”; uploader Lim Shi San; dated 2026-09-24 in search results. | Third-party gameplay source, not an official channel. Video page fetch was throttled during this audit. |
| [Bamsi Gaming 1–50 walkthrough](https://www.youtube.com/watch?v=SbghO7Bgf7k) | Search result title “Splash Buster Smash Fest 3D All Levels 1-50 Gameplay Walkthrough”; dated 2026-09-11. Its description claims trajectory aiming, limited ammo, tower collapse, and domino reactions. | Third-party source. Description text is not treated as direct frame evidence. |

The studio site was not directly readable through the web search provider during this audit. Its support domain and official links are corroborated by the store pages. Search did not locate an official Splash Buster YouTube channel or official gameplay capture; the two linked videos are labeled as third-party instead of being presented as developer footage.

## Rules established from first-party listings

| State/action | Supported behavior | Evidence status |
|---|---|---|
| Start a stage | A cannon and a limited supply of balls are used against a 3D structure. | Directly stated in both store listings. |
| Aim | Drag to change launch angle, power, and trajectory. | Directly stated in the App Store listing. |
| Shoot | Fire a heavy ball at a structural weak point. | Directly stated in the store descriptions. |
| Impact | Objects wobble, break, topple, or shatter; an explosive barrel or mechanical trap can trigger broader collapses. | Directly stated as feature/rule copy. Exact collision/chain algorithm is unknown. |
| Clear | Finish the arena within the available ammunition; stages award up to three stars. | Directly stated in the Google Play listing. Exact star thresholds are not listed. |
| Materials | Wood/cardboard, glass jars, stone, ice, fruit containers, and rubber ducks appear in the feature copy. | Directly stated examples; not evidence of the first-stage sequence. |

## Video and frame-by-frame review status

The available YouTube search results provided titles, uploader/date metadata, and descriptions. Opening the gameplay page through the web provider was throttled. The computer-use browser created a tab, but the tab reader timed out twice before returning a video frame. Therefore this audit has **no verified decoded timestamps, PTS ledger, frame hashes, measured FPS, or source audio measurements**. No timings, exact initial layouts, or sound-to-action relationships are invented below.

For a later full frame audit, use the `tools/extract_video_window.swift` or `tools/video_frame_audit.py` workflow documented in the Solitaire Master reference project's research playbook, once the video is available to the reviewer. Useful windows would be the first tutorial shot, an explosive-barrel chain, one miss/retry, and a stage-clear/star result. Record first changed frame, projectile travel, impact, settling, target count change, and result timing separately.

## Implementation mapping

- Touch drags on the arena adjust angle and power; the preview follows a gravity arc. A separate **FIRE!** button launches the ball.
- Shots are finite. A direct hit destabilizes a connected group; barrel impacts add a radial blast. Targets clear through staggered fall/shatter feedback.
- Wood, glass, stone, ice, fruit containers, and barrels have separate visual treatments and sound cues. The first eight layouts are authored; later levels remix the same object families deterministically.
- Stars depend on remaining shots. The exact source thresholds and coin reward loop were not available, so these values are authored to give the web version a complete progression loop.
- Audio uses original Web Audio tones/noise: a quiet plucked bed, cannon report, filtered impact, glassy shatter, explosive low burst, and a short win flourish. No recording was copied. The game page did not provide clean isolated original audio stems.

## Fidelity limits

The mechanics are a structured approximation: each group uses authored dependencies and cascade timing instead of the source game's full 3D rigid-body simulation. Store screenshots/search excerpts establish material families, but the current review could not inspect the actual gameplay frames or soundtrack. Later level layouts, exact UI spacing, shot speed, scoring, star thresholds, monetization, and source audio remain unverified. The web recreation keeps the supported aim → fire → impact/chain → limited-ammo clear loop while leaving those uncertain details explicit.
