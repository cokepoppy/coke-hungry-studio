# Zoodoku! reference notes

Research time cap: two days for this game. Store claims, visible footage and implementation decisions are separated below.

## First-party sources

- [Nebula Studio / HURELAX](https://www.hurelax.com/) lists Zoodoku among the studio's games.
- [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.zoodoku), package `com.nebula.zoodoku`, publisher Nebula Studio.
- [Apple App Store listing](https://apps.apple.com/us/app/zoodoku/id6781525746), developer Nebula Studio, seller HURELAX PTE. LTD.

The current store descriptions say every row, column and colored territory has exactly one animal; animals cannot touch, diagonally included. They describe marking impossible squares, unique logic-solvable boards, daily puzzles, animal themes and offline play. The store pages describe features; they do not establish the exact timing of a touch gesture or the art of a win animation.

## Video sources and attribution

No developer-uploaded Zoodoku playthrough was confirmed in search. These two exact-title gameplay uploads were found, and both are third-party recordings:

1. [Zoodoku! (by Nebula Studio) IOS Gameplay Video (HD)](https://www.youtube.com/watch?v=7kaByCyzFGA), uploader IOSTouchplayHD, uploaded 2026-09-17, duration 708 seconds. The title's “by Nebula Studio” identifies the game, not the uploader.
2. [Zoodoku — Official Launch Gameplay (Android)](https://www.youtube.com/watch?v=q9-xa3fZBXU), uploader TheMobileGamer, uploaded 2026-08-06, duration 769 seconds. “Official” is in the title, but this is not an official studio channel upload.

The first video's 392×854, 30 fps video-only stream was reviewed locally. Its SHA-256 is `af802829d6bb979d3c6ad160846e86f860e864bcc95558595276f30550cb622f`. It stays in `/tmp` and is not part of the project. The initial pass extracted 41 images over 0–80 seconds at 2-second intervals. The selected action windows were then decoded at approximately 30 fps:

```sh
swift /Users/shangguanchenhuan/Documents/home2025/coke-solitaire-master/tools/extract_video_window.swift \
  /tmp/zoodoku-reference.mp4 22 24.5 0.033333333 /tmp/zoodoku-placement-frames
swift /Users/shangguanchenhuan/Documents/home2025/coke-solitaire-master/tools/extract_video_window.swift \
  /tmp/zoodoku-reference.mp4 35 39.5 0.033333333 /tmp/zoodoku-win-frames
```

The extractor writes a PNG hash and actual decoded media time per image to `frames.csv`, plus a video hash, dimensions and frame ledger in `manifest.json`. The first window contains 76 frames; the win transition contains 136. The temporary contact sheets are `/tmp/zoodoku-placement-sheet.jpg` and `/tmp/zoodoku-win-sheet.jpg`. The reusable overview workflow is also in the repository's [research playbook](../../RESEARCH_PLAYBOOK.md).

## Frame-by-frame observations

Timestamps below refer to the first video, not an official tutorial. Coarse frames in the first pass established the sequence; the two action windows were checked frame by frame.

| Time | Visible state or input | Use in this recreation |
|---|---|---|
| 0–4 s | App icon, then Zoodoku logo/loading bar. | Start directly at the playable board on the web. |
| 6–12 s | 4×4 tutorial board; callout says to double-tap to place the first dog. The OS notification prompt temporarily covers the game. | Double-tap is the placement gesture; no OS permission prompt is needed for the web version. |
| 14–20 s | The dog appears in a yellow square. Tutorial prompts ask the player to swipe-mark a row, cross out a cell, and leave the dogs space. Xs are drawn by the player; they are not filled automatically after placement. | Preserve manual swipe-to-mark input and show the three constraints. |
| 22–24.5 s | A highlighted square gets a finger animation and a second tap. The animal scales into place, small yellow sparkles rise for roughly a quarter second, then the tutorial gives way to a cream-background board. | Add a short animal pop and gold sparkle burst after a correct placement. |
| 26–34 s | Rule reminder says to find the remaining animals. The board is populated with white X exclusions and cartoon dog faces. | Keep visible X marks, animal progress chips and the relaxed, untimed board. |
| 35–37.2 s | The board dims. A large dog springs up with an orange “Unbelievable” ribbon; fireworks and confetti flash behind it. | Use a dimmed result screen, a bouncing animal, orange ribbon and lightweight confetti. |
| ~37.2–39.5 s | Success copy appears, followed by a yellow Level 1 button. | Provide a short success message and a high-contrast next-level button. |
| 40 s | Level 1: 4×4 color board, one dog already present, three hearts, four animal progress faces, and two tools with badges showing 3. | Match the opening puzzle and compact top/bottom status rows. |
| 42 s | Tapping `!` opens three rule cards: one per color, one per row/column, no adjacent animals. | Implement `!` as a rules panel. |
| 44–50 s | White X marks are progressively drawn over excluded cells. | Support swiping to write Xs and long-press to erase/toggle one square. |
| 52–54 s | A second “Unbelievable” celebration plays, then the first-win medal screen. | Show a distinct first-win medal before continuing. |
| 56 s / 72 s | Level 2 uses 6×6, Level 3 uses 7×7; colored territories and the same animal rules remain. | Progress from compact 4×4 to larger 5×5–8×8 puzzles. |

Level 1's regions were read from the 40-second frame: 11 brown cells, one pink cell, two blue cells and two yellow cells. The given dog is at row 4, column 3. Together with the stated rules, this yields the unique solution (zero-based columns by row): `[1, 3, 0, 2]`. The embedded board uses that exact region layout and starting animal. The later 5×5–8×8 boards were authored around non-touching solutions; a backtracking count found one legal arrangement for each stored board. Mirrored daily and later variants preserve that uniqueness.

## Rules and sound confidence

Official store text establishes the four placement constraints and says players may mark impossible spaces. The video visibly shows hand-drawn Xs and double-tap placement. Incorrect-answer heart loss is not clearly isolated in the sampled frames; this implementation uses three hearts and removes one for either a direct rules conflict or a non-solution placement. The web recreation does not add a timer.

Video-only download succeeded for the IOSTouchplayHD capture. The separate audio fetch was stopped by YouTube's sign-in/bot gate; the second upload did not offer a directly retrievable audio stream through the available client. No music or SFX waveform from these videos was attributed to the game. The included original Web Audio loop is a soft, short-note pentatonic bed. Placement, mark, hint, error and win sounds are short synthesized tones with separate music/effects switches. This is a functional approximation, not an audio match claim.

## Fidelity limits

- No source game APK, clean first-party audio, or developer-published gameplay recording was available for this review.
- The vector animal faces and sound are newly authored; they are not the game's original raster faces or original audio.
- Five base boards (4×4 through 8×8) and reflected variations form a short playable slice, not the store's hundreds of levels.
