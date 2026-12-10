# Pass 35 — late-level review and NEXT progression

Date: 2026-12-10 (Asia/Shanghai)
Branch: `codex/nut-sort-go`
Status: **not release-ready; do not deploy**

## Sources reviewed

- [Nebula Studio / HURELAX](https://www.hurelax.com/) lists the title but does not publish the full level catalog, a rules document, or audio stems.
- [Official Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.nutsort) includes Android screenshots. The Level 11 image has the same eight-bolt, four-by-two board silhouette; it captures a moving nut and is not treated as a fixed level seed.
- [YouTube gameplay recording](https://www.youtube.com/watch?v=IMDGCcRem4s) is a third-party IOSTouchplayHD iOS recording. Its late-level screens are useful cross-platform evidence, not a definitive Android build capture.

## Frame observations

| Video time | Observation | Limit |
| --- | --- | --- |
| 04:05–04:10 | Level 16 uses eight bolt positions in a 4×2 grid and six nut colors; the completion feedback reads `EXCELLENT`. | The sampled board is in play, not a level-opening seed. |
| 04:46 | Level 17 is visible with score 4, the same eight-position layout, and the Undo / Hint / Add Bolt controls. | iOS tool visibility; Android gallery screenshots omit the tray in their sampled late screens. |
| 07:37 | A completed-level screen immediately before the later Level 24 capture shows a blue reward screen with an x24 nut reward, Home, and NEXT controls. | The result screen itself does not display the level number or explain every reward rule. |
| 07:50 | Level 24 shows score 8, six colors, eight positions in a 4×2 grid, and the three bottom tools. A loose purple nut is mid-move; it is not an extra bolt position. | Mid-action frame; the unobserved remainder of the board is not reconstructed from this frame. |

The source Level 3 result at about 43.5s and Level 4 opening at 46.3s (documented in earlier passes) also show the next puzzle following the result screen without an intervening room-build screen.

## Change

The result-screen NEXT button now awards the pending reward and immediately starts the next level. The Home button continues to return to the room page, where the player may build before resuming. This follows the observed Level 3 → Level 4 and late-level progression. The explicit room route is retained as an optional Home action.

The capture route in this folder exercises both result actions. It records the post-action viewport screenshot as well as the state evidence. I evaluated a generated 3D nut with CSS hue variants and the existing low-resolution nut crops on the Level 24 board. The generated nut's deep dark opening and hue-shifted colors diverged from the source; the cropped assets also looked clipped when enlarged. Both experiments were rejected, so the shipped CSS approximation remains. The current service-worker cache is v98.

## Mobile route evidence

Both runs used Chrome touch emulation, not a physical Android handset:

| Viewport | Route | Result |
| --- | --- | --- |
| 392×854 | Level 3's source-backed 10-move tap route, then NEXT | Level 3 clears with wallet 0 / x12; NEXT opens Level 4 directly; no overflow or runtime errors. See [`pass35-level3-392x854-online.json`](pass35-level3-392x854-online.json) and [`pass35-level3-392x854-online-result-next.png`](pass35-level3-392x854-online-result-next.png). |
| 506×900 | Same Level 3 route, then Home | Returns to the Level 4 room page with its build prompt; no overflow or runtime errors. See [`pass35-level3-506x900-online.json`](pass35-level3-506x900-online.json) and [`pass35-level3-506x900-online-result-home.png`](pass35-level3-506x900-online-result-home.png). |
| 392×854 | Level 24 generated-board opening | Confirms the local six-color, eight-bolt 4×2 layout seen in the later source frame. Its generated nut arrangement differs from the source mid-move frame; see [`pass35-level24-392x854-opening-only.json`](pass35-level24-392x854-opening-only.json) and [`pass35-level24-392x854-opening-only.png`](pass35-level24-392x854-opening-only.png). |

The screenshots and reports include SHA-256 hashes. The script is [`capture-level-flow.mjs`](capture-level-flow.mjs).

## Current gap ledger

| Area | Current evidence | Remaining gap |
| --- | --- | --- |
| Late-level board | Level 16/17/24 recording frames and Android Play Level 11 still show the same eight-position, six-color silhouette. | Later opening seeds and move-by-move routes are not captured; generated layouts remain approximate. |
| Result progression | NEXT now enters the next puzzle directly; Home opens the room page. Both routes are touch-emulated at two phone-sized viewports. | No physical Android Chrome check. The current local later-level result art and reward timing are not yet compared frame-by-frame to the x24 source result. |
| Board art | Android source and local Level 11 captures share the dark portrait layout, board positions, controls, and broad colors. | Source nuts remain rounded, glossy 3D renders; local nuts, metal hardware, and some highlight/glow treatments are visibly less faithful. |
| Level and room catalog | Six-color, eight-bolt progression is observed through Level 24. | Full board seeds, locked/special mechanics, room states, map routes, and progression/economy remain incomplete or inferred. |
| Music / effects | YouTube captions mark music, and local sound effects play. | The source track is mixed; source stems and identifiable cue transcriptions are unavailable, so similarity cannot be verified. |
| Android parity | Official Google Play frames support the board silhouette and no visible tools in selected late screenshots; iOS recording shows tools. | The available sources differ by platform/build. A current Android gameplay recording is still needed to resolve late-level tools and actions. |

**Decision:** This pass fixes a source-observed progression mismatch and verifies both result actions. It does not establish an 80%–90% whole-game similarity score. Nut Sort is still **not release-ready**, remains unpublished to the VPS, and Rotate Rings remains queued.
