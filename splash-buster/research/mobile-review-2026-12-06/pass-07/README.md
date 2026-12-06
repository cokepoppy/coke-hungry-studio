# Splash Buster — Pass 07: official projectile-flame cue

**Status: NOT PASSED for the requested 80–90% whole-game fidelity.** This pass uses one official Google Play promotional still to improve the shared projectile-flame and impact feedback in the local first-stage game. The promotional tower and HUD state are different from the local stage, so this is a localized effects comparison, not a same-state game comparison.

## Reference and limits

- Source: [official Google Play listing, screenshot 2](https://play.google.com/store/apps/details?id=com.nebula.splashbuster), saved at [`google-play-screen-2.jpg`](../../mobile-review-2026-12-02/google-play-screen-2.jpg), 166×296 px, SHA-256 `49a053a23a9f8fbd8166d58819094b2fa2682e6d1ed3fe2032fca856d1336168`.
- The still shows a warm orange/yellow flame trail behind a shot, a bright impact flare, a 20-ball counter, and no in-play chain-reaction message. Its tower and cannon do not match the local Level 1 layout. The still does not supply a gameplay timestamp or demonstrate a full action sequence.
- The third-party [Lim Shi San walkthrough](https://www.youtube.com/watch?v=PgVV58heLI4) was previously indexed at the first Level 1 shot: actual frame time 3.433333 s, PTS 52,736 at timescale 15,360, source MP4 SHA-256 `09a4926f50e6aaaa5cd5a5e437cb79060876739f87f71ec85448139e8154f6e3`, and indexed PNG SHA-256 `b05d991f2af53957a93e6eaf06873bcf3e2cf6097cc1b09c0ecbadbfebac83d0` (ledger: [`shot-01.json`](../../source-frame-manifests/shot-01.json)). The source MP4 and extracted PNGs were not present in this worktree for Pass 07; these hashes are provenance from the earlier ledger, not a new visual verification. This pass makes no video-frame or physics-timing claim.
- Pass 04's audio check found the available YouTube AAC track decoded to zero-valued PCM. This pass does not change sound or claim an original-audio match.

## Change

- Replaced the local cool dotted projectile trail with a tapered orange/yellow plume that follows the shot from the ball back toward the cannon, using the official still only as a style reference.
- Added a short radial yellow/orange burst at impact and reset it when a level restarts or ends.
- Removed the large web-only chain-reaction text toast over gameplay impact; the source still shows no text covering the shot effect. Miss/retry feedback remains.
- Advanced the service-worker shell cache from v9 to v10 so mobile Chrome can fetch the changed game files.

## Comparison evidence

The saved official image and local captures are resized to the same 166×296 pixels with Lanczos. The baseline capture came from the pre-pass implementation at commit `6d0746f`. The updated capture uses a fresh Chrome profile with cache and service worker bypassed, a 390×694 CSS viewport, and a CDP touch drag at timer `00:03`; ammo changes 20→19. The capture records zero runtime errors and no viewport overflow.

| Central flame-corridor diagnostic | Before | After |
|---|---:|---:|
| ROI RGB MAE / 255, crop x68–99 / y145–253 | 78.0514 | **68.1487** |
| Warm-mask IoU in that ROI | 0.1378 | **0.2433** |
| ROI pixels with max-channel Δ≤16 | 0.4874% | **0.5161%** |

The ROI contains the shared warm shot effect, but also portions of the different tower. These are diagnostics for one official still, not a similarity score. The contact sheet is [`source-local-flame-comparison.png`](source-local-flame-comparison.png); raw values and file hashes are in [`comparison.json`](comparison.json). The 420 ms mobile capture shows the revised impact flare without a text overlay: [`impact capture`](store-layout-official-impact-final-420ms-after-touch-390x694.png).

## Remaining gaps

- The official still uses detailed 3D cannon, tower, fire, debris and lighting; the local game remains mostly 2D Canvas with approximate object meshes and physics.
- The promo still depicts a different tower and does not establish shot trajectory, timing, target rules or exact impact state. Stage 6 wood behavior still relies on earlier inferred target anchors because its saved source PNGs/video are not available in this checkout.
- Later levels, the full campaign, result/home/settings screens, physical Android Chrome, and source-isolated audio remain unverified. The source recording audio remains unavailable for comparison.

This pass therefore narrows one shared effect gap but leaves Splash Buster **NOT PASSED** and not release-ready.

## Reproduction

From the repository root, run a clean local Chrome/CDP mobile-emulation capture:

```sh
CAPTURE_LABEL=official-flame-corrected-150ms CAPTURE_AFTER_SHOT_MS=150 node splash-buster/research/mobile-review-2026-12-06/pass-07/capture-trajectory.mjs
CAPTURE_LABEL=official-impact-final-420ms CAPTURE_AFTER_SHOT_MS=420 node splash-buster/research/mobile-review-2026-12-06/pass-07/capture-trajectory.mjs
python3 splash-buster/research/mobile-review-2026-12-06/pass-07/compare_store_flame.py
node --check splash-buster/game.js
shasum -a 256 -c splash-buster/research/mobile-review-2026-12-06/pass-07/SHA256SUMS.txt
```
