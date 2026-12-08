# Sudoku Blast!

A mobile-first Sudoku recreation for Chrome. It focuses on the 9×9 puzzle loop, six difficulty steps, a daily puzzle, pencil marks, hints, undo, and the two variants named by the store listing.

## Run

Serve this directory as a static site, then open it in mobile Chrome. For local play, run `python3 -m http.server 8000` here and visit `http://<computer-lan-ip>:8000/` on the phone. The game stores its active puzzle and preferences on the device. Audio starts after a tap.

## Included

- Quick, Easy, Medium, Hard, Expert, and Master puzzles, generated with a single-solution check.
- Daily puzzle seed, saved progress, timer, three remaining lives, three hints, pause/resume, undo, erase, candidate notes, and automatic peer-note cleanup.
- Classic Sudoku, Killer cages, and Super Sudoku hyper-regions.
- Touch number pad, keyboard entry, row/column and same-number highlights, a completion flourish, and separate original Web Audio music/effects controls.
- Offline app shell after the first successful load.

## Reference notes

Read [research/REFERENCE_NOTES.md](research/REFERENCE_NOTES.md) for the official listing claims, the YouTube frame audit, audio limitations, and the rules that remain inferred.

## Fidelity limits

The short store trailer is an ad edit, but the current Google Play listing also exposes seven promotional screenshots of the game UI. Their first screenshots support the board, timer, pause/settings controls, remaining-life counter, hints, notes, and an on-board win flourish. These captures still do not establish the full home/menu flow, variant rules, or a clean in-game audio track. Hyper-regions are the chosen interpretation of the listing's unexplained “Super Sudoku” label. Arrow Master and One Line are mentioned by the iOS listing but are not reproduced in this 2-day slice.

The follow-up comparison pass aligns the visible game toolbar, remaining-life display, selected row/column, tool row, and text-only number pad against the official store screenshots. Touch replay verifies keypad entry, pause/resume, notes, undo, wrong-entry life loss, hint use, and puzzle completion. This remains below the requested 80–90% whole-game fidelity target because the source does not reveal complete menu and variant flows, the end-of-round sequence, or isolated gameplay audio. See [the comparison notes and replay evidence](research/REFERENCE_NOTES.md#official-store-screen-comparison-and-touch-replay--2026-12-02).

The current Apple listing was rechecked through iTunes lookup on 2026-12-06 (version 2.6.8). Its screenshot 6 exposes a current Sudoku Master board plus per-number remaining counts on the keypad. [Pass 06](research/mobile-review-2026-12-06/pass-06/README.md) reconstructs that exact 41-clue board, adds live count badges, and verifies touch entry, undo, app-view ROI comparisons, and a cached offline reload. Apple screenshots 1 and 6 are separate promotional states, and the full-game fidelity decision remains **NOT PASSED**.

The Dec 8 [Pass 07 home calibration](research/mobile-review-2026-12-08/pass-07/README.md) rechecks Apple's current six-image gallery and reconstructs screenshot 5's Sudoku Master home: game cards, streak, Level/New Game actions, and bottom navigation. At 390×800, raw RGB MAE improves from 33.8716 to 16.8998 across the normalized app-view crop; this is a pixel-error diagnostic, not a similarity percentage. Difficulty and mode choices remain available in New Game. Chrome touch replay checked this menu path and a 320×568 compact layout; Pass 06's board entry/undo/offline check was also rerun with cache v19. Whole-game fidelity remains **NOT PASSED**; variants, progression, original gameplay audio, and physical Android remain unverified.


The 2026-12-03 second pass reran the current mobile touch flow and archived new screenshots/hashes under [mobile-review-2026-12-03/pass-02](research/mobile-review-2026-12-03/pass-02/README.md). It found no new source-supported gameplay change and still does not establish the requested 80–90% whole-game fidelity.
