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

This first playable slice implements Classic. Adventure and daily challenge screens are described in the current listing but need their own focused reference study before they can be represented accurately.
