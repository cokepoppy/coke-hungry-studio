# Match Out! mobile fidelity review — pass 08

**Result: not passed at the 80–90% whole-game target.** This pass adjusts the Level 2 pile's placement and per-piece scale so the local board reads as a looser heap instead of regular rows. The authored objects are still 2D vector approximations of the source's 3D pieces.

## References and visual comparison

- Official product references: [App Store](https://apps.apple.com/us/app/match-out/id6503449621) and [Google Play](https://play.google.com/store/apps/details?id=com.hungrystudio.matchout.match3d). The listings describe 3D triple matching, goal collection, a timer, and boosters.
- Gameplay reference: [IOSTouchplayHD Match Out gameplay](https://www.youtube.com/watch?v=LTIpQTqAdgE), a third-party capture. The paired 294×640 frame at 00:25.9853 has Bunny 18, 05:00, an empty seven-slot bar, and the Level 2 item heap. Its PNG is retained here with the source SHA-256 listed in `comparison.json`.
- The local Level 2 layout now uses seeded horizontal/vertical scatter and seeded scale variation. Reopening the same level yields the same pile for a reproducible comparison.
- Full-frame RGB MAE is **38.3340/255** and board/collection MAE is **51.7230/255**. The previous paired capture in Pass 06 measured 38.3528 and 51.7621. The change is very small (−0.0188 full frame, −0.0391 board); it does not establish meaningful whole-screen similarity. Board pixels within max-channel Δ16 are 26.06%, versus 26.29% in Pass 06.
- `comparison.json`, `compare_frames.py`, the source PNG, the Lanczos-resized local image, and a 3× amplified difference image provide the reproducible comparison. The metrics are diagnostics, not similarity percentages.

## Mobile touch and offline replay

- Chrome 158.0.8127.108, mobile emulation at 390×844 CSS px / DPR 1, CDP touch input, fresh level 2. The opening contains 63 objects and Bunny 18. One exposed Bunny tap updates the target to 17 and moves one piece into the seven-slot bar; two more exposed Bunny taps reach Bunny 15 and clear the tray. No overflow or uncaught exceptions were recorded.
- During replay, targets were selected only when the object was topmost at its screen-space center. This avoids treating an object hidden beneath a scattered neighbor as a visible tap target.
- Cache `match-out-v21` contains the v18 app shell and the five Level 2 item assets. With network disabled, the app opens Level 2 at 390×844, renders 63 objects, loads all images, and has no viewport overflow. Offline screenshot SHA-256: `5bc95d1edb61bbdc9bd784ef9f085da6b9e552d3d65a9dfdd195c2af0566d858`.
- `mobile-touch-replay.mjs`, `offline-mobile-check.mjs`, their JSON output, and SHA-256 values are stored alongside the screenshots.

## Remaining gaps

The pile still differs in object geometry, materials, lighting, shadows, contact, and exact placement. The board data beyond the sampled frame and full level/result/scoring/booster sequences remain incomplete. The source video has mixed audio, so the original music and effects cannot be isolated for a sound comparison. No physical Android device was tested. This pass does not meet the requested 80–90% whole-game standard.
