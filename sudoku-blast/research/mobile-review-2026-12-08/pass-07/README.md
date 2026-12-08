# Sudoku Blast! — Pass 07: current App Store home calibration

Date: 2026-12-08 · branch `codex/sudoku-blast`

## Decision

**NOT PASSED for the requested 80–90% whole-game fidelity.** This pass rebuilds one current home state from official App Store screenshot 5 and preserves access to the six difficulty tiers and three puzzle modes. The playable variants, mini-game source rules, full progression, other screens, original game audio, and physical Android behavior remain incomplete or unverified.

## Reference and comparison

- Queried Apple's [iTunes lookup API](https://itunes.apple.com/lookup?id=1618041797&country=us) on Dec 8. It returned Sudoku Blast! version 2.6.8, release date `2026-11-26T02:53:36Z`, and six iPhone screenshots. The [App Store listing](https://apps.apple.com/us/app/sudoku-blast/id1618041797) identifies Hungry Studio and describes difficulty progression, daily puzzles, notes, hints, Arrow Master, and One Line.
- Screenshot 5 is the [current Sudoku Master / More Games home promo](https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/9f/31/a0/9f31a01e-d3dc-6d0b-22cc-0862cc33d7be/5.png/1200x1200bb.jpg), downloaded as 552×1200 JPEG, SHA-256 `884199e81cba12462570b43816e72a35365cd2672014f106bc2b78867c5c47f1`. Its phone screen shows the Daily Challenge, Arrow Master and One Line cards, `Sudoku Master`, Day Streak 1, a Level 2 / Beginner resume button, New Game, and Home/Daily/Statistics tabs. The high-resolution source is not committed; the comparison retains the source URL, hash, crop coordinates, and a review crop.
- The 390×800 source/local comparison excludes the App Store headline, phone bezel, iOS status bar, and status icons. The phone display crop `(58,230)-(495,1124)` was resized to 390×800 with Lanczos sampling. Raw RGB MAE is a pixel-error diagnostic, not a similarity percentage.

| Region | Previous home MAE /255 | Pass 07 MAE /255 |
|---|---:|---:|
| Full app view | 33.8716 | **16.8998** |
| Three game cards | 48.9182 | **30.1691** |
| Title and streak | 22.5178 | **13.3621** |
| Level / New Game actions | 46.7874 | **12.3590** |
| Bottom navigation | 20.9924 | **19.1885** |
| Top shortcuts | 27.4131 | **21.6291** |

See [the source / before / after sheet](source-before-after-home.png), [native comparison data](home-comparison.json), and [local Pass 07 home capture](local-after-390x800.png). The Daily Challenge date is generated for the device's current day; the source promo shows a fixed October 21 date.

## Changes

- Replaced the unrelated hero/level-picker landing page with the observed Sudoku Master home hierarchy: top calendar/trophy/settings shortcuts, horizontal Daily/Arrow/One Line card row, streak marker, Level/New Game actions, and bottom Home/Daily/Statistics navigation.
- Rebuilt the card previews in SVG/CSS. The cards remain touchable, and Arrow Master / One Line keep their prior local practice flows.
- Moved the existing six difficulty choices and Classic/Killer/Super selectors into the New Game dialog. This retains the store-described choices without placing unsupported controls on the source-matched home screen; the exact original dialog has not been observed.
- Added a compact layout for 320×568 CSS px; the Level and New Game controls stay above the bottom navigation.

## Touch and offline verification

- Chrome Headless mobile touch emulation at 390×800 / DPR 1 opened Statistics, opened New Game, selected Easy + Killer, started that puzzle, returned to the home screen, resumed the saved puzzle from the Level card, and started the Daily puzzle from the bottom navigation. No runtime errors or horizontal page overflow were recorded.
- A separate 320×568 touch-emulated layout check confirmed the Level and New Game controls remain fully above the fixed bottom navigation, with document width 320px.
- Replayed the official screenshot 6 board fixture at 390×800 / DPR 3. The 41-clue puzzle has one solution and keypad counts `[4,4,3,7,6,2,3,5,6]`. Touching the correct `2` changes 41→42 filled cells and the count 4→3; Undo restores both. A fresh Chrome profile installed service-worker cache `sudoku-blast-mobile-v19`, then reopened the 41-clue board and keypad with network disabled. The offline replay recorded no runtime errors.
- These checks use desktop Chrome touch emulation, not a physical Android handset. Traces and screenshots are in `home-touch-replay.json` and `touch-replay.json`.

## Remaining gaps

- The home screenshot is one promotional still; it does not establish all home states, level-completion timing, advertisements, purchases, or complete settings and result flows.
- The App Store description names Arrow Master and One Line but provides no gameplay rules or screens. The local mini-game mechanics remain interpretations rather than verified reconstructions.
- Killer and Super Sudoku rules, all difficulty generation behavior, daily streak rules, and later level catalog are not covered by this single screenshot comparison.
- The official six-second promo is an ad mix with no isolated entry/error/win cues. Local Web Audio remains original synthesis; this pass changed no audio.
- The current home and the screenshot 6 Sudoku Master board are separate store states. The pass does not combine them as one source moment.

No whole-game fidelity percentage is claimed and no VPS deployment is recommended.

## Reproduce

Fetch the official screenshot to `/tmp/sudoku-blast-apple-home-large-2026-12-08.jpg` using the source URL above, then verify its SHA-256 from `home-comparison.json`. Run the repository root at port 18147 and the pre-pass `9511a8c` worktree at port 18148; start Chrome with DevTools port 19613 and a clean profile. Execute:

```sh
CDP_PORT=19613 BEFORE_URL=http://127.0.0.1:18148/sudoku-blast/ AFTER_URL=http://127.0.0.1:18147/sudoku-blast/ node sudoku-blast/research/mobile-review-2026-12-08/pass-07/capture-home.cjs
python3 sudoku-blast/research/mobile-review-2026-12-08/pass-07/compare_home.py
CDP_PORT=19615 APP_ORIGIN=http://127.0.0.1:18147 node sudoku-blast/research/mobile-review-2026-12-08/pass-07/replay.cjs
```
