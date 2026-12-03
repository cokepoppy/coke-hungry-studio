# Mobile fidelity review — pass 04

Date: 2026-12-03. Target: the first clear and automatic stage transition in **Splash Buster: Smash Fest 3D**.

## Reference and capture method

- Third-party gameplay recording: [YouTube](https://www.youtube.com/watch?v=PgVV58heLI4), 288×640, 30 fps, source time scale 15,360, SHA-256 `09a4926f50e6aaaa5cd5a5e437cb79060876739f87f71ec85448139e8154f6e3`.
- The matching source frames were extracted at dense intervals around the first shot (3.4–4.8 s), second shot (12.7–14.7 s), clear (15.8–19.8 s), and transition (19–22 s). The [transition frame manifest](../../../source-frame-manifests/transition.json) records actual timestamps, PTS, and PNG hashes. Source PNGs remain outside this repository.
- The local page was replayed in Chrome 158 mobile emulation at 390×844 CSS px, DPR 1, using CDP touch start/end events. Full event state, source timing anchors, screenshot hashes, browser exceptions, and audio node measurements are in [`touch-trace.json`](touch-trace.json). All 9 local screenshots are in this directory.

## Source observations

| Source time | PTS | Observed state |
|---:|---:|---|
| 3.400 s | 52,224 | Timer `00:03`; 20 balls; gear; a darkened first-shot prompt and hand cue. |
| 3.433 s | 52,736 | First shot spends one ball (20→19). |
| 3.967 s | 60,928 | First impact; the upper tower is beginning to break apart. |
| 12.833 s | 196,608 | Second shot spends one ball (19→18). |
| 13.333 s | 204,288 | Second impact. |
| 14.500 s | 222,720 | Debris has cleared; only the empty stage platform remains. |
| 16.500 s | 253,440 | Clear-scene fade begins. |
| 17.600 s | 270,336 | Logo, fireworks/confetti, carousel, garden ring, flags, lamps, and path are fully visible. |
| 19.500 s | 299,520 | Celebration has faded; empty playfield, timer `00:19`, 18 balls. |
| 20.000 s | 307,200 | Empty stage remains, timer `00:19`, 18 balls. |
| 20.800 s | 319,488 | Stage 2 appears, timer `00:20`, balls reset to 20; candy-land backdrop and purple striped tower. |

## Local replay results

| Event | Local elapsed time | Local state |
|---|---:|---|
| First-shot setup capture | 3.517 s | `00:03`, 20 balls, 8 targets. |
| First tap spends a ball | 3.733 s | `00:03`, 19 balls. The source cue is at 3.433 s; the 0.3 s difference includes CDP input dispatch. |
| First collapse settles | about 6 s | 19 balls, 3 targets remain. |
| Second tap spends a ball | 12.835 s | `00:12`, 18 balls. This matches the source's 12.833 s shot cue. |
| Clear scene shown | 16.503 s | 0 targets, timer `00:16`; reveal composition starts. |
| Full clear-scene comparison | 17.603 s | timer `00:17`, 18 balls; stars and next button are hidden. |
| Empty transition scene | 19.504 s | timer `00:19`, 18 balls; debris cleared and platform reset. |
| Stage 2 appears | 20.811 s | level 2, timer `00:20`, 20 balls, 8 targets. |

No browser exceptions or viewport overflow occurred. The local AudioContext reached `running` after touch activation at 48 kHz; music and effects were enabled, with 103 oscillator and 12 buffer-source nodes observed by the end of the replay. This verifies that the synthesized Web Audio path runs, not that it sounds like the original.

The shell was also loaded once online, then reloaded with network emulation offline. The active `splash-buster-shell-v8` service worker returned Stage 2 at 390×844 with 20 balls and no browser exceptions; see [`offline-check.json`](offline-check.json) and [`offline-stage-two-390x844.png`](offline-stage-two-390x844.png).

## Full-frame pixel comparison

Local screenshots were resized from 390×844 to the source frame size (288×640) with Pillow Lanczos. These are raw RGB channel error measurements, not similarity percentages; no geometric or color registration was applied.

| Frame | Mean absolute channel error | Channels within 16/255 |
|---|---:|---:|
| Tutorial, 3.4 s | 43.26/255 | 27.74% |
| Clear scene, 17.6 s | 41.12/255 | 49.07% |
| Empty transition, 19.5 s | 48.18/255 | 30.53% |
| Stage 2, 20.8 s | 60.19/255 | 21.91% |

The measures show that composition and timing are closer, while the recreated artwork still differs substantially. They do not establish 80–90% fidelity.

## Changes in this pass

- Added the source-like tutorial dim layer, hand cue position, and prompt-card size.
- Matched the elapsed timer / flame-and-balls / gear layout and preserved selective HUD visibility during the win scene.
- Recreated the observed clear-scene timing, removed invented stars/continue controls, cleared the debris, returned briefly to the empty stage, then automatically advanced.
- Rebuilt Stage 2 as a purple striped support tower over a candy-colored tiled background; reset ammo to 20 and kept the run timer continuous.
- Bumped the offline shell cache to `v8`.

## Remaining gaps and decision

- **Not passed.** The source uses richer rendered 3D art; the park, cannon, targets, carousel, and candy stage remain 2D/generated approximations. Stage 1 collapse poses and physics are not frame-matched, and stages after 2 have not been audited.
- The downloaded 573.9 s AAC reference track (44.1 kHz stereo, 128 kbps) decodes to zero-valued PCM; no audible original music/effect samples or stems were available. Exact audio remains unverifiable.
- The official store page identifies the product as *Splash Buster: Smash Fest 3D* by Nebula Studio: [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.splashbuster). The gameplay footage above is third-party, not an official developer recording.

See [`FIDELITY_SCORECARD.md`](../../../../FIDELITY_SCORECARD.md) for the current pass decision.
