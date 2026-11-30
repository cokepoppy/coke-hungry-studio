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

## Current fidelity gaps

The official listing describes this as the lightweight app with the same full gameplay. A Lite-specific YouTube playthrough was not found, so its core loop is grounded in the official Block Blast clip and Lite listing. The photo skin follows the documented Beta customization; exact presentation details are not shown in available official footage.
