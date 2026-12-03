# GOGO! Blast visual pass 04 — arrow exits and Combo timing

This pass compares source video frames at the native 30 fps cadence with a same-size mobile Chrome touch replay. The source is Empty Fellow's third-party gameplay recording, [GOGO! Blast Gameplay | Line Up & Clear Arrows Effectively](https://www.youtube.com/watch?v=FstZjKyfxXM); it is not an official studio recording. Source PTS values, frame hashes, and observed arrow positions are in [source-frame-manifest.json](source-frame-manifest.json). Source frames and audio stay outside Git.

## Changes

- Arrow exits now travel to the phone viewport edge using the arrow's rendered bounds and the SVG screen transform. The board layer temporarily draws above the tool row and does not clip the departing arrow, so it continues past the toolbar as in the recording.
- The Level 4 exit uses a 330 ms custom ease and removes the arrow after 360 ms. Source R7 is still visible at 300 ms and gone by the next 30 fps sample at 333 ms; the local replay puts it at the lower edge near 300 ms and clears it by about 360 ms. This is close at the sampled cadence, with a residual timing difference of roughly one frame.
- Touch no longer leaves Chrome's rectangular focus ring on the moving SVG arrow. Keyboard focus still gets a visible path highlight.
- Combo callouts now rise faster and add a brief blue/cyan burst behind the text. This follows the first visible Combo 2 cue in the source near 35.67 s; the starburst is an approximation.

## Source and local replay

The browser replay used Headless Chrome 158.0.8127.91 at 290×640 CSS px, DPR 1, with service-worker bypass, cache disabled, and actual CDP `touchStart`/`touchEnd` events. It replayed the five source-observed Level 4 exits in order:

| Source time | Arrow | Local touch point | Progress after tap |
|---:|---|---:|---:|
| 32.90 s | R7 | (264.635, 419.076) | 4% |
| 35.50 s | O7 | (34.595, 436.116) | 9% |
| 36.00 s | B7 | (43.115, 376.476) | 13% |
| 36.73 s | R3 | (60.155, 325.356) | 17% |
| 37.50 s | O4 | (162.395, 384.996) | 22% |

The replay ended at 22%, with 18 arrows and `Combo 5`; the runtime and console error count was zero. Source event offsets and local capture timestamps are in [touch-animation-trace.json](touch-animation-trace.json). PNG capture completion takes about 45–70 ms here, so compare the recorded elapsed time with the video PTS rather than the requested sample label. This was touch emulation, not a physical Android handset.

The local captures show R7 still in flight near the bottom edge at about 300 ms and clear shortly after; O7 also passes over the tool row before leaving. The source shows R7 leave between 300 and 333 ms, O7 remain visible around 300 ms, and Combo 2 by about 200 ms after O7. The local captures are within roughly one sampled video frame for the exit completion; the exact easing and arrow path pixels still differ.

## Static frame comparison and fidelity decision

The new 22% / Combo 5 capture was compared with source frame 37.967 s (PTS 583168), without scaling or registration. It has RGB MAE 9.38, with 89.6% of pixels within 16 max-channel levels. The colored board has 59.2% exact mask IoU and 95.8% 2 px tolerant F1. These measurements describe this single frame only; the tolerant mask allows nearby pixels to count as a hit and the full-screen threshold is not a fidelity percentage. The route layout, arrowheads, artwork details, home/settings screens, later campaign, and original audio remain short of a verified 80–90% whole-game match. Keep the title marked **Not passed**.

## Audio limit

The available video audio is a mixed track, not isolated game assets. No original music, voice, or effects recording was recovered. The build still uses its Web Audio approximations and device English TTS for the reported “Excellent” cue; this pass did not acoustically match them. The source/local audio gap remains open.

## Integrity

Local PNG hashes are in [SHA256SUMS](SHA256SUMS). The source frame manifest contains hashes and timestamps so the frames can be re-extracted from the recording; it does not include source images.
