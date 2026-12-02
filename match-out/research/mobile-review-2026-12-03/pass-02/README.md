# Match Out! targeted startup recheck — 2026-12-03

## Reference scope

The recheck uses the existing frame ledger for the third-party [IOSTouchplayHD gameplay recording](https://www.youtube.com/watch?v=LTIpQTqAdgE): 3–6s title splash, 6.98s Level 1, 11.99s tutorial reminder and 13.99s post-tutorial board. The prior Level 1 loop and 28.09s clear effect are recorded in [`../REFERENCE_NOTES.md`](../../REFERENCE_NOTES.md) with decoded frame times and PNG hashes. This pass did not extract fresh source frames: the old review copy was absent; a new 294×640 format-134 download was started but stopped after it stayed near 160 KiB/s with about three minutes remaining. No local screenshot here is presented as a source-frame match.

The official [Google Play listing](https://play.google.com/store/apps/details?id=com.hungrystudio.matchout.match3d) was rechecked on 2026-12-03. It still describes matching three identical 3D objects, clearing the field, completing timed objectives, and using boosters; its displayed update date is 2025-10-25. The existing App Store and Hungry Studio source links are listed in the reference notes. The gameplay video is third-party, not a developer upload.

## Mobile touch regression

- Browser: Headless Chrome 158.0.8127.91, 390×844 CSS px, DPR 2, CDP touch input. Fresh local storage.
- At initial load, the `MATCH OUT!` title splash was visible, the game screen was hidden, and the `Tap to start` prompt was present.
- Touching the splash started Level 1 with a 05:00 timer, three 3-count goals, nine available items, and the observed “Collect 3 identical items to eliminate.” coach. The page did not overflow the viewport.
- Touching object IDs 0, 1, and 2 completed the strawberry triple: Strawberry goal `3 → 0`, collection bar returned empty, six objects remained, and the coach changed to “Collect every goal item before time runs out.”
- The installed service worker was `match-out/sw.js` with cache `match-out-v10`.
- This is a targeted startup/first-triple regression, not a replay of all of Level 1. It verifies the 2026-12-02 splash change and its transition into the previously tested interaction path.

The three Chrome-local screenshots are `match-out-splash-390x844.png`, `match-out-level1-start-390x844.png`, and `match-out-after-triple-390x844.png`. Their SHA-256 hashes and machine-readable touch assertions are in [`mobile-touch-replay.json`](mobile-touch-replay.json).

## Result and limits

No additional code change was supported by this recheck, so only evidence and the source-review scope are committed. No fresh sound recording or acoustic comparison was made. Earlier audio analysis found peaks in a mixed video soundtrack but could not attribute them to individual effects or separate original stems. The detailed 3D objects remain SVG/emoji approximations, most later level layouts are representative, and score/star thresholds are not source-verified. Match Out remains **not passed** at the 80–90% target.
