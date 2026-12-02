# Mobile review — 2026-12-02

## Setup and references

- Compared with the [current Google Play listing](https://play.google.com/store/apps/details?hl=en&id=com.nebula.mahjongtile), the [HURELAX/Nebula Studio site](https://www.hurelax.com/), and the [third-party gameplay capture](https://www.youtube.com/watch?v=81miCoAAznE).
- Opened the local game in Chrome with mobile emulation at 294×640 CSS pixels and device scale factor 1. Used CDP touch-start/touch-end events for the playthrough. This is a mobile browser emulation review, not a physical Android handset review.
- Source frames are recorded in [REFERENCE_NOTES.md](../REFERENCE_NOTES.md). Only locally rendered screenshots are included here; source video frames and audio remain outside the repository.

## Level 1 touch trace

Started with 14 tiles at board bounds x=38.4, y=176.4, w=217.2, h=267.1. Tapped seven pairs to clear the board. The score moved through 30, 60, 90, 120, 150, and 180, then reached 393 on the perfect-clear result. The result shows “Unbelievable!”, “You were absolutely perfect!”, the Level 10 progress bar, and a Level 2 button.

The HUD Matches values follow the sampled capture sequence `3, 2, 3, 3, 3, 2, 0, 0` over the opening screen and seven cleared pairs. This is a visual calibration to the observed video frames; the counter's original underlying meaning is not confirmed. The additional 183 points on the final clear are inferred from the video score trace and are not verified as a general scoring rule.

## Level 2 touch trace

Level 2 rendered 96 tiles in a 214.3×362.1 board at x=39.9, y=130.4. Three rapid pair matches produced scores 30, 60, 105 and a visible Combo 3 banner with confetti. Touching the Level 2 result button and the tile pairs worked through Chrome's mobile touch emulation.

## Screenshots

- [Level 1 tutorial](level-1-tutorial.png)
- [Level 1 after the first touch match](level-1-first-match.png)
- [Level 1 result](level-1-result.png)
- [Level 2 starting board](level-2-start.png)
- [Level 2 Combo 3](level-2-combo-3.png)

Hashes for these PNG files are in [SHA256SUMS](SHA256SUMS).

## Remaining fidelity gaps

- The Level 2 grid is denser and closer in overall bounds, but it remains more regular and symmetric than the layered board in the video.
- Tile faces, tutorial hand, title art, buttons, and celebration ornament are CSS/SVG approximations. The home screen and settings still need frame-by-frame calibration.
- The YouTube audio mixes music and effects; no clean isolated game soundtrack or sound effects were available. The Web Audio melody and cues remain original approximations, not a measured transcription.
- Later levels, daily challenge layouts, progression rewards, and exact combo scoring have not been matched to source data. This pass does not establish 80–90% overall fidelity.
