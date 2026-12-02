# Sudoku Blast mobile second pass — 2026-12-03

## Reference checkpoint

- The [Google Play listing](https://play.google.com/store/apps/details?id=com.mathbrain.sudoku) was rechecked on 2026-12-03. It still states 40,000+ puzzles, six difficulty levels, a partially filled 9×9 grid, one solution per puzzle, and the Classic, Killer Sudoku, and Super Sudoku modes. The page exposes seven promotional screenshots; they support the board, keypad, tools, lives counter, pencil notes, and a win flourish. The store page does not document the exact Killer or Super rules.
- The [App Store listing](https://apps.apple.com/us/app/sudoku-blast/id1618041797) says daily challenges, hints, pencil notes and progression; it also says completing the first Sudoku level unlocks Arrow Master and One Line. Those mini-games remain outside this recreation.
- The store-linked [YouTube trailer](https://www.youtube.com/watch?v=JBv_jDtUhhA) is a 6-second, 25fps promotional edit, not a full gameplay recording. Its 3.8–5.96 second action window shows a phone mock-up with a 9×9 grid, selected cell, blue entered digit and horizontal 1–9 keypad. The earlier source SHA and frame manifest are retained in `REFERENCE_NOTES.md`; the temporary source video is not in this worktree.

## Current-build touch replay

On 2026-12-03, the existing dependency-free CDP replay was copied into this evidence folder and run against the current build. Chrome 158.0.8127.91 used a fresh profile, 392×854 CSS pixels, DPR 1 and real `touchStart`/`touchEnd` CDP events. All assertions passed:

- Correct keypad entry filled one cell and rendered the new digit.
- Pause stopped the displayed timer; Resume returned to the board.
- Pencil-note entry and Undo added then removed a candidate.
- A wrong entry reduced remaining lives from 3/3 to 2/3; Undo restored 3/3.
- Hint used one of three tokens and showed a correct value.
- Thirty further correct entries completed the grid, showed the board flourish, and opened “Nicely solved!”.

The full steps/results are in [`touch-replay-2026-12-03.json`](touch-replay-2026-12-03.json); the runnable script is [`replay.cjs`](replay.cjs). Three 392×854 local captures record the opening board, one entered digit, and completion state. Screenshot SHA-256 values are in the JSON manifest.

## Result and gaps

This was a regression and evidence pass; the current source/store-aligned board and touch controls behaved as expected, so no speculative code change was made. It did not re-extract new source frames or re-run a physical Android device. The Google Play screen comparison and frame hashes from 2026-12-02 remain the visual reference. The gameplay audio track available from the short trailer is mixed with promotional music; no isolated number-entry, error, or win cue could be attributed, and the previous temporary audio file is no longer present for a fresh waveform pass. The web music and SFX remain original synthesized approximations.

This evidence does **not** establish 80–90% whole-game fidelity. The source does not show a complete home-to-win sequence, the exact Killer/Super rules, the post-win flow, or the full Arrow Master/One Line modes. No percentage is claimed; Sudoku Blast remains **not passed**.
