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
