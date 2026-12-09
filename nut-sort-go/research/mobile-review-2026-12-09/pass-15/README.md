# Nut Sort GO! — Pass 15

## Decision

**Not release-ready; do not deploy or add to the launcher yet.** This pass improves the Level 4 result art and stack-clear feedback, then records a controlled same-frame comparison and mobile-emulated route checks. It does not establish 80%–90% fidelity for the whole game.

## Reference and method

- Product references: [Google Play](https://play.google.com/store/apps/details?id=com.nebula.nutsort), [Apple App Store](https://apps.apple.com/us/app/nut-sort-go/id6754952717), and the publisher's [HURELAX site](https://www.hurelax.com/). The store descriptions confirm sorting nuts, collecting screws, and restoring a room; the App Store also describes drag-and-drop input.
- Gameplay reference: [IOSTouchplayHD Level 4 capture](https://www.youtube.com/watch?v=IMDGCcRem4s), a third-party recording rather than an official developer play-through. Google Play reviews dated July 24, 2026 report that the downloaded game differed from the game's promotional material, so this report treats the sampled video as a visual/gameplay reference for its visible sequence, not proof of the current app's full catalog. Source frame timestamps, PTS values, hashes, and matched 392×854 captures are in `comparison.json` and `SHA256SUMS.txt`.
- `comparison.py` compares clean commit `2546e72` with this working tree at the same six source PTS checkpoints, viewport, route, and screenshot-request times. It applies no registration or color correction. RGB MAE is image error, not a fidelity percentage.
- `replay.mjs` drives 16 touch moves using visible source timing anchors. The video has no touch overlay, so individual gesture times are inferred.
- Screenshot encoding can delay the replay when several frames are captured in one run. The clear and result checkpoints were therefore captured in separate runs; their request-time deltas are `33 ms` for clear, `103 ms` for wallet 12, and `2 ms` for settled wallet 28. The all-in-one run is diagnostic only for these timing-sensitive frames.

## Pass 15 changes

- Extracted the source result wheel and two `WELL DONE` wordmark states from the corresponding reference frames. The result-title ROI RGB MAE fell from `34.6072` to `26.5234` at wallet 12, and from `33.1148` to `24.7373` at the settled wallet 28 frame.
- Added source-like edge stars and a short, timed sparkle burst when a stack is completed. Added localized streaks, stack lighting, and the wider angled `EXCELLENT` ribbon for the clear animation; clear-frame full-screen MAE improved versus the pass-14 baseline, while the board crop remains a little worse because the original 3D lighting and particle positions are not reproduced exactly.
- Updated Service Worker cache to v49 and verified the gameplay styles, code, and all 13 Nut Sort sprites are cached.

| Source checkpoint | Full-frame RGB MAE before → after | Result-title ROI before → after |
| --- | ---: | ---: |
| Opening, 46.3 s | 5.3238 → 5.3178 | 6.3797 → 6.3797 |
| Red stack, 52.0 s | 10.5158 → 10.7906 | 8.6436 → 8.6436 |
| Green/cyan stacks, 54.1 s | 12.5871 → 12.7386 | 18.8515 → 19.1056 |
| Clear, 57.1 s | 25.3059 → 24.0068 | 28.2922 → 27.4448 |
| Result, wallet 12, 58.1 s | 24.1665 → 22.0974 | 34.6072 → 26.5234 |
| Settled, wallet 28, 60.0 s | 24.0004 → 22.2084 | 33.1148 → 24.7373 |

Mean full-frame MAE across these six samples moved from `16.9833` to `16.1933`. The red-stack and green/cyan intermediate frames regress slightly, and the clear board crop also regresses (`40.4736→40.9595`) despite the lower full-frame error. This is a localized image comparison, not an overall game score.

## Mobile route evidence

- Chrome headless touch emulation completed the same Level 4 route at `360×640` and `390×844`, online and offline. At `360×640`, both tap-to-move and a direct drag for the first move completed the route. All 16 moves reached four sorted stacks; the result showed wallet 12 / `x16`, then wallet 28. The room loop also continued to Level 5 and consumed 12 screws to complete the room build. No page overflow or game-page runtime errors were recorded.
- Offline reload used Service Worker v49 and returned cached CSS, game code, and all 13 Nut Sort sprites. One separate `localStorage` `SecurityError` was recorded on Chrome's `chrome-error://chromewebdata/` document, outside the game page.
- These checks use desktop Chrome's mobile emulation, not a physical Android handset.
- The 13.32-second local Web Audio capture confirms that this build emits music and effects. The source video's soundtrack is mixed; it does not provide isolated music or effect stems, so no exact sound match is claimed.

## Remaining release blockers

- Only the Level 4 route has a controlled P15 before/after comparison. Tutorial, Level 1-2, Level 3, room restoration, generated later levels, booster edge cases, and result transitions need a broader source-backed review.
- The completion particle composition still differs from the source, and the nut/bolt materials remain approximations of the original 3D assets.
- Source-separated music and sound effects and a physical Android Chrome run are unavailable in this evidence set.

**Pass 15 remains not passed. No 80%–90% score is claimed, and no deployment is authorized by this review.**

## Reproduction

From the Nut Sort repository root:

```sh
node nut-sort-go/research/mobile-review-2026-12-09/pass-15/replay.mjs
python3 nut-sort-go/research/mobile-review-2026-12-09/pass-15/compare.py
NUT_SORT_WIDTH=360 node nut-sort-go/research/mobile-review-2026-12-09/pass-15/mobile-route-check.mjs
NUT_SORT_WIDTH=360 NUT_SORT_DRAG=1 node nut-sort-go/research/mobile-review-2026-12-09/pass-15/mobile-route-check.mjs
NUT_SORT_WIDTH=390 node nut-sort-go/research/mobile-review-2026-12-09/pass-15/mobile-route-check.mjs
NUT_SORT_WIDTH=390 NUT_SORT_OFFLINE=1 node nut-sort-go/research/mobile-review-2026-12-09/pass-15/mobile-route-check.mjs
NUT_SORT_WIDTH=390 NUT_SORT_ROOM=1 node nut-sort-go/research/mobile-review-2026-12-09/pass-15/mobile-route-check.mjs
```
