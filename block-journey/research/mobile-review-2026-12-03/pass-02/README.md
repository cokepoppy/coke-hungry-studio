# Block Journey second-pass audit — 2026-12-03

## Source identity and comparison scope

- The first-party [Google Play listing](https://play.google.com/store/apps/details?id=com.hungrystudio.block.puzzle.fun.brain.free) for package `com.hungrystudio.block.puzzle.fun.brain.free` describes both Classic and Journey; Journey is described as a colorful cube-block jigsaw. The official [HungryStudio games page](https://www.hungrystudio.com/en/games) did not expose title-specific rules or a playthrough. No official HungryStudio gameplay video was confirmed.
- The only confirmed video with continuous mechanics footage remains the third-party [BDP Droid Classic gameplay recording](https://www.youtube.com/watch?v=1aSz5oSI_0s), published 2023-12-17. The repository frame ledger keeps the MP4 hash, source PTS and extracted PNG hashes for 7–10 s at 30 fps. The source copy itself has expired from `/tmp`; this pass reused the checked-in frame ledger and previous same-frame measurements rather than claiming a fresh decode.
- The newer [PlayTruffle review](https://playtruffle.com/reviews/block-journey-review/) describes a seven-slot triple-matching Journey with numbered suitcases. It does not state an Android package or publisher. That remains an unresolved identity/version conflict with the first-party cube-block description; the current local tile-matching Journey is therefore still an assumption, not source-verified gameplay.

## Existing visual evidence reused

The 2026-12-01 Classic benchmark compares a source frame at 384×854 (video 00:12) with a local render at the same viewport. At a per-channel RGB tolerance of 16, 97.4% of the screen pixels fall within tolerance. This is one manually seeded Classic state only: the local score and tray were set to match the frame, and recorder-only overlays were masked. Exact RGB match was 62.5%; it does not validate the mode menu, play sequence, line-clear transitions, game-over flow, Journey, or sound. The same-frame geometry and score-window evidence are documented in [`../REFERENCE_NOTES.md`](../REFERENCE_NOTES.md) and [`../../classic-video-audit/`](../../classic-video-audit/).

No new source frame or new visual mismatch was found in this pass. No game code changed.

## Mobile touch recheck

- Browser: Google Chrome 158 headless; 390×844 CSS px, DPR 1, touch emulation.
- Test profile: local storage cleared, Classic started, one touch drag replayed. The mode entry was set by the harness; the game action itself used `Input.dispatchTouchEvent` and produced pointer events with `pointerType: touch`.
- Before: score 0; first tray piece was a yellow four-cell L block; the board was empty.
- Action: touch-drag the L block from the tray to board cell row 1 / column 1 (upper-left). The drag used the cell's upper-left anchor.
- After: score 4, the tray slot announced “Block 1 used”, and the opening board hint was hidden. The resulting local capture is [`classic-touch-390x844-dpr1.png`](classic-touch-390x844-dpr1.png), PNG SHA-256 `769b087d6498416c21bba7166c7d46251cae0898a12f6e4966d278d781056318`.

This confirms one current-build touch placement and piece-cell scoring. It is not a full round/clear or game-over replay; those earlier 2026-12-01 touch results remain documented separately.

## Audio and verdict

The third-party video mixes gameplay audio with music and possible recording treatment. The prior WAV activity scan cannot attribute individual transients to a particular game cue. No clean source stem was available, and no new sound audition/comparison was run in this pass. Local Web Audio remains an original approximation.

**Not passed.** Classic has a strong one-screen static comparison, but no whole-game 80–90% score is supported. Journey mechanics are identity-ambiguous, the Journey layout/art/progression lack matching source frames, original block/scene art is not recovered, game-over and full progression remain unverified, and sound is not matched.
