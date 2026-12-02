# Fidelity retrofit audit

Updated: 2026-12-02
Scope: the 15 games in this repository. Solitaire Master is the existing reference project and is excluded.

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
