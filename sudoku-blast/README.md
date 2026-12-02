# Sudoku Blast!

A mobile-first Sudoku recreation for Chrome. It focuses on the 9×9 puzzle loop, six difficulty steps, a daily puzzle, pencil marks, hints, undo, and the two variants named by the store listing.

## Run

Serve this directory as a static site, then open it in mobile Chrome. For local play, run `python3 -m http.server 8000` here and visit `http://<computer-lan-ip>:8000/` on the phone. The game stores its active puzzle and preferences on the device. Audio starts after a tap.

## Included

- Quick, Easy, Medium, Hard, Expert, and Master puzzles, generated with a single-solution check.
- Daily puzzle seed, saved progress, timer, three mistakes, three hints, undo, erase, candidate notes, and automatic peer-note cleanup.
- Classic Sudoku, Killer cages, and Super Sudoku hyper-regions.
- Touch number pad, keyboard entry, selected-peer and same-number highlights, a completion flourish, and separate original Web Audio music/effects controls.
- Offline app shell after the first successful load.

## Reference notes

Read [research/REFERENCE_NOTES.md](research/REFERENCE_NOTES.md) for the official listing claims, the YouTube frame audit, audio limitations, and the rules that remain inferred.

## Fidelity limits

The short store trailer shows a basic grid and number pad but does not show a complete round, hints, difficulty selection, variant rules, or a clean in-game audio track. Hyper-regions are the chosen interpretation of the listing's unexplained “Super Sudoku” label. The mode names and puzzle rules are supported by the store listing; the exact menu flow, colors, and sound are recreated from limited promotional evidence and original UI/audio work. Arrow Master and One Line are mentioned by the iOS listing but are not reproduced in this 2-day slice.

The 2026-12-02 comparison pass aligns the board width, grid weight, selection color, entry color, and number-pad position against the official trailer, and verifies the touch input, notes, undo, hint, and win loop. This remains below the requested fidelity threshold because the trailer does not show the rest of the app or a clean gameplay audio track. See [the measured comparison and screenshots](research/REFERENCE_NOTES.md#visual-and-touch-comparison--2026-12-02).
