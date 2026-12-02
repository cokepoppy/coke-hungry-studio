# Block Journey

Mobile web recreation of the HungryStudio Block Journey app. Classic keeps its source-aligned 8×8 block board. Journey now has a separate tap-to-match loop based on recent third-party gameplay notes. The work is still **not** at the requested 80–90% whole-game fidelity level.

## Run

From the repository root:

~~~sh
python3 -m http.server 4173
~~~

Open `http://localhost:4173/block-journey/` in mobile Chrome. The service worker precaches the page and game modules for later offline play.

## What is implemented

- **Classic:** drag one of three pieces onto an 8×8 board, clear complete rows and columns, and continue until no current piece fits.
- **Journey:** tap available travel-themed tiles into a seven-slot tray; three matching tiles clear; complete two boards per level while the tray carries over; numbered suitcases release tiles into the space below; level completion awards 10 coins. Early boards show covered tiles, and the first undo booster unlocks at Level 4.
- Journey levels 1–4 use deterministic reconstructed shapes and tile counts. Later levels repeat the Level 4 layout with the same theme set. These are playable approximations, not recovered original level files.
- Progress, coins, best score, and audio preferences persist locally. The page supports touch and pointer input at mobile widths.

## Reference status and limits

- [Research notes](research/REFERENCE_NOTES.md), the [fidelity scorecard](research/FIDELITY_SCORECARD.md), and the [Classic combo frame audit](research/classic-combo-frame-audit-2026-12-02.md) separate first-party claims, third-party observation, mobile checks, and reconstruction decisions.
- The current Google Play listing confirms Classic and Journey but describes Journey as a cube-block jigsaw mode. A Nov 2026 independent review describes a seven-slot tile matcher for a game titled Block Journey, but does not identify the Android package. That identity/version difference is unresolved; the implementation follows the newer tile-matcher observation as a working assumption.
- The Classic static benchmark reaches 97.4% of the whole frame and 81.7%–97.1% in measured regions at a max per-channel RGB difference of 16. It is one manually seeded 384×854 screen, not evidence for Journey or the full game.
- Journey home art uses CSS shapes and its tile symbols use bundled hand-drawn SVGs instead of platform-dependent emoji. This is an art consistency improvement, not a source asset match. No source screenshot comparison has been made for its home, puzzle, suitcase animation, board transition, win/loss, or boosters.
- Music and effects are procedural Web Audio cues. Their timing and mix have not been matched against a clean source recording.
- **Overall status: Not passed.** The acceptance gate requires source-backed visual comparisons across major screens, verified rules/progression, animation review, and audio comparison. See [the shared fidelity gate](../RESEARCH_PLAYBOOK.md#6-fidelity-acceptance-gate).
