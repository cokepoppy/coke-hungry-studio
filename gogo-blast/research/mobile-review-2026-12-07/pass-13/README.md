# GOGO! Blast — Pass 13

Date: 2026-12-08  
Branch: `codex/gogo-blast`  
Decision: **NOT PASSED; not ready to publish**

## Scope

Pass 13 adds the third source-observed Level 5 exit as an interactive route and erases its complete visible L-shaped path after the clear. This extends the directly playable slice from two to three moves; it does not complete Level 5 or establish the requested 80–90% fidelity.

## Source comparison

Reference: Empty Fellow's third-party [GOGO! Blast gameplay recording](https://www.youtube.com/watch?v=FstZjKyfxXM), video SHA-256 `04c7bf4294adb7f062194dfeed8e3479598693db728c9fc513946217bee719c7`. The video is 290×640 with a 15360 PTS time scale.

| Source time | PTS | Observed state | Frame SHA-256 |
|---:|---:|---|---|
| 78.200 s | 1201152 | Level 5 at 4%; green right-facing L route remains | `0767aaa403157541611126db5ba9fbf9a4ee019f43e8b24af39b7e21f078fe9c` |
| 78.300 s | 1202688 | Level 5 at 6%; green route is moving right | `b0c4dc6f1fd5dc7bf42cebf1fd07378db23bf6d15dd8d73129901d38eedbd48d` |
| 78.500 s | 1205760 | Level 5 at 6%; route has left the visible board | `480e3a24344ac8dc0515082b8a968d93d1a3ec6f2d14f9e2c0e5730835fc75e5` |

The route was manually transcribed in board-image coordinates as `[(238,105), (238,97), (250,97)]`, pointing right, with its source arrowhead at `[250,97]`. The local board uses a touch target over the whole route and clears it after the source-sequenced action. The detail sheet compares the route before and after the clear:

![Source and local green route comparison](source-local-green-route-detail.png)

## Mobile touch replay

Chrome 158 with Android user-agent and mobile touch emulation replayed the source-observed order `blue down → coral up → green right` at 290×640 and 390×844 CSS pixels. At both sizes progress reached 0%→2%→4%→6%; each tap hit the expected route or arrow target, no result card appeared, and no runtime errors were recorded. This is browser emulation, not a physical Android Chrome test. The service worker was bypassed for these replays; the v36 offline shell has not been rechecked.

- [290×640 trace](level-five-touch-replay-290x640.json)
- [390×844 trace](level-five-touch-replay-390x844.json)
- [Replay script](level-five-source-replay.mjs)

## Remaining gaps

- Only 3 source-traced routes are interactive. The other visible routes and their blocker graph are still static; 50 arrows is an inference from 2% progress per clear, not an exposed count.
- The screenshot contact sheet verifies only one route's appearance and disappearance. No full-board pixel score is claimed for the panned/zoomed 78 s source frames.
- The source recording is third-party and its audio is a mixed track. Original music, voice, and isolated effects could not be recovered or compared.
- Home, settings, campaign selection, later progression, and physical-device touch remain unverified.
- This game is not publish-ready and has not been deployed to the VPS.
