# MathCross Master — Pass 09: trophy collection gallery

**Whole-game verdict: NOT PASSED.** This pass fixes one visible screen against the current official store art. It does not establish an 80–90% overall match or a release-ready game.

## Source and scope

The [official Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.crossmath) describes a collection gallery where solving puzzles earns flowers and trophies. The [Apple App Store listing](https://apps.apple.com/us/app/mathcross-master/id6752387377) currently identifies the 1.0.7 build; its fifth screenshot shows a “My collection” page with nine trophy models arranged on three shelves. The downloaded 1320×2868 source PNG is [here](../../2026-12-06/pass-08/source/store-screenshot-05-original.png).

The earlier [YouTube gameplay upload](https://www.youtube.com/watch?v=ytm2llCmpsk) is third-party footage of the older wood-grain build. It helps document gameplay, but it does not show the current collection art, so this page uses the current Apple screenshot as its visual anchor.

## Implementation

The home flower-progress button now opens a full-screen “My collection” page instead of the former generic flower-only dialog. The page displays the nine trophy models shown in store screenshot 05, a three-shelf layout, title, and back control. Trophy shapes were cut from the official store image with the repeatable [prepare-trophies.py](prepare-trophies.py) script and encoded as transparent WebP at quality 94; the nine assets total about 252 KB. The service worker cache is v11 and precaches all nine assets.

## Same-size comparison

[comparison-metrics.json](comparison-metrics.json) and [compare-collection.py](compare-collection.py) record the comparison. The source was downsampled from 1320×2868 to 294×640 using Lanczos; the local screenshot is a Chrome mobile-emulation capture at 294×640 CSS pixels and DPR 1. Neither image was cropped or registered.

| Region | Mean absolute per-channel RGB difference (0–255) |
|---|---:|
| Full frame | 34.260 |
| Gallery content, `(0,0)–(294,528)` | 33.659 |
| Trophy display, `(0,60)–(294,528)` | 35.760 |

These are raw color differences, not similarity percentages. [Side-by-side](official-vs-local-collection-294x640.png) and [difference image](official-local-difference-294x640.png) are included for visual review. The lower store-poster clouds and “Win the trophies” tagline are treated as promotional composition and are not included in the game screen.

## Mobile touch replay

[capture-collection-294x640.mjs](capture-collection-294x640.mjs) opens the page at 294×640 CSS pixels, DPR 1, with one emulated touch point. A touch tap on the home flower-progress button opens the gallery; all nine images load; a second touch tap on the back arrow closes it. No JavaScript exceptions were observed. Captures are [collection opening](collection-opening-294x640.png) and [after back](collection-after-back-294x640.png); the detailed machine-readable result is [mobile-touch-294x640.json](mobile-touch-294x640.json). This is desktop Chrome touch emulation, not a physical-device test.

## Remaining gaps and release status

- The blue marble background and wooden shelves are CSS approximations; their surface texture, shadows, and lighting differ from the store screenshot.
- All nine trophies are shown statically. Unlock conditions, award states, flower/trophy progression, and persistence for this gallery are not implemented.
- Store screenshot 05 is a curated promotional composition. This pass recreates its collection content, not the bottom slogan/cloud treatment.
- Pass 08 still records the major Level 10 mismatch: the official screenshot shows a 7×7 board with nine blanks and seven tray tiles, while local generated Level 10 is 9×9. Other level layouts, broader quest/reward screens, and clean current-version music/effect stems remain unaudited.

For these reasons, **the whole game remains NOT PASSED and must not be released from this pass**. No 80–90% claim is supported.

## Reproduction and integrity

From the repository root, start `python3 -m http.server 4249` and launch Chrome with remote debugging on port 19259. Then, from `mathcross-master/`:

```sh
python3 research/mobile-review-2026-12-08/pass-09/prepare-trophies.py
python3 research/mobile-review-2026-12-08/pass-09/compare-collection.py
MATHCROSS_CDP_PORT=19259 MATHCROSS_BASE_URL=http://127.0.0.1:4249/mathcross-master/ node research/mobile-review-2026-12-08/pass-09/capture-collection-294x640.mjs
shasum -a 256 -c research/mobile-review-2026-12-08/pass-09/SHA256SUMS
```

The capture command expects the repository-root static server at port 4249 and a Chrome CDP endpoint at 19259; set the two environment values for another port. SHA-256 hashes for the source image, extracted trophy art, comparison inputs, and replay captures are in [SHA256SUMS](SHA256SUMS).
