# Block Blast fidelity pass 08 — Combo 7 anchor trajectory

Review date: 2026-12-04 · Branch: codex/block-blast · Scope: source-calibrated Combo 7 horizontal movement during the 80 ms pop.

## References and source frames

- Official overview: [Block Blast!](https://www.blockblast.com/). The official site describes a mobile game; it links to the mobile stores rather than a browser-play version.
- Official rules: [Apple App Store](https://apps.apple.com/us/app/block-blast/id1617391485) and [Google Play](https://play.google.com/store/apps/details?id=com.block.juggle&hl=en_US) describe the 8×8 board, placing colored blocks, line clears, points and combos.
- Official gameplay: [Block Blast Official — “Challenging the highest score in 60s”](https://www.youtube.com/watch?v=v1fSYaYFghE). The reviewed portion is 30 fps, 1080×1920 original video, PTS timescale 15360. The original SHA-256 is 57d438a879d984f98e038bec6dcda1e32dfa03f3e8d98b12e944336e22b3b045; the temporary 608×1080 HLS review rendition SHA-256 is 796ff0495e4489e6a70482a1bec425e1c5691d095782b1d4cd7dd140ce62adc5. The source frame PNGs remain in the adjacent [pass-07 frame ledger](../pass-07/source-frames.csv).

The 23 adjacent source frames cover 26.833333–27.566667 s. Frames 37–39 of that capture show the Combo 7 pop:

| Source frame | Time / PTS | Measured combo width / board width | Combo center x / board width |
|---|---:|---:|---:|
| 37 | 27.500000 s / 422400 | ≈47% | ≈55% |
| 38 | 27.533333 s / 422912 | ≈79% | ≈60% |
| 39 | 27.566667 s / 423424 | ≈64% | ≈58% |

Bounds are approximate because the compressed frame has a blue outline and glow. See the [source frame 37](../pass-07/source-frames/frame-37.png), [frame 38](../pass-07/source-frames/frame-38.png), and [frame 39](../pass-07/source-frames/frame-39.png).

## Gap and change

Pass 07 had positioned the local Combo 7 center at board-relative x≈55% and y≈70%, with an 80 ms scale pop. Its peak width was already close to the official frame, but the center stayed at x≈55% through all phases. The source moves the center right at peak, then partially back as the numeral settles.

Pass 08 keeps the existing 80 ms size curve and adds only a center trajectory to the CSS keyframes: 55% at start, 60% at peak, and 58% at settle. This is a scoped visual correction; it does not model the source's separate yellow numeral scaling, and the source and local boards are not identical states.

## Same-seed mobile touch comparison

Both replays use the same test-only fixture, pointer sequence, viewport, browser, and clear duration:

- Chrome 158.0.8127.108, Android 14 / Pixel 8 user-agent emulation, 390×844 CSS px, DPR 1. This is not a physical phone.
- Dragged a tray piece from (59.83, 754) to (131.19, 285.13), placing at row 0, column 2.
- The seeded local board cleared columns 2 and 3. It ended at score 594, consumed the piece, and kept the other two tray pieces. The test-only fixture and preceding move are inferred; the source's later green piece is partly hidden by its challenge banner.
- Both before and after runs have zero runtime exceptions or console errors. The clear effect remains 333 ms and its sampled 540×540 board crops are byte-identical after final clear: SHA-256 f5918c95df9585ae2597389b1d45c53308edb45b367a7694c1f8308db8467862.
- During replay the harness pauses only the CSS combo animation and seeks it to 0, 33, and 67 ms so full-screen screenshots and browser-measured bounds are deterministic. The gameplay touch and clear continue normally.

| Phase | Source target (width, center x) | Before local (width, center x) | After local (width, center x) |
|---|---:|---:|---:|
| Start | 47%, 55% | 49.1%, 55.1% | 49.1%, 55.1% |
| Peak | 79%, 60% | 78.2%, 55.1% | 78.2%, 60.1% |
| Settle | 64%, 58% | 65.2%, 55.1% | 65.2%, 58.2% |

The peak and settle width stayed unchanged while their centers moved to within about 0.2 percentage points of the approximate source centers. This comparison measures the callout trajectory only; it is not a full-screen similarity score.

## Evidence

- Runnable touch replay: [touch-replay.mjs](touch-replay.mjs). It uses a clean Chrome profile, CDP touch events, and a temporary JavaScript seed that is not part of the game.
- Before trace and state: [before-touch-replay.json](before-touch-replay.json)
- After trace and state: [after-touch-replay.json](after-touch-replay.json)
- Before/after full-screen stills at the start, peak and settle of the pop are named before-combo-000ms-390x844.png / after-combo-000ms-390x844.png, before-combo-033ms-390x844.png / after-combo-033ms-390x844.png, and before-combo-067ms-390x844.png / after-combo-067ms-390x844.png.
- Seeded opening and end screens, plus eleven before and eleven after 540×540 board/effect crops, retain the two-column clear timeline. Their SHA-256 values are in [SHA256SUMS.txt](SHA256SUMS.txt).

Replay command from the repository root:

    node block-blast/research/local-review-2026-12-04/pass-08/touch-replay.mjs

If running from this worktree root without the monorepo path prefix, the script is located at block-blast/research/local-review-2026-12-04/pass-08/touch-replay.mjs.

## Known source limits and decision

The YouTube clip is an edited 60-second challenge, not an ordinary Classic opening or a full game capture. Its challenge banner obscures the board during this sequence. The source's current run moves through scores 451→456 during a column clear and then 471→600 while a later green-piece move overlaps the action; this fixture's 451→594 total is not an equivalent source scoring trace.

The promo audio is mixed. No clean source music/effect stems are available, so the procedural local music and cues are still unverified. An online browser game at blockblast.co is an independently made, explicitly unofficial fan implementation and was not used as a source reference.

**Overall remains NOT PASSED at 80–90%.** Pass 08 improves a source-measured Combo 7 trajectory, not the whole game. Ordinary Classic start, complete scoring and piece generation, all clear animations, end/restart, later Adventure levels, clean original audio, and physical Android Chrome remain open.
