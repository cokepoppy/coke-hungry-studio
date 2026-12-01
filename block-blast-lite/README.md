# Block Blast Lite

Mobile-first web recreation of Block Blast Lite's classic endless block puzzle. It reuses the verified 8×8 loop and adds a local photo skin behind the official Beta customization entry point.

## Run

From the repository root:

~~~sh
python3 -m http.server 4173
~~~

Open http://localhost:4173/block-blast-lite/ in mobile Chrome. The page is designed to work offline after its first successful load.

## Reference and scope

- First-party sources, video timestamps, extracted-frame hashes, rule notes, and audio limits: [research/REFERENCE_NOTES.md](research/REFERENCE_NOTES.md)
- Core loop: drag one of three pieces onto an 8×8 board, clear full rows and columns, build consecutive clear streaks, and continue until no current piece fits.
- Local scoring rule: 1 point per placed block, 80 per cleared row or column, and 10 bonus points for each consecutive clear after the first.
- Best score, audio preferences, and the optional photo block skin persist locally.
- The 60-second challenge banner and timer seen in the official video are event-specific, so the Classic screen does not show them.
- The mobile version uses original Canvas drawing and procedural Web Audio cues; it does not bundle video footage or captured game audio.
- Block faces now use angular bevels with bright upper/left edges and shaded lower/right edges, calibrated against a frame from the official shared gameplay clip. The clip is a timed challenge, so this only supports shared block rendering and clear-effect timing, not Lite-specific screen fidelity.

## Current fidelity gaps

The official Google Play listing describes Lite as the smaller, faster version with the same 8×8 gameplay, row/column clears, combos, high scores, and offline play. HungryStudio replies also confirm that the top-right Beta control opens custom block-photo selection. At a 390×844 Chrome mobile viewport, placing a four-cell T piece changed the score 0→4, and the Beta picker previously applied a local sample image and restored the original blocks. A Lite-specific gameplay video was not found, and the store screenshots could not be visually opened, so no Lite-specific pixel comparison is available. Full line-clear/game-over flow, physical Android Chrome, exact Lite scoring/spawn rules, and original clean audio remain open; this game is not marked passed.
