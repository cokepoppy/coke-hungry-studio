# Tap Tile!

A mobile-first Tap Tile! recreation for Chrome. Start by tapping any uncovered tile. Three matching tiles leave the seven-slot tray automatically; clear the layered board to advance. The game has no timer, an endless level counter, one undo, hint, and shuffle per level, synthesized music and effects, and local progress.

## Run

Serve this directory as a static site, then open it in mobile Chrome. For local play, run `python3 -m http.server 8000` here and visit `http://<computer-lan-ip>:8000/` on the phone. Audio starts after the first tap. The app shell is cached for offline play after its first successful load.

## Research

Read [research/REFERENCE_NOTES.md](research/REFERENCE_NOTES.md) for first-party sources, the 60 fps video audit, frame hashes, rules evidence, and audio limits.

## Comparison status

The 2026-12-03 pass compares the match burst at three sampled moments and the Level 3 win composition with the available 60 fps capture. It expands the local burst into three downward shard waves and repositions the result ribbon, percentile, next-level button, and chest meter. A fresh 406×720 Chrome touch-emulation run cleared a complete Level 3 board in 48 taps and advanced to Level 4. See [research/mobile-review-2026-12-03/pass-03/](research/mobile-review-2026-12-03/pass-03/) for the screenshots, hashes, and replay details, and [research/REFERENCE_NOTES.md](research/REFERENCE_NOTES.md) for the source observations.

This pass does not certify 80–90% fidelity. The local koala remains an emoji in place of the source 3D character; tile illustrations, board map, harbor scene, and many UI details are still approximations. The short third-party recording starts mid-Level 3 and does not show booster behavior or loss/retry. Its decoded audio contains only zero-valued PCM, so the original music and effects could not be compared. Chrome was tested with mobile touch emulation, not on a physical Android phone, and frame rate was not profiled.

## Fidelity limits

The recording starts mid-round and does not show the loss state or complete booster behavior. Its audio track yields silent PCM, so music and effects cannot be matched from this capture. Source frame files are not retained with this branch, which prevents a true pixel-difference score; the current comparison is against recorded observations and the first-party rule description.
