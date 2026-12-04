# Block Blast fidelity pass 10 — Combo 7 opening scale

Review date: 2026-12-04 · Branch: `codex/block-blast` · Scope: narrow the callout at the start of its 80 ms pop.

## Decision

This is a small, source-measured Combo 7 correction. **Block Blast remains NOT PASSED** for the requested 80–90% whole-game target. The new pass covers one transient label in the edited Classic challenge video; it does not establish ordinary Classic screens, full scoring/piece generation, game-over flow, Adventure progression, or audio parity.

## References and evidence

- First-party product references: [Block Blast website](https://www.blockblast.com/), [Apple App Store](https://apps.apple.com/us/app/block-blast/id1617391485), and [Google Play](https://play.google.com/store/apps/details?id=com.block.juggle&hl=en_US).
- First-party video: [official Block Blast channel — “Challenging the highest score in 60s”](https://www.youtube.com/watch?v=v1fSYaYFghE). It is an edited challenge clip; the event banner covers part of the board, so its moves are not a complete Classic rules demonstration.
- The three source screenshots are [frame 37](../pass-07/source-frames/frame-37.png), [frame 38](../pass-07/source-frames/frame-38.png), and [frame 39](../pass-07/source-frames/frame-39.png), indexed in [the source-frame ledger](../pass-07/source-frames.csv). Their times/PTS are 27.500000 s / 422400, 27.533333 s / 422912, and 27.566667 s / 423424 at timescale 15360. The ledger records the PNG SHA-256 values.
- Local mobile captures: [0 ms](pass10-combo-000ms-390x844.png), [33 ms](pass10-combo-033ms-390x844.png), and [67 ms](pass10-combo-067ms-390x844.png). Raw measurements and source/local hashes are in [callout-comparison.json](callout-comparison.json).

## Change and measurement

Pass 09 measured the combined local callout at 49.11%, 78.19%, and 65.20% of board width at 0/33/67 ms. The approximate source widths are 47%, 79%, and 64%. Pass 10 changes only the initial `combo-pop` scale from `1` to `.96`; the peak and settled keyframes are unchanged.

| Animation time | Source callout width (approx.) | Pass 09 local | Pass 10 local | Source center x (approx.) | Pass 10 center x |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 0 ms | 47% | 49.11% | **47.14%** | 55% | 55.09% |
| 33 ms | 79% | 78.19% | 78.19% | 60% | 60.12% |
| 67 ms | 64% | 65.20% | 65.20% | 58% | 58.19% |

The initial width error changes from about 2.11 to 0.14 percentage points against the approximate source reading. The other two measured widths and all three positions remain unchanged. These are DOM geometry comparisons, not a pixel MAE or a similarity percentage; the source widths were manually estimated from frames where the challenge banner overlaps the board.

The independent yellow numeral measures 3.59%, 17.27%, and 12.69% of board width in the local captures. The source does not provide a clean numeral-only mask, so these numbers are not treated as a source match.

## Touch and animation check

[pass10-touch-replay.json](pass10-touch-replay.json) records a Chrome 158 Pixel 8 user-agent mobile emulation at 390×844 CSS px, DPR 1, with touch emulation enabled. A seeded test fixture starts from the source-visible surviving board and emulates one drag. It produces Combo 7, clears the two expected columns, retains the 333 ms clear duration, and records zero runtime/console errors. The fixture and exact piece placement are inferred because the promotional banner obscures part of the source board; this score trace is not evidence of the original scoring formula. The capture script [touch-replay.mjs](touch-replay.mjs) pauses the label and numeral animations at 0/33/67 ms for deterministic bounds and screenshots.

Audio was not changed or claimed as matched. The official video uses mixed challenge audio; isolated music and clear/Combo effect stems are unavailable. The previous passes document this limit and the local procedural sound path.

## Remaining gaps

- This pass validates only the opening, peak, and settling geometry of one Combo 7 callout. Other combos, the unobscured ordinary Classic UI, score calculation, random hand generation, and game-over/restart remain incomplete or unverified.
- Adventure mode still has only partial source-backed coverage. Later levels and their piece/objective rules need more evidence.
- The official challenge recording has mixed audio; original music and effect timing cannot be isolated from it. No physical Android device was used.

## Reproduction

From the review worktree root, run `node block-blast/research/local-review-2026-12-04/pass-10/touch-replay.mjs`, then `python3 block-blast/research/local-review-2026-12-04/pass-10/compare_measurements.py`. The first command starts the local server and Chrome test profile, replays the seeded mobile drag, and writes the screenshots/JSON. The second reads the Pass 09 and Pass 10 traces plus the Pass 07 source-frame ledger and rebuilds `callout-comparison.json`. Review every artifact hash with `shasum -a 256 -c block-blast/research/local-review-2026-12-04/pass-10/SHA256SUMS.txt`.
