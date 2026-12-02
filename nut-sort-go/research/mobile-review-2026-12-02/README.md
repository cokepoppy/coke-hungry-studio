# Mobile room restoration review — 2026-12-02

## Setup and source

- Local build served at `http://127.0.0.1:8775/` in headless Chrome with a 390×844 CSS viewport and touch emulation.
- The reference is the third-party [Nut Sort GO gameplay capture](https://www.youtube.com/watch?v=IMDGCcRem4s). Source frame `frame-00024-req-024.000000-pts-717000.png` is 294×640 and shows the grey room, 0% sign, wallet 12, and Hold to Build. Source frame `frame-00027-req-027.000000-pts-807000.png` shows the furnished room, wallet 0, and PLAY / LEVEL 3.
- The source timeline was checked at 24.0, 24.5, 25.0, 25.5, 26.0, 26.5, and 27.0 seconds. It stays at 0% through 25.0s, reaches about 43% with wallet 8 at 25.5s, about 93% with wallet 4 at 26.0s, and completes at 26.5s. At 27.0s the restored room remains with PLAY / LEVEL 3.

## Captures

- `build-prompt-390x844.png`: beginning state, wallet 12 and 0% sign.
- `build-progress-49-390x844.png`: mid restoration, captured at 49% due to screenshot command latency; wallet is 8 and the room art crossfades between damaged and furnished states.
- `build-progress-94-390x844.png`: late restoration, captured at 94%; wallet is 4 and the colored nut pieces fall across the room.
- `restored-room-held-390x844.png`: 100% while the finger is still down. The build control remains present until release.
- `restored-room-390x844.png`: after touch release, wallet 0, room stage 3, home screen visible, game screen hidden, and PLAY / LEVEL 3 visible. No click-through into Level 3 occurred.

## Touch replay

`Input.dispatchTouchEvent` was used for an actual touch start and touch end on the build control. Holding through completion spent the 12 screws and reached the restored room. Releasing after 600 ms reset the progress to 0%, preserved all 12 screws, retained the room prompt, and did not open the puzzle board.

The final room `<img>` is 1312×1199. At 390×844 its CSS box is approximately x=-5, y=236, w=400, h=370; the room silhouette is clipped to visible bounds of about x=13–377 and y=245–600. The source silhouette at the same scale is about x=13–376 and y=248–595.

The room art is a generated approximation. Bolt/nut rendering, the missing intermediate room states, later original levels, and isolated source music/effects remain gaps. The game has not passed the 80%–90% fidelity target.

## Hardware detail and touch replay — 2026-12-02

### Sources checked

- The [official Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.nutsort) identifies Nebula Studio, describes dragging and dropping colored nuts, and says puzzle rewards are screws for room decoration. Its listed last update is 2025-11-25. The listing exposes 15 screenshots.
- The [official HURELAX site](https://www.hurelax.com/) lists Nut Sort GO. The [Apple App Store listing](https://apps.apple.com/us/app/nut-sort-go/id6754952717) repeats the sorting and room-decoration loop; its game description is seller-provided.
- The available [YouTube gameplay capture](https://www.youtube.com/watch?v=IMDGCcRem4s) is a third-party upload, not official channel footage. The source has already been sampled frame by frame in [REFERENCE_NOTES.md](../REFERENCE_NOTES.md): 4s/7s tutorial frames, Level 1-2 at 11–20s, and room restoration at 24–27s. That file records the original PNG hashes and the mixed-audio hashes. Source footage and its PNG frames are not stored in Git.

### Mobile touch validation

The page ran in Chrome with a 390×844 CSS viewport, DPR 2, and one emulated touch point. Touch events were sent through Chrome DevTools Protocol `Input.dispatchTouchEvent`; this exercises browser touch input rather than firing DOM click handlers directly.

- Touching PLAY opened Level 1-1 with two bolts and two red nuts on each. The viewport remained 390×844 after navigation.
- Touching the first bolt changed the instruction from “Tap to select a nut” to “Tap to move the nut” and selected bolt 0.
- Touching bolt 1 changed the stack sizes from 2/2 to 1/3.
- On a clean replay, dragging from bolt 0 to bolt 1 also produced 1/3. The floating nut ghost was removed after release.

### Frame comparison and remaining gap

The source tutorial frames are 294×640 (the proxy capture), while local evidence is 780×1688 pixels for a 390×844 CSS viewport. Both use the same portrait aspect ratio to within rounding. Source frame 4 (SHA-256 `cc5909aa68d71e0f69d228d9d1d44d61d66522277b0a5118584111025c1956bc`) and the local initial-board capture show the same basic two-bolt/two-red-nut tutorial state. Source frame 7 (SHA-256 `291a69676f39343fc0061d3d800b17bb5e93a151cc762b4582abec8194ce0500`) and the local selected-state capture show the next instruction. Since the extracted source PNGs are not included in this repository, this is a timestamped visual-feature comparison, not an image-by-image pixel-difference measurement.

The prior CSS used a softened, low-detail outline for nuts and broad horizontal shaft bands. This pass gives the nuts six-sided silhouettes, deeper dark centers, layered bevel highlights, and adds a diagonal highlight to the threaded metal shaft and a specular bolt tip. The updated shapes are still CSS gradients and do not reproduce the source's modeled 3D material, contact shadows, reflections, or exact nut proportions. The surrounding tutorial geometry, font, and board spacing also remain approximate.

| Local capture | State | SHA-256 |
|---|---|---|
| `touch-before-390x844.png` | Before hardware change; initial tutorial | `3b197b95428df526b0c372ff51fa691814a1ffaff57685e4ac4344f18030e590` |
| `hardware-detail-after-390x844.png` | After hardware change; same initial tutorial | `82503a1e35a08a3cfc0ab8654d5151f2b5f248677a55849c9734f1d14aacd877` |
| `touch-final-selected-390x844.png` | After hardware change; source bolt selected | `7110913c52b707706a18caaffb17b2a9b93039b4fa9cb3a9766fc20d28505aa9` |
| `touch-final-tap-move-390x844.png` | After hardware change; tap transfer (1/3) | `73c2e9fe3aba8f9a72b64e54d35bfc9f8507c7b48fbcc976b5c6ffabf2ed89c1` |
| `touch-final-drag-move-390x844.png` | After hardware change; drag transfer (1/3) | `c9bfdddcba7c2249cc344b2b76d77bcb7a86ed4e3b46b51ed5fc3e363ef72e53` |

The source YouTube audio remains one mixed AAC track. There are no isolated music/effect stems to compare against the synthesized local cues; the transients and track hashes remain documented in [REFERENCE_NOTES.md](../REFERENCE_NOTES.md). No exact sound match is claimed.

**Fidelity status: still below 80%–90%.** This pass improves the most visible hardware art and confirms tap/drag input, but the 3D hardware, complete original level and room catalogs, exact animations, and isolated original audio are not reproduced. No percentage pass is claimed.
