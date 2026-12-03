# Block Journey Level 3 opening review

Review date: 2026-12-03 · Branch: `codex/block-journey`

## Source and captured state

The source is the historical same-package third-party [Block Journey gameplay video](https://www.youtube.com/watch?v=H10hwYY9xy0). At 105 s it shows Level 3 with heart 28 and leaf 27 goals, two fixed heart cells, two fixed leaf cells, and three pieces. The source MP4 SHA-256 is `b5438280f1fbb9400510ecbcc8c56b459527cb4e4fc30ba40af57f4c9e9bbc45`; the 720×1280 PNG export used here has SHA-256 `00683182dd46389373dab072f0f84e03b1fe2292edd577437678e5e543c8b90a`. Neither file is committed.

The local opening is [level3-opening-390x844.png](level3-opening-390x844.png). Its screenshot hash, exact state, measurement method, and source frame details are in [touch-replay.json](touch-replay.json).

## Visual comparison and changes

The source is 720×1280 and the local Chrome viewport is 390×844, so the aspect ratios differ and a whole-screen pixel score would be misleading. Scaling source coordinates by the frame width (390/720) predicts the Level 3 board at approximately `(37.38,183.08)`, size `315.25×315.79`; the local board measures `(37.05,183.41)`, size `315.89×315.89`. Its bounds differ by less than 1 CSS px. The four marker cells match source row/column positions: hearts `(3,1)` and `(3,6)`, leaves `(7,2)` and `(7,5)`.

The three source tray pieces are a red vertical pair, a blue 2×3 rectangle, and a blue four-block line with a heart on its first block. Level 3 now uses those exact shapes and the 28/27 dual-goal HUD. At 390 px wide, source tray cells are about 17–18 px after width scaling; the local Level 3 tray now uses 18 px cells. The blue backdrop is a four-stop gradient sampled from the source; the tan goal cells and red/blue piece fills were also sampled. The leaf marker is a hand-built faceted SVG approximation; it does not use recovered original artwork.

## Mobile interaction and collection check

Chrome 158.0.8127.91 Headless ran at 390×844 CSS px, DPR 1, with mobile touch emulation, service-worker bypass, and cache disabled. Starting from saved Journey progress 2 opened the Level 3 source state. A touch drag placed the red pair at row 0, column 0 and consumed that tray piece. The board, goals, fixed markers, and all three tray shapes were present before the drag; no console errors occurred.

A browser integration probe exercised the production `finishClear` path with a test row containing one heart and one leaf collectible. After the clear, the goals changed independently from 28→27 hearts and 27→26 leaves, the row emptied, and the win screen stayed hidden. The test seeded that line directly; it does not claim a source-observed Level 3 clear sequence.

The Level 2 pass-03 touch replay was rerun on the updated DOM and game logic. The red L plus blue line still clear eight cells, two hearts fly while the counter stays at 35, then it settles at 33. Invalid edge placement and `pointercancel` preserve state; the trace records no runtime errors.

The Service Worker shell was bumped to v20 after a stale v19 cache omitted the Level 3 tray sizing rule. With network emulation set offline, the controlled 390×844 page reloaded from `block-journey-shell-v20`, opened Level 3 with 28/27 goals, four markers, and 18 px tray cells. The offline screenshot hash matched the committed capture exactly.

## Audio and remaining limits

The source audio is a mixed screen recording, and no isolated Journey music or effect stem was recovered. Audio remains a synthesized approximation with no acoustic match in this pass. Later Level 3 board states, source-matched Level 3 clear/win animation, current-build equivalence, hub artwork, and physical Android Chrome remain unverified.

**Overall: Not passed for 80–90% fidelity.** The Level 3 opening and dual collectible behavior are now partly grounded in footage, but one source opening plus a seeded clear probe does not validate the full Journey mode.
