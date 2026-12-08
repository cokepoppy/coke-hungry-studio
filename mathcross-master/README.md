# MathCross Master!

Mobile-first cross-math recreation for portrait Chrome. The home screen, first Easy board, first level reward composition, and the source-observed Easy Level 5 board are compared against sampled 294×640 footage and checked at a 390×844 mobile viewport.

## Run

From the repository root, run `python3 -m http.server 4234`, then open `http://localhost:4234/mathcross-master/`. The page is installable and caches its small local asset set for offline play after the first load.

## Play

- Choose a number and tap an empty square, or drag the number tile onto a square. Each blank appears in at least two crossing equations.
- Complete all equations to earn 25 coins and 35/60 flower progress. The first Easy level mirrors the observed 3 + 6 = 9 / 6 + 2 = 8 cross puzzle.
- Levels continue with generated arithmetic puzzles. Standard, Hard, and Expert introduce multiplication and division; later boards include multiple operations with normal order of operations.
- Daily and Endless modes, undo, candidate notes, coin hints, a count-up clock, pause/retry, tutorial, flower progress, a nine-trophy collection gallery, and separate music/effects settings are included.
- Visuals use local CSS, HTML, SVG, and emoji. The original melody and sound effects are synthesized through Web Audio; source audio was not reused.

See [research/REFERENCE_NOTES.md](research/REFERENCE_NOTES.md) for source links, frame sampling, observed interactions, audio measurements, and fidelity gaps. The mobile reviews, screenshots, and touch replay scripts are in [pass-02](research/mobile-review-2026-12-02/pass-02/REVIEW.md), [pass-03](research/mobile-review-2026-12-02/pass-03/REVIEW.md), [pass-04](research/mobile-review-2026-12-03/pass-04/REVIEW.md), and [pass-05](research/mobile-review-2026-12-04/pass-05/README.md). Pass 05 adjusts the older-video Level 5 number tray to match its 6+3 mobile wrap, then verifies touch drag and offline cached launch. The home and win garden share a generated transparent rose-pot illustration guided by the source reward frame. [Pass 07](research/mobile-review-2026-12-06/pass-07/README.md) records a temporary official screenshot CDN no-go; [Pass 08](research/mobile-review-2026-12-06/pass-08/README.md) supersedes that asset-access blocker using all five current Apple App Store 1.0.7 screenshots and applies a localized gameplay-screen correction with a same-size HUD ROI comparison and mobile touch replay. [Pass 09](research/mobile-review-2026-12-08/pass-09/README.md) replaces the flower-only collection dialog with a nine-trophy gallery traced to current App Store art and verifies mobile touch entry/back. Pass 07 remains unchanged as historical record. MathCross remains below the requested 80–90% target and is **NOT PASSED** overall: the official source puzzle does not match the local Level 10 board, collection progression is static, clean current-version music/effect stems and broader screens remain unverified.
