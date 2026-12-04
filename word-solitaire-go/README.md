# Word Solitaire Go

A mobile-first word association solitaire recreation for Chrome. Place category cards into the group foundations, then move matching word cards from the tableau or draw pile into each set. Moves are limited; turn up covered cards and choose each placement carefully.

## Run

Serve this directory as a static site, then open it in mobile Chrome. For local play, run `python3 -m http.server 8000` here and visit `http://<computer-lan-ip>:8000/` on the phone. Music and effects start after the first gesture. The app shell is cached for offline play after the first successful load; a 390×844 Chrome mobile-emulation offline navigation was verified on 2026-12-03.

## Included

- Four-column card tableau with face-down cards, a draw pile and waste, three- and four-group levels, and variable-size word foundations. The first three authored levels use category sizes seen in current store screenshots (3–8 words); their full source deals and most word lists remain unavailable.
- Each authored level now uses a level-and-category-seeded deal, so replaying a level reproduces its opening cards and touch path.
- Move counter, draw-pile recycle, column moves for same-category word runs, undo, manual hint, idle hints, and two jokers per level.
- Win and out-of-moves flows, one in-round +10 move offer, level progression, saved preferences, and original Web Audio music/effects.

## Research

Read [research/REFERENCE_NOTES.md](research/REFERENCE_NOTES.md) for first-party sources, store-screen observations, attempted YouTube searches, audio limits, and inferred mechanics. Pass 05 documents the store-backed foundation sizes; [Pass 06](research/mobile-review-2026-12-04/pass-06/README.md) refines control-row scale/placement against the Apple still and rechecks mobile touch. Idle card/target highlights follow a Google Play review that reports this behavior; switch them off in Settings if desired.

## Fidelity limits

The studio and app-store descriptions support the word-group sorting loop, draw/deal decisions, and limited moves. Five official Apple store screenshots are now retrieved and visually reviewed; they expose the first three levels’ foundation capacities, broad portrait composition, and several card/control-art details. Pass 06 improves the bottom control-row scale, shape, and position but does not establish the local Joker/Draw behavior as source-equivalent. The exact gameplay video could not be verified on YouTube, and no source audio sample was available. The level-seeded deal makes the current authored layout repeatable; it does not supply original level data. This build is therefore **not** verified at 80–90% whole-game fidelity. Exact card deals, most word lists, move budgets, booster behavior, source art, animation timing, and sound remain open. See the [Pass 05 rules/art gap table](research/mobile-review-2026-12-04/pass-05/README.md) and [Pass 06 control comparison](research/mobile-review-2026-12-04/pass-06/README.md).
