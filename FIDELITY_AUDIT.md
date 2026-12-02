# Fidelity retrofit audit

Updated: 2026-12-02
Scope: the 15 games in this repository. Solitaire Master is the existing reference project and is excluded.

## Audit rule

None of the 15 games is currently verified at the requested 80–90% similarity. A playable loop, a polished single screen, or a short promotional clip is not sufficient evidence. The entries below are triage notes from the existing project READMEs and research files; each game still needs a same-state visual comparison and a tested gameplay sequence before it can pass.

Keep **evidence coverage** separate from **similarity**. A title may only receive a similarity percentage when its scorecard lists observable source behaviors/states, local counterparts, and reproducible comparisons. Score UI/art, gameplay/progression, touch interaction, animation/effects, and audio separately; each category must reach at least 80% of its observed checklist to claim the requested range. Do not let a strong screenshot score hide missing game rules or sound. If a source category cannot be observed (for example, a promo video with mixed music and effects), mark it unverified and keep the title Not passed rather than inventing a percentage.

To close a game, record official listing/video links and exact timestamps, compare the same states at a 390×844 viewport, verify the main touch actions and a complete win/loss or level loop, and compare available sound cues by timing and character. For visual regions, keep the existing gate of at least 80% of pixels within a per-channel RGB difference of 16 or less. Keep unknown rules and unavailable source audio explicit. Timebox each game to two days.

## Current gap ledger

| Game | Existing reference coverage | Main unresolved fidelity gaps | Status |
|---|---|---|---|
| [Block Blast Lite](block-blast-lite/) | Official Lite listing; shared Block Blast clip | No Lite-specific gameplay footage; exact Lite/Beta skin flow and screen differences remain unverified. | Not passed |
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
| [Zoodoku!](zoodoku/) | Listing and third-party tutorial/gameplay capture | Source audio was unavailable; current compact puzzle set and animal artwork do not reproduce the original catalog and art. | Not passed |

## Block Blast work to date

Block Blast is the first game re-opened for this audit. Its Classic surface was adjusted against the official challenge clip; a second pass adds the observed mode menu and a playable first Adventure level, plus an explicitly approximate gem level. Follow-up Classic frame passes moved the combo label into the lower board, reworked the score flare into a filled heart with delayed outline rings, and added the observed colored clear beam. The timer/banner are event-specific and are not treated as part of Classic. See [the reference and frame notes](block-blast/research/REFERENCE_NOTES.md), [the Adventure frame ledger](block-blast/research/adventure-video-audit-2026-12-01/), and [remaining gaps](block-blast/README.md). These changes do not make Block Blast pass the audit.
