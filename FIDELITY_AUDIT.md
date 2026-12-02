# Fidelity retrofit audit

Updated: 2026-12-03
Scope: the 15 games in this repository. Solitaire Master is the existing reference project and is excluded.

This cross-game roll-up is tracked on `codex/zoodoku`; each game implementation remains on its own branch.

## Audit rule

None of the 15 games is currently verified at the requested 80–90% similarity. A playable loop, a polished single screen, or a short promotional clip is not sufficient evidence. The current entries below are triage notes from the existing project READMEs and research files; each game still needs a same-size visual comparison and a tested gameplay sequence before it can pass.

To close a game, record reference URLs and exact video timestamps, compare matching screens at a 390×844 viewport, verify the main touch actions and one complete win/loss or level loop, and compare available sound cues by timing and character. Keep unknown rules and unavailable source audio explicit. Timebox each game to two days. Do not report a percentage until the comparison evidence exists.

## Current gap ledger

| Game | Existing reference coverage | Main unresolved fidelity gaps | Status |
|---|---|---|---|
| [Block Blast](block-blast/) | Official site/store and 60-second challenge clip; third-party Adventure walkthrough sampled at 2 seconds, plus a 30 fps Level 1 clear window | The initial screen and observed lower-left 2×3 move were rechecked at a 390×844 Chrome mobile viewport. Full clear sequence and progress rules, later levels, daily flow, physical Android Chrome, and clean music/effects remain open. | Not passed |
| [Block Blast Lite](block-blast-lite/) | Official Google Play listing and screenshots; official Block Blast challenge clip for shared gameplay only | At 390×844, one 5-cell placement and the Beta photo picker work. Store screenshots could not be opened for direct visual comparison; Lite-specific video, full clear/game-over loop, exact audio, and physical Android check remain open. | Not passed |
| [Block Journey](block-journey/) | Official listing and Classic footage | Journey rules, level map, board seeds, illustrations, progression, and music are inferred or missing. | Not passed |
| [Double Tile](double-tile/) | Store listing and tutorial/gameplay footage | Original level layouts and special-tile rules are not available; current boards are representative. | Not passed |
| [GOGO! Blast](gogo-blast/) | Store listing and third-party gameplay video | Exact puzzle layouts and progression are unknown; current levels rotate a small set of representative patterns. | Not passed |
| [Mahjong Blast — Wonders Solitaire](mahjong-blast-wonders/) | Current listing and third-party gameplay capture | Original tile/scene art and level data are absent; mixed source audio cannot identify the original soundtrack. | Not passed |
| [Match Out!](match-out/) | Store references and gameplay footage | Emoji-style objects and authored levels approximate the original 3D assets and layouts. | Not passed |
| [MathCross Master!](mathcross-master/) | Store sources and a short observed puzzle | First level is grounded in footage; later generation, variant flow, exact visual states, and source audio need comparison. | Not passed |
| [Nut Sort GO!](nut-sort-go/) | Listing and a short third-party tutorial capture | Generated levels and room steps approximate the full level/room catalogs; 3D art and clean original audio are missing. | Not passed |
| [Rotate Rings](rotate-rings/) | Listing and a 60 fps third-party capture | Only opening levels are observed; later layouts and vector approximations do not match the original 3D materials. | Not passed |
| [Splash Buster](splash-buster/) | Listings and two third-party walkthroughs | Hand-drawn grouped-collapse physics approximates the 3D collision behavior; full campaign and original models are absent. | Not passed |
| [Sudoku Blast!](sudoku-blast/) | Listings and a short store trailer | Trailer does not show a full round or clean audio; some mode rules and menu states are inferred, and listed modes remain omitted. | Not passed |
| [Tap Tile!](tap-tile/) | Store listing and partial third-party capture | No official gameplay capture found; loss/booster behavior, level layouts, tile art, and audio remain unverified. | Not passed |
| [Word Solitaire Go](word-solitaire-go/) | Store screenshots and listing | No verified YouTube gameplay source; card counts, move budgets, Joker behavior, level layouts, and sound remain inference. | Not passed |
| [Zoodoku!](zoodoku/) | Store listings and third-party gameplay, sampled frame by frame; same-size 392×854 screenshots and an emulated-touch first-board win are recorded | First-run loading/tutorial staging and celebration artwork remain approximate; only a compact board set exists; generated/vector animal art and synthesized sound are not original. The Level 1 handoff and medal sequence now have a 392×854 emulated-touch replay, but source audio and physical-device checks remain open ([second-pass evidence](zoodoku/research/mobile-review-2026-12-02/pass-02/README.md)). | Not passed |

