# Match Out! mobile review — pass 04

**Result: not passed at the 80–90% fidelity target.** This pass improves Level 2 coverage and verifies one objective triple and an offline navigation. It does not establish whole-game visual similarity.

## Reference frame and scope

- Official feature sources: [App Store listing](https://apps.apple.com/us/app/match-out/id6503449621) and [Google Play listing](https://play.google.com/store/apps/details?id=com.hungrystudio.matchout.match3d). The listings describe matching three identical 3D items, clearing the field, completing timed objectives, and using boosters. Google Play links a gallery of 15 screenshots; the source gallery's image CDN did not return image bytes during this pass.
- Gameplay recording: [Match Out! (by Hungry Studio) IOS Gameplay Video (HD)](https://www.youtube.com/watch?v=LTIpQTqAdgE), a third-party upload. A surviving partial fMP4 video stream in `/private/tmp/match-out-review.mp4.part` contains the 26-second source segment. AVFoundation decoded a frame requested at 26.000s to actual 25.9853039412s, 294×640. The extracted PNG exactly matches the archived source hash `6c29c2e9bba430f4e3f96c2363fb2309ecd79e98ad6b114fc0f4b982f856f04c` and is included here. The incomplete source video itself is not included.
- The recorded source shows a 05:00 timer, Bunny goal 18, seven-slot bar, and a dense mound of detailed 3D objects. The current build presents those core HUD values with a 63-object, two-layer pile.

## Changes

- Added custom glossy SVG art for orange and pear, replacing the Level 2 fallback emoji for those two produce types. The art is vector approximation, not the original 3D models.
- Matched Level 2 to the newly recovered frame: removed the unobserved `COLLECT 3 TO CLEAR` header, moved the seven-slot bar to the source vertical anchor, changed the Level 2 screen palette to measured source colors, widened the local board bounds from 360×351.8 to 380×371.3 CSS px, and increased Level 2 object tilt/jitter to break the rigid grid silhouette.
- Updated the service worker cache to `match-out-v14`. Its activation event now waits for both old-cache cleanup and `clients.claim()`.

## Touch and offline evidence

Chrome 158, mobile emulation, viewport 390×844 CSS px, DPR 1; input sent as CDP `touchStart`/`touchEnd`.

- Level 2 opened with 63 objects, `Bunny: 18 left`, and `05:00`. Six orange and six pear images loaded; broken image count was zero.
- Touched available Bunny objects `0`, `1`, `2`. The resulting state was 60 objects, `Bunny: 15 left`, and zero occupied bar slots. The viewport did not overflow.
- Confirmed `match-out-v14` was active and controlling the page. The app shell, styles, game module, audio module, orange SVG, and pear SVG were present in CacheStorage.
- Disabled Chrome's HTTP cache and network, then navigated to a fresh app document. The service worker controlled that document, the game started, and all board images loaded, including orange and pear. No uncaught browser exceptions were recorded.

## Local captures

- [Level 2 board](level-2-local-board-390x844.png) — SHA-256 `5d7281779560cb9bbf772ea7a9172a57039bf1726f71bfd3964eb9bf1008bccf`
- [After the Bunny triple](level-2-after-exposed-triple-390x844.png) — SHA-256 `3c091fc77727f5b6a71527fe0629f6082b49530d0904b0db0ba52e0a881cfd87`
- [Offline Level 2 board](level-2-offline-assets-390x844.png) — SHA-256 `ea0442f84fa84acc0c3d27182860d31e7b52b497f26dd9fae2b3ab01ae1aec7f`
- [Machine-readable replay](review.json)
- [Replay script](review.mjs)
- [Recovered source frame](source-level-2-25.9853.png)
- [Aligned local frame](aligned-local-level-2-294x640.png) and [3× absolute difference image](absolute-difference-x3.png)
- [Comparison metrics](comparison.json) and [comparison script](compare_frames.py)
- [`extract_source_frame.swift`](extract_source_frame.swift) reproduces the exact-time AVFoundation frame extraction. For a `.part` source file, copy the fMP4 stream to an `.mp4` path first so AVFoundation recognizes the container: `cp INPUT.mp4.part /tmp/match-out-truncated.mp4`, then `swift extract_source_frame.swift /tmp/match-out-truncated.mp4 source-level-2-25.9853.png 26`.
- Run `shasum -a 256 -c SHA256SUMS.txt` from this directory to verify the captures, comparison assets, JSON results, and scripts.

## Pixel comparison

The 390×844 local capture was resized to 294×640 using Pillow Lanczos. Frames were compared without crop, registration, or color correction.

| Region | RGB mean absolute error | Pixels with max-channel difference ≤16 |
|---|---:|---:|
| Full frame | 39.9377/255 | 44.09% |
| Header + goal | 9.4213/255 | 89.56% |
| Board + collection | 53.4436/255 | 25.93% |
| Boosters | 33.8314/255 | 41.19% |
| Bottom inset | 11.7745/255 | 87.45% |

These are raw error measurements, not similarity percentages. Header, goal, and empty background areas align much better than the board objects. The object art dominates the remaining pixel error.

## Remaining differences

- The local Level 2 field reads as a regular layered grid; the source frame is a denser, less regular mound.
- The local items are hand-drawn vector approximations with simplified shading. The source items are detailed 3D models with depth, materials, and soft ground shadows.
- The source frame is now recoverable and the full-frame and region MAE values are measured above. They still show substantial board mismatch; no SSIM or post-registration score is claimed.
- The recorded source audio is mixed with other recording content. Clean music/effect stems were not obtained and audio was not compared here.
- One Level 2 triple does not verify the complete campaign, level objectives, score/star thresholds, booster behavior, or game-over rules.
