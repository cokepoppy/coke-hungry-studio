# Block Blast!

Mobile-first web recreation of Block Blast!'s mode menu, Classic puzzle, and opening Adventure levels.

## Run

From the repository root:

~~~sh
python3 -m http.server 4173
~~~

Open http://localhost:4173/block-blast/ in mobile Chrome. The page is designed to work offline after its first successful load.

## Reference and scope

- First-party sources, video timestamps, extracted-frame hashes, rule notes, and audio limits: [research/REFERENCE_NOTES.md](research/REFERENCE_NOTES.md)
- Core loop: drag one of three pieces onto an 8×8 board, clear full rows and columns, build consecutive clear streaks, and continue until no current piece fits.
- Local scoring rule: 1 point per placed block, 80 per cleared row or column, and 10 bonus points for each consecutive clear after the first.
- Best score and audio preferences persist locally.
- The 60-second challenge banner and timer seen in the official video are event-specific, so the base Classic board does not show them.
- The mobile version uses original Canvas drawing and procedural Web Audio cues; it does not bundle video footage or captured game audio.

## Current fidelity gaps

**Not yet at the 80–90% target.** The home menu and opening Adventure screens are now grounded in a sampled gameplay walkthrough; Level 1 reproduces its 10×10 starting pattern, initial hand, 128 target, placement progress, clear effect, and win card. Level 2's six-gem objective is playable but its starting positions and clear-to-collect rule are inferred from sparse frames.

Still open: later Adventure levels, daily-puzzle flow, exact block distribution and score/progress formulas, and clean original music/effect recordings. The available gameplay audio is mixed; current Web Audio is an approximation. The 390×844 browser emulation verified the Adventure entry/intro, 10×10 board, opening hand, and first 2×3 drag (progress 0→6). Physical Android Chrome and a measured whole-game visual-similarity score remain unverified. See the [frame ledger and source limits](research/REFERENCE_NOTES.md).
