# Tap Tile!

A mobile-first Tap Tile! recreation for Chrome. Start by tapping any uncovered tile. Three matching tiles leave the seven-slot tray automatically; clear the layered board to advance. The game has no timer, an endless level counter, one undo, hint, and shuffle per level, synthesized music and effects, and local progress.

## Run

Serve this directory as a static site, then open it in mobile Chrome. For local play, run `python3 -m http.server 8000` here and visit `http://<computer-lan-ip>:8000/` on the phone. Audio starts after the first tap. The app shell is cached for offline play after its first successful load.

## Research

Read [research/REFERENCE_NOTES.md](research/REFERENCE_NOTES.md) for first-party sources, the 60 fps video audit, frame hashes, rules evidence, and audio limits.

## Fidelity limits

The official store descriptions establish the tap-and-collect triple-match loop and large level count. No official gameplay capture was found; the visual/action timing audit uses a third-party play capture. The capture starts mid-round and does not show the loss state, complete booster behavior, or clean game audio. The seven-slot tray is visible; the exact loss rule and booster effects are genre-based implementation choices. Tile drawings, level layouts, scenery, UI text, music, and sound effects are original web assets rather than copied source files.
