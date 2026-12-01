# Block Blast!

Mobile-first web recreation of Block Blast!'s classic endless block puzzle.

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

**Not yet at the 80–90% target.** The first visual pass now follows the official clip's royal-blue field, flat dark grid, beveled cubes, glowing score, and unboxed piece tray. The reference clip is the official 60-second challenge, so its timer and neon challenge banner are kept out of the Classic screen.

Still open: Adventure and daily-puzzle flows; the exact shape distribution and score formula; official level/event screens; and the original music and effect recordings. Current Web Audio is an approximation because the available video track mixes music, effects, and edit sound. The updated build was checked at a 390×844 mobile viewport and a drag successfully placed a 3×3 piece for 9 points; this is browser emulation, not a real-phone Chrome check or a measured visual-similarity score.
