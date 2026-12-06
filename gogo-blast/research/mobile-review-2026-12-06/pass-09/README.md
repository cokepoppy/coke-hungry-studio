# GOGO! Blast Pass 09 — full Level 4 clear route

Date: 2026-12-06
Branch: `codex/gogo-blast`
Status: **NOT PASSED** for 80–90% whole-game fidelity.

## Change

- Added the source-visible 23-arrow Level 4 clear sequence to `level-four.mjs`. Level 4 hints now prefer the next legal arrow in that sequence and fall back to another clear exit if a player has taken a different route.
- Extended `research/verify-level-four.mjs` to verify the complete sequence, all 23 unique arrow IDs, legal blocker states, and each source-visible progress checkpoint.
- Increased the Level 4 post-clear result-card delay from 620 ms to 1600 ms. The local cleared board remains visible before the Level 5 result card, as in the source recording.
- Bumped the app/module/service-worker cache revisions to `game.js?v=32`, `level-four.mjs?v=28`, and `gogo-blast-shell-v33`.

## Reference frames and sequence

The source is Empty Fellow's third-party [GOGO! Blast gameplay video](https://www.youtube.com/watch?v=FstZjKyfxXM). Its downloaded video SHA-256 was rechecked as `04c7bf4294adb7f062194dfeed8e3479598693db728c9fc513946217bee719c7`; the relevant track is 290×640 at approximately 30 fps with a 15360 PTS timescale. It is not a first-party Nebula/HURELAX recording. The official [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.arrows&hl=en) describes tapping arrows in order, their directional movement, blocked paths, changing levels, and offline play.

The previous [Pass 04 native-rate review](../../2026-12-03/pass-04/README.md) confirms opening exits R7, O7, B7, R3, O4 through 22% / Combo 5. Pass 09 reviewed every one-second frame from 38 through 64, plus selected 30 fps frames around rapid departures. Requested/actual PTS and SHA-256 values are in [`source-frame-ledger.jsonl`](source-frame-ledger.jsonl); source frames can be re-extracted using [`extract-source-frames.swift`](extract-source-frames.swift) and the video URL/hash above. Source screenshots and video are not committed.

| Move | Arrow | Source observation | Progress after clear |
|---:|---|---:|---:|
| 1 | `l4-r7` | 32.90 s (Pass 04) | 4% |
| 2 | `l4-o7` | 35.50 s (Pass 04) | 9% |
| 3 | `l4-b7` | 36.00 s (Pass 04) | 13% |
| 4 | `l4-r3` | 36.73 s (Pass 04) | 17% |
| 5 | `l4-o4` | 37.50 s (Pass 04) | 22% |
| 6 | `l4-o6` | 39 s frame | 26% |
| 7 | `l4-r6` | 40 s frame | 30% |
| 8 | `l4-r4` | 41 s frame | 35% |
| 9 | `l4-r5` | 42 s frame | 39% |
| 10 | `l4-b8` | 44 s frame | 43% |
| 11 | `l4-r1` | 45.20 s sample | 48% |
| 12 | `l4-o1` | 45.80 s sample | 52% |
| 13 | `l4-b3` | 47 s frame | 57% |
| 14 | `l4-b2` | 50 s frame | 61% |
| 15 | `l4-b4` | 52 s frame | 65% |
| 16 | `l4-r2` | 54 s frame | 70% |
| 17 | `l4-o2` | 55 s frame | 74% |
| 18 | `l4-g1` | 58 s frame | 78% |
| 19 | `l4-b1` | 58.20 s sample | 83% |
| 20 | `l4-b5` | 58.667 s sample | 87% |
| 21 | `l4-o5` | 60.267 s sample | 91% |
| 22 | `l4-b6` | 60.967 s sample | 96% |
| 23 | `l4-o3` | 61.467 s sample; board is 100% at 62–63 s | 100% |

Times after the first five are observed video sample positions, not recoverable touch-event timestamps. For arrows clearing between whole-second samples, their order was resolved from subsecond frame changes and checked against the board's blocker logic. Source Level 4 shows its next result card by 64 s.

## Mobile touch replay

[`level-four-full-replay.mjs`](level-four-full-replay.mjs) serves the working tree locally and uses Chrome 158 Android 14 / Pixel 8 user-agent emulation, CDP `touchStart`/`touchEnd`, DPR 1, disabled cache, and service-worker bypass. This is desktop Chrome mobile emulation, not a physical Android handset.

Both saved runs begin at Level 4's 23-arrow opening, tap the full source sequence, and advance to the Level 5 result card:

- [`level-four-touch-replay-290x640.json`](level-four-touch-replay-290x640.json)
- [`level-four-touch-replay-390x844.json`](level-four-touch-replay-390x844.json)

At both viewports, each of the 23 choices was legal; progress reached `4, 9, 13, 17, 22, 26, 30, 35, 39, 43, 48, 52, 57, 61, 65, 70, 74, 78, 83, 87, 91, 96, 100%`. The replay temporarily raises the in-memory hint count from the production default of 3 to 30 so the source-order hint selector can be exercised before every move. All 23 hints highlighted the same arrow that was then tapped. Both runs ended at `Level 5`, recorded 48 pointer events, and reported zero runtime or console errors. They also verified that the 100% empty board remains visible before the result modal.

## Visual comparison

At the source viewport of 290×640, a same-size comparison without registration gives:

| State | Source frame | Local frame | RGB MAE | Pixels within max-channel Δ16 |
|---|---|---|---:|---:|
| Empty board at 100% | 62.000 s / PTS 952320 | before result modal | 5.2071 | 96.368% |
| Level 5 result card | 64.000 s / PTS 983040 | local Level 5 result | 6.4825 | 94.370% |

Exact hashes and the measurement method are in [`pixel-comparison.json`](pixel-comparison.json). These are two sampled stills and are not whole-game similarity scores.

## Reproduction

From the review worktree root, the deterministic replay runs at either viewport size:

```sh
node research/mobile-review-2026-12-06/pass-09/level-four-full-replay.mjs --size=290x640
node research/mobile-review-2026-12-06/pass-09/level-four-full-replay.mjs --size=390x844
node research/verify-level-four.mjs
```

With a local source copy whose SHA matches the manifest, re-extract the source timestamps using:

```sh
swift research/mobile-review-2026-12-06/pass-09/extract-source-frames.swift \
  /path/to/FstZjKyfxXM.mp4 /tmp/gogo-level4-pass09 38 39 40 41 42 43 44 45 45.2 45.8 46 47 48 49 50 51 52 53 54 55 56 57 58 58.2 58.667 59 60 60.267 60.967 61 62 63 64 65 67 69 72 90
```

Source images are generated outside Git; the checked-in frame ledger stores the exact source PTS and image hashes.

## Remaining fidelity gaps

- The source at 65 s shows a distinct, much larger Level 5 puzzle. The mobile build still rotates and reuses the Level 4 board at Level 5 and later.
- The source-visible campaign beyond the sampled Level 5 opening, menu/settings details, collision edge cases, and exact animation timing remain unverified.
- The source recording's music and sound effects are mixed with the video soundtrack/editing. No isolated original audio was found; the build's sound remains an approximation. Pass 09 made no audio change and claims no acoustic match.
- No physical Android Chrome device was tested.

For these reasons, the entire game remains **NOT PASSED** at the requested 80–90% threshold even though this Level 4 route and its end-state timing now have full-board evidence.

Verify this pass's evidence and changed source files from this folder with:

```sh
shasum -a 256 -c SHA256SUMS
```
