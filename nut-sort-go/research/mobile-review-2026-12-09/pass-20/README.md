# Nut Sort GO! — Pass 20

## Decision

**Not passed for release. Do not deploy Nut Sort or start Rotate Rings.** Pass 20 makes a targeted early-clear visual correction using the Pass 19 source frames. It improves five controlled screenshot diagnostics, but the result artwork, 3D assets, full catalog, source-matched audio, and physical-device behavior remain unverified. These frame measurements do not establish the requested 80%–90% whole-game fidelity.

## Source observations and changes

The reference remains the third-party [IOSTouchplayHD gameplay capture](https://www.youtube.com/watch?v=IMDGCcRem4s); the [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.nutsort) and [HURELAX site](https://www.hurelax.com/) provide official product context. Pass 19's [source-frame manifest](../pass-19/source-frame-manifest.json) records the video hash, 392×854 frame times, and PNG hashes for the matched Level 1-2 and Level 3 captures.

Pass 19's comparisons showed the early board keeping blue edge glows and star particles after the completed-stack burst, including beneath the clear banner. In source Level 3 score-8 footage at 41.0 s, those effects are present around the newly completed green stack; by the 42.0 s clear frame they have ended. The settled clear at 42.3 s and Level 1-2 at 19.4 s show a warm circular flash in the upper-right area. Pass 20 therefore:

- Limits early-game edge glows and completed-stack halos to the newly completed stack, then hides them once the clear layer appears.
- Removes the extra blue/pink wash and all-over clear particles from early clears.
- Adds a timed warm flash at approximately 81% screen width and 37% screen height, matching both early-level settled frames.
- Widens the green ribbon slightly and sizes the initial `WELL DONE` lettering to the source's near-full-width pop without clipping its strokes.
- Pauses the flash animation at the same 50 ms and 420 ms points as the banner for repeatable captures.
- Increments the cached build to `nut-sort-go-v56`.

The [comparison montage](pass20-source-local-comparison.png) and [diagnostics](pass20-image-diagnostics.json) pair five equal 392×854 images. RGB MAE changes relative to Pass 19 are:

| Matched frame | Pass 19 | Pass 20 | Change |
|---|---:|---:|---:|
| Level 3 expanded clear | 20.808 | 9.688 | −11.120 |
| Level 3 settled clear | 23.767 | 10.428 | −13.339 |
| Level 3 result reveal | 29.122 | 29.122 | 0 |
| Level 1-2 settled clear | 20.352 | 7.059 | −13.293 |
| Level 1-2 result reveal | 18.029 | 18.029 | 0 |

These are localized pixel-distance diagnostics, not similarity percentages. The unchanged result frames and the remaining differences in banner geometry, hardware, room art, and models keep the game below its release target.

## Mobile route checks

Chrome ran in headless desktop mode with mobile viewport and touch emulation, not on a physical Android phone.

| Route | Result |
|---|---|
| Level 1-2, 294×640 online | Five moves; progress 12; wallet 0 / x12; no overflow or game-page runtime errors. |
| Level 1-2, 392×854 online | Five moves; progress 12; wallet 0 / x12; Home tutorial pointer appears. |
| Level 3, 392×854 online | Ten moves; checkpoints 4/8/12; final board 4/0/4/4/0; wallet 0 / x12; no overflow or game-page runtime errors. |
| Level 3, 390×844 offline | Cached v56 build completes the same route with no game-page runtime errors. Chrome also reports a `localStorage` exception on its separate `chrome-error://` offline document. |
| Level 4, 390×844 online | Sixteen-move route and wallet 12 / x16→28 regression pass. |
| Level 8, 390×844 online | Forty-four-move clear and `AWESOME` regression pass; wallet payout remains unverified against gameplay footage. |

All reports, screenshots, per-move frames, and hashes are in this directory. [compare.py](compare.py) regenerates the montage and metrics from these captures and the immutable Pass 19 source frames.

## Remaining release blockers

- The result artwork, room screens/catalog, and source 3D bolt/nut models remain materially different or incomplete.
- The source video exposes only a few early levels and one room-restoration loop; most original levels and room states are not reproduced.
- The source recording has mixed audio with no isolated music/effect stems. Local Web Audio remains synthesized and is not claimed as an exact match.
- The installed source build and physical Android Chrome have not been checked. The Level 8 opening and payout still lack source gameplay evidence.

Keep Nut Sort first in the queue, continue work on Nut Sort only, and leave the VPS catalog empty until a source-backed release review passes.

## Reproduction

Run from the repository's `nut-sort-go` directory:

```sh
NUT_SORT_PASS=20 NUT_SORT_CAPTURE_SOURCE=1 NUT_SORT_LEVEL=1 NUT_SORT_SUBLEVEL=2 NUT_SORT_WIDTH=392 node research/mobile-review-2026-12-09/pass-15/mobile-route-check.mjs
NUT_SORT_PASS=20 NUT_SORT_CAPTURE_SOURCE=1 NUT_SORT_LEVEL=3 NUT_SORT_WIDTH=392 node research/mobile-review-2026-12-09/pass-15/mobile-route-check.mjs
NUT_SORT_PASS=20 NUT_SORT_OFFLINE=1 NUT_SORT_LEVEL=3 NUT_SORT_WIDTH=390 node research/mobile-review-2026-12-09/pass-15/mobile-route-check.mjs
NUT_SORT_PASS=20 NUT_SORT_LEVEL=4 NUT_SORT_WIDTH=390 node research/mobile-review-2026-12-09/pass-15/mobile-route-check.mjs
NUT_SORT_PASS=20 NUT_SORT_LEVEL=8 NUT_SORT_WIDTH=390 node research/mobile-review-2026-12-09/pass-15/mobile-route-check.mjs
NUT_SORT_PASS=20 NUT_SORT_LEVEL=1 NUT_SORT_SUBLEVEL=2 NUT_SORT_WIDTH=294 node research/mobile-review-2026-12-09/pass-15/mobile-route-check.mjs
python3 research/mobile-review-2026-12-09/pass-20/compare.py
```