## First completed visual pass

Block Blast is the first game re-opened for this audit. Its Classic surface was adjusted against the official challenge clip; a second pass adds the observed mode menu and a playable first Adventure level, plus an explicitly approximate gem level. The timer/banner are event-specific and are not treated as part of Classic. See [the reference and frame notes](block-blast/research/REFERENCE_NOTES.md), [the Adventure frame ledger](block-blast/research/adventure-video-audit-2026-12-01/), and [remaining gaps](block-blast/README.md). These changes do not make Block Blast pass the audit.


## Second-pass evidence ledger — 2026-12-03

All 15 games now have second-pass review evidence on their own `codex/` branch; Block Blast Lite and GOGO Blast also received focused follow-up commits. This records what was actually rechecked; it does **not** certify any game at 80–90%. A source screen or a working round alone is insufficient.

| Game | Branch commit | Evidence captured in this pass | Still not passed because |
|---|---|---|---|
| Block Blast | [`959c973`](https://github.com/cokepoppy/coke-hungry-studio/commit/959c973), [`982ddf7`](https://github.com/cokepoppy/coke-hungry-studio/commit/982ddf7) | Classic +90/+220 touch scoring remains an inferred formula; Adventure double-row clear now matches sampled reward `30 / Good!` and progress `20→53→54` at 390×844. | Full level/mode progression, complete scoring rules, daily/loss behavior, exact sound and physical device remain unverified. |
| Block Blast Lite | [`a5b60cb`](https://github.com/cokepoppy/coke-hungry-studio/commit/a5b60cb), [`673a728`](https://github.com/cokepoppy/coke-hungry-studio/commit/673a728) | 390×844 controlled touch round: seven drags, row clear 0→18, then No more moves at 58; screenshot captures and trace recorded. Earlier +90/+220 scoring remains cross-version inference. | Google Play screenshot fetch timed out at 25 s with HTTP 000/0 bytes; no Lite-specific gameplay video, exact audio, or physical-device check. |
| Block Journey | [`059df43`](https://github.com/cokepoppy/coke-hungry-studio/commit/059df43) | 390×844 L-block touch moved score 0→4; prior Classic static comparison and source frame hashes are linked in its evidence. | Official Journey rules conflict with an unverified same-title third-party match-3 video; variants, progression, sound remain uncertain. |
| Double Tile | [`45c707d`](https://github.com/cokepoppy/coke-hungry-studio/commit/45c707d) | Level 2 three touch groups scored 0→240→360→520, including Combo 3; source audio had mixed high-energy events but no separable cue. | Original sound, full level layouts, special tiles and later progression are unverified. |
| GOGO! Blast | [`085fbd3`](https://github.com/cokepoppy/coke-hungry-studio/commit/085fbd3), [`6bb9311`](https://github.com/cokepoppy/coke-hungry-studio/commit/6bb9311) | Same 290×640 Level 4 video window rechecked at 30 fps; five exits reached 22%/Combo 5, Level 3 touch-clear opened win card. Level 4 path-mask 2 px F1 now 93.8%/95.8%; exact IoU 55.8%/59.2%. | Metrics cover route masks only. Full-screen details and later campaign differ; mixed audio and inaudible headless TTS cannot establish source voice match. |
| Mahjong Blast — Wonders Solitaire | [`8b0b979`](https://github.com/cokepoppy/coke-hungry-studio/commit/8b0b979) | 390×844 touch cleared Level 1 to 393 points, entered Level 2, and cleared its first pair. | Level 2 Matches counter differs from source; current store art/build differs from old video; original 3D tiles and isolated audio are absent. |
| Match Out! | [`b48a6c9`](https://github.com/cokepoppy/coke-hungry-studio/commit/b48a6c9) | 390×844 startup→Level 1→first strawberry triple; target count 3→0 and tray cleared. | This was not a full level recheck; 3D objects, later layouts and original audio remain open. |
| MathCross Master! | [`07c60f3`](https://github.com/cokepoppy/coke-hungry-studio/commit/07c60f3), [`cb95b72`](https://github.com/cokepoppy/coke-hungry-studio/commit/cb95b72) | Source-observed Easy Level 5 now matches its 11×9 topology, 11 equations and nine-tile bank; unique numeric solution and full mobile touch solve verified on normal SW v9. | Exact data is limited to one third-party Level 5 seed; other levels, artwork, and clean original audio remain unverified. |
| Nut Sort GO! | [`14d9964`](https://github.com/cokepoppy/coke-hungry-studio/commit/14d9964) | Source audit only in this pass; earlier recorded mobile room/level touch flow was not rerun. No new evidence justified a code change. | 3D nuts/bolts, room and level catalogs, exact economy and isolated audio remain incomplete. |
| Rotate Rings | [`aff4797`](https://github.com/cokepoppy/coke-hungry-studio/commit/aff4797) | 392×854 touch score 200 and 60fps tutorial timing: visible at +1000 ms, hidden +1100 ms, result +1600 ms. | 3D materials, full level set, source audio and physical-device behavior remain open. |
| Splash Buster | [`2bdca66`](https://github.com/cokepoppy/coke-hungry-studio/commit/2bdca66) | 390×844 two-shot replay: targets 8→3→0; pass-result scene tuned against recorded frames. | 3D collision/physics, campaign breadth, source tower art and sound are absent or unverified. |
| Sudoku Blast! | [`f499d49`](https://github.com/cokepoppy/coke-hungry-studio/commit/f499d49) | 392×854 touch replay covered number entry, pause/resume, notes, undo, error heart loss, hint and full solve. | Reference clip is only six seconds; modes, win flow, listed mini-games and original audio are missing. |
| Tap Tile! | [`3595ee5`](https://github.com/cokepoppy/coke-hungry-studio/commit/3595ee5) | 406×720 Level 3 touch replay cleared 48 tiles in 16 triples; 3-wave burst sampled at 220/470/720 ms and result layout at 34 s. | Emoji koala, board/harbor art, boosters/fail/economy, physical-device performance and original audio differ or remain unknown. |
| Word Solitaire Go | [`915af3e`](https://github.com/cokepoppy/coke-hungry-studio/commit/915af3e) | 390×844 mobile touch confirmed two placements, stock draw, waste behavior and idle hint. | No verified gameplay recording; card art/catalog, detailed rules and original sound remain unverified. |
| Zoodoku! | [`6f40701`](https://github.com/cokepoppy/coke-hungry-studio/commit/6f40701) | 392×854 fresh-save touch flow: tutorial result→Level 1→first win→medal; reload preserved tutorial completion. | Original tutorial staging, character/celebration art, long puzzle catalog, clean audio and physical phone remain absent. |

The second-pass result is therefore **15/15 branches reviewed, 0/15 verified at 80–90%**. Audio was unseparable or unavailable for most recordings; that limitation is documented per game rather than counted as a match. Further work must target the largest remaining evidence-backed visual/gameplay gaps, within the two-day cap for each game.
