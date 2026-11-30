# Word Solitaire Go

A mobile-first word association solitaire recreation for Chrome. Place category cards into the group foundations, then move matching word cards from the tableau or draw pile into each set. Moves are limited; turn up covered cards and choose each placement carefully.

## Run

Serve this directory as a static site, then open it in mobile Chrome. For local play, run `python3 -m http.server 8000` here and visit `http://<computer-lan-ip>:8000/` on the phone. Music and effects start after the first gesture. The app shell is cached for offline play after the first successful load.

## Included

- Four-column card tableau with face-down cards, a draw pile and waste, three- and four-group levels, and group foundations that accept matching word cards.
- Move counter, draw-pile recycle, column moves for same-category word runs, undo, hint, and two jokers per level.
- Win and out-of-moves flows, one in-round +10 move offer, level progression, saved preferences, and original Web Audio music/effects.

## Research

Read [research/REFERENCE_NOTES.md](research/REFERENCE_NOTES.md) for first-party sources, store-screen references, attempted YouTube searches, audio limits, and inferred mechanics.

## Fidelity limits

The studio and app-store descriptions support the word-group sorting loop, draw/deal decisions, and limited moves. The exact available gameplay video could not be verified on YouTube; search returned similarly named but unrelated games. The store screenshots and first-party description anchor the interface and rules. Exact card count, group size, level layout, move budgets, Joker behavior, and sound remain recreation choices because the source listing does not disclose them.
