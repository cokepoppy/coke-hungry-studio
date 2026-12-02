# Splash Buster mobile comparison — pass 03

Review date: 2026-12-02. Local capture: Chrome 159 headless with a 390×844 CSS-pixel portrait viewport, DPR 2; screenshots were downsampled to 390×844 JPEG at quality 90. The recreated game was replayed with Chrome DevTools Protocol touch events.

## Source frame comparison

Reference: [third-party first-level gameplay recording](https://www.youtube.com/watch?v=PgVV58heLI4). The clear sequence in `research/source-frame-manifests/clear.json` is a decoded 288×640, 30 fps source stream. The original video is not committed to the project.

| Source time | PTS | Source frame SHA-256 | Visible state |
|---:|---:|---|---|
| 16.0 s | 245760 | `6d29c12c62a5d33ee3f8301dbd37f8ae78f4d34ad2287758247c38ada4bd033f` | Park field clears to a sparse platform scene; HUD and cannon remain visible. |
| 16.5 s | 253440 | `d9531030896db3cef1684e91ca735640942104df6ef35b1180339efda56cde2f` | Screen dims and the first large logo letters begin appearing. |
| 17.6 s | 270336 | `7796f44367048daab2543da89540401af1eb91a73a43e30365b464e23a279474` | Full two-line logo, cannon mark, carousel, confetti/fireworks, garden ring, fence, path, and lamps are visible. |
| 18.8 s | 288768 | `93778d4e6afc09524791f98f67b5d03600f20bc9de5b7687e0bbdb5cce805e26` | The celebration composition holds. |
| 19.6 s | 301056 | `6bcaffdbdd52b827ac6d56f9931dc610071d4ad004aebad5c8b49fbcb78c2864` | The celebration overlay has faded out and the empty play area returns. |

At 17.6 s the source frame places the logo in the upper quarter and a carousel over a landscaped circular garden in the lower half. Pass 02 instead had a separate starfield and a plain trapezoid. Pass 03 dims the same generated park background used by play, hides the cleared canvas (which otherwise left the cannon and debris visible), and stages a carousel, small cannon logo, bunting, round garden pad, picket fence, lamps, bushes, and tiled path. The source frame remains the comparison anchor; no source frame PNG is bundled here.

Local captures: [start](web-390x844-start.jpg), [after first shot settles](web-390x844-first-settled.jpg), [clear reveal](web-390x844-clear-reveal.jpg), [navigation state after reveal](web-390x844-clear-details.jpg).

The reveal screenshot was captured about 0.85 seconds after the local clear dialog appears, for comparison with the fully formed source scene near 17.6 seconds. In the later local screenshot, three stars and a small Next Stage control appear. The source clip does not establish whether progression is automatic or waits for a tap, so the web build keeps a delayed control to preserve navigation. Star clear ratings are described by the first-party App Store listing; the exact thresholds and the coin reward remain unverified.

## Mobile touch replay

Fresh local storage; 390×844 CSS pixels; touch emulation enabled.

1. Start state: 20 balls, 8 target bodies, tutorial cue visible.
2. Drag `(200,460) → (200,398)` and release: ball count `20→19`; support cascade leaves 3 targets, matching the source recording's first-shot/three-target remainder.
3. Tap `(200,462)`: ball count `19→18`; target count `3→0`; the clear reveal opens.
4. At the clear reveal, the playfield canvas is hidden while the dimmed park remains. The later navigation screenshot shows the delayed Next Stage control.

## Remaining gaps

- The carousel and park still use generated/hand-authored approximations; the source is true 3D geometry, detailed horses, authored lighting, and animated fireworks/confetti.
- The local initial tower, target materials, typography, HUD proportions, physics, and later stages have not been brought to the same source-frame accuracy in this pass.
- The original YouTube audio download decoded to all-zero PCM in the prior audit. No verified original music or isolated effect stems were available; this change does not claim audio fidelity.
- The Google Play play screenshot is only 166×296 locally, and there is no verified original app capture on a physical phone.

**Status: not passed at 80–90%.** This is a focused victory-scene and mobile clear-flow improvement, not an overall pixel-match claim.
