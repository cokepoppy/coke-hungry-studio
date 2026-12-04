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
- Local scoring rule: 1 point per placed block; a clear grants `10 × cleared lines × current consecutive-clear count`. This is an inferred model from shared Block Blast footage, not a published Lite formula.
- Best score, audio preferences, and the optional photo block skin persist locally.
- The 60-second challenge banner and timer seen in the official video are event-specific, so the Classic screen does not show them.
- The mobile version uses original Canvas drawing and procedural Web Audio cues; it does not bundle video footage or captured game audio.
- The board surface now follows the official clip's flat muted-blue backdrop, dark indigo cells, thin square grid, and faceted block edges. Combo feedback overlays the lower board with the source-style white label, yellow number, and blue outline; clear beams follow the placed piece color; score changes use the observed pink heart flare and delayed outline rings. These details were calibrated against the official shared gameplay clip, not an installed Lite build.

## Current fidelity gaps

The official Google Play listing describes Lite as the smaller, faster version with the same 8×8 gameplay, row/column clears, combos, high scores, offline play, and no time limit. HungryStudio replies also confirm that the top-right Beta control opens custom block-photo selection. At a 390×844 Chrome mobile viewport, a controlled seven-piece touch replay cleared one row and reached the local `No more moves` screen; see the [2026-12-03 replay record](./research/mobile-review-2026-12-03/README.md). A new 2026-12-04 pass loaded the official listing screenshot cards in Chrome and compared combo/clear timing against same-resolution frames from the official shared challenge clip. See the [2026-12-04 pass record](./research/mobile-review-2026-12-04/pass-01/README.md) and [reference notes](./research/REFERENCE_NOTES.md). That is a focused animation comparison, not a whole-screen pixel score. A Lite-specific gameplay video was not found. Natural spawn behavior, full-session Lite parity, physical Android Chrome, and clean original audio remain open; this game is not marked passed.
