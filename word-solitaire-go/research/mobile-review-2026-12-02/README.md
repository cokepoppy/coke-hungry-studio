# Word Solitaire Go mobile review — 2026-12-02

## Setup

- Chrome 158.0.8127.91, headless CDP session
- 390×844 CSS px mobile viewport, DPR 2
- `Input.dispatchTouchEvent` touch simulation; not a physical phone
- Local build served from this worktree

## Touch replay

`touch-trace.json` records the visible board, move count, stock, foundations, hint state, and actions. Four local build captures show the initial board, idle hint, successful group placement and word match, and a stock draw. The exact board is shuffled, so the card IDs in the trace only apply to this capture.

The fresh board showed a MUSIC group card, VIOLIN, and 26 moves. After 4.9 seconds idle, one card and one empty foundation slot were highlighted. Touching the group card and empty foundation reduced moves to 25. Touching VIOLIN and the MUSIC foundation reduced moves to 24 and showed 1/4. A stock draw reduced moves to 23 and stock from five cards to four.

## Visual change

The 48px waste pile slot split some longer words over two lines. The local build now keeps waste-card words on one line. A temporary DOM probe inserted `VIOLIN` into the waste text element, measured a 32px content width and 32px scroll width at 390×844, then immediately restored the visible card text. The probe is recorded in `touch-trace.json`.

## Source comparison and limits

The first-party Google Play screenshot links and store description are listed in [`../REFERENCE_NOTES.md`](../REFERENCE_NOTES.md). The local screenshots in this folder are **not** original-game frames. The image CDN could not be reached from the shell, and direct image opening was not supported by the web tool, so source pixels could not be decoded for side-by-side comparison. A verified gameplay recording and separable original audio are also unavailable. No 80–90% fidelity claim is made.
