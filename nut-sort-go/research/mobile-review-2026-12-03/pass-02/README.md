# Nut Sort GO second-pass source audit — 2026-12-03

## Sources rechecked

- [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.nutsort) currently describes drag/drop color sorting and collecting screws to decorate a room. It does not document exact layouts, move counts, booster costs, or later level rules.
- [Apple App Store listing](https://apps.apple.com/us/app/nut-sort-go/id6754952717) repeats the sorting, screw reward, and room-decoration loop. Its description is seller-provided product copy, not a rules manual.
- [HURELAX / Nebula Studio site](https://www.hurelax.com/) lists Nut Sort GO but provides no detailed gameplay manual.
- The available [YouTube gameplay capture](https://www.youtube.com/watch?v=IMDGCcRem4s) is by IOSTouchplayHD, not the developer. No official developer play-through was found in this review.

The store descriptions add no new concrete mechanic beyond the existing implementation and first-pass notes. Broad terms such as “endless” and “more creative and tricky” do not establish the source's level-generation algorithm.

## What this pass verified from the repository record

The checked-in frame ledger already records a 30 fps proxy extraction for tutorial frames at 4–8 seconds, Level 1-2 from 11–21 seconds, room restoration at 24–27 seconds, and a Level 3 board/clear window at 37–44 seconds. The source video's audio is a mixed AAC track; prior PCM/RMS analysis did not separate game effects from music or recording treatment.

Existing local evidence from 2026-12-02 includes Chrome mobile touch at 390×844 CSS px / DPR 2 for tutorial tap selection, tap transfer and drag transfer; the two tutorial boards and their 0→4→6→8→12 screw-count checkpoints; the Level 1-2 result; the 12-screw room restoration hold, including a canceled hold; and the sampled Level 3 board. The current pass read those captures and prior evidence records. **It did not rerun touch input, capture a new source frame, or compare acoustics.** It is not fresh device-level evidence.

## Decision

No new source-supported gameplay discrepancy was found that justifies a code change in this pass. Existing identified differences remain material: CSS hardware art approximates modeled 3D nuts and bolts; the late-level generator and room/catalog progression do not reproduce the source's original data; intermediate room states are not sourced; and original music/effects cannot be isolated from the available recording. No physical Android Chrome run was performed.

Nut Sort GO remains **not passed** at the requested 80–90% gate. No similarity percentage is claimed. The evidence and earlier modifications are documented in [`REFERENCE_NOTES.md`](../../REFERENCE_NOTES.md) and [the 2026-12-02 mobile review](../../mobile-review-2026-12-02/README.md).
