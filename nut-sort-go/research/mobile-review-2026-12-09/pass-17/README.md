# Nut Sort GO! — Pass 17

## Decision

**Not release-ready; do not deploy or start the next game.** Pass 17 matches more of the official Level 8 promotional clear frame. It still does not verify that the downloaded app behaves like the gallery or meet the requested whole-game 80%–90% target.

## New source observations

The [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.nutsort) exposes 15 gallery slots that repeat five compositions three times: a cover, a Level 11 board with progress 0, a Level 8 clear frame, a Level 10 in-progress board with progress 8, and a `WELL DONE` result card showing x20. In the Level 8 still, the four-column/two-row solved layout is:

```text
purple | empty | red   | empty
pink   | cyan  | green | yellow
```

The clear banner is orange and reads `AWESOME`; the counter shows 24. This is a promotional still, not a gameplay capture. The listing's recent reviews report that the installed build differed from its promotional material, so these observations are treated as visible art/composition evidence only.

The Level 8 promo also omits the lower tool row visible in the playable local screen and places the board at a different height. We match its verifiable stack order, progress, and banner, but do not claim full-screen pixel alignment to that still.

The third-party [IOSTouchplayHD YouTube capture](https://www.youtube.com/watch?v=IMDGCcRem4s) also contains early gameplay: the tutorial at 4–8 s, Level 1-2 at 11–21 s, room restoration at 24–27 s, Level 3 at 37–44 s, and the Level 4 sequence at 46.3–60 s. The Level 4 segment is the only one with a recent controlled same-frame whole-screen comparison; its clear banner is blue `EXCELLENT`, and its result sequence shows wallet 12 / x16 followed by wallet 28. No developer-published gameplay walkthrough was found in the publisher site or the sources checked for this pass.

## Pass 17 changes

- Level 8's solvable generator now reverse-scrambles from the exact six-stack/two-empty final arrangement visible in the store still. The 44-move solution returns to the observed color order.
- Level 8 uses an orange `AWESOME` ribbon with a warm halo/sparkle treatment. Level 4 keeps the blue `EXCELLENT` ribbon.
- Offline cache version is `nut-sort-go-v51`.

## Verification

Chrome headless touch emulation completed the full 44-move Level 8 route. Each clear check records eight bolts, six complete stacks, progress 24, the exact color order above, and the orange banner class.

| Viewport / mode | Route and viewport result | Runtime errors |
| --- | --- | --- |
| 390×844 online | Complete; no horizontal overflow | 0 |
| 390×844 offline after cached reload | Complete via v51; no horizontal overflow | 0 on the game page |
| 360×640 online | Complete; no horizontal overflow | 0 |

The offline run again logged a `localStorage` `SecurityError` only on Chrome's `chrome-error://chromewebdata/` document, outside the game page. A 390×844 Level 4 regression run still clears with `EXCELLENT`, progress 16, wallet 12 / x16, then settled wallet 28.

These runs use desktop Chrome's touch emulation, not a physical Android phone. The Level 8 store frame has no source timestamp or opening-board state, so the starting layout, move sequence, and x20 result still are not matched to source gameplay. The provided local clear screenshots capture the app after its clear effect becomes visible; they are not pixel-aligned comparisons against the official still.

## Remaining release blockers

- Early tutorial, Levels 1–3, and the first room-restoration loop do have timestamped footage, but their current implementation lacks the same level of frame-matched visual and route verification as Level 4. The Level 8 opening/payout, later-level catalog, intermediate room designs, and full room catalog remain unverified or approximated.
- Bolt/nut materials and geometry, background, particles, and room artwork remain approximations. The available Level 4 RGB comparison shows image error, not a defensible whole-game similarity percentage.
- The source video audio is mixed and the official gallery has no audio. Music and effects have not been matched cue-by-cue.
- No physical Android Chrome run has been done.

Nut Sort remains first in the sequential queue. Keep the VPS launcher empty and do not start Rotate Rings until a source-backed release review passes.

## Reproduction

From the Nut Sort worktree root:

```sh
NUT_SORT_PASS=17 NUT_SORT_LEVEL=8 NUT_SORT_WIDTH=390 node nut-sort-go/research/mobile-review-2026-12-09/pass-15/mobile-route-check.mjs
NUT_SORT_PASS=17 NUT_SORT_LEVEL=8 NUT_SORT_WIDTH=390 NUT_SORT_OFFLINE=1 node nut-sort-go/research/mobile-review-2026-12-09/pass-15/mobile-route-check.mjs
NUT_SORT_PASS=17 NUT_SORT_LEVEL=8 NUT_SORT_WIDTH=360 node nut-sort-go/research/mobile-review-2026-12-09/pass-15/mobile-route-check.mjs
NUT_SORT_PASS=17 NUT_SORT_WIDTH=390 node nut-sort-go/research/mobile-review-2026-12-09/pass-15/mobile-route-check.mjs
```
