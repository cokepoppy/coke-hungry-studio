# Splash Buster — Pass 08: current Apple gallery and shot-corridor audit

**Whole-game verdict: NOT PASSED.** This pass archives the current Apple App Store gallery and compares its projectile-flame promo to a mobile Chrome touch capture. The gallery image depicts a different tower and level from the local run, so the ROI measurements below are effect diagnostics only. Product gameplay code was not changed in this pass.

## Official current reference

- Official listing: [Splash Buster on the Apple App Store](https://apps.apple.com/us/app/splash-buster/id6793949299), checked on 2026-12-07. The Apple lookup API identifies version **1.2.0** and returns six iPhone screenshots. The raw response, all six 552×1200 screenshot JPEGs, their hashes, and the selected full-resolution source are listed in [source-manifest.json](source-manifest.json).
- Selected source: screenshot 2, “REAL PHYSICS”, available as [552×1200 JPEG](source/store-screenshot-02-552x1200.jpg) and [1320×2868 PNG](source/store-screenshot-02-original.png). It shows a wood/ice tower, a flaming ball near impact, a red cannon, and a tall warm trail. It is a promotional composition, not a frame from a recorded play session.
- Gallery states are kept separate. Screenshot 1 shows a cage-rescue tower with “Balls 35” and “Rescue 0/5”; screenshots 3–4 show separate clear / rapid-fire layouts; screenshot 5 is a racing event; screenshot 6 shows a target-weakness aiming overlay. The local Level 1 is not substituted for any of those campaign states.
- The previously catalogued third-party [Lim Shi San gameplay walkthrough](https://www.youtube.com/watch?v=PgVV58heLI4) remains a legacy action clue. The video is 574 seconds long, but this pass could not retrieve its media stream from YouTube, so it adds no new source-frame claim. Apple screenshots contain no audio; the earlier YouTube AAC decode was silent.

## Local mobile touch capture

[capture-trajectory.mjs](capture-trajectory.mjs) drives Chrome 158 with Android mobile/touch emulation at **440×956 CSS px, DPR 1**, close to the official screenshot's aspect ratio. The local Level 1 state at `00:03` has 20 shots and eight targets. A touch aim drag fires one shot: ammo changes **20→19**, no runtime errors or viewport overflow are recorded. Captures are [before the drag](store-layout-apple-v12-plume-before-touch-440x956.png), [150 ms after the shot](store-layout-apple-v12-plume-after-touch-440x956.png), and [420 ms after the shot](store-layout-apple-impact-baseline-after-touch-440x956.png). Both replay JSON files record the touch inputs and screenshot hashes.

## Same-size diagnostic

The local 440×956 captures are resampled with Lanczos to the 552×1200 Apple JPEG size without crop, registration, or color correction. In the manually selected central corridor `(230,450)–(322,900)`, the 150 ms plume capture has RGB MAE **86.4256/255** and warm-mask IoU **0.0868**; the 420 ms impact capture has MAE **87.4368/255** and IoU **0.1133**. Raw values and hashes are in [comparison.json](comparison.json); the repeatable calculation is [compare_apple_flame.py](compare_apple_flame.py).

These values are **not similarity percentages**. The promotional screenshot's tower, board state, HUD, and projectile location differ from local Level 1. The official screenshot says “Balls 35” and has a rescue counter, while the local touch replay begins with 20 shots and eight targets. The comparison is retained to make the art/trajectory gap reviewable, not to imply a same-state match.

## Main gaps

- The current gallery uses authored 3D materials, depth, shadows, debris, and animal-cage objects; the local game still uses approximate Canvas geometry and a generated carnival scene.
- Current store screenshots span distinct tower, rapid-fire, racing-event, and aiming states. This pass does not reconstruct those screens or their campaign transitions.
- Projectile timing and flame/impact shape remain approximate. The available third-party capture is not the current App Store build, and its media stream could not be retrieved for fresh frame-by-frame comparison.
- Original music and individual shot, impact, and rescue effects cannot be recovered from the Apple stills. The older YouTube audio decode was silent, so local synthesized audio remains unverified.
- No physical Android handset or sustained frame-rate profile was used.

No product-code change is made from a mismatched promotional state. Splash Buster remains **NOT PASSED** and is not release-ready.

## Reproduction and integrity

From the review worktree root:

```sh
CAPTURE_LABEL=apple-v12-plume VIEWPORT_WIDTH=440 VIEWPORT_HEIGHT=956 VIEWPORT_DPR=1 CAPTURE_AFTER_SHOT_MS=150 node splash-buster/research/mobile-review-2026-12-07/pass-08/capture-trajectory.mjs
python3 splash-buster/research/mobile-review-2026-12-07/pass-08/compare_apple_flame.py
shasum -a 256 -c splash-buster/research/mobile-review-2026-12-07/pass-08/SHA256SUMS.txt
```

All Pass 08 source, captures, reports, and scripts are covered by [SHA256SUMS.txt](SHA256SUMS.txt).
