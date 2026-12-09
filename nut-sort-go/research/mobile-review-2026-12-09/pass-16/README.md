# Nut Sort GO! — Pass 16

## Decision

**Still not release-ready. Do not deploy or put it in the VPS launcher.** Pass 16 adds the Level 8 cues visible in the developer's Google Play gallery and protects the sampled Level 4 path. It does not establish 80%–90% whole-game fidelity.

## Reference scope

- The developer's [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.nutsort) gallery shows a Level 8 clear still with six colors, six completed bolts, two empty bolts, progress 24, and an `AWESOME` banner. The same gallery shows the later Level 10/11 boards with eight bolts. These are promotional screenshots, so they verify visible composition only; they do not establish the live app's level generator or result payout.
- The listing describes drag-and-drop sorting and collecting screws to decorate a room. Its July 24, 2026 reviews say that the installed game differed from the promotional material, so the gallery is not treated as proof of the current build's gameplay.
- The sampled Level 4 video remains [IOSTouchplayHD's YouTube recording](https://www.youtube.com/watch?v=IMDGCcRem4s), not a developer-published gameplay video. It is the reference for Level 4's 16 progress, `EXCELLENT` clear, wallet 12 / reward x16 result, and settled wallet 28.
- The publisher's [HURELAX site](https://www.hurelax.com/) identifies Nut Sort GO! as a Nebula Studio game and describes the broader catalog; it does not supply a full gameplay capture.

## Pass 16 changes

- Level 8 now generates six colors plus two empty bolts, matching the gallery's 4×2 clear-board layout.
- Levels 4 and above count four screws per completed stack. Level 8 therefore reaches 24 across six stacks. Level 4 retains its measured 16-point route.
- The clear banner reads `AWESOME` on Level 8 and `EXCELLENT` on the sampled Level 4. Other levels still use the existing fallback copy because no exact banner source was found for them.
- Run earnings and the accumulated wallet are shown separately on the result card for levels 4 and above; the Level 8 test route shows wallet 26 / x24. The gallery has no Level 8 result-card image, so this payout is a logic correction, not a source-verified visual match.
- Bumped the offline cache to `nut-sort-go-v50`.

## Verification

Chrome headless touch emulation completed the deterministic Level 8 route in all 44 moves:

| Viewport / mode | Clear state | Overflow | Game-page runtime errors |
| --- | --- | --- | --- |
| 390×844 online | 8 bolts, 6 completed, progress 24, `AWESOME` | none | 0 |
| 390×844 offline after cached reload | 8 bolts, 6 completed, progress 24, `AWESOME` | none | 0 |
| 360×640 online | 8 bolts, 6 completed, progress 24, `AWESOME` | none | 0 |

The offline run used Service Worker v50. Chrome logged one `localStorage` security error on its `chrome-error://chromewebdata/` document during offline navigation; the game page itself had no runtime errors. The 390×844 online/offline clear captures and route JSON are included here.

A 390×844 Level 4 regression route also passed: clear progress 16 / `EXCELLENT`, wallet 12 / x16, then settled wallet 28. This was desktop Chrome mobile emulation, not a physical Android Chrome run.

The captured clear frame is sampled by waiting for the app's clear-effect state; it is not a phase-matched comparison against the store still. No Level 8 opening board from a gameplay recording was available. The prior Pass 15 Level 4 RGB image-error comparison remains a localized diagnostic, not a fidelity percentage. Source video audio is mixed, so music and sound effects have not been matched separately.

## Remaining release blockers

- The tutorial, exact Levels 1–3, room restoration visuals, and a broader range of later-level boards still lack full source-backed routes and checks.
- The Level 8 starting arrangement and payout animation are not verified against a gameplay recording.
- Nut and bolt materials, clear particles, room artwork, and several transitions remain approximations. Existing screenshot differences are material; no 80%–90% score is claimed.
- No source-separated music/effect stems or physical Android Chrome validation are available.

## Reproduction

From the Nut Sort worktree root:

```sh
NUT_SORT_LEVEL=8 NUT_SORT_WIDTH=390 node nut-sort-go/research/mobile-review-2026-12-09/pass-15/mobile-route-check.mjs
NUT_SORT_LEVEL=8 NUT_SORT_WIDTH=390 NUT_SORT_OFFLINE=1 node nut-sort-go/research/mobile-review-2026-12-09/pass-15/mobile-route-check.mjs
NUT_SORT_LEVEL=8 NUT_SORT_WIDTH=360 node nut-sort-go/research/mobile-review-2026-12-09/pass-15/mobile-route-check.mjs
NUT_SORT_PASS=16 NUT_SORT_WIDTH=390 node nut-sort-go/research/mobile-review-2026-12-09/pass-15/mobile-route-check.mjs
```

Pass 16 remains **not passed**; Nut Sort stays first in the queue, and the next game must wait for this release gate.
