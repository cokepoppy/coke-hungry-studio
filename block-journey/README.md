# Block Journey

Mobile web recreation of HungryStudio Block Journey. Classic is an 8×8 endless block puzzle. Journey follows the 8×8 heart-collection block mode seen in a same-package 2023 recording of version 1.1.1.12. The current project still **does not pass** the requested 80–90% whole-game fidelity gate.

## Run

From the repository root:

~~~sh
python3 -m http.server 4173
~~~

Open `http://localhost:4173/block-journey/` in mobile Chrome. The service worker precaches the page and game modules for offline play.

## What is implemented

- **Classic:** drag one of three pieces onto an 8×8 board, clear complete rows and columns, and continue until none of the current pieces fit.
- **Journey:** drag three colored block pieces onto an 8×8 board. Full rows and columns clear; only heart-marked cells reduce the collection target. A captured Level 2 opening has four fixed heart cells and a 35-heart target.
- A fresh local profile starts Level 1. Its seed is generated because the source recording begins at Level 2. Level 2 uses the observed opening; Level 3 uses the observed opening and the next hand visible after its first three placements. Later piece sequences and other levels remain approximations.
- Best score, level progress, and audio preferences persist locally. Both modes accept touch and pointer input at mobile widths.

## Source and verification status

- [Research notes](research/REFERENCE_NOTES.md) document the first-party store listing, the historical same-package gameplay recording, exact frame hashes, and version limits. [The fidelity scorecard](research/FIDELITY_SCORECARD.md) keeps Classic and Journey evidence separate.
- The [Level 2 mobile review](research/mobile-review-2026-12-03/pass-03/REVIEW.md) includes source-frame dimensions, a local opening screenshot, and a repeatable Chrome DevTools Protocol touch replay. The local Level 2 board bounds at 390×844 differ by less than 1 px from the source frame scaled to 390 px wide; this is a board-geometry match, not a whole-screen pixel score.
- The source recording’s Level 3 opening has two goals (heart 28 and leaf 27); the local game reproduces that checkpoint and one subsequent hand, while later progression remains unverified. The first-run Level 1 layout is also not source-verified.
- Level 3 now reproduces the second tray shown after the source-observed opening moves: yellow diagonal pair, blue L with a leaf marker, and red vertical four. Source PTS/PNG hashes and a before/after mobile touch replay are in the [pass 06 review](research/mobile-review-2026-12-03/pass-06/REVIEW.md); subsequent hands remain unverified.
- [Pass 08](research/mobile-review-2026-12-06/pass-08/REVIEW.md) makes a bounded alignment to the 120.0 s source mode selector; same-ratio comparison gives 14.4185/255 whole-frame RGB MAE for that still only. At two mobile viewport sizes, Journey/Back and Classic-to-board touch paths work under the v25 service worker. Button placement and flat colors are locally close; the source background texture, logo lettering, and button icons remain visibly approximate. The 113.2 s chapter frame is mid-transition and materially different from the steady local hub.
- [Pass 09](research/mobile-review-2026-12-06/pass-09/REVIEW.md) refines the same historical mode selector's logo palette, blue gradient and Classic T icon. At 390×844, whole-frame MAE improves 14.4185→9.8366/255, logo/title 34.1001→23.9284, and button crop 13.1814→8.5622. Journey/Back and Classic board entry still work at 390×844 and 360×640 under service-worker v26; no whole-game percentage is inferred.
- The Classic static benchmark reaches 97.4% of one seeded frame within a max per-channel RGB delta of 16. That measurement does not transfer to Journey or the full app.
- Journey hub art is drawn in CSS/SVG from observed composition. It is not a recovered asset match. The source recording has mixed game audio and music; the local Web Audio is synthesized placeholder audio and has not been acoustically matched.
- **Overall status: Not passed.** We have not established 80–90% similarity across home, levels, transitions, all animations, touch behavior, and audio. See [the shared fidelity gate](../RESEARCH_PLAYBOOK.md#6-fidelity-acceptance-gate).
