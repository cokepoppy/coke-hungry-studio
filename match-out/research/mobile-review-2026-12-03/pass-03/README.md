# Match Out tutorial color probe and touch replay — 2026-12-03

## Reference evidence and limits

- The [third-party IOSTouchplayHD recording](https://www.youtube.com/watch?v=LTIpQTqAdgE) was previously sampled at 30 fps. Its Level 1 tutorial frame decodes at 6.9806 s (294×640); the prior frame hash is recorded in [reference notes](../../REFERENCE_NOTES.md).
- The previous visual review recorded an empty-field sample as source RGB `(32,33,50)` and local RGB `(44,47,83)`. It did not preserve the source PNG or the exact sample coordinates. The source recording is not available in this checkout; a zero-byte temporary download and inaccessible/timed-out YouTube fetch did not provide a decodable frame.
- The [official Google Play listing](https://play.google.com/store/apps/details?id=com.hungrystudio.matchout.match3d) describes matching three identical 3D objects, timed objectives, and boosters. The visible gameplay source remains the third-party recording.

## Color correction

The tutorial dim layer changed from `rgba(12,16,48,.76)` to `rgba(19,21,34,.90)`. On the saved 390×844 CSS-pixel Chrome screenshot, the candidate blank-field point `(195,352)` measures RGB `(31,34,50)` using Pillow, versus the recorded source color `(32,33,50)`: absolute per-channel difference `[1,1,0]`.

The point was selected because it reproduces the previously reported local color in the archived 390×844 screenshot. Since the source coordinates and PNG were not retained, this is a measured local calibration against a recorded source-color value, not a fresh source/local pixel comparison. It does not imply an overall visual similarity percentage.

## Mobile touch replay

- Chrome 158.0.8127.91, 390×844 CSS px, DPR 1, headless mobile emulation, CDP `Input.dispatchTouchEvent` start/end events. This is not a physical Android handset.
- Fresh Level 1 state showed the title splash, then touch-started a 05:00 Level 1 with Strawberry/Avocado/Robot goals at 3 each and the observed first tutorial prompt.
- Touching objects `0,1,2` cleared the Strawberry goal from `3→0`, emptied the seven-slot collection bar, left six objects, and advanced the coach to the timed-objective reminder. No viewport overflow or uncaught runtime exception.
- CSS/index/service-worker versions advanced to `v11`/`match-out-v11`. A separate controlled offline reload verified that `index.html` and `styles.css?v=11` were cached, then started Level 1 and cleared the first Strawberry triple while Chrome network emulation was offline. The service worker controlled that page; no runtime exception was recorded. The offline trace is `offline-v11-check.json`.

The saved screenshots, replay traces, scripts, and SHA-256 sums are in this directory. [`review.mjs`](review.mjs) reproduces the online mobile touch sequence; [`offline-v11-check.mjs`](offline-v11-check.mjs) verifies the installed shell and first-triple interaction with Chrome network emulation offline.

**Decision: not passed at 80–90% fidelity.** The source frame image is unavailable, the single sampled color cannot evaluate the rest of the screen, the 3D items remain original SVG/emoji approximations, later layouts are representative, and original music/effect stems remain unresolved.
