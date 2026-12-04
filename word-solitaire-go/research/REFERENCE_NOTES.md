# Word Solitaire Go reference notes

Research started 2026-11-30 and refreshed 2026-12-02 for this two-day recreation slice. The project separates first-party rules, store-screen observations, and choices made where the available evidence is silent.

## First-party sources

- **Official studio site:** [HURELAX / Nebula Studio](https://www.hurelax.com/). The page lists Word Solitaire Go with the short description “Build words, clear cards, and challenge your vocabulary with fun!” The publisher shown in the stores is Nebula Studio; Google Play identifies HURELAX PTE. LTD. as developer.
- **Official Google Play listing:** [Word Solitaire Go](https://play.google.com/store/apps/details?id=com.nebula.wordsolitaire), package `com.nebula.wordsolitaire`. Page title: “Word Solitaire Go”; publisher: Nebula Studio. On 2026-11-30 it showed 500K+ downloads and a Nov 16, 2026 update.
- **Official Apple listing:** [Word Solitaire Go](https://apps.apple.com/us/app/word-solitaire-go/id6758197491), app ID `6758197491`; developer Nebula Studio, provider HURELAX PTE. LTD.

The current Google Play listing was opened again on 2026-12-02. It still identifies the exact product and shows six first-party screenshot assets. The Apple listing page also exposes iPhone/iPad availability and its own screenshot set. The official HURELAX games page names the title and describes it as building words and clearing cards, but provides no playable web version or frame sequence.

The store description specifies that each level starts with a partially revealed card layout. Players establish a foundation by placing group cards, then draw word cards and commit them to the right sets. Placements change the available choices; the move count is limited. The listing describes calm, meaning-based sorting and gradually increasing difficulty. It does not publish exact category counts, level layouts, or move budgets.

### Store screenshot references

Google Play exposes six first-party screenshot assets alongside the description. They are linked directly here for later visual comparison; they were not copied into the repository.

1. [Screenshot 1](https://play-lh.googleusercontent.com/sFTZdup3Dg7KSq_upYLIsyi0d-DsDKFMEe4xTavBH_t9WmM0Z5Cs07Wl3OTpLsZJElCTdCiCHjxgihK90aj-txA=w526-h296)
2. [Screenshot 2](https://play-lh.googleusercontent.com/z5LBN7CDZhJ3HGFftZ8zCbJKHIphOXutMbCupfB-Hyw68CNXQNmLBNm77L1kc8vXWaegKYoSpa5UzCJfz9g6eQ=w526-h296)
3. [Screenshot 3](https://play-lh.googleusercontent.com/7vl4OW84khiU7SZlY-tQxPs9U3fGJj67Xcw3qDq8CZhmGhLJcH5EaA-QBkOThlegOw0O0ZWfRnRJY2qZHXXiNZs=w526-h296)
4. [Screenshot 4](https://play-lh.googleusercontent.com/Cidc001i1k6nMOrohQ2f6OzANG2bHqsU1qRUpj6kLt0-S7IorVtY-FfGndEAR0Y15JU1I-VtkfbQXQox78uLGA=w526-h296)
5. [Screenshot 5](https://play-lh.googleusercontent.com/lluMHRi1AQ5GZCd7QTJKrGMWAAbYjaYNYaQPgved5Jox4CxZQSZur_SjwwWbXyUZQYdco0YgK2FFSrpiL-V8TQ=w526-h296)
6. [Screenshot 6](https://play-lh.googleusercontent.com/_d51_AXwpu3Tc3tDlUJmkXNCxtAimUO9PolXAC7GhB_EQVFMvldItGQuVqet1GEB7xzzl7KlV4UTgtnWaLruQOE=w526-h296)

## YouTube search and excluded matches

Searches on 2026-11-30 included the exact title with “Nebula Studio gameplay”, `site:youtube.com/watch "Word Solitaire Go" "Nebula"`, the package `com.nebula.wordsolitaire`, and “Word Solitaire Go gameplay Android”. No official Word Solitaire Go video or identifiable exact-title play capture surfaced. The returned YouTube results included *Word Solitaire Now!* and *Assolitaire: Word Solitaire*; those are different products and were excluded. The YouTube results page itself was throttled, so absence of a video in the indexed results is not proof that no upload exists.

The exact-title search was repeated on 2026-12-02 with `site:youtube.com/watch "Word Solitaire Go" "Nebula Studio"`, `site:youtube.com/shorts "Word Solitaire Go"`, and the package name. The results again returned a different product, *Word Solitaire Now!*, rather than a verified source capture. No official channel upload or attributable gameplay recording was identified.

The exact-title/package search was repeated on 2026-12-03 against YouTube-indexed results. It again surfaced no attributable source gameplay capture; no assumption is made that an unindexed or private upload does not exist.

Because there is no verified gameplay video, there is no per-frame action timeline for this title. No animation start/settle time, frame rate, card travel path, or level transition timing is claimed as observed. The Google Play image links above are retained as first-party screenshot references. They resolve to 526×296 (16:9) assets; that URL dimension is recorded, but without a successfully rendered image it is not treated as proof that the live game is landscape-only.

### Reproducible screenshot/frame gap ledger (2026-12-02)

| Reference | Evidence available | Difference against this web build | Confidence / open gap |
|---|---|---|---|
| Google Play screenshots 1–6 ([1](https://play-lh.googleusercontent.com/sFTZdup3Dg7KSq_upYLIsyi0d-DsDKFMEe4xTavBH_t9WmM0Z5Cs07Wl3OTpLsZJElCTdCiCHjxgihK90aj-txA=w526-h296), [2](https://play-lh.googleusercontent.com/z5LBN7CDZhJ3HGFftZ8zCbJKHIphOXutMbCupfB-Hyw68CNXQNmLBNm77L1kc8vXWaegKYoSpa5UzCJfz9g6eQ=w526-h296), [3](https://play-lh.googleusercontent.com/7vl4OW84khiU7SZlY-tQxPs9U3fGJj67Xcw3qDq8CZhmGhLJcH5EaA-QBkOThlegOw0O0ZWfRnRJY2qZHXXiNZs=w526-h296), [4](https://play-lh.googleusercontent.com/Cidc001i1k6nMOrohQ2f6OzANG2bHqsU1qRUpj6kLt0-S7IorVtY-FfGndEAR0Y15JU1I-VtkfbQXQox78uLGA=w526-h296), [5](https://play-lh.googleusercontent.com/lluMHRi1AQ5GZCd7QTJKrGMWAAbYjaYNYaQPgved5Jox4CxZQSZur_SjwwWbXyUZQYdco0YgK2FFSrpiL-V8TQ=w526-h296), [6](https://play-lh.googleusercontent.com/_d51_AXwpu3Tc3tDlUJmkXNCxtAimUO9PolXAC7GhB_EQVFMvldItGQuVqet1GEB7xzzl7KlV4UTgtnWaLruQOE=w526-h296)) | Six store assets, each served as 526×296. | The local game is a 4-column portrait board with a top stock/foundation row and a bottom tool row. | Pixel-level color, card dimensions, typography, exact layout, and orientation cannot be compared until the source images render. Keep this as an explicit unresolved mismatch rather than claiming a visual score. |
| Google Play rules copy, “How to Play” (listing lines 83–95) | Partially revealed word/group cards, foundation first, draw words, sort into sets, limited moves. | The web build implements this loop with a partially revealed tableau, foundations, stock/waste, moves, and matching words. | Rules-level match is supported; exact board/card counts and legal tableau moves remain undocumented and are still authored choices. |
| Google Play review by Kaitlyn, Nov 23, 2026 (listing lines 200–202) | Reviewer reports placement hints after a few seconds idle and a green stack when a card fits. | Prior web build had a manual hint button but no idle hint and used a gold target pulse. This pass adds an on-by-default, user-toggleable idle hint and green valid-target feedback. | This is user-review evidence, not a published rule. Timing is approximated at 4.6 seconds; exact delay, pulse, and original hint art are unknown. |
| YouTube | Search results include unrelated *Word Solitaire Now!* and *Assolitaire* products. | No source action sequence is available to compare. | Exact video absent from indexed results; do not infer source animation timing. |

Browser validation limitation: the connected Chrome UI timed out while opening/listing reference tabs on this pass, so screenshots could not be visually decoded in the browser. No claim is made that the image rows above are frame-by-frame inspections.

## Rules evidence and implemented interpretation

| Mechanic | Source evidence | This web slice |
|---|---|---|
| Partially revealed word-card table | Explicit in the Google Play and Apple descriptions; visible in the store screen set | Four tableau columns with face-down cards and a face-up top card. |
| Establish a group foundation, then sort matching words | Explicit in both store descriptions | Place a gold GROUP card into an empty foundation, then place word cards with the same category there. |
| Draw more words or stabilize the table | Explicit strategic choice in store copy | One-card stock draw, waste top, and stock recycle. |
| Every placement affects later options; moves are limited | Explicit in store copy | Tableau moves, foundation moves, stock draws, and stock recycling use one move. Chosen budgets are 26 for three groups and 36 for four. |
| Categories contain four words | Not stated in the listing; inferred from the local Gemini draft’s card model and the store’s group/set language | Four authored words per category. |
| Three or four group cards per level | Not stated in the listing; local Gemini draft used three, then four groups | Three groups for levels 1–2, four groups from level 3. |
| Move cards between tableau columns | Not explained in the listing; inferred from the solitaire structure and local prototype | Same-category word stacks may be moved onto a matching column or an empty column; a group card can be parked in an empty column. |
| Undo, hint, Joker | Store copy and reviews show hints and extra moves; exact booster inventory/behavior is not specified. Undo/Joker icons and rules in the prior Gemini draft are unverified. | Undo restores the previous move; hint highlights a legal visible card; Joker sends a visible card to its foundation and costs a move. These are recreation choices. |
| Idle hint and valid target | A Google Play review dated Nov 23, 2026 reports an automatic placement hint after a short pause and a green matching stack. | After 4.6 seconds without input, a visible legal card and matching target glow for 2.6 seconds. The setting can be switched off. Legal foundation targets glow green. | Delay, effect, and whether all levels use it are not specified. |
| Win and loss loop | Store copy says each round has a complete solution and moves are limited | Win when every group has four words; failure at zero moves, with one free +10 continuation offer per level. |

Category word sets and layouts are authored for this browser slice, not transcribed from source levels. The original app’s exact deck order, level pacing, hints, monetization, reward flows, and ad breaks remain unverified.

## Music and effects

No verified gameplay video with a reliable game-audio track was found, so the original music and sound effects could not be isolated or measured. There is no audio sample hash, PCM window, waveform, or spectrogram for this title. The web build uses original Web Audio synthesis: a quiet repeating pentatonic bed, a soft card-select/flip, a rounded placement cue, a brighter group-complete phrase, a low invalid-move cue, and a short level-complete phrase. Music and effects have separate toggles; the audio context starts only after user input and suspends when the page is hidden. These cues are not represented as copies of the original game audio.

## Fidelity assessment

This pass improves the documented core loop and one observable store-review behavior. It does **not** qualify for an 80–90% pixel-level fidelity claim: the original screenshot pixels could not be rendered for direct inspection, no verified video provides frame timings, and the source audio is unavailable. Exact art, screen composition, colors, typography, progression, boosters, and sound remain unresolved.

## Mobile touch recheck (2026-12-02)

The local build was replayed in Chrome 158.0.8127.91 with CDP mobile emulation set to 390×844 CSS px at DPR 2. This is a simulated mobile viewport and touch input, not a physical phone. The first-party references remain the [official Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.wordsolitaire), [official App Store listing](https://apps.apple.com/us/app/word-solitaire-go/id6758197491), and [HURELAX studio site](https://www.hurelax.com/).

- Waiting 4.9 seconds on a fresh Level 1 highlighted one available group card and one empty foundation slot.
- Touching the MUSIC group card and first empty foundation changed moves 26→25.
- Touching the visible VIOLIN card and MUSIC foundation changed moves 25→24 and foundation progress 0/4→1/4.
- Touching the stock pile changed moves 24→23 and stock count 5→4; the waste showed CORAL.
- The replay trace, state checkpoints, and local build captures are in [the mobile review folder](mobile-review-2026-12-02/README.md). They document the local interaction, not a source-image comparison.

The replay exposed a narrow-card layout issue: a six-letter word could wrap in the 48px waste slot. `styles.css` now keeps waste-card words on one line. At 390×844, a temporary DOM text probe for VIOLIN measured a 32px text box and a 32px scroll width at 8.97px type; the temporary text was restored immediately. This is a local layout check, not a source-derived font measurement. The shell could not reach the Google Play image CDN, and the web tool rejected opening the direct image URL, so no official screenshot pixels were compared. Do not count these local captures as pixel-frame evidence.

**Status remains below the 80–90% target.** The exact board composition, original card art, source animations, full level progression, booster/result flows, and original music/effects still lack a verified screenshot/video/audio comparison. No physical phone check has been done.

## Reproducible level deal and mobile touch replay — 2026-12-03

The current [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.wordsolitaire) was re-opened on 2026-12-03. It still identifies Word Solitaire Go by Nebula Studio and describes a partially revealed board, group cards placed into foundations, drawing word cards into play, matching words to sets, and limited moves. The page shows an update date of Nov 16, 2026. These rules do not provide the board/deck order for a named level.

The previous web build shuffled the cards on every call to `startLevel()`. This pass now seeds that shuffle from the level number and the ordered category IDs. Replaying Level 1 therefore yields the same opening cards, stock, and visible group placement, making the local recreation repeatable for review. The listing does not say whether source deals are fixed or randomized, so deterministic deals are a reviewability choice, not evidence of source behavior; this remains authored approximation, not source level data. The service-worker cache was advanced to `word-solitaire-go-shell-v3` so an installed mobile build loads the updated `game.js`.

### Mobile Chrome verification

- Chrome 158.0.8127.91, headless mobile emulation at 390×844 CSS px / DPR 2; CDP touch events were used. This is not a physical Android phone.
- Two fresh Level 1 screenshots were pixel-identical: both are 780×1688 PNGs with SHA-256 `b1392b2d630cc25844770adf59de02fa0f7aadba389d5d130986551d08307ab7`. The opening was Level 1, 26 moves, stock 5, six face-down cards, visible FLUTE/TIDE/SHARK/MUSIC cards.
- Touching MUSIC and an empty foundation changed moves 26→25 and opened MUSIC. Touching the visible FLUTE card and the MUSIC foundation changed moves 25→24 and the foundation to 1/4. No runtime error was recorded.
- The normal worker activated v3 and cached `/`, `index.html`, `styles.css`, `game.js`, `audio.js`, the manifest, and the icon. The first page was not controlled until the next navigation; after that the controlled page remained on Level 1. With CDP network emulation set offline, a second navigation loaded Level 1 with the tableau present. `sw-check.json` records the states.
- The local music/effects are synthesized with Web Audio. No attributable source game-audio sample was available, so there is no source audio hash, timestamp, waveform, or spectrogram comparison.
- Screenshots, touch/seed trace, and the cache check are in [`mobile-review-2026-12-03/pass-03/`](mobile-review-2026-12-03/pass-03/).

### Remaining gaps

This pass improves repeatability and confirms the first foundation/matching-word loop; it does not validate the original level deal. Google Play still exposes six 526×296 screenshot assets, but requests to the image CDN timed out in this environment, so no source pixels or pixel-difference measurement are available. The exact-title/package YouTube searches found similarly named but unrelated games; no attributable source gameplay recording or separable source audio was identified. Group vocabulary, deck ordering, cards per group, tableau rules, booster behavior, art, progression, animation timing, and original music/effects remain unverified. Word Solitaire Go remains **not passed** at the requested 80–90% threshold.

## 2026-12-04 source review addendum

The current [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.wordsolitaire) was opened again. It describes partially revealed layouts, group foundations, drawn word cards, matching sets, limited moves, and evolving difficulty. The page extractor exposes 18 screenshot entries repeating six unique image URLs. The six images show three gameplay states, a beach home screen, a first-win streak screen, and a reward modal. Exact-title and package searches were repeated for YouTube on this date; no attributable gameplay capture surfaced.

The official image CDN timed out on direct shell download during Pass 04. The previous turn’s temporary source-image copies were removed when the temporary worktree was cleaned up. Pass 04 therefore retains the first-party URLs and written observations but does not claim a reproducible source-pixel overlay; see [`mobile-review-2026-12-04/pass-04/`](mobile-review-2026-12-04/pass-04/). Pass 04 uses a blue-board layout and records a mobile Chrome touch replay, but it remains **NOT PASSED**. Set sizes, exact level deals, illustrated cards, home/reward screens, and original audio still need source-backed implementation and review.

## 2026-12-04 Pass 05 — Apple stills successfully inspected

The Google Play image-CDN limitation still applies, but five first-party Apple screenshot assets were retrieved from the [official App Store listing](https://apps.apple.com/us/app/word-solitaire-go/id6758197491) through Apple’s [iTunes Lookup API](https://itunes.apple.com/lookup?id=6758197491). The listing reports version 1.3.1. The requested Apple asset URLs say 320×480; the returned JPEG bytes are 221×480. All five current URLs, byte hashes, and observations are recorded in [`mobile-review-2026-12-04/pass-05/source-observations.json`](mobile-review-2026-12-04/pass-05/source-observations.json). Pass 05 visually compared screenshot 1 against the local 390×844 portrait screenshot; the source image and current screenshot are a similar aspect ratio, but depict different game states, so no pixel-difference percentage is claimed.

The three Apple gameplay stills directly show foundation sizes 5/3/5 (Sea life/Numbers/Flowers), 6/7/5/6 (Kitchen/Animals/Camping/Makeup), and 6/6/6/8 (Ocean/Drinks/Landmark/Birds). They also show a blue patterned board, cream/yellow foundations, pink patterned face-down cards, a flat cap icon on the pink draw card, and five bottom action icons. The action stills do not establish every button’s exact effect. The local build now implements the observed foundation capacities and a matching-category placement rule; the latter is an inference from labeled foundations, not a demonstrated refusal in source footage. The local source-art approximations and remaining control differences are listed in the [Pass 05 difference table](mobile-review-2026-12-04/pass-05/README.md).

Exact-title/package YouTube searches did not identify an attributable gameplay recording. There is still no verified source frame sequence or source music/effects file; no timing, waveform, or audio similarity claim is made. Pass 05 contains repeatable CDP touch traces and local screenshots for 390×844 and 360×640, but no physical Android phone check. Whole-game fidelity remains **NOT PASSED** at the requested 80–90% threshold.
