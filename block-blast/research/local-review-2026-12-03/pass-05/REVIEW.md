# Adventure double-row clear timing and effect pass

Review date: 2026-12-03 · Branch: `codex/block-blast`

## Reference frames

The reference is the same third-party Adventure walkthrough documented in the [30 fps frame ledger](../../adventure-video-audit-2026-12-01/clear-transition-30fps/README.md), not an official Hungry Studio recording. The video is 1920×1080, SHA-256 `d9dc229c8edd709cdc39789532a7177df177bf541cdde271f9a8e6b4a9c50b58`. Its gameplay view occupies about 810 px of the 1920 px frame width; the measured board is about 545 px wide. Width scaling to a 390 px phone viewport predicts a 262 px board. The local outer board measures 261.3 px at 390×844. The source video crops the portrait game vertically inside a landscape frame, so this is a board-region comparison, not a full-screen pixel score.

The verified source moments are:

| Source frame | Actual time | Observed state | PNG SHA-256 |
|---|---:|---|---|
| PTS 249200 | 20.811759 s | Two full rows remain visible; first pink clear sparkles appear below the board; progress still 20 | `a242c56588e77354701af60ff3e2bb10ff21896961c3aa70c1e513f33493b8de` |
| PTS 251200 | 20.978787 s | Progress reaches 53; `30` and thumbs appear | `f04769823b45d4a0300b4f5d0ab2a986a10bf2c8e5ab50b98dfdddabe7dcb1e7` |
| PTS 253600 | 21.179222 s | `Good!` appears while the red row bands are still visible | `ac140810fd7e442fb14b6784f30ab0c13984b3dba423e10d4d6bf0e31ed09795` |
| PTS 256400 | 21.413062 s | Cleared rows are empty; the next piece is already being dragged | `8176db508a2035573acf23861f4f3e8d03b43eb0fc14afe3fecec0175170ebc2` |

The relative timing uses the first visible clear frame as 0 ms. The footage is sampled at 30 fps, so the source offsets have about one-frame resolution.

## Official reference boundary

The [official Google Play listing](https://play.google.com/store/apps/details?id=com.block.juggle) identifies HungryStudio as publisher and describes placing pieces on an 8×8 board, clearing complete rows and columns, and making combos. The [official Block Blast about page](https://www.blockblast.com/about-us) describes the game as a mobile drag-match-clear puzzle. These sources establish the broad board and interaction model; neither publishes the sampled Adventure sequence or its reward-animation timings. Those details below are measured from the third-party walkthrough identified above, so this review does not treat them as official mechanics.

## Local touch replay

The reproducible [touch replay](touch-replay.mjs) uses Chrome 158 with a Pixel 8 Android user agent, 390×844 CSS px, DPR 1, and CDP touch emulation. It starts from a source-derived Level 1 board/tray fixture supplied through the temporary local HTTP response; this does not change the committed app bundle. A real emulated touch drag places the three-cell corner at row 6, column 6. The trace records `pointerdown`, two `pointermove` events, and `pointerup`, each with `pointerType: touch`.

| Offset from local clear start | Local result | Screenshot |
|---:|---|---|
| 3.2 ms | Progress 20; two rows are clearing | [clear-000ms-390x844.png](clear-000ms-390x844.png), SHA-256 `db977964a2d13cd33c6356eec66a4d908ad10cb217cedbe1687b4174e7f8415f` |
| 170.5 ms | Progress 53; `30` and thumbs visible | [clear-167ms-390x844.png](clear-167ms-390x844.png), SHA-256 `3021fb21f23ecf7992f872be640499311e448c09b4ba102efceb28778014c0d5` |
| 370.1 ms | `30 Good!` visible; red row bands, square particles, and two pink starbursts remain | [clear-367ms-390x844.png](clear-367ms-390x844.png), SHA-256 `a3565d42a750dd2b02f40f6c636afaf6f2407565279c482eb9babeb0ceba041b` |
| 611.6 ms | Rows 6 and 7 are empty; progress remains 53 | [clear-610ms-390x844.png](clear-610ms-390x844.png), SHA-256 `c2e6cc93523ad2bfd6620456fb659007620beb6965770d1e2ff51288cb5d96e9` |

The source/local progress and `Good!` moments differ by at most 3.5 ms in this replay. The Adventure backdrop samples `(46,67,123)` locally versus `(46,66,125)` in the source; the empty board-cell samples match at `(32,38,75)`. For a rough pixel check, the measured source board crop `(687,244)` at 546×546 px was resized to 261×261 and compared with local crop `(64,268)` at 261×261. At max-channel tolerance 32, 61.5% of board pixels matched; mean absolute RGB error was 16.75/channel. This approximate board-only metric is below 80% and does not rate the full screen. The local transition is configured for 600 ms, against the source sample at +601 ms where the rows are empty and a new piece is being dragged; the local +611.6 ms capture confirms empty rows. No JavaScript errors were captured. The complete state and touch-point record are in [touch-replay.json](touch-replay.json).

## Changes

- Adventure clear bands now use a dark red fill and square fragments. Cleared blocks fade within 34 ms, while the red bands and fragments continue through the 600 ms transition. The reward now adds two small pink starbursts visible in the sampled `Good!` frame.
- The two-row Adventure clear now runs 600 ms, aligned to the 601 ms source sample where the rows are empty and the next piece is already being dragged. Progress and the `30` reward settle at about 160 ms, and `Good!` appears at about 360 ms.
- Adventure double-line clears no longer shake the board; the sampled source board bounds stay stable through the clear.
- The app shell cache was bumped to v31 so mobile reloads receive the updated renderer.

## Limits

This is one seeded, source-derived Adventure clear path; it does not replay the entire preceding Level 1 route or establish whole-game fidelity. The source recording is third-party. It is a mixed audio track, so this pass does not claim a music or sound match. Chrome used Android mobile emulation on macOS; no physical Android handset was tested. The board-only pixel check remains below 80%, and the overall game remains **not passed** for the requested 80–90% range.
