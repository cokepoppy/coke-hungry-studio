# Block Blast Lite fidelity pass 03 — offline open and touch

## Source and target

The [official Google Play listing](https://play.google.com/store/apps/details?hl=en-US&id=com.blockblast.lite) advertises offline play. Its first-party gallery image [`google-play-05-offline.png`](../pass-02/google-play-05-offline.png) says “OFFLINE! no wifi needed.” Pass02 had the service-worker shell cached but marked offline reopen unverified because that headless run did not report a controller.

This pass addresses that precise gap. The source target is first launch while online, then a fresh in-scope navigation with the network offline and one playable touch placement. It does not infer that the promotional phone frame is part of the actual game UI.

## Replay

[`offline-playable-replay.mjs`](./offline-playable-replay.mjs) ran in a new Chrome 158 headless profile using CDP mobile emulation at 390×844 CSS px / DPR 2. CDP touch events were used; this is not a physical Android handset.

1. Load the app online and wait for the v10 worker to activate and cache the full shell.
2. Navigate the tab to `about:blank`, set the browser network to offline, then navigate to the app URL again.
3. Confirm that the cached app shell opens, `navigator.onLine` is false, the game board exists, the tray has three pieces, and the page is controlled by the v10 worker.
4. Touch-drag the first single-cell piece onto board cell `[0,0]` while still offline.

The offline start loaded with score 0. The touch move consumed exactly one piece, scored 1, updated the best score to 1, and left the other two pieces available. No JavaScript or console errors were recorded. The cache contained `/`, `index.html`, `styles.css`, `game.js`, `audio.js`, the manifest, and all three SVG assets.

![Official offline store card](../pass-02/google-play-05-offline.png)

![One block placed after an offline reopen](./offline-after-touch-390x844-dpr2.png)

Raw worker/cache state, touch geometry, score, hashes, screenshots and error arrays are in [`offline-playable-replay.json`](./offline-playable-replay.json). The local screenshot hashes are `e77a75d5…918e96e` (offline opening) and `cb03cf7d…399de1d` (after touch).

## Nuance and remaining gaps

On the first online page after the ordinary reload, Chrome reported `navigator.serviceWorker.controller === false`, even though the worker was active and the shell cache existed. The test therefore closed that page context to `about:blank` before the offline navigation. The new offline navigation was then intercepted and controlled by the active worker, and gameplay continued. This proves that a previously visited installation can cold-open and accept a touch placement offline in this Chrome run; it does not prove fresh first-visit availability or every browser's behavior.

No Lite-specific gameplay recording or isolated source audio was found. The source promo still does not provide an equivalent natural gameplay frame, full loss/restart coverage, random piece weights, or original music/effects. The generated Web Audio remains an approximation. **Fidelity remains Not passed**; an offline smoke path cannot support an 80–90% whole-game similarity claim.

## Reproduction

From the repository root, start the static server on port 8127, start Chrome with remote debugging on port 19255 and a fresh profile, then run:

```sh
node block-blast-lite/research/mobile-review-2026-12-04/pass-03/offline-playable-replay.mjs
```
