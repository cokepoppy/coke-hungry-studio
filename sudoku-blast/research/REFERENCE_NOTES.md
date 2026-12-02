# Sudoku Blast! reference notes

Research date: 2026-11-30; comparison pass: 2026-12-02. This slice is on branch `codex/sudoku-blast` under the project's maximum-two-day-per-game limit.

## First-party sources

- [Google Play — Sudoku Blast!](https://play.google.com/store/apps/details?id=com.mathbrain.sudoku), publisher shown as HungryStudio; package `com.mathbrain.sudoku`. The listing says 40,000+ puzzles, six difficulty levels, a partially filled 9×9 grid, numbers 1–9 in each row, column, and 3×3 sub-grid, and a unique solution. It names Classic, Killer Sudoku, and Super Sudoku modes. The page showed “Updated on Nov 25, 2026” when checked on 2026-11-30.
- [Apple App Store — Sudoku Blast!](https://apps.apple.com/us/app/sudoku-blast/id1618041797), developer Hungry Studio. The description calls out hints, pencil notes, daily challenges, a clean layout, and easy-to-advanced progression. It says completing the first Sudoku level unlocks Arrow Master and One Line mini-games.
- [Hungry Studio](https://www.hungrystudio.com/). The official home page is script-rendered and returned no readable text in the page fetch; the two store listings supplied the game-specific evidence.

## Video and frame review

The official Google Play listing links a short trailer. Its embed points to [YouTube video `JBv_jDtUhhA`](https://www.youtube.com/watch?v=JBv_jDtUhhA), on the `@mathbrainsudoku` channel. The YouTube metadata reports title “09TZ”, 2024-10-22 upload date, 6 seconds, 1280×720, and 25 fps. The Play listing rounds the trailer to 7 seconds. This is a promotional ad-style edit, not a full playthrough.

The temporary review file was kept outside Git at `/tmp/sudoku-blast-reference.mp4` (video-only MP4). SHA-256: `bbf6f363da1866532b177cd52f9ee4c83d2418c03f7e25d35d87b8f51d49f97e`. Frame extraction reused `/Users/shangguanchenhuan/Documents/home2025/coke-solitaire-master/tools/extract_video_window.swift`:

- Overview: 0.0–6.0s at 0.5s steps; 13 frames. Manifest and per-PNG hashes: `/tmp/sudoku-blast-frames/manifest.json` and `/tmp/sudoku-blast-frames/frames.csv`.
- Input close-up: 3.8–5.96s at 0.04s steps (25 fps). Temporary frames and exact decoded timestamps: `/tmp/sudoku-blast-action-frames/`.
- At 3.5s the promo is still on a blue ad graphic with IQ labels. Around 4.0s it cuts to a phone mock-up showing a white 9×9 grid, black thin cell rules with heavier 3×3 boundaries, black clue digits, blue entered digits, a pale blue selected cell, and a horizontal 1–9 number row. In the 3.8–5.96s close-up, a blank cell and an animated hand move toward the keypad; the first extracted frame that clearly shows a new blue `9` is 5.96s. The ad's percentage meter changes too, but its relationship to a puzzle action is unverified. At 6.0s the promo copy reads “One puzzle a day to relax your mind.”
- The mock-up's IQ heads and percentage bar are an ad presentation. No source establishes them as in-game progression, so they are not treated as Sudoku rules here. The trailer does not show a full solve or variant mode.

The frame workflow is reproducible: keep the source outside the repo; record ID/title/uploader/date/duration/resolution/fps and source SHA; extract one frame every 0.5s to map scene changes; extract at the source interval around an input; then write before/input/first-change/settled observations with timestamps. Do not assume motion timing from the sparse overview alone.

## Rules and implementation decisions

| Evidence | Reading | Implementation |
|---|---|---|
| Google Play | Classic 9×9; rows, columns and 3×3 regions each use 1–9; each puzzle has one solution. | A seeded backtracking generator creates a complete solution, removes clues while retaining uniqueness, and checks every entered digit against the answer. |
| Google Play | Six difficulty tiers; listing names Quick/Easy and Expert/Master at the ends. | Quick, Easy, Medium, Hard, Expert, Master, with progressively fewer starting clues. |
| Apple App Store | Daily puzzle, hints, pencil notes, level progression. | Deterministic local-date Daily seed; on-device continuation; 3 hints; notes, undo, erase, and a next-puzzle loop. |
| Google Play | Killer Sudoku and Super Sudoku are listed, with no precise rules on the listing. | Killer uses connected, non-repeating cages with sum labels. Super is interpreted as the common 9×9 hyper-region variant with four extra 3×3 regions. The Super interpretation is an inference, not a verified source rule. |
| Apple App Store | Arrow Master and One Line unlock after the first Sudoku level. | Not implemented here: their exact rules and presentation were not visible in the supplied listing or the short trailer, and the two-day scope is focused on the Sudoku board and named Sudoku modes. |

The broad UI cues from the visible phone mock-up are reflected in the grid: white cells, black rules and clues, blue entries, pale-blue selection, and a horizontal keypad. The home and support screens are original layouts because the trailer gives no useful home-screen sequence.

## Audio

The official listing provides a six-second audio-bearing promo, not a clean game capture. A separate AAC reference track was reviewed from the same video (YouTube format 140, 44.1 kHz stereo; temporary `/tmp/sudoku-blast-reference-audio.m4a`; SHA-256 `aee0f4e7ba0e0e3145c578dc574eb9c0375fd1686ce366877d10765a1f502605`). The short promo mix cannot isolate a number-entry sound from its music/ad design, and no repeated action/audio evidence establishes an original placement cue. The build therefore uses original synthesized sounds: quiet sustained notes for optional background music, soft selection/entry tones, a lower error cue, and a short ascending completion phrase. Music and effects have separate controls. These are approximations in duration and tone only, not copied source recordings.

## YouTube video comparison — initial pass, 2026-12-02

The official Google Play trailer was compared frame by frame at 3.8–5.96 seconds. Its phone mock-up shows the same 9×9 board treatment throughout this short action: white cells, thin dark cell rules, heavier 3×3 boundaries, black clue digits, blue entered digits, a pale-blue selected cell, and one horizontal row of 1–9 keys. At 5.5 seconds a finger is over the `9` key; the first clear frame with the new blue `9` is 5.96 seconds. The IQ faces and percentage bar are treated as promotional graphics, not game rules.

The local game was captured at 392×854 CSS pixels with DPR 1 in Chrome mobile emulation. Its board frame is x=8, y=125, 376×376 px; the grid itself is 372×372 px, or about 41.3 px per cell. The source board is approximately 377 px wide inside a roughly 397 px phone screen, about 41.9 px per cell. The local keypad is 58 px high and starts 9 px below the board; the source keys begin about 12 px below the board. The local board is now similarly sized, with black 3 px box separators, white peers, blue entries, a pale-blue selection, and the keypad directly below it. The source keys show only the numerals, so the unverified local per-number remainder badges were removed. The undo/erase/notes/hint row follows the keypad to retain the store-described pencil and hint features.

Local Chrome touch emulation verified: a correct keypad entry changed the board count from 49 to 50 and rendered the entered digit blue; candidate-note entry and undo added then removed a note; an incorrect entry raised the mistake count to one and undo restored it to zero; a hint filled a correct cell and reduced the badge from three to two; 30 subsequent correct entries completed the 81-cell board and opened “Nicely solved!”. All actions were touch events at 392×854; this was not a physical-device test. Captures: [opening game board](comparison-local-gameplay-392x854-2026-12-02.png), [blue entry state](comparison-local-entry-392x854-2026-12-02.png), and [win dialog](comparison-local-win-392x854-2026-12-02.png).

This pass improves the visible board and entry loop but does **not** prove 80–90% whole-game fidelity. The source is a six-second promotional mock-up, not a full app recording. The local home screen, timer, mistake counter, tool strip, difficulty/mode menus, win flow, deeper modes and most animation states still lack directly comparable source frames. The official trailer mix cannot isolate a gameplay sound cue, so the local music and effects remain original approximations. No overall percentage is claimed.

## Official store screen comparison and touch replay — 2026-12-02

The official [Google Play listing](https://play.google.com/store/apps/details?id=com.mathbrain.sudoku) exposes seven screenshot assets. I opened them in Chrome on 2026-12-02 at their original 1080-pixel width. Screenshot 1 is the [main gameplay view](https://play-lh.googleusercontent.com/tecQEwj8FTrLy0UvIZCu4KzuSYtuomMxDpxr2gM0d24JsOfyUXlMrngrqtGTt49T4ECyDyFKeMxr2iT4aBF5Xg=w1080-h1920-rw), screenshot 2 shows [pencil candidates](https://play-lh.googleusercontent.com/MrNC--g9JYsBP2PnDaKhfUPfzCzE6bOkczzqlgiFEWJb-cuIqB6h1AR3ZgoCjBQxdYHGW7fLvp-IGQsNdEh9vQ=w1080-h1920-rw), screenshot 3 shows [a win flourish](https://play-lh.googleusercontent.com/kXijqOoy-_X3YskB_Pv9Rsy1U8Jfst4DZG9HasWQ0HINP_nBgK3ZVDtBhU3GwfvxJFpso1hoLiD1ScOhewCr2A=w1080-h1920-rw), and screenshot 5 shows [1/3 lives remaining](https://play-lh.googleusercontent.com/yMHsSPvAqxET81U3Wd_XL1gLxUGECnG05JEz3Meva5ukr_1MaVOE7fFRcmfndBfvLs8ajyzfZKNxD9nSqqDW=w1080-h1920-rw). Screenshot 1 is served as `image/webp`, 1080×1920, SHA-256 `9ece0fca6696ae0aab5aab8ee90123a8e6774abfb853b240404bcd6cd5880349`. The source images remain on Google Play and are linked here rather than copied into this repository.

Screenshot 1 visibly places the timer between Back and Pause/Settings controls. The next row shows difficulty, a star count of 0, and lives at 3/3. The board uses pale blue row/column shading with a stronger selected cell, cool-blue grid lines and dark 3×3 boundaries. Four round white Undo, Eraser, Notes, and Hint buttons sit below the board; Notes and Hint have small state/count badges. The unboxed 1–9 keypad follows those tools. Screenshot 2 confirms candidate marks are displayed inside cells. Screenshot 3 shows a completed board under confetti and a large thumbs-up graphic. Screenshot 5 confirms the lives indicator counts down as `1/3` after two mistakes, rather than counting mistakes upward.

The pre-follow-up local capture ([initial board](comparison-local-gameplay-392x854-2026-12-02.png)) had the keypad before a compact rectangular tool strip, boxed number keys, black grid rules, no row/column tint, a title where the source has the clock, and a “0/3 mistakes” counter. The follow-up changes the header to clock/Back/Pause/Settings, displays lives remaining, adds row/column shading, uses round tool buttons before the text-only keypad, and matches the source board colors. Pause now stops the timer and opens a resume dialog. Completing a puzzle now briefly overlays a thumbs-up, radial rays, and colored confetti over the board, following screenshot 3. The visible star counter currently stays at 0 because the official screenshots do not establish how it changes.

The touch replay is reproducible with [the dependency-free CDP script](touch-replay.cjs). Start the static server and Chrome with a clean profile plus a free remote-debugging port, then run `CDP_PORT=<port> node research/touch-replay.cjs`. Its saved [result record](touch-replay-2026-12-02.json) and post-change [opening board](comparison-replay-gameplay-392x854-2026-12-02.png), [entered digit](comparison-replay-entry-392x854-2026-12-02.png), and [completed round](comparison-replay-win-392x854-2026-12-02.png) use a 392×854 CSS-pixel viewport at DPR 1. The Chrome DevTools Protocol injected `touchStart`/`touchEnd` events, not mouse clicks.

Verified: a correct entry increased the filled count from 49 to 50; pause/resume opened and dismissed the pause screen while holding the timer; candidate-note entry and undo added/removed the mark; a wrong entry changed remaining lives from 3/3 to 2/3 and undo restored 3/3; a hint reduced the count from three to two and revealed the correct value; 30 further correct entries filled the board and opened “Nicely solved!”. These checks use Chrome touch emulation, not a physical phone.

This follow-up still does **not** establish the requested 80–90% whole-game fidelity. The web version shows the source-like on-board flourish for 1.6 seconds, then opens a conventional result modal; the source screenshot does not establish the next screen or timing. The actual home screen, mode selection and menu transitions are not in the Google Play screenshots; Killer/Super rules and star-counter behavior remain unverified. The iOS description says Arrow Master and One Line unlock after the first Sudoku level, and neither mini-game is reproduced. The YouTube reference is only a six-second ad mix, so source game music and isolated effects remain unavailable; local audio stays original and approximate.

## Still unknown

- Exact in-app home, difficulty selection, hint cost, undo policy, timer pause/resume behavior, star scoring, and completion flow.
- The exact “Super Sudoku” constraint and the actual Killer cage-generation rules.
- Whether background music is used during ordinary play, and the clean sound/timing of number entry, errors, and wins.
- Arrow Master and One Line rules/screens.


## Mobile regression and source recheck — 2026-12-03

The [Google Play listing](https://play.google.com/store/apps/details?id=com.mathbrain.sudoku) and [App Store page](https://apps.apple.com/us/app/sudoku-blast/id1618041797) were rechecked. Play still lists the Classic 9×9 rules, six difficulty tiers, unique solutions and Killer/Super modes; the iOS description still documents daily challenges, notes, hints, and unlocking Arrow Master/One Line after the first Sudoku level. The seven Play screenshots remain the more useful visual evidence. The store-linked YouTube promo remains only six seconds long; it shows a phone mock-up filling a blue `9` at 5.96s but does not expose a full match or mode-selection sequence. No clean game-only audio is available.

A fresh current-build Chrome 158 touch replay was run on 2026-12-03 with an isolated profile, 392×854 CSS viewport, DPR 1, and `Input.dispatchTouchEvent`. It repeated pause/resume, correct keypad entry, candidate note plus undo, wrong entry plus undo/life restoration, hint use, and a complete 81-cell solve. All checks passed; 30 correct entries after the hint completed the board and showed `Nicely solved!`. The run, new screenshots, hashes, and replay script are stored in [`mobile-review-2026-12-03/pass-02`](mobile-review-2026-12-03/pass-02/README.md). This is emulated mobile input, not a physical Android check.

No gameplay code changed in this pass because the refreshed replay found no new touch/logic mismatch backed by source. We did not re-extract the video or redo a physical-device test. The previous source frame-level comparison remains the visual anchor. The short promo mix does not isolate game sounds; the original synthesized soundtrack and effects remain unverified against source. The full home/mode flow, exact variant rules, post-win progression, and the iOS-listed Arrow Master/One Line mini-games still lack source-level reproduction. Sudoku Blast remains **not passed** at 80–90%.
