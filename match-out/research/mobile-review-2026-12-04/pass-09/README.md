# Match Out! mobile fidelity review — pass 09

**Result: not passed at the requested 80–90% whole-game target.** This pass tightens the vertical envelope of the Level 2 object mound against the available source frame, then replays its opening and a Bunny triple using mobile touch input. The game still uses 2D vector drawings for source 3D objects.

## References and frame

- Official references: [App Store listing](https://apps.apple.com/us/app/match-out/id6503449621) and [Google Play listing and 15-image gallery](https://play.google.com/store/apps/details?id=com.hungrystudio.matchout.match3d). Both describe timed triple matching, objectives, boosters, and stylized 3D items; the Google Play page exposes 15 screenshots. The gallery remains a version reference and was not compared pixel-for-pixel in this pass.
- Gameplay reference: [IOSTouchplayHD Match Out gameplay at 00:26](https://www.youtube.com/watch?v=LTIpQTqAdgE&t=26s), a third-party recording. The retained 294×640 PNG is the frame requested at 26.000s and decoded by AVFoundation at **25.9853039412s**. SHA-256: `6c29c2e9bba430f4e3f96c2363fb2309ecd79e98ad6b114fc0f4b982f856f04c`. The decoded source PNG and hash are included here. The partial source video stream is not in this checkout, so its integer presentation timestamp and timescale were not preserved separately; this review does not invent a PTS value.
- The selected frame shows Level 2, `05:00`, Bunny `18`, seven empty collection slots, and the colorful object pile.

## Change and same-size comparison

- Level 2 vertical scatter changed from `1.42` to `0.9`, vertical row spacing from `1.0` to `0.95`, and the pile's CSS top offset from `4.2vh` to `4.5vh`. The change keeps the pile's height close to the source while matching its vertical anchor. It does not change the item drawings or the collision/availability rules.
- The 390×844 CSS-pixel Chrome capture was Lanczos-resized to 294×640. Comparison uses the full source frame with no crop, registration, or color correction. An HSV threshold mask (saturation >160, value >60, rows 200–549) gives a source pile envelope of `[5,232,288,529]` and local envelope `[0,233,294,527]` in XYXY coordinates. This simple color mask is a reproducible silhouette diagnostic, not object segmentation. The vertical bounds are now within 2 px; the local horizontal span remains about 6 px wider on each side.
- Full-frame RGB MAE changes from `38.3340` in Pass 08 to `37.9368/255`; board/collection MAE changes from `51.7230` to `51.1032/255`. Board pixels within max-channel Δ16 rise from `26.06%` to `26.44%`. These are pixel-error diagnostics, not a similarity percentage or proof of 80–90% fidelity. See [`comparison.json`](comparison.json), [`compare_frames.py`](compare_frames.py), the resized local frame, and the 3× amplified difference image.

## Mobile touch and offline replay

- Chrome 158.0.8127.108, mobile emulation at 390×844 CSS px / DPR 1. CDP `touchStart`/`touchEnd` opens Level 2 with 63 objects and Bunny `18`; an exposed Bunny tap changes the target to `17` and animates one object into the collection bar; two more exposed Bunny taps reach `15` and clear the tray. No overflow or uncaught exceptions were recorded. Coordinates, states, and image hashes are in [`pass09-level-2-replay.json`](pass09-level-2-replay.json).
- With network disabled and browser cache disabled, service worker `match-out-v23` opens Level 2 with all 63 objects and all five visible item families loaded. No image is broken and the viewport does not overflow. The offline screenshot SHA-256 is `c4451756f6b27066c34dea0e707aba92fa1ec04c7fbd3dba2a456f0f1e70c2b2`. Details are in [`pass09-offline-mobile-check.json`](pass09-offline-mobile-check.json).

## Audio and remaining gaps

The captured YouTube audio remains mixed; this pass does not attribute a sound to a confirmed gameplay event or compare isolated music/effect stems. The object geometry, materials, lighting, shadows, contact, and exact pile positions still differ materially from the source. The local field remains slightly wider, and the game still lacks evidence for the full campaign, exact scoring/star thresholds, and all booster/result flows. The official gallery was not pixel-compared, and physical Android Chrome was not tested. **Whole-game fidelity remains not passed.**

## Evidence files

- [`source-level-2-25.9853.png`](source-level-2-25.9853.png) — source frame PNG and SHA-256 above.
- [`pass09-level-2-opening-390x844.png`](pass09-level-2-opening-390x844.png), [`pass09-level-2-first-pick-mid-action-390x844.png`](pass09-level-2-first-pick-mid-action-390x844.png), [`pass09-level-2-first-pick-settled-390x844.png`](pass09-level-2-first-pick-settled-390x844.png), [`pass09-level-2-after-bunny-triple-390x844.png`](pass09-level-2-after-bunny-triple-390x844.png) — touch replay screenshots.
- [`pass09-offline-level-2-390x844.png`](pass09-offline-level-2-390x844.png) — offline launch screenshot.
- [`SHA256SUMS.txt`](SHA256SUMS.txt) — checksums for Pass 09 evidence, scripts, and comparison outputs. Verify from the repository root with `shasum -a 256 -c match-out/research/mobile-review-2026-12-04/pass-09/SHA256SUMS.txt`.
