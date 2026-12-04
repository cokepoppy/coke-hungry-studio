# Splash Buster — Pass 06 cannon silhouette calibration

**Status: not passed.** This pass makes one small global cannon-rendering adjustment based on a first-party store still, then replays the Level 1 first shot at two mobile viewport sizes. The still shows a different tower state, so it is used only to compare the shared cannon and portrait composition. It cannot establish same-state gameplay similarity or the overall 80–90% target.

## Sources and scope

- Current official listing: [Google Play — Splash Buster: Physics Puzzle](https://play.google.com/store/apps/details?id=com.nebula.splashbuster). The listing says the player adjusts angle, power, and projectile path, hits weak points, manages limited ammo, and triggers chain reactions. It lists the game as updated Dec 2, 2026.
- Official comparison image: screenshot 1 from that listing, preserved in `../../mobile-review-2026-12-02/google-play-screen-1.jpg`, 166×296 px, SHA-256 `b32b6f6701c36fad6775efc7d13f71c7b4fabf2c861584eedbe2418a21ed1fd7`. It shows 28 balls and a showcase tower, unlike the Level 1 YouTube recording; only the shared cannon silhouette and overall lower composition are compared.
- Gameplay reference: [Lim Shi San's recording](https://www.youtube.com/watch?v=PgVV58heLI4), 288×640 at 30 fps, PTS time scale 15,360, source SHA-256 `09a4926f50e6aaaa5cd5a5e437cb79060876739f87f71ec85448139e8154f6e3`. Its Level 1 first ball is spent at 3.433333 s / PTS 52,736. This pass reuses the existing Pass 04 source timing and action observation; the original MP4 was unavailable in this worktree, so no new source-frame extraction is claimed here.
- Audio: Pass 04's recorded source AAC check found zero-valued PCM for the available reference track. Original music/effect cues remain unverifiable; this pass does not alter audio.

## Visual measurement

The local Level 1 capture is 390×694 (the same 9:16 portrait ratio as the saved official still) and is Lanczos-resized to 166×296 for raw comparison. No registration or color correction is applied. The official still has a different tower, ball count, and promotional composition; numbers below are localized image-error diagnostics, not similarity percentages.

| Comparison region | Baseline x-scale 0.76 MAE | Trial x-scale 1.10 MAE | Change |
|---|---:|---:|---:|
| Full frame | 59.1908 | 59.0809 | −0.1099 |
| Lower cannon/foreground | 54.5411 | 54.1835 | −0.3576 |
| Cannon barrel core | 73.0374 | 72.9260 | −0.1114 |
| Lower base band | 74.6348 | 73.4543 | −1.1805 |

A saturated red/blue/yellow color-mask overlap inside the cannon body ROI improves from IoU `0.4140` to `0.5465` (intersection pixels `864→1186`). This mask is only a silhouette diagnostic. A wider x-scale of 1.40 was rejected: it improves the base band but worsens barrel-core MAE to `76.3883`; its before frame and all region metrics are preserved in `store-layout-comparison.json`.

The accepted implementation changes only the cannon draw's horizontal scale from `0.76` to `1.10`; vertical scale and shot physics are unchanged. The screenshot set is `scale-trial-contact-sheet.png`, and the full source/candidate/difference strip is `store-layout-source-local-diff.png`.

## Mobile touch replay

`capture-store-layout.mjs` seeds Level 1 in Chrome 158 with the service worker bypassed and browser cache disabled, waits for the source-relative `00:03` first-shot window, and performs a CDP touch drag normalized from the previously reviewed 390×844 gesture `(195,460)→(195,398)`.

| Viewport | Before | After about 2 s | Runtime/viewport |
|---|---|---|---|
| 390×694 | 20 ammo, 8 targets | 19 ammo, 3 targets; “SUPPORT BROKEN — CHAIN REACTION!” | 0 exceptions, no overflow |
| 390×844 | 20 ammo, 8 targets | 19 ammo, 3 targets; “SUPPORT BROKEN — CHAIN REACTION!” | 0 exceptions, no overflow |

These touch results agree with the first-shot cascade already recorded in Pass 04. They do not verify the source physics solver or a full stage clear in this pass. Exact rendered 3D cannon/tower assets, physics debris, further stages, result/home screens, and clean original audio remain open. Splash Buster remains **not passed**.

## Reproduction

From the repository root, run a local server and use the script's managed Chrome session:

```sh
CAPTURE_LABEL=xscale110-replay node splash-buster/research/mobile-review-2026-12-04/pass-06/capture-store-layout.mjs
VIEWPORT_HEIGHT=844 CAPTURE_LABEL=xscale110-replay node splash-buster/research/mobile-review-2026-12-04/pass-06/capture-store-layout.mjs
python3 splash-buster/research/mobile-review-2026-12-04/pass-06/compare_store_layout.py
```

`SHA256SUMS.txt` records source and local artifact hashes.
