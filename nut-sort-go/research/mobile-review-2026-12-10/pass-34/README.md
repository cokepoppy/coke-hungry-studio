# Pass 34 — Level 7 source shape and Level 11 mobile review

Date: 2026-12-10 (Asia/Shanghai)
Branch: `codex/nut-sort-go`
Status: **not release-ready; do not deploy**

## Sources and confidence

- [Nebula Studio / HURELAX](https://www.hurelax.com/) lists Nut Sort GO! and describes it as a color-sorting puzzle, but the public page does not expose game rules, level layouts, or audio assets.
- [Official Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.nutsort) provides five distinct screenshots. The Level 11 gameplay and Level 10 effect captures are useful Android presentation references, but do not show an opening board or the in-level tool tray.
- [YouTube gameplay recording](https://www.youtube.com/watch?v=IMDGCcRem4s) is by IOSTouchplayHD and identifies itself as an iOS recording, so its interface is cross-platform evidence rather than a definitive Android reference.

The website, Play listing, and recording do not represent a single verified build. In particular, the recording shows bottom Undo / Hint / Add Bolt controls on Levels 7 and 11 while the Play Level 11 and Level 10 screenshots omit them. The web game continues to follow the Android Play screenshots for Level 8+ tool visibility; this platform/version mismatch remains open.

## Frame observations

| Recording time | Observed evidence | Confidence / limit |
| --- | --- | --- |
| 00:10–00:16 | Level 1-2 tutorial says a nut may only be placed on a nut of the same color; the move is a single top nut. | Clear rule sample; early tutorial only. |
| 01:30 | Level 7, score 0, 8 bolt positions in a 4×2 grid, 6 nut colors, and Undo / Hint / Add Bolt controls. Two spare bolts are grouped at the lower right. | Clear iOS frame. No lock/cap blocker is visible; the earlier “yellow lock” interpretation is withdrawn. |
| 01:35–01:41 | Level 7 progresses through moves, with the same 8-position board and visible tool tray. | The stack arrangement changes as play proceeds; it is not a static puzzle-layout reference. |
| 02:39 | Level 11 opening, score 0, 8 positions, six occupied stacks, two empty lower-right bolts, and visible tool tray. | Clear iOS frame. Exact stack colors differ from the Google Play Level 11 still, so no fixed idle state is inferred from that screenshot. |
| throughout | Auto-captions label the bed as `[음악]` but do not identify melody, instruments, or effects. | Not sufficient to recreate or verify the soundtrack. |

## Implementation and review

- Level 7 now reaches six colors at Level 7 and uses all eight board positions. The generator moves its two empty bolts to the lower-right positions when the generated board has exactly two empty bolts; the associated hint/solution indices are remapped with the board.
- Late-level nut material adds an oval top highlight and finer specular strip over the rounded gradient surface. This improves the existing CSS approximation; it is still visibly unlike the source's rendered 3D nuts.
- Service-worker cache advances to `nut-sort-go-v97`.
- Level 7 at 392×854 was completed by 12 touch-emulated moves: six uniform stacks, two empty bolts, score 24, no horizontal overflow, and no runtime errors. See [`pass34-level7-392x854-online.json`](pass34-level7-392x854-online.json) and its screenshot.
- Level 7 and Level 11 506×900 opening captures confirm the HUD/board remains within the source-sized viewport. See the JSON capture reports and PNGs in this folder.
- Level 11 at 392×854 reloaded with the service worker while offline and accepted one touch transfer (4→3 nuts at source, 0→1 at destination), with no horizontal overflow. This is desktop Chrome touch emulation, not a physical Android handset.

## Reviewable gap ledger

| Area | Current evidence / local result | Gap that remains |
| --- | --- | --- |
| Board frame | Level 11 board centers now match the official 506×900 screenshot at x≈101, 202, 304, 405; y≈442 and 631. | Pixel placement does not make the mixed stack state or animations identical. The source screenshot is a moving-nut frame; the YouTube opening uses another arrangement. |
| Level 7 progression | Color count, 8 bolts, lower-right empty positions, and tool tray now match the sampled iOS opening silhouette. | Generated stack arrangement and exact tool behavior/reward are not yet compared against a source-backed move-by-move route. |
| Nut art | Rounded CSS mask, gradients, metallic bolt sprite, and added top highlight. | Still a stylized approximation of the source's rounded, glossy 3D nuts. |
| Level 8+ tools | Hidden based on the official Android Play screenshots. | Conflicts with the iOS video, which keeps them visible. Need a current Android gameplay capture to resolve. |
| Gameplay catalog | Standard same-color/empty-bolt rule, tap/drag, undo, hint, booster, generated later levels, and the observed Level 7 route work. | No verified full level catalog, special modes, room catalog, or Android progression/economy specification. |
| Music / effects | Procedural Web Audio cues work and have toggles. | Source audio is mixed into a third-party video; no isolated soundtrack/effect files were found. Music and sound effects are not 80–90% verified. |
| Device behavior | Chrome mobile emulation, touch taps, offline service-worker reload, viewport fit. | No physical Android Chrome/device check. |

**Decision:** Pass 34 fixes the concrete Level 7 color-count/slot-order gap and validates a complete mobile-emulated Level 7. It does not establish the requested whole-game 80–90% fidelity. Nut Sort is still not ready to publish to the VPS; Rotate Rings stays queued until that gate is met.
