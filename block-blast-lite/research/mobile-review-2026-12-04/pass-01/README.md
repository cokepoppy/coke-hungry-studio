# Block Blast Lite fidelity pass — 2026-12-04

## Sources reviewed

- [Official Block Blast Lite Google Play listing](https://play.google.com/store/apps/details?hl=en-US&id=com.blockblast.lite), checked 2026-12-04. It describes the 8×8 board, drag-and-drop placement, row/column clears, combos, high scores, offline play, and no time limit; it displayed an update date of Dec 1, 2026. The listing's gallery loaded in Chrome. Its cards are promotional stills (for example, the “OFFICIAL!” card shows a phone gameplay composition with score 869), not an interactive recording from which move timing or full-screen Lite layout can be verified.
- [Hungry Studio games page](https://www.hungrystudio.com/en/games), checked 2026-12-04. It describes Block Blast's shared drag-match-clear gameplay and Classic/Adventure modes but does not provide Lite-specific screen or animation details.
- [“Challenging the highest score in 60s”](https://www.youtube.com/watch?v=v1fSYaYFghE), published on the official Block Blast channel. The reviewed local video copy has SHA-256 `57d438a879d984f98e038bec6dcda1e32dfa03f3e8d98b12e944336e22b3b045`.

The YouTube clip is a timed challenge edit, with a large banner over the board; it is shared Block Blast evidence, **not a Lite-specific playthrough**. The observations below are used to refine the timing of a shared clear/combo sequence, not to infer the complete Lite presentation or score rules.

## Source frame comparison

The source frames and local captures are both 608×1080. The PTS values and PNG hashes identify the exact saved source images. The sampled source clear sequence shows the score moving from 471 at 27.2s, to 531 at 27.3s, to 591 at 27.4s, and 600 at 27.5s; a clear beam is visible at 27.3–27.4s and Combo 7 is visible at 27.5s. In a later sequence Combo 8 is visible at 30.0s and `+90` at 30.3s; Combo 10 at 30.5667s precedes `+220 Good!` at 30.8333s. These are observations from one edited challenge recording.

| Requested sample | Decoded time from PTS | Source PTS | Source PNG SHA-256 | Visible event |
|---:|---:|---|---|
| 27.200s | 27.200s | 417792 | `45a80b78120f7402e853e248c1c0aa390cb8026b0ced61d3609ed84fd35ede8b` | Score 471; just before the green beam is clearly visible |
| 27.300s | 27.300s | 419328 | `0083526861bf6f9f453331de18823280a183025b37640816990f27e5f229014d` | Green clear beam active; score 531 |
| 27.400s | 27.400s | 420864 | `a1452bf172319525710de69fddf5aaa09cc8ea0d4a9b46cf6b44397784a9a042` | Beam remains active; score 591 |
| 27.500s | 27.500s | 422400 | `24ccdac38b8f0538ec82e8c4fe7f01525f6a5ff9720e8f7b30751cc04f096407` | Combo 7 appears; score 600 |
| 27.600s | 27.600s | 423936 | `bcc1c5680d1b92086f76972aeba55238e93cea092fee6b2e6ce6fb803037a47f` | Combo 7 remains after the main beam phase |
| 30.000s | 29.967s | 460288 | `eb4c0dbb7fc5d4c07130c5a04d13757d504b2d40b61f02a88592bfca27d57a2d` | Combo 8 |
| 30.300s | 30.267s | 464896 | `be5419a869dbda3257e3141a488a17613765e125d272aa646449971a3537d0c5` | `+90` reward popup |
| 30.567s | 30.533s | 468992 | `fd085f4b1810c534e29130848806309d3e567ad697953c42c10ad1af6a077a81` | Combo 10 |
| 30.833s | 30.800s | 473088 | `9b0c675a25f4085a7624f8b63da500eae3aab817eb8623ef307d4cbb794b1054` | `+220 Good!` |

The decoded source time is taken from the PTS (video time base 1/15360); the requested sampling time is shown separately because a requested time may resolve to the preceding 30fps frame. The extracted PNGs are review artifacts outside the repository; their PTS and hashes are recorded above and in [`shared-official-challenge`](../../shared-official-challenge/README.md). The source video has a mixed 44.1 kHz stereo track with SHA-256 `e082a79027501f5ec67ee8274ffa4eb7ee16a0138de78dcecc96349412a3da72`. It cannot isolate the original game effects from music or edit sound design.

## Local mobile touch replay

Chrome 158.0.8127.108 used CDP mobile/touch emulation at 390×693 CSS pixels and DPR `608/390` (PNG output 608×1080). This is not a physical Android device. For a controlled one-line case, seven cells in row 7 were seeded cyan, the tray's first piece was a single cyan block, and the combo seed was set to 6 or 8. A touch drag from tray slot 0 to the center of row 7 / column 7 filled the last cell and cleared the row. The review-only seed hook was removed from `game.js` before commit.

The screenshot API took 84–119ms per call. File names therefore record the measured request-to-return window; each image is not claimed to be an instantaneous sample at the nominal 100/400/700ms DOM-check time. The full touch geometry, state snapshots, capture windows, and console errors are in [`combo-feedback-touch-replay.json`](./combo-feedback-touch-replay.json). It recorded no JavaScript exceptions.

| Local PNG | SHA-256 | Recorded state / capture window |
|---|---|---|
| [`combo-seed-6-before-local-608x1080.png`](./combo-seed-6-before-local-608x1080.png) | `62687602f208377953d02ead34dd6bbe84d8cb638fe39c791798fd42b4424757` | Before touch; score 0, Combo 6 |
| [`combo-seed-6-clear-capture-window-106-216ms-local-608x1080.png`](./combo-seed-6-clear-capture-window-106-216ms-local-608x1080.png) | `523cd1e63dc590c55adf063e5af320474372e3aafe29a634f28eeeed11c827f5` | Beam active; the old Combo 6 remains; no reward popup yet |
| [`combo-seed-6-combo-capture-window-520-636ms-local-608x1080.png`](./combo-seed-6-combo-capture-window-520-636ms-local-608x1080.png) | `90061dde92fdf8d8f1a6a26cf5937004836265913304a7304adfcec79c8c4468` | Clear completed; Combo 7 and `+70` shown |
| [`combo-seed-6-reward-capture-window-938-1038ms-local-608x1080.png`](./combo-seed-6-reward-capture-window-938-1038ms-local-608x1080.png) | `b5738ba9c2ddcf9cfb82ae585e937ffe4126f0d1bd562d6cb91779b82d58de79` | Score settled at 71; Combo 7 and `+70` still visible |
| [`combo-seed-8-before-local-608x1080.png`](./combo-seed-8-before-local-608x1080.png) | `7f9fd494f8d32545a17cba76207d1e629f6558be32f33d831d169bab1bcfc931` | Before touch; score 0, Combo 8 |
| [`combo-seed-8-clear-capture-window-106-219ms-local-608x1080.png`](./combo-seed-8-clear-capture-window-106-219ms-local-608x1080.png) | `2e63a464d09e4c4a7f8cf18898a15a78d15c552593009eb8a7da77cd6c22baaa` | Beam active; the old Combo 8 remains; no reward popup yet |
| [`combo-seed-8-combo-capture-window-523-642ms-local-608x1080.png`](./combo-seed-8-combo-capture-window-523-642ms-local-608x1080.png) | `00da7a6ecb203529d152638f2e0d4d4efc130934a4bfdf7707ac9bb891f0c830` | Clear completed; Combo 9 and `+90` shown |
| [`combo-seed-8-reward-capture-window-945-1036ms-local-608x1080.png`](./combo-seed-8-reward-capture-window-945-1036ms-local-608x1080.png) | `698bdd63c6617654e0788838e62b6c0765716b03d58a3c24b4608dfb401fad7d` | Score settled at 91; Combo 9 and `+90` still visible |

| Source comparison image | Local comparison image |
|---|---|
| Source 27.4s frame, PTS 420864, hash above (608×1080) | ![Local clear sequence at 106–216ms](./combo-seed-6-clear-capture-window-106-216ms-local-608x1080.png) |
| Source 27.5s frame, PTS 422400, hash above (608×1080) | ![Local Combo 7 and reward window](./combo-seed-6-combo-capture-window-520-636ms-local-608x1080.png) |

These images have the same pixel dimensions as the source frames, but they are not identical board states and the source banner obscures gameplay. No SSIM, pixel-difference percentage, or whole-screen similarity score is reported.

## Change made

Before this pass, `finishPiece()` incremented and displayed the new Combo at drop time and created the reward float as the clear animation began. It now leaves the old Combo visible during the clear, updates the Combo pill in `completeClear()`, and creates the reward float only after the line has cleared. The reward float uses a 250ms delay, close to the 267–300ms separation between Combo and reward events in the later source sequence. Its removal timer is 1.1s, so the 250ms delay plus 850ms CSS animation can finish before the element is removed.

Touch replay results preserve the current local score rule: one placed cell plus `10 × lines × streak`. Seed 6 ended at Combo 7 / score 71 / `+70`; seed 8 ended at Combo 9 / score 91 / `+90`. These fixtures validate local sequencing and arithmetic only; they do not prove Lite's internal score formula.

## Audio and remaining gaps

No clean Lite music or effects stems were found. The shared YouTube track is mixed and cross-mode; this pass did not change `audio.js` or claim an audio match. Existing procedural Web Audio remains a placeholder approximation.

**Fidelity remains Not passed.** Remaining gaps: no direct Lite gameplay recording; store media is static promotional material; no natural full-session comparison for spawn behavior, scoring, game-over, settings, or the photo-skin flow; no physical Android Chrome test; and no source-isolated music/effects. This pass improves one clear/combo timing behavior and does not support an 80–90% whole-game fidelity claim.
