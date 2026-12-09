# Nut Sort GO! — Pass 32: current store surfaces

## Source set

The official [Apple App Store listing](https://apps.apple.com/us/app/nut-sort-go/id6754952717) reports version **1.1.2**, updated 2026-10-29, and exposes five iPhone screenshots at 1320×2868. The exact asset URLs and SHA-256 digests are recorded in [`../store-1.1.2/manifest.json`](../store-1.1.2/manifest.json); those Apple-hosted images are intentionally not copied into the code commit. The official [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.nutsort) still reports an update date of 2025-11-25. The playable recording available for frame study is a third-party [IOSTouchplayHD YouTube capture](https://www.youtube.com/watch?v=IMDGCcRem4s), published 2025-12-26 and identified as iOS gameplay. That leaves an unresolved platform/build gap: Apple 1.1.2 map, daily-reward and obstacle-puzzle screens are screenshot evidence, but their presence and rules in the Android build targeted by mobile Chrome are not verified.

## Screenshot-backed gap ledger

| Store still | Observed content | Local status after Pass 32 | Remaining gap |
|---|---|---|---|
| 1 | Five tall mixed-color stacks, metal bolts, teal nut flight | Early sorting boards and source-derived bolt hardware already exist | Store board and 3D nut materials are not reproduced; no matching gameplay recording for this exact deal |
| 2 | Three-color clear burst, sorted stacks, orange lower banner | Early clear animation has source-video checkpoints | Different source version/art; same-frame comparison against this promo composition is not meaningful |
| 3 | Scroll/cardboard obstacles, locked bolts, keys and themed mixed pieces | **Not implemented** as a playable puzzle variant | Obstacle rules, key behavior, authored board catalog, and exact art remain unknown |
| 4 | Wood-backed Daily Bonus page, 3×3 reward grid, central infinity heart | Added an accessible daily page with eight visible reward slots, day tracking, and one-per-local-day claim | Icon geometry/materials are approximations; exact reward schedule/quantities are not in the still |
| 5 | Vertical island route with themed floating worlds and decorated destinations | Added seven themed, progression-gated islands, a current-level marker, and a Play route | Island models, route layout, campaign length, map navigation and decoration detail are simplified or inferred |

## Implemented behavior and check

- The room hub exposes World Map and Daily Bonus shortcuts. The currently available level is highlighted; tapping its island or the footer Play button opens the existing level. Locked future nodes cannot start a level.
- Daily reward state is stored with existing local progress. A claim is limited to once per local calendar day, advances an eight-slot streak on consecutive days, resets the streak after a missed day, adds **8 screws**, and disables the claim button for that date. The screenshot shows gift art but no amounts or reset policy; this schedule and payout are implementation assumptions, not source-verified rules.
- Browser interaction check at 392×854: opened Daily Bonus, claimed once (wallet 0→8), confirmed the same-day button became disabled, reloaded and confirmed the claim persisted, returned to the room, opened World Map, and used Play to reach the existing tutorial board. This was a browser smoke check, not a physical Android Chrome run or a controlled same-frame comparison.
- `node --check game.js` and `git diff --check` pass. The service-worker cache advances to v94.

## Release decision

**Still below the requested 80–90% whole-game target; do not deploy.** Pass 32 closes two Apple-store screenshot gaps but does not close the special locked-obstacle mode, full level/room catalogs, source-like 3D assets, matched latest-version gameplay frames, physical Android Chrome behavior, or original audio. The iOS/Android build difference also prevents treating those Apple-only screens as verified Android behavior. The video remains a mixed stereo recording and no isolated original music/effect stems were found. Do not claim a fidelity percentage from this pass.
