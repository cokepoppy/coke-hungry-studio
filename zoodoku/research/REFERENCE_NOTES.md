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

## Comparison pass — 2026-12-02

The source was paused at 00:40 and 00:42 and compared with the local build at the same 392×854 viewport. This is an emulated Chrome mobile viewport, not a physical-phone check.

- The 00:40 source screen has its 4×4 board from approximately x=9–383, y=256–632; the local board frame is x=11.8–380.2, y=259.3–627.7. Its first cell is x=18.8, y=266.3, 84.9×84.9 px. The calibrated cell geometry and gaps now align closely; the board remains a few pixels narrower and lower at its outer edge.
- Sampled source cream, brown, pink, blue and yellow territory colors were carried into the local CSS palette: `#f5e5c9`, `#a1633f`, `#ba5a7f`, `#5db2e0`, and `#e9b938`. The local tool row begins around y=695, matching the source layout. Progress tokens now fill by placed-animal count, which matches the source's first filled token even though the given dog sits in the last row.
- At 00:42 the source rule strip overlays the progress area. The local `!` control opens a 364×108 px card at x=14, y=114 without shifting the board. Hint and helper controls use inline colored artwork rather than system emoji.
- Chrome CDP touch emulation at 392×854 opened and closed the rule strip; double-tapped the correct square at row 1, column 2; confirmed a seven-particle sparkle burst, two filled progress faces and all three hearts; dragged across row 2, columns 1–2 to mark both cells; then placed the remaining correct animals. The win dialog appeared with four progress faces and all hearts intact. This verifies the observed gesture and a complete first-board win sequence in emulated touch input.
- Local screenshots from this pass: [opening Level 1](comparison-local-level1-392x854-2026-12-02.png), [rules](comparison-local-rules-392x854-2026-12-02.png), [animal placement](comparison-local-placement-392x854-2026-12-02.png), and [win](comparison-local-win-392x854-2026-12-02.png). They are dated local captures, not source-game images.
- A generated transparent husky face now replaces the previous vector husky on the first board. It is an approximation informed by the visible reference, not an extracted original asset; other species also remain vector artwork.

This pass does **not** establish 80–90% fidelity. The first-boot loading screen and full tutorial sequence are missing, the win/first-medal sequence is only approximate, the later puzzle catalog is much shorter than the source, animal artwork is not original, and the original music and effects could not be obtained for comparison. No overall percentage is claimed.

## Comparison pass — first-run tutorial — 2026-12-02

The largest previously identified onboarding gap was the absence of the first-run tutorial. The IOSTouchplayHD recording shows a double-tap callout and animated finger over the first target at 00:06–00:12 (`https://www.youtube.com/watch?v=7kaByCyzFGA&t=6s`). At 00:14–00:20 it switches to swipe-mark guidance and demonstrates drawing Xs by hand; the game's marks do not appear automatically after placing an animal (`https://www.youtube.com/watch?v=7kaByCyzFGA&t=14s`). These are third-party-recording timestamps, not first-party tutorial documentation.

The local first board now shows a highlighted solution cell, a pulsing hand cue, and a short double-tap instruction. After a correct placement the instruction changes to swipe-mark guidance; the player can keep placing at any time. The first completed swipe hides the tutorial and saves `tutorialDone`, so it does not block play on later visits. This reproduces the two observed gesture prompts at a basic level, not the source's full scripted tutorial and dog-space lesson.

Chrome touch emulation was run at 392×854 CSS pixels, DPR 1, with a fresh local save. The first target was row 1 / column 2 at x=108.6–193.5, y=263.8–348.7. Two touch taps placed the correct animal; the next prompt changed to swipe marking, the total on-board animals became two including the given animal, and all three hearts remained. A real touch drag from row 2 columns 1 to 2 marked both cells, hid the tutor, and persisted `tutorialDone: true`. This is mobile viewport and touch-event evidence in Chrome emulation, not a physical-device test.

Local captures from the updated build, all 392×854 PNGs: [first-run cue](comparison-local-tutorial-first-run-392x854-2026-12-02.png), [after double-tap](comparison-local-tutorial-placed-392x854-2026-12-02.png), and [after swipe marks](comparison-local-tutorial-swipe-392x854-2026-12-02.png). These are local screenshots; the source comparison can be rechecked at the linked video timestamps. The original game's tutorial art, exact finger motion, staged explanatory overlays and full tutorial-to-board transition are still missing. This pass raises onboarding fidelity for the opening gestures but does not justify the requested 80–90% overall claim.

No new soundtrack/SFX comparison was possible. The source video's audio stream remains unavailable through the available YouTube fetch, so no sound match is claimed.

## Fidelity limits

- No source game APK, clean first-party audio, or developer-published gameplay recording was available for this review.
- The husky face is generated artwork; the remaining vector animal faces and all sound are newly authored, not the game's original raster faces or original audio.
- Five base boards (4×4 through 8×8) and reflected variations form a short playable slice, not the store's hundreds of levels.
- The first-run tutorial now covers the observed double-tap placement and swipe-mark gestures with original web artwork and copy, but omits the loading screen, staged overlays and complete tutorial sequence.


## Comparison pass — first-run result handoff — 2026-12-02

