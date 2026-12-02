# Zoodoku mobile second pass — 2026-12-02

## Reference checkpoint

The reference is the third-party recording [Zoodoku! (by Nebula Studio) IOS Gameplay Video (HD)](https://www.youtube.com/watch?v=7kaByCyzFGA), reviewed in `../../REFERENCE_NOTES.md`. The transition at 00:35–00:39.5 shows a dimmed board, a dog celebration, an orange `Unbelievable!` ribbon, success copy and a single yellow `Level 1` button. At 00:40 the button has entered a separate 4×4 Level 1 board with one given dog, three hearts and four progress faces. Around 00:52–00:54 a later win transitions to a first-win medal.

The previous local first-win dialog skipped the Level 1 handoff and displayed both `Continue` and `Choose level`; the tutorial tip and tools also remained visible through the dim layer. This pass adds a persisted first-run tutorial-complete interstitial, gives it one `Level 1` action, retains a separate first Level 1 celebration and medal step, removes the redundant level-picker action, clears stale toast copy and hides tutorial/tool UI behind celebration overlays. The opening puzzle reuses the observed 4×4 Level 1 seed after the interstitial; that identity is an implementation inference, not verified source data.

## Mobile touch replay

- Browser: Google Chrome 158.0.8127.91, headless with mobile viewport/touch emulation.
- Viewport: 392×854 CSS px, DPR 2. A real phone was not available for this pass.
- Storage: cleared before each replay; service worker was allowed to install. Shell cache bumped to `zoodoku-shell-v5`.
- Actions: double-tap solution cells row 1/column 2, row 2/column 4, and row 3/column 1. These solve the tutorial round while leaving the given row-4 dog in place. Tap `Level 1`; repeat the three placements; tap `Continue`.
- Results: tutorial result presented exactly one `Level 1` button; its overlay had no stale toast, tutorial hint, or tools. The next board reported Level 1, 16 cells, one given dog and three hearts. Reloading this board preserved `introRoundDone: true`, three hearts and the hidden tutorial. Its win reported four completed animal tokens and three hearts, then one `Continue` button; the following modal showed `Your first win!`, a medal and `Level 2`.

The screenshots are local build captures, not reference frames: `zoodoku-intro-mobile.png`, `zoodoku-level1-mobile.png`, `zoodoku-level1-win-mobile.png`, and `zoodoku-medal-mobile.png`. Their SHA-256 hashes are in `mobile-touch-replay.json`.

## Remaining gaps

The sequence and basic layout now follow the observed handoff, but the celebration is still a CSS/HTML approximation: animal art, ribbon, confetti and medal art are not sourced from the original app, and exact transition timing is not measured. The source video audio stream could not be obtained; synthesized music and effects remain un-compared. The startup/loading scene, full staged tutorial and the full handcrafted puzzle catalog remain absent. This pass does not establish the requested 80–90% overall fidelity and Zoodoku stays **not passed**.
