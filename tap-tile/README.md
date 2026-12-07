# Tap Tile!

A mobile-first Tap Tile! recreation for Chrome. Start by tapping any uncovered tile. Three matching tiles leave the seven-slot tray automatically; clear the layered board to advance. The game has no timer, an endless level counter, one undo, hint, and shuffle per level, synthesized music and effects, and local progress.

## Run

Serve this directory as a static site, then open it in mobile Chrome. For local play, run `python3 -m http.server 8000` here and visit `http://<computer-lan-ip>:8000/` on the phone. Audio starts after the first tap. The app shell is cached for offline play after its first successful load.

## Research

Read [research/REFERENCE_NOTES.md](research/REFERENCE_NOTES.md) for first-party sources, the 60 fps video audit, frame hashes, rules evidence, and audio limits.

## Comparison status

Pass 07 calibrates the Level 3 tray and four bottom controls to the source video’s 406×720 portrait crop, annotates 28 visible source tile faces, and records a state-aligned Grapes ×2 / Letter B ×3 touch replay. See [research/mobile-review-2026-12-04/pass-07/](research/mobile-review-2026-12-04/pass-07/) for the before/after measurements, native-size source/local comparison, PTS, hashes, and touch trace. Pass 05 retains the original selected source frame set; earlier pass details and broader source notes are in [research/REFERENCE_NOTES.md](research/REFERENCE_NOTES.md).

Pass 08 uses the 28 manually measured face centers to shape a stable Level 3 visible layer. At the same 406×720 source checkpoint, the annotated center mean is 0.709 px (maximum 0.863 px); the board-crop RGB MAE moves from 58.6693 to 48.5595/255 versus Pass 07. Twenty covered tiles complete a playable local board, but their locations/types and cover relationships are inferred fillers, not recovered source data. The mobile touch replay clears a three-tile group and has zero runtime errors. See [research/mobile-review-2026-12-06/pass-08/](research/mobile-review-2026-12-06/pass-08/) for exact frame provenance, comparison, replay, and hashes.

Pass 09 matches the source clip's same-type tray grouping (`G,B` → `G,B,B` → `G,G,B,B` → `G,G,B,B,B`), verifies grouped-tile Undo, and clears the observed B triple in mobile Chrome touch emulation at 406×720 and 390×844. It uses synthetic source-positioned targets and does not reconstruct the source seed. See [research/mobile-review-2026-12-06/pass-09/](research/mobile-review-2026-12-06/pass-09/) for source frames, local captures, touch replay, and SHA-256 manifest.

The current review remains **Not passed** for 80–90% fidelity. The full Level 3 board map and cover graph, harbor scene, tile illustrations, tray/control art, and particle appearance still differ from the source. The local koala remains an emoji in place of the source 3D character; booster behavior, loss/retry, and broad progression lack source coverage. The third-party recording starts mid-Level 3. Its decoded audio contains only zero-valued PCM, so original music and effects could not be compared. Chrome used mobile touch emulation, not a physical Android phone; frame rate was not profiled.

## Fidelity limits

The recording starts mid-round and does not show the loss state or complete booster behavior. Its audio track yields silent PCM, so music and effects cannot be matched from this capture. Retained frames cover one mid-play Level 3 snapshot, not the full deal, opening screen, campaign, or every animation. The 28-point placement diagnostic is a local screen check, not a whole-game similarity percentage.