The frame review at 00:35–00:39.5 shows a dim board, a dog celebration, the orange `Unbelievable!` ribbon, success copy, and a single yellow `Level 1` button. At 00:40 the next screen is a distinct 4×4 Level 1 board with one given dog, three hearts and four progress faces. Around 00:52–00:54, after the player solves that board, another win leads into the first-win medal. The reference and source attribution remain the third-party IOSTouchplayHD recording linked above.

The local first-run handoff now has its own persisted `introRoundDone` flag. Completing the tutorial round presents the observed single `Level 1` action; tapping it reloads the 4×4 seed as a fresh board with the given animal and no tutorial prompt. The subsequent Level 1 win presents one `Continue` action and opens the distinct medal modal. The level-complete dialog no longer includes a second level-picker button. Opening a dialog also removes stale toast text; celebration overlays hide the gesture tip and tool row. `zoodoku/sw.js` now uses shell cache v5. Reusing the observed Level 1 seed for the tutorial-to-Level-1 handoff is an implementation inference because the source tutorial board data was not fully transcribed.

A Chrome 158.0.8127.91 CDP mobile touch replay at 392×854 CSS px, DPR 2, with fresh storage completed both 4×4 rounds by double-tapping solution cells row/column `[1,2]`, `[2,4]`, `[3,1]` (one-based). It verified the single-button handoff, 16-cell Level 1 board, one given animal, three hearts, persistence across a reload without replaying the tutorial, four completed progress tokens after the Level 1 solve, then the separate medal view. During the first celebration, the toast was empty and both tutorial text and tools computed to `visibility:hidden`. The replay trace and four local captures with hashes are recorded in [`pass-02`](mobile-review-2026-12-02/pass-02/README.md). This is emulated touch, not a physical-phone test.

This improves sequence fidelity, but the celebration artwork/animation remains newly authored and approximate; source audio is still unavailable; loading, full tutorial staging, original animal art, and the long puzzle catalog remain open. Zoodoku remains **not passed** at the requested 80–90% threshold.

## Comparison pass — first-dog tutorial setup — 2026-12-04

The current [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.zoodoku) was rechecked on 2026-12-04. It describes the row/column/colored-region rule, the no-touch rule including diagonals, hand-drawn elimination marks, offline play and daily puzzles. The store's current page has 18 screenshots and shows an updated date of Dec 3, 2026. The listing's written rules do not specify tutorial timing.

For the opening gesture, the only available video is still the third-party [IOSTouchplayHD gameplay upload](https://www.youtube.com/watch?v=7kaByCyzFGA). The 00:06–00:12 frames tell the player to double-tap to place the first dog; the 00:14–00:20 segment demonstrates manual swipe marks and the dog-spacing constraint. This is not first-party developer footage, and the recording reflects a build that may predate the current store version.

The fresh web tutorial previously loaded the official Level 1 seed with its given dog already placed. The tutorial now uses the same 4×4 territories and solution with no given animal; after the first correct double-tap, it transitions to manual swipe marking, then briefly shows that diagonal neighbors also need space. The reminder automatically dismisses after 1.8 seconds, a locally chosen dwell because the exact source timing is not established. Correct placement clears the stale quick-tap toast, keeping the prompt unobscured. After tutorial completion, the Level 1 handoff restores one given dog, three hearts and four progress tokens.

A Chrome 158 replay at 392×854 CSS pixels, DPR 2, used CDP touch events to verify: 0 animals and no given cell at tutorial start; one dog after the double-tap; two Xs and the spacing reminder after a touch drag; persistent tutorial completion; the four-animal tutorial win; and the Level 1 board with one given dog and three hearts. There were no runtime exceptions or console errors. Captures, trace and hashes are in [`mobile-review-2026-12-04/pass-03`](mobile-review-2026-12-04/pass-03/README.md). This is touch emulation, not a physical-device test.

The full puzzle catalog, current app version's complete screen flow, original animal art and clean original music/effects remain unverified. Audio in the third-party recording was not retrievable as a clean game-only source. Zoodoku remains **not passed** at 80–90% whole-game fidelity.

## Comparison pass — staged first tutorial handoff — 2026-12-06

The same third-party IOSTouchplayHD recording was checked at 00:35–00:39.5. The board dims and the dog celebration with orange `Unbelievable!` ribbon leads the transition through approximately 00:37.2; the success copy and yellow `Level 1` action then appear in sequence by approximately 00:39.5. The official [Google Play page](https://play.google.com/store/apps/details?id=com.nebula.zoodoku) supplies current rules and store screens but does not document this animation timing.

Before this pass, the local tutorial result showed a large `Unbelievable!` heading, a separate `Level complete!` ribbon, success copy and the Level 1 action at once. The updated handoff places `Unbelievable!` on the orange ribbon and reveals success copy at 2.2 seconds, then the button at 2.9 seconds. A fresh Chrome 158 mobile-touch replay at 392×854 CSS px / DPR 2 recorded the copy at 2,213 ms and action at 3,180 ms after the result opened; the action followed 700 ms after the copy. It still completes the tutorial placements, opens Level 1 with one given dog and three hearts, and reports zero runtime errors. Screenshots, trace, replay script and hashes are in [`mobile-review-2026-12-06/pass-04`](mobile-review-2026-12-06/pass-04/README.md).

The sequence is closer to the observed timing, but the animal model, confetti, board art, and animation geometry remain approximate. This is one transition in a third-party recording; no frame-level similarity percentage is claimed. Original audio, loading screen, later levels and physical Android Chrome remain unverified. Zoodoku remains **not passed** for 80–90% whole-game fidelity.
