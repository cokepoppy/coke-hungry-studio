# Block Blast! Pass 12 — source audit for clear logic and score

Review date: 2026-12-06 · Branch: `codex/block-blast` · Decision: **NO-GO for a source-matched scoring replay**

## Result

This pass makes **no game-code changes**. The official 60-second clip has two potentially useful clear events, but neither supports a no-inference replay of the triggering placement, complete board state, and score change together. The source is a promotional challenge video with a large banner over the upper board. The exact Classic score formula is not documented by the official store listing, and the video score changes overlap actions and effects. Pass11's inferred scoring fixture is not reused.

The official Google Play description confirms the broad rules: place blocks on an 8×8 board, clear rows or columns, and create combos. It does not state points per placed block, line-clear bonus, combo multiplier, or score-award timing ([official listing](https://play.google.com/store/apps/details?id=com.block.juggle)). The official Apple listing likewise says a completed row or column is cleared for points, without a numeric formula ([official listing](https://apps.apple.com/us/app/block-blast/id1617391485)).

## Candidate windows from the official video

The source is [Block Blast Official — “Challenging the highest score in 60s”](https://www.youtube.com/watch?v=v1fSYaYFghE), channel `UCGy2gVXepmfjotcDSsY1wog`. Decoded review copy: 720×1280, 30 fps, time base 1/15360. Frame numbers, exact PTS, visible scores, observations, and PNG hashes are in [source-windows.csv](source-frames/source-windows.csv). The downloaded review-copy hash and audio limitation are in [source-manifest.json](source-manifest.json).

| Candidate | Exact samples | Visible evidence | Why it is not replayable as a source score event |
|---|---|---|---|
| Blue column clear | 6.900 s / PTS 105984: score 65; 7.000 s / PTS 107520: score 65 and blue vertical clear beam; 7.500 s / PTS 115200: score 72 and “Combo” label | A blue vertical effect and later combo callout appear. | The cleared column continues behind the banner. The visible samples do not establish the complete pre-clear column, exact placed piece, or score attribution. The combo numeral is not legible in the selected frame. |
| Cyan row clear | 51.000 s / PTS 783360 through 51.500 s / PTS 791040: score 2446 with a bright cyan horizontal band across a fully visible lower row; 52.000 s / PTS 798720 and 52.500 s / PTS 806400: score remains 2446 and the band is gone; 52.733 s / PTS 809984: score 2451; 53.000 s / PTS 814080: score 2452 | The clear-row effect is visible; the score checkpoints are readable. The tray at 51 s shows a red five-block line and a purple L. | The triggering placement is not visible in the selected window; the tray does not prove which piece completed the row. The upper board is still banner-obscured. The first later score change occurs after the effect and may overlap a subsequent move, so it cannot safely be assigned to that clear. |

Both candidates fail the requested exact mapping from visible placed piece → complete pre-clear board → clear → score/combo. They are evidence for the official promotional UI and visible effect only, not a verified numerical scoring rule.

The official channel's [“Back to the Ocean Event — How to Play”](https://www.youtube.com/watch?v=VWdRa2uhXPk) is an Adventure-event tutorial/shop sequence, not a clean Classic scoring reference. It was excluded from the Classic rules evidence.

## Effect-only ROI check

The row-effect strip compares only the visible source row region and a local synthetic row-clear fixture. It is **not** a same-board screenshot comparison, and no pixel similarity percentage is reported.

![Source and local row-clear effect timeline](row-clear-effect-ROI-timeline.png)

In the source, the cyan band is still visible at the 51.500 s sample and gone by 52.000 s. Relative to the first sampled visible band at 51.000 s, that bounds the visible effect's end between 0.5 s and 1.0 s; the actual effect may have begun earlier. The local Classic row clear is configured for 250 ms: the touch capture still has the clear state around 233–253 ms, and the row is gone by the 267–300 ms capture. This establishes a timing difference for this promotional event; it does not justify changing normal gameplay timing to the ad's effect.

The local replay is intentionally a test-only timing fixture: a cyan single block is touch-dragged into column 7 of row 6, where columns 0–6 were seeded. It does not use the source's hidden cells or claim source score alignment. On local code, the score goes 0→1 on placement and 1→11 when the current one-line bonus is applied; this is a measurement of local behavior, not validation of the official numeric formula.

Touch path: Chrome 158 with Android/Pixel 8 user-agent and touch emulation, 390×693 CSS px, DPR 1. The event cleared exactly row 6, duration 250 ms, with no runtime or console errors. This is desktop browser emulation, not a physical Android device. Details and frame hashes are in [local-row-clear-touch-replay.json](local-row-clear-touch-replay.json).

## Audio

The challenge clip mixes gameplay and promotional audio. No isolated music or effect stems were found, so Pass12 makes no source-backed music or sound-effect claim and changes no audio code.

## Reproduction and checks

From the review repository root:

1. `node block-blast/research/local-review-2026-12-06/pass-12/touch-replay-row-effect.mjs`
2. Rebuild the source/local timeline with the steps documented in [effect-comparison.json](effect-comparison.json); source frames are archived in this directory.
3. Verify committed artifacts with `shasum -a 256 -c block-blast/research/local-review-2026-12-06/pass-12/SHA256SUMS`.

**Whole-game fidelity remains NOT PASSED.** This pass is a source audit and effect-duration check; it does not validate a complete turn, a numerical scoring formula, the entire game, or 80–90% fidelity.
