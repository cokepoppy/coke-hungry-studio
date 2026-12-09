# Nut Sort GO! — Pass 21

## Decision

**Not passed for release. Do not deploy Nut Sort or start Rotate Rings.** This pass aligns two early result-screen states to the available gameplay capture and verifies the result controls remain tappable. The captured result screens are used as static visual layers; their low image error is not evidence of whole-game fidelity. Board art, room progression, the original level catalog, source-matched audio, and physical Android behavior remain materially incomplete or unverified.

## Reference and change

The comparison source is the third-party [IOSTouchplayHD Nut Sort GO! gameplay capture](https://www.youtube.com/watch?v=IMDGCcRem4s). Official product context comes from the [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.nutsort) and [HURELAX](https://www.hurelax.com/). Pass 19 records the source-video hash and frame hashes in its [manifest](../pass-19/source-frame-manifest.json).

Pass 19/20's locally drawn result screens were visibly different in their wordmark, lighting, and controls. Pass 21 adds a source-frame visual layer for the two result sequences visible in the recording:

- Level 1-2 shows the 20.6 s reveal, then changes to the 21.0 s Home tutorial frame after 400 ms.
- Level 3 shows the 43.5 s reveal, then changes to the 44.0 s settled frame after 500 ms.
- The original screen images include the visible buttons and tutorial pointer. Local HTML Home and NEXT buttons sit above the image as transparent interactive hit areas; the route harness hit-tests both controls and can separately perform an actual touch on either one.
- The four reference frames are added to the v57 service-worker cache, so the two result sequences are available after an offline load.

This is an explicit screenshot-backed treatment of two static result sequences, not a recreation of their visual elements or a replacement for a dynamic result UI. The source images are from a third-party recording, and scaling on physical devices has not been checked. The game board and interaction remain rendered by the local app.

## Image diagnostics

The [comparison montage](pass21-source-local-comparison.png) puts matched 392×854 source and local captures side by side. The [diagnostics](pass21-image-diagnostics.json) report RGB MAE:

| State | Pass 19 local MAE | Pass 21 displayed-frame MAE | Note |
|---|---:|---:|---|
| Level 1-2 result reveal, 20.6 s | 18.029 | 6.605 | Source frame is used as the visual layer. |
| Level 1-2 Home tutorial, 21.0 s | — | 4.462 | Source frame is used as the visual layer. |
| Level 3 result reveal, 43.5 s | 29.122 | 6.726 | Source frame is used as the visual layer. |
| Level 3 result, 44.0 s | — | 6.867 | Source frame is used as the visual layer. |

These diagnostics measure displayed screenshot distance only. They are not similarity percentages and do not count toward a whole-game score. The remaining small error comes from the mobile capture/rendering path and overlay behavior.

## Mobile route evidence

Chrome ran with touch emulation, not on a physical Android phone.

| Route | Result |
|---|---|
| Level 1-2, 294×640 online | Five moves; progress 12; wallet 0 / x12; both result hit targets active. The Home touch is separately exercised at this viewport; no overflow or game-page errors. |
| Level 1-2, 392×854 online | Five moves; progress 12; reveal changes to the Home tutorial frame at 400 ms. A real touch on NEXT closes the result and opens the Level 3 room flow; no overflow or game-page errors. |
| Level 3, 392×854 online | Ten moves; checkpoints 4/8/12; final board 4/0/4/4/0; reveal changes to the 44.0 s result frame at 500 ms; both hit targets active; no overflow or game-page errors. |
| Level 3, 390×844 offline | v57 cache supplies the app and result frames; ten moves complete with progress 12. A real touch on NEXT closes the result and opens the Level 4 room flow. The only captured exception is `localStorage` access on Chrome's separate `chrome-error://` document, not on the game page. |

The JSON reports include board state, per-move checkpoints, cache version, screenshot hashes, hit testing, overflow, and browser exceptions. The offline run's individual phase captures use `offline` filenames; they are separate from the online 392×854 comparison captures.

## Remaining release blockers

- Most gameplay frames still use modeled nut/bolt shapes rather than source-like 3D models; later levels and the room/catalog content are not reproduced from source.
- The result screen implementation is a static source-frame layer for only two observed sequences, not a dynamic, element-level result UI.
- The video mixes music and effects and exposes no isolated source audio. Local Web Audio is synthesized and is not claimed to match the original recording.
- No installed source build or physical Android Chrome device was checked. Level 8 opening and payout remain unverified against gameplay footage.
- The Pass 21 improvements are localized. **Whole-game 80%–90% fidelity is still unproven; no VPS deployment or queue advancement is authorized by this evidence.**

## Reproduction

From the Nut Sort worktree root:

```sh
NUT_SORT_PASS=21 NUT_SORT_CAPTURE_SOURCE=1 NUT_SORT_TEST_RESULT_HOME=1 NUT_SORT_LEVEL=1 NUT_SORT_SUBLEVEL=2 NUT_SORT_WIDTH=294 node research/mobile-review-2026-12-09/pass-15/mobile-route-check.mjs
NUT_SORT_PASS=21 NUT_SORT_CAPTURE_SOURCE=1 NUT_SORT_TEST_RESULT_NEXT=1 NUT_SORT_LEVEL=1 NUT_SORT_SUBLEVEL=2 NUT_SORT_WIDTH=392 node research/mobile-review-2026-12-09/pass-15/mobile-route-check.mjs
NUT_SORT_PASS=21 NUT_SORT_CAPTURE_SOURCE=1 NUT_SORT_LEVEL=3 NUT_SORT_WIDTH=392 node research/mobile-review-2026-12-09/pass-15/mobile-route-check.mjs
NUT_SORT_PASS=21 NUT_SORT_OFFLINE=1 NUT_SORT_CAPTURE_SOURCE=1 NUT_SORT_TEST_RESULT_NEXT=1 NUT_SORT_LEVEL=3 NUT_SORT_WIDTH=390 node research/mobile-review-2026-12-09/pass-15/mobile-route-check.mjs
python3 research/mobile-review-2026-12-09/pass-21/compare.py
shasum -a 256 -c research/mobile-review-2026-12-09/pass-21/SHA256SUMS
```
