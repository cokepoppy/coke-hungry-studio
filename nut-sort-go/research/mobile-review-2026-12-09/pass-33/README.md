# Pass 33 — Android Play store baseline and Level 11 opening capture

Date: 2026-12-09  
Branch: `codex/nut-sort-go`  
Status: evidence pass; **not release-ready**

## Android source

Official Google Play listing: <https://play.google.com/store/apps/details?id=com.nebula.nutsort>. The listing exposes five unique screenshots (15 image slots repeat the same five assets). Its available store description confirms sorting colored nuts and room restoration but does not describe exact puzzle rules, level layouts, the lock/cardboard variant, or audio. The listing page reports its Android update date as 2025-11-25. These are official publisher listing assets, but this older listing does not establish that its build matches a current Android install.

The five source files were fetched from the official Play image CDN for local visual inspection. The image files remain local and are not checked into Git. The direct source URLs and content hashes below make the reference set auditable.

| ID | Source content | Image dimensions | SHA-256 |
| --- | --- | --- | --- |
| Play 01 | Logo splash | 506×900 | `846a321598aa3e2508e3d06396ef6b057e9e96f71b53200e970e759c06771367` |
| Play 02 | Level 11 gameplay, airborne pink nut | 506×900 | `3a6c987925de35c9736e54489b90f84926b7bee4ad15b9977c85f1153d2685ee` |
| Play 03 | Level 8 clear celebration | 506×900 | `082015d799516875286c06894dc0a8dc8a053b87da0defb248b76b97d94d4dc8` |
| Play 04 | Level 10 gameplay with a stack-clear effect | 506×900 | `1ca07a8aac9a4c7789f4d51c5ec1c0a5aa5966e55fa3fb5ae3e21286bc709a7c` |
| Play 05 | Result/reward screen | 506×900 | `656e04eabea210253324c9c79ab368afddbe27e17d35406872984ff38a4ea679` |

CDN source URLs, in the same order:

1. <https://play-lh.googleusercontent.com/WESbfE3-Hb8h_yZiRGu86OVKFZHPrAQ0JdH7_Lsxf544CnDlOWIOG3NKLaX9AgXqrJryVqQM1sTvlgi5o7JIQQ=w526-h296>
2. <https://play-lh.googleusercontent.com/d0M-eFezti9genl8uIqfMvmx3Qi7aWCGaDXIPrUFZ_XrtcJdBJ8Q81XSvn9XQI5Ar0M-EVQ7Ba_JC5ESb9TT_w=w526-h296>
3. <https://play-lh.googleusercontent.com/3Kykt0528jZCHA0ZIzSXfpAsL1EBRfDPjakUMMn0KyTqn0tSGJVm8Gfe4FvnMQ8soEx1Z77UU59SCzZWdAKTQ=w526-h296>
4. <https://play-lh.googleusercontent.com/QxKxKMNrblWTUbjI4BHkW4tFSB4A-UhstkqmGFlnKhASn3xbBgrPVnum8Ylanjkde8N76sDiNPLHIYf2q-nYDw=w526-h296>
5. <https://play-lh.googleusercontent.com/GJnSTjU7VSPyNvjYWkjrRpmVV6Te18kHUA_5WAhLmmwnbRUwUz2wuRNq5_KYGMKSMG1km0eMUBApTBMROqEj0jY=w526-h296>

## Capture

`capture-level11.mjs` opens the local game in a fresh Chrome profile, enables mobile touch emulation, opens Level 11, and captures only the initial board. The capture is at the exact source screenshot size (506×900 CSS pixels). Browser capture is not a physical Android phone test.

- Source-sized Level 11 screenshot: [`pass33-level11-506x900-opening-only.png`](pass33-level11-506x900-opening-only.png)
- Android-phone-ratio Level 11 screenshot: [`pass33-level11-392x854-opening-only.png`](pass33-level11-392x854-opening-only.png)
- Capture reports: [`506×900`](pass33-level11-506x900-opening-only.json), [`392×854`](pass33-level11-392x854-opening-only.json)
- Source-sized local screenshot SHA-256: `0af68574ed706786b77b305e6c391c8760bb64ddb4771f1350bf57fc13083526`
- Phone-ratio local screenshot SHA-256: `831c704a0a996fe1f75e44664801dd464ff8400da3f6732e9c228a293362fb76`
- The prior route harness counted two static daily-bonus decorations because they share the `.bolt` CSS class. This capture harness scopes board measurements and touches to `#boltField .bolt`; the reported eight board bolts are real gameplay pieces.
- The 392×854 run also reloaded under emulated offline conditions and exercised a touch tap from a purple stack to an empty bolt; the source stack count changed from 4→3 and the destination 0→1. This is Chrome touch emulation, not a physical Android handset.

## Reviewable visual gap ledger — Play 02 vs local Level 11

| Area | Official Play 02 | Local capture | Gap / next action |
| --- | --- | --- | --- |
| Main layout | 8 bolts in a broad 4×2 board; stack centers are about x=101,202,304,405 and y=440,630 | After Pass 33, local centers are x=101.2,202.4,303.6,404.8 and y=441.5,630.5 at 506×900; phone-ratio capture scales the same layout | Pass 33 calibrates board placement and removes the unsupported bottom tray from screenshot-backed levels 8+. Layout now aligns closely; hardware silhouette and exact nut stacks remain visibly different. |
| Nuts and hardware | Rounded, glossy 3D nuts with bright bevels, ribbed silver shafts, wide metallic bases | Pass 33 applies an antialiased rounded silhouette, layered gradients and bevel shading; hardware is larger | Closer in shape, but source material, highlights and shaft/base geometry still differ. This remains the largest visual mismatch. |
| Backdrop | Dark navy fine texture; Level 10 screenshot also shows edge glow and animated stars | Pass 33 adds a subtle repeat texture; Level 10 effects remain separate | Pattern scale and star/effect timing still need a time-matched Level 10 capture. |
| HUD | Large circular blue reset/settings buttons; source progress token and title | Pass 33 scales the controls, title and token at source proportions | Icon artwork, token offset, bevels, and source clear states still need visual refinement. |
| Bottom tools | No undo/hint/add-bolt controls visible in Play 02 or Play 04 | Hidden on screenshot-backed levels 8+ after Pass 33; still available on earlier levels | This is the screenshot-matched presentation. Whether the source has these actions in other levels remains unverified. |
| Puzzle state | Screenshot is an animation moment with a pink nut in flight; static stacks appear source-specific | Seeded generated Level 11 board has a different stable arrangement | Do not infer the exact idle puzzle solely from this mid-move screenshot. Find a current Android recording or another idle screenshot before hardcoding a state. |

This single screen is still below the requested 80–90% whole-game target, despite the improved measured layout match and offline touch route. It is only a screenshot-backed visual gap record. Exact puzzle/animation state, clear timing, result transitions, the room loop, the special puzzle variant, audio, and physical Android behavior still need separate evidence and review. No deployment authorized by this evidence pass.

## Source gaps

- No first-party/current Android gameplay video with controls/audio was located in the searches recorded so far.
- The available YouTube walkthrough is a third-party iOS recording: <https://www.youtube.com/watch?v=IMDGCcRem4s> (published 2025-12-26). Its controls and build are not Android parity evidence.
- The publisher page does not supply downloadable source music or sound effects. Existing procedural audio remains an unverified approximation.
