# Mobile review — 2026-12-02

## Setup and references

- Compared with the [current Google Play listing](https://play.google.com/store/apps/details?hl=en&id=com.nebula.mahjongtile), the [HURELAX/Nebula Studio site](https://www.hurelax.com/), and the [third-party gameplay capture](https://www.youtube.com/watch?v=81miCoAAznE).
- Opened the local game in Chrome with mobile emulation at 294×640 CSS pixels and device scale factor 1. Used CDP touch-start/touch-end events for the playthrough. This is a mobile browser emulation review, not a physical Android handset review.
- Source frames are recorded in [REFERENCE_NOTES.md](../REFERENCE_NOTES.md). Only locally rendered screenshots are included here; source video frames and audio remain outside the repository.

## Level 1 touch trace

Started with 14 tiles at board bounds x=38.4, y=176.4, w=217.2, h=267.1. Tapped seven pairs to clear the board. The score moved through 30, 60, 90, 120, 150, and 180, then reached 393 on the perfect-clear result. The result shows “Unbelievable!”, “You were absolutely perfect!”, the Level 10 progress bar, and a Level 2 button.

The HUD Matches values follow the sampled capture sequence `3, 2, 3, 3, 3, 2, 0, 0` over the opening screen and seven cleared pairs. This is a visual calibration to the observed video frames; the counter's original underlying meaning is not confirmed. The additional 183 points on the final clear are inferred from the video score trace and are not verified as a general scoring rule.

## Level 2 board and touch trace

The Level 2 web layout now has a six-tile top tier, a six-wide three-row middle, and an eight-wide nine-row base (96 local tiles total). It deals each identical pair into positions that are free together in a planned removal sequence, so the generated board has a legal full-clear path. The original board's exact tile count and deal are not confirmed by the short video; this is a measured approximation of its narrow raised top over a wider, more irregular base.

At 294×640, the local board measures x=47.1, y=126.5, w=199.8, h=370.0. At 390×844 it scales to x=63.5, y=173.7, w=263.0, h=487.6. The source capture shows the same general bounds when scaled from its 294×640 video frame to 390×844. The first matching free pair was selected with touch events; score changed 0→30 and remaining visible tiles 96→94. Three rapid pairs reached score 105 and showed Combo 3 with confetti.

A complete Level 2 run then cleared all 48 pairs by touch with no deadlock and displayed the result modal. The automated touches were about 305 ms apart, which kept the combo active and inflated the local score to 17,655; that figure is a stress-run output, not a source-matched score claim. The source clip only exposes a few Level 2 states, so the later scoring curve and result wording remain unverified.

## Follow-up touch verification — 2026-12-02

After the daily-layout and tutorial-face changes, Chrome was set to a 390×844 CSS-pixel viewport with device scale factor 1 and mobile touch emulation enabled. CDP `touchStart` / `touchEnd` events, rather than mouse clicks, were used for the interactions.

- Level 1 opened with 14 tiles. The first highlighted Crown pair also appeared in the tutorial demo; tapping the two board tiles with touch moved score 0→30, removed 2 tiles, and advanced the instruction to unlocking the tiles below.
- The Daily Puzzle opened a 92-tile layered board on the review date. There were 26 free tiles at the start. Tapping one identical free pair moved score 0→30 and remaining tiles 92→90; the no-open-pairs dialog stayed hidden.
- This was a Chrome mobile-emulation run, not a physical Android handset test. The earlier PNGs in this folder are unchanged; `level-1-tutorial.png` shows the pre-fix Red Dragon demo and is retained as a record of the prior pass. The live post-fix tutorial and daily board were visually inspected but not saved as replacement PNGs.

The Google Play listing describes daily challenges with fresh layouts. The web build now rotates among three generated layer silhouettes (82, 92, and 96 tiles) and changes the face deal by date. These shapes repeat every three days and are not verified as the original daily layouts.

## Screenshots

- [Level 1 tutorial](level-1-tutorial.png)
- [Level 1 after the first touch match](level-1-first-match.png)
- [Level 1 result](level-1-result.png)
- [Level 2 starting board](level-2-start.png)
- [Level 2 Combo 3](level-2-combo-3.png)
- [Level 2 stacked layout at 294×640](level-2-start-stacked.png)
- [Level 2 stacked layout at 390×844](level-2-start-stacked-390x844.png)
- [Level 2 first match at 390×844](level-2-first-match-stacked-390x844.png)
- [Level 2 Combo 3 after the layout pass](level-2-combo-3-stacked-390x844.png)
- [Level 2 result after the complete touch run](level-2-result-details-stacked-390x844.png)

Hashes for these PNG files are in [SHA256SUMS](SHA256SUMS).

## Remaining fidelity gaps

- The new Level 2 silhouette has a raised narrow top, but its row edges remain more regular and its tiles less dimensional than the captured board.
- Tile faces, tutorial hand, title art, buttons, and celebration ornament are CSS/SVG approximations. The home screen and settings still need frame-by-frame calibration.
- The YouTube audio mixes music and effects; no clean isolated game soundtrack or sound effects were available. The Web Audio melody and cues remain original approximations, not a measured transcription.
- Later levels, original daily challenge layouts, progression rewards, and exact combo scoring have not been matched to source data. This pass does not establish 80–90% overall fidelity.
