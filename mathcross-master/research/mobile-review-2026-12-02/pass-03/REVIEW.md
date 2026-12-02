# MathCross Master mobile review — pass 03

Date: 2026-12-02  
Build: `codex/mathcross-master`  
Local service: `http://127.0.0.1:4234/mathcross-master/`  
Target: Chrome mobile emulation, 390×844 CSS px, DPR 2  
Status: Level 5 target path completed by touch replay; overall 80–90% fidelity is **not established**.

## Source anchors and comparison

- First-party sources are the [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.crossmath) and [HURELAX site](https://www.hurelax.com/). They describe crossing row/column arithmetic equations, all four operators, drag-to-place tiles, difficulty tiers, and untimed play.
- The visual Level 5 anchor is 00:88 in [“MathCross Master! (by Nebula Studio) IOS Gameplay Video (HD)”](https://www.youtube.com/watch?v=ytm2llCmpsk&t=88s), uploaded by IOSTouchplayHD. This is a **third-party** gameplay recording, not an official studio video. The recorded 294×640 frame hash in the source notes is `db24b22f199a220544908ac4eec53588034db089a08dd7e68f8b499c59f54197`.
- That source frame shows a larger, less symmetric connected board than the prior web build’s repeated 9×7 pattern. The Level 5 build now uses a 9×9 grid with a left branch, an offset join, and an extra crossing line (eight linked equations). Tile spacing shrinks for the seven-number tray so the bank stays visible at phone width.
- The source does not expose a clean level-data table. The new board’s values and exact topology are generated approximations guided by the recorded shape; they are not claimed as the original Level 5 puzzle. This is a geometry/structure comparison against the source description, not a pixel-difference match: the source frame is not stored here, and the source is 294×640 while the local Chrome capture uses a 390×844 CSS viewport.

## Touch replay

The reproducible CDP script is [`replay.mjs`](replay.mjs). It connected to an isolated Chrome profile on CDP port 19244, used the local server on 4234, kept the service worker enabled, and set a 390×844 CSS viewport at DPR 2. It seeded the saved progression at Level 5 to target the changed board; it did not replay Levels 1–4 in this pass.

- The stable puzzle key is `level:Easy:5`. The visible tray was `[1, 5, 8, 12, 13, 16, 21]`.
- A touch drag placed `13` in the top result. Six remaining blanks were filled by touching the blank and matching number tile. All eight equations completed.
- The displayed board and tile bank have one distinct numeric solution (duplicate physical 16 tiles count as the same value assignment): `t=13, u=5, v=12, x=16, f=21, p=8, r=1`.
- The win screen showed “Congratulations!”, Level 6, coins 10→35, and flower progress 0→49/60. No JavaScript runtime exceptions were recorded.
- With the normal service worker path enabled, the puzzle was ready about 100 ms after the New Game touch. The earlier ~25-second command duration was caused by uncleared CDP timeout handles in the replay script, not the puzzle generator; the script now clears those handles. The service worker cache advanced to `mathcross-master-v8`.

## Captures

The PNG files are Chrome screenshots at 780×1688 physical pixels, representing a 390×844 CSS viewport at DPR 2.

| Capture | Description | SHA-256 |
|---|---|---|
| [Home](home-390x844-dpr2.png) | Mobile home before starting the targeted run | `b3c475925946b1c32f50568304116e4bf6cb6fc75aedce10ceadb8fafe1224e9` |
| [Level 5](level-5-390x844-dpr2.png) | New 9×9 irregular board and seven-tile tray | `955224b1dbc47c75cb94be30c2d4498d077e3a9d6f698f12652124dae1f406b7` |
| [Level 5 win](level-5-win-390x844-dpr2.png) | Completion reward after touch replay | `452d59711f3023b23f54ccb73339f2b4b9544babde377004f835ab015b00431f` |

The machine-readable viewport, service-worker, solve, runtime, and capture data are in [`manifest.json`](manifest.json).

## Audio and fidelity limits

The third-party video’s AAC is uploader-mixed; it does not provide clean, separable music or effect stems. This pass did not compare individual notes or cues. The Web Audio melody and effects remain original approximations.

This pass improves one source-observed later-level structure and verifies its playability. Exact Level 5 source values, the original later-level bank/generation algorithm, source artwork, full collection/quest content, and game audio are still unverified or approximate. MathCross remains below the requested 80–90% fidelity target.
