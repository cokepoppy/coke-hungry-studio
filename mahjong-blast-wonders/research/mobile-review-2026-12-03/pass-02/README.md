# Mobile review — 2026-12-03, pass 02

## Setup

- Local game served at `http://127.0.0.1:4243/` and opened through Chrome DevTools Protocol on port 19251.
- Headless Chrome 158, 390×844 CSS viewport, DPR 2, mobile emulation and CDP touch input enabled. The browser user-agent identifies HeadlessChrome on macOS; this is not a physical Android handset run.
- Source timing came from the third-party [2025 gameplay capture](https://www.youtube.com/watch?v=81miCoAAznE). Its SHA-256 is recorded in [REFERENCE_NOTES.md](../../REFERENCE_NOTES.md); video frames remain outside this directory.

## Touch trace

Level 1 started with 14 tiles, Score 0, Matches 3, and the tutorial's Crown target. Seven free pairs were tapped with touch input. Local scores were `30, 60, 90, 120, 150, 180, 393`; the final clear removed all 14 tiles and displayed “Unbelievable!” with a Level 2 button. The final 183-point award follows the observed 2025 clip but is not established as a general rule.

Level 2 opened with 96 tiles, 24 initially free, Score 0, Matches 0, and board bounds x=63.5, y=173.7, w=263.0, h=487.6 CSS pixels. Touching the first free White Dragon pair changed score `0→30`, remaining tiles `96→94`, and Matches `0→2`.

The source's Level 2 opening has Matches 2 at 39s, then 3 by 40s, and Score 30 / Matches 3 at 40.5s. This local mismatch is confirmed; its meaning cannot be derived from the short clip, so the game counter was left unchanged. The source's board also has visibly raised, irregular 3D layers while the local board uses regular rows with shallow CSS edges.

## Screenshots

- [Home](home-390x844.png)
- [Level 1 tutorial](level-1-tutorial-390x844.png)
- [Level 1 first match](level-1-first-match-390x844.png)
- [Level 1 result](level-1-result-390x844.png)
- [Level 2 start](level-2-start-390x844.png)
- [Level 2 first match](level-2-first-match-390x844.png)
- SHA-256: [SHA256SUMS](SHA256SUMS)

The tutorial shots show close agreement in the Crown → Red Dragon → outer crest sequence, tutorial wording, 30-point pair scoring, and observed 393-point perfect-clear result. They are not a full-surface pixel match: original 3D tile faces/depth, home art, scene treatment, and the sound mix remain materially different or unverified.

## Audio comparison

The only available game recording is the mixed YouTube AAC track (44.1 kHz stereo) described in the source notes. Match-aligned transients can be seen/heard in the mix, but a separate clean melody or effects track is unavailable. The web build generates a quiet sine-note loop and synthesized tap/match/victory cues; those timbres and melody are not source-verified. No audio-fidelity pass is claimed.

## Decision

**Not passed** for the requested 80–90% overall fidelity threshold. Level 1 has a repeatable, closely calibrated gameplay slice. Level 2 HUD values and 3D board appearance, official current screens, later layouts, and original audio are still open gaps.
