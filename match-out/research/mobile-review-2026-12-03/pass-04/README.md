# Match Out! mobile review — pass 04

**Result: not passed at the 80–90% fidelity target.** This pass improves Level 2 coverage and verifies one objective triple and an offline navigation. It does not establish whole-game visual similarity.

## Reference frame and scope

- Official feature sources: [App Store listing](https://apps.apple.com/us/app/match-out/id6503449621) and [Google Play listing](https://play.google.com/store/apps/details?id=com.hungrystudio.matchout.match3d). The listings describe matching three identical 3D items, clearing the field, completing timed objectives, and using boosters. Google Play links a gallery of 15 screenshots; the source gallery's image CDN did not return image bytes during this pass.
- Gameplay recording: [Match Out! (by Hungry Studio) IOS Gameplay Video (HD)](https://www.youtube.com/watch?v=LTIpQTqAdgE), a third-party upload. The archived Level 2 frame at 25.9853s has source PNG SHA-256 `6c29c2e9bba430f4e3f96c2363fb2309ecd79e98ad6b114fc0f4b982f856f04c`, but neither the source PNG nor a playable local copy of the source video is present in this worktree. No new source/local pixel diff was possible.
- The recorded source shows a 05:00 timer, Bunny goal 18, seven-slot bar, and a dense mound of detailed 3D objects. The current build presents those core HUD values with a 63-object, two-layer pile.

## Changes

- Added custom glossy SVG art for orange and pear, replacing the Level 2 fallback emoji for those two produce types. The art is vector approximation, not the original 3D models.
- Updated the service worker cache to `match-out-v13`. Its activation event now waits for both old-cache cleanup and `clients.claim()`.

## Touch and offline evidence

Chrome 158, mobile emulation, viewport 390×844 CSS px, DPR 1; input sent as CDP `touchStart`/`touchEnd`.

- Level 2 opened with 63 objects, `Bunny: 18 left`, and `05:00`. Six orange and six pear images loaded; broken image count was zero.
- Touched available Bunny objects `0`, `1`, `2`. The resulting state was 60 objects, `Bunny: 15 left`, and zero occupied bar slots. The viewport did not overflow.
- Confirmed `match-out-v13` was active and controlling the page. The app shell, styles, game module, audio module, orange SVG, and pear SVG were present in CacheStorage.
- Disabled Chrome's HTTP cache and network, then navigated to a fresh app document. The service worker controlled that document, the game started, and all board images loaded, including orange and pear. No uncaught browser exceptions were recorded.

## Local captures

- [Level 2 board](level-2-local-board-390x844.png) — SHA-256 `9176a33fa7898de62a8aa9b3f812603130513bad2957095647fefd2927ea8a13`
- [After the Bunny triple](level-2-after-exposed-triple-390x844.png) — SHA-256 `6fa2f799a9ede62c82a608caf787a066c5f1cee60cec2f58cceb16ed8ad5333b`
- [Offline Level 2 board](level-2-offline-assets-390x844.png) — SHA-256 `4283b0ae0ecd2df02188d780254f27a54bf46c79c034bc0f316e97572237ed4d`
- [Machine-readable replay](review.json)
- [Replay script](review.mjs)
- `SHA256SUMS.txt` verifies the PNG captures, JSON result, and replay script.

## Remaining differences

- The local Level 2 field reads as a regular layered grid; the source frame is a denser, less regular mound.
- The local items are hand-drawn vector approximations with simplified shading. The source items are detailed 3D models with depth, materials, and soft ground shadows.
- A fresh source PNG was unavailable, so no full-frame MAE/SSIM, aligned region comparison, or source-coordinate probe was measured in this pass.
- The recorded source audio is mixed with other recording content. Clean music/effect stems were not obtained and audio was not compared here.
- One Level 2 triple does not verify the complete campaign, level objectives, score/star thresholds, booster behavior, or game-over rules.
