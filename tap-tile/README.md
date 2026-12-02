# Tap Tile!

A mobile-first Tap Tile! recreation for Chrome. Start by tapping any uncovered tile. Three matching tiles leave the seven-slot tray automatically; clear the layered board to advance. The game has no timer, an endless level counter, one undo, hint, and shuffle per level, synthesized music and effects, and local progress.

## Run

Serve this directory as a static site, then open it in mobile Chrome. For local play, run `python3 -m http.server 8000` here and visit `http://<computer-lan-ip>:8000/` on the phone. Audio starts after the first tap. The app shell is cached for offline play after its first successful load.

## Research

Read [research/REFERENCE_NOTES.md](research/REFERENCE_NOTES.md) for first-party sources, the 60 fps video audit, frame hashes, rules evidence, and audio limits.

## Comparison status

The 2026-12-02 comparison pass calibrated tile-flight pacing and triple-clear feedback against the recorded 0.5–2.3 second action window. A 406×720 mobile viewport touch run cleared an exposed triple correctly. See [research/REFERENCE_NOTES.md](research/REFERENCE_NOTES.md) for the observation-to-implementation log.

This pass does not certify 80–90% fidelity. The official listing confirms the match rules, but visual timing comes from a third-party video. The recording starts mid-Level 3 and does not establish booster behavior or the loss state; its extracted audio is silent. Tile drawings, board layouts, scenery, UI text, music, and sound effects remain original web assets.

## Fidelity limits

The recording starts mid-round and does not show the loss state or complete booster behavior. Its audio track yields silent PCM, so music and effects cannot be matched from this capture. Source frame files are not retained with this branch, which prevents a true pixel-difference score; the current comparison is against recorded observations and the first-party rule description.
