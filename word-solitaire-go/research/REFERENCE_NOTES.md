# Word Solitaire Go reference notes

Research captured 2026-11-30 for this two-day recreation slice. The project separates first-party rules, store-screen observations, and choices made where the available evidence is silent.

## First-party sources

- **Official studio site:** [HURELAX / Nebula Studio](https://www.hurelax.com/). The page lists Word Solitaire Go with the short description “Build words, clear cards, and challenge your vocabulary with fun!” The publisher shown in the stores is Nebula Studio; Google Play identifies HURELAX PTE. LTD. as developer.
- **Official Google Play listing:** [Word Solitaire Go](https://play.google.com/store/apps/details?id=com.nebula.wordsolitaire), package `com.nebula.wordsolitaire`. Page title: “Word Solitaire Go”; publisher: Nebula Studio. On 2026-11-30 it showed 500K+ downloads and a Nov 16, 2026 update.
- **Official Apple listing:** [Word Solitaire Go](https://apps.apple.com/us/app/word-solitaire-go/id6758197491), app ID `6758197491`; developer Nebula Studio, provider HURELAX PTE. LTD.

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

Because there is no verified footage, there is no per-frame action timeline for this title. The official listing and its screenshot assets are the usable first-party visual reference for this slice; no specific animation timing is claimed as observed.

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
| Win and loss loop | Store copy says each round has a complete solution and moves are limited | Win when every group has four words; failure at zero moves, with one free +10 continuation offer per level. |

Category word sets and layouts are authored for this browser slice, not transcribed from source levels. The original app’s exact deck order, level pacing, hints, monetization, reward flows, and ad breaks remain unverified.

## Music and effects

No verified gameplay video with a reliable game-audio track was found, so the original music and sound effects could not be isolated or measured. The web build uses original Web Audio synthesis: a quiet repeating pentatonic bed, a soft card-select/flip, a rounded placement cue, a brighter group-complete phrase, a low invalid-move cue, and a short level-complete phrase. Music and effects have separate toggles; the audio context starts only after user input and suspends when the page is hidden. These cues are not represented as copies of the original game audio.
