# MathCross Master mobile review — pass 02

Date: 2026-12-02
Build reviewed: `codex/mathcross-master`, based on the garden artwork refinement
Target viewport: Chrome mobile emulation, 390×844 CSS pixels, DPR 2
Status: core first-level touch flow verified; overall 80–90% fidelity is **not established**.

## Capture and replay

The page was served locally at `http://localhost:4173/mathcross-master/`. Chrome DevTools Protocol applied mobile metrics (390×844, device scale factor 2, mobile mode) and dispatched touch events. Captures were made at 780×1688 and normalized to 390×844 for this review. This is a mobile Chrome emulation check, not a physical-device check.

The replay began with cleared local storage and followed this path:

1. Home → Settings: the gear opened the modal. Music switched off (`aria-pressed=false`) and back on, then the modal closed.
2. Home → New Game: the tutorial appeared. “Got It” opened the first Easy puzzle.
3. Initial Level 1 equations were `3 + 6 = □`, `6 + □ = 8`, `□ + 8 = □`, `8 − □ = 3`, and `□ + 1 = □`. The tray was `[2, 5, 6, 9, 10]`.
4. Dragging `9` to the first blank placed it. The remaining values were placed by tapping a blank and its matching tray tile: `2`, `10`, `5`, `6`.
5. Completing all five answers opened the win screen. Coins changed from 10 to 35 and flower progress changed from 0/60 to 35/60. Continue opened Level 2 with tray `[4, 7, 13, 13, 15]`.

The browser replay reported no JavaScript runtime exceptions. The checked path covers basic selection, drag placement, puzzle completion, reward, and progression. It does not cover the complete daily/endless/quest flow, all difficulty modes, reload persistence, or a physical phone.

## Screenshot evidence

| Local screenshot | Source frame to compare | Observed comparison and remaining gap |
|---|---|---|
| [Home](home.jpg) | [YouTube 00:03](https://www.youtube.com/watch?v=ytm2llCmpsk&t=3s), source hash `a4f8dd8a329fb02d32de72ca426a30f8fb5b80f601d9f7c3cc9a4fd12f9ae0ca` | Wood palette, title, centered flower/progress treatment, side quest/daily shortcuts, level selector, and New Game action occupy matching portrait-screen zones. The flower is generated artwork; the source typography, icons, and exact control art are not reproduced. |
| [Settings](settings.jpg) | [YouTube 00:05](https://www.youtube.com/watch?v=ytm2llCmpsk&t=5s), source hash `953962b74d565e67d88045a5650ce13a11652398e427e7e56aca5b40d274e473` | Settings opens and the music toggle responds to touch. Our labels and modal styling are approximations; the web build separates Music and Sound effects, while the reviewed source frame only establishes its visible sound/vibration controls. |
| [Tutorial](tutorial.jpg) | [YouTube 00:10–00:17](https://www.youtube.com/watch?v=ytm2llCmpsk&t=10s) | Tutorial can be dismissed to start play, and the implementation supports both tap selection and drag placement. Tutorial illustration and copy are simplified. |
| [Level 1](level-1.jpg) | [YouTube 00:24](https://www.youtube.com/watch?v=ytm2llCmpsk&t=24s), source hash `5510060336bb1a9db3ddfdf81f0d1007fc04ab0c670ff4e8860152c6f4b7aaf4` | This is the same first puzzle topology, values, and five-tile bank. The earlier geometry audit found board bounds within 6 CSS pixels after scaling the 294×640 source to 390×844. Texture, bevels, lettering, icons, and fine spacing still differ. |
| [Level 1 reward](level-1-win.jpg) | [YouTube 00:34](https://www.youtube.com/watch?v=ytm2llCmpsk&t=34s), source hash `b57d7807a117433b1cc2a21b4c61ee94a1345f9d046a025dab3bed6af02d74b3` | Full-screen reward, flower ring, progress, and Level 2 action are present. The source flower and quest/trophy artwork and exact reward layout remain different. |
| [Level 2](level-2.jpg) | [YouTube 00:36–00:50](https://www.youtube.com/watch?v=ytm2llCmpsk&t=36s) | Transition works and a new generated puzzle is shown. Exact original Level 2 board data and subsequent level progression are not established as a match. |

Source frame hashes and earlier frame sampling notes are recorded in [`../../REFERENCE_NOTES.md`](../../REFERENCE_NOTES.md). The review video is a third-party upload, not an official gameplay capture. The referenced stills are not included in this repository; links and hashes let a reviewer return to the source frames without copying the video frames into the project.

## Audio limits

The public capture's AAC contains uploader-mixed audio. It does not provide clean stems to identify and copy the game's music or individual action effects. This pass confirmed the Music control changes state but did not claim sound similarity. The current Web Audio melody, placement tick, solve chime, and completion flourish remain original approximations.

## Fidelity conclusion

This pass confirms a working 390×844 Chrome-emulated touch path and a close recreation of the source's first observed puzzle. The checks do not support an 80–90% overall fidelity claim. Original art, detailed collection/quest screens, exact later-level data and generation, and separable source music/effects are still missing or approximate. The screenshot comparisons are manual composition and behavior checks, not pixel-difference measurements; the upstream YouTube frames are not stored locally.
