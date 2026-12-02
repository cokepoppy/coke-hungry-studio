# Block Blast fidelity scorecard

Updated: 2026-12-02 · Branch: `codex/block-blast`

## Sources and scope

- First-party rules and modes: [Apple App Store listing](https://apps.apple.com/us/app/block-blast/id1617391485) and [Google Play listing](https://play.google.com/store/apps/details?id=com.block.juggle&hl=en_US). Apple showed version 7.6.7 on this review date; Google Play confirms the 8×8 board, row and column clears, combos, and current Classic/Adventure descriptions.
- First-party gameplay: [official Block Blast YouTube channel](https://www.youtube.com/@BlockBlastOfficial), clip “Challenging the highest score in 60s” (video `v1fSYaYFghE`). It is a timed challenge promo, so its banner and countdown are event UI and do not establish the ordinary Classic opening screen.
- Adventure details: [third-party Adventure walkthrough](https://www.youtube.com/watch?v=xVpOH2LS8yM), with exact timestamps and extracted-frame hashes in [the Adventure frame ledger](adventure-video-audit-2026-12-01/README.md). This is useful for observed board rules but is not first-party evidence.

## Current checks

| Dimension | Evidence | Status |
|---|---|---|
| Classic screen geometry | The official video is 1080×1920. In its board frame, the visible boundary is about x=55, y=495, w=970 px. Scaled to 384×683, that is about x=19.6, y=176.1, w=344.9. The local 384×683 frame measured x=20.55, y=178.55, w=342.91. At 390×844, the local outer frame is x=20.86, y=259.86, w=348.27; the width-scaled source target is x=19.86, w=350.28. | Outer width and horizontal placement align within about 2 CSS px; vertical composition depends on viewport ratio. Geometry only, not pixel similarity. |
| Classic UI pixels | The reference frame is from a challenge promo; its title, timer, and later gameplay state differ from the ordinary screen. No valid full-screen or per-region pixel comparison has been run with matching states. | Not verified |
| Core Classic rules | Store listings confirm drag placement on 8×8, row/column clears, combos, and high-score play. Mobile CDP touch replays cover one ordinary placement plus seeded one-line and two-line clears. The clear rewards now follow `10 × lines × streak`; exact source formula and piece generation remain unpublished. | Placement and clear paths verified locally; source scoring rules partly inferred |
| Score awards | The official clip visibly shows `+90` around 30.3 s and `+220` around 30.8 s. Classic now uses `10 × cleared lines × current clear streak` for the clear popup, which reproduces those magnitudes if they are one line at streak 9 and two lines at streak 11. Seeded 390×844 Chrome touch replays produced Combo 9 / `+90` / 91 total, and Combo 11 / `+220` / 222 total. The source line/streak pairings remain inferred. | Both local reward paths match sampled magnitudes; source formula remains unverified |
| Classic clear animation | A 30 fps sample covers 26.5–28.5 s. The source uses a line-tinted flash/beam, then shrinking/fading blocks and particles; visible change lasts roughly 0.2–0.3 s. Local clear duration is 250 ms and uses a beam, but no same-state frame diff/timing capture exists yet. | Partially aligned; not verified |
| Adventure intro, board and first move | Third-party frames at 5.98, 9.99 and 11.99 s show the tiled intro silhouette, an 8×8 Level 1 board, and the first 2×3 placement for +6. At 390×844, the local board frame is 261.3 px wide against a width-scaled source target of about 262 px; preview tile sizing and tray centers also align within a few pixels. A touch-emulated row-5/column-0 move produces the same 0→6 progress. | First screen/action aligned; tall-screen vertical composition and later gameplay are partial |
| Adventure gameplay | Third-party video shows an 8×8 Level 1 board, eight red seed blocks, a 128-point goal, and an opening hand. Current code models this and later levels, but Levels 3–4 seeds/objectives are partly inferred. | Partial; progression beyond observed footage unverified |
| Music and effects | Reviewed footage has mixed audio. The current Web Audio cues and ambient loop are synthesized; clean source stems are unavailable. | Not verified |

## Decision

**Overall: Not passed for 80–90% fidelity.** The measured Classic board bounds and Adventure first-screen geometry are close to their sampled references, and Classic placement/settings plus a seeded line-clear scoring event now pass CDP touch emulation. No full-screen same-state pixel diff exists. Ordinary Classic presentation, exact score formula, later Adventure progression, source-matched clear/win timing, clean source audio, and a physical-device check still lack enough evidence. Keep the acceptance status below the requested range until those gaps are closed or explicitly capped with the two-day limit. Local Adventure and Classic screenshots plus hashes are in [the 2026-12-02 mobile review folder](local-review-2026-12-02/manifest.json); source-frame hashes and timestamps are in [reference notes](REFERENCE_NOTES.md).
