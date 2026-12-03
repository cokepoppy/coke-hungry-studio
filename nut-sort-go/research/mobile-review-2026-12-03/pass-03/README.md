# Nut Sort GO! — Level 4 fidelity pass (2026-12-03 18:31 Asia/Shanghai)

## Scope and references

Rechecked the [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.nutsort), [Apple App Store listing](https://apps.apple.com/us/app/nut-sort-go/id6754952717), and [HURELAX publisher site](https://www.hurelax.com/). The listings establish the broad sort → screw reward → room decoration loop and advertise smooth animations/sound effects. They do not document Level 4's board seed, exact stack rewards, booster behavior, or sound cues. The available [YouTube gameplay video](https://www.youtube.com/watch?v=IMDGCcRem4s) is a third-party capture by IOSTouchplayHD, not a developer play-through.

The source copy and decoded audio stayed outside Git under `/private/tmp/`. The video review proxy is 392×854 at 30 fps (the YouTube source advertises 60 fps; this proxy does not establish the game's frame rate). Its SHA-256 is `31b8e31b5959a0096927fd99e47e4c1c61464f28909e470625652c67ef826fb0`. The audio-only M4A SHA-256 is `c59314a82d07754b8d24438eae520eb1b82cf1e74c2796766a3e91d13fd16b77`.

Frames were extracted with `tools/extract_video_window.swift` from the Solitaire Master reference project, using 0.1-second requests and retaining actual time, PTS, and PNG hash in the temporary manifests. PTS scale is 29,909, as in the existing reference notes. Source screenshots remain outside Git; local matched captures below are committed.

## Timestamped frame-level discrepancy list

All source coordinates below refer to the 392×854 proxy without crop, scale, or color correction. Stack order is bottom-to-top.

| Source time / PTS | Observed source frame | Pre-pass implementation | This pass / remaining difference |
|---|---|---|---|
| 46.3 s / 1,384,000 | Level 4 opens with six bolts in a 3×2 grid, four colors, and two empty bolts. Stacks are `[red,yellow,yellow,yellow]`, `[green,red,green,green]`, `[yellow,cyan,cyan,cyan]`, `[green,cyan,red,red]`, `[]`, `[]`. Source PNG SHA-256: `e17c169e6cb0a0df6e19ba91c910a27f122ffee8e6f0f14e0d78afd2229cf513`. | Level 4 fell through to the seeded generator: `colorCountFor(4)` returned three colors and the board had five bolts. | Encoded this sampled opening as an explicit puzzle with a legal 13-move solution. The local opening screenshot is [level4-opening-local-392x854.png](level4-opening-local-392x854.png), SHA-256 `77caf0cd8ebf0d80639267845aa4c1a80e9fe37e5d9e5eb5dc184db622c6154b`. Bolt centers align closely: local x≈118/196/274 and y=354/489; source artwork remains materially different. |
| 51.8–52.0 s / 1,549,000–1,555,000 | A stack-clear burst is visible at 51.8 s; the counter reaches 4 by 52.0 s. The 52.0 s source PNG SHA-256 is `96fee9df0c08aa96b01743154906db1dfe91689797fbc5d72f3c814ab725b491`. | Generic later-level code awarded two screws per completed stack. | Level 4 now awards four per sorted stack. A mobile-touch replay reached 4 at the first completed stack (move 6). Source's burst and counter animation timing/art are not reproduced exactly; the local implementation shows its existing “Color sorted!” feedback. |
| 54.1 s / 1,618,000 | Second completed stack; counter 8. Source PNG SHA-256: `631cbd765bd7394e97a773d5f836637e4cafcb3e13e8ab46133fffb74814193f`. | Same generic two-screw award. | Local replay reached 8 after its second completed stack (move 9). |
| 57.1 s / 1,707,000 | “EXCELLENT” clear banner and counter 16. Source PNG SHA-256: `7859814dd8f3d859611f034533470b7f9ff99a85d831da32d471d65f8a40b765`. | Generic reward logic did not preserve this sampled board's score path. | Four completed stacks now contribute 16 total. The app adds the level-clear bonus after its 260 ms completion delay. |
| 58.1 s / 1,737,000 | Result art shows `x16` while the small upper-left counter shows 12. Source PNG SHA-256: `92df3cc3fa8562d9bdfcaa53bfd622549abd8482adce7b717b0599a435376826`. | No sampled result behavior was encoded. | This display split/timing is still unresolved; the web result currently presents its accumulated total as `x28` rather than splitting the run amount and wallet as this frame appears to do. |
| 60.0 s / 1,794,000 | Upper-left counter reaches 28 after the result transition. Source PNG SHA-256: `36a6f4f2cddbae6f32761f7c18225c02e7ca82311168dbe6f08fe9d1f222d8d3`. | The generated Level 4 used a formulaic completion award. | The replay ends at 28 from a clean Level 4 wallet: four stacks × four screws, plus a 12-screw clear bonus. This matches the final observed total, while the intermediate result display still differs. |

## Matched screenshot comparison

The local screenshot was captured in Chrome at the same 392×854 viewport as the source proxy, with no scaling or registration. Raw opening-frame RGB MAE is 18.223/255 per channel; 82.3% of pixels have maximum-channel absolute difference ≤16. These are only pixel-difference diagnostics, not a similarity percentage: the large shared flat background dominates them. Visible differences remain in the 3D nut/bolt bevels and reflections, currency icon and controls, and the local bolt stack spacing/art. The source frame for comparison is the external PNG listed above; it is not committed to the repository.

## Mobile touch replay

A fresh Chrome 158.0.8127.91 headless profile was run with CDP mobile metrics 392×854, DPR 1, and touch emulation enabled. The 13-move solution was performed using touch start/end events (26 taps). It produced counter checkpoints 4, 8, 12, then 28; all four colors ended in full tubes with two empties, the Level 4 result appeared, the stored run key was `level-4-reference-2026-12-03`, and there were no JavaScript exceptions. Local screenshots:

- [Opening board](level4-opening-local-392x854.png) — SHA-256 `77caf0cd8ebf0d80639267845aa4c1a80e9fe37e5d9e5eb5dc184db622c6154b`.
- [First completed stack](level4-first-stack-local-392x854.png) — SHA-256 `a220e12e749ad636e0513f4478c9d4a4a3a1b54e4ef861cd3c30717a760974fe`.
- [Result screen](level4-result-local-392x854.png) — SHA-256 `63752161c6761b089feb4061e29df1ca57bd6945b5801f26cbcbd4b7b3e115dc`.

This is Chrome touch emulation, not a physical Android handset run.

## Audio comparison

The source M4A is AAC stereo at 44.1 kHz and 725.18 seconds. A decoded 22.05 kHz mono analysis WAV (SHA-256 `004c74a37d9eddb51101fada14b2d19ae5b2962c939b1e7461435f749844b56b`) was inspected only in the 46–61 s region; it remains outside Git. The segment RMS median is 0.0422 and p95 is 0.1308, with loud mixed-track windows near 55.52–55.80, 56.72, 57.60, and 58.04 s. Since the recording mixes the game's music, effects, and capture treatment and has no stems, those peaks cannot be assigned reliably to individual UI actions. `audio.js` remains procedural original music/effects, so this pass makes no claim of an audio match and makes no audio change.

## Decision and remaining gaps

The exact Level 4 opening board and its observed per-stack/final total progression are now represented. Source-style 3D hardware, sorted-stack burst animation and timing, the x16/wallet12 intermediate result display, later level seeds, booster behavior, and isolated music/effect recordings remain missing or approximated. No physical Android Chrome run was performed. This is a concrete Level 4 improvement only; Nut Sort GO remains **not passed** at the requested 80–90% whole-game fidelity threshold. No similarity percentage is claimed.
