# Word Solitaire Go

A mobile-first word association solitaire recreation for Chrome. Place category cards into the group foundations, then move matching word cards from the tableau or draw pile into each set. Moves are limited; turn up covered cards and choose each placement carefully.

## Run

Serve this directory as a static site, then open it in mobile Chrome. For local play, run `python3 -m http.server 8000` here and visit `http://<computer-lan-ip>:8000/` on the phone. Music and effects start after the first gesture. The app shell is cached for offline play after the first successful load; a 390×844 Chrome mobile-emulation offline navigation was verified on 2026-12-03.

## Included

- Four-column card tableau with face-down cards, a draw pile and waste, three- and four-group levels, and group foundations that accept matching word cards.
- Each authored level now uses a level-and-category-seeded deal, so replaying a level reproduces its opening cards and touch path.
- Move counter, draw-pile recycle, column moves for same-category word runs, undo, manual hint, idle hints, and two jokers per level.
- Win and out-of-moves flows, one in-round +10 move offer, level progression, saved preferences, and original Web Audio music/effects.

## Research

Read [research/REFERENCE_NOTES.md](research/REFERENCE_NOTES.md) for first-party sources, a six-image screenshot gap ledger, attempted YouTube searches, audio limits, and inferred mechanics. Idle card/target highlights follow a Google Play review that reports this behavior; switch them off in Settings if desired.

## Fidelity limits

The studio and app-store descriptions support the word-group sorting loop, draw/deal decisions, and limited moves. The exact available gameplay video could not be verified on YouTube; search returned similarly named but unrelated games. Exact source screenshot pixels were not available to the connected browser during the review. The level-seeded deal makes the current authored layout repeatable; it does not supply the original level data. This build is therefore **not** verified at 80–90% pixel-level fidelity. Exact card count, group size, level layout, move budgets, booster behavior, art, animation timing, and sound remain open because the sources do not disclose them.
