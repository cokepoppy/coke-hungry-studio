# Zoodoku! — mobile web recreation

A portrait-first, touch-friendly Zoodoku slice for Chrome on Android and iOS. It opens directly into the first board, shows a brief first-run placement and swipe-mark tutorial, and works offline after its first load.

## Run

Serve this folder over HTTP, for example:

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000` in a browser, or serve the folder from any static host. The service worker and install metadata require HTTP(S); the page itself can also be opened directly as a local file.

## Play

- Double-tap an empty square to place the next animal.
- Drag across empty squares to mark them with an X. Long-press toggles one X.
- Place exactly one animal in every row, column and colored territory. Animals also need one square of space, including diagonally.
- Use the magnifying glass for a temporary clue and the light bulb to place a correct animal. Incorrect placements cost a heart; three lost hearts restart the board.
- The first-run tutorial board hands off to a fresh 4×4 Level 1 board after its completion screen. Larger puzzles, a daily puzzle, progress, sound settings and a level picker follow.

The original app has hundreds of handcrafted puzzles. This recreation includes a compact set of unique 4×4 to 8×8 boards and reflected variants for continued play. Save data, audio preferences and unlocked progress stay on the device.

## Reference and limits

See [research/REFERENCE_NOTES.md](research/REFERENCE_NOTES.md) for source links, observed controls, frame timestamps, hashes and audio confidence. The review video is third-party gameplay. Its video stream was available, but YouTube's audio stream required a sign-in check during this review, so the in-game music and sound effects could not be identified from it. The included gentle loop and short effects are original Web Audio cues, not copied recordings.

The 2026-12-02 visual and emulated-touch comparison passes are documented there with same-size screenshots and measured board alignment. The first-run result handoff was also aligned to the observed Level 1 and first-medal sequence. Pass 03 corrects the first-dog tutorial setup, adds the source-observed diagonal-spacing reminder after a swipe, and saves a fresh mobile touch replay. The full original tutorial staging remains incomplete. Zoodoku remains below the requested fidelity threshold: the full puzzle catalog, original animal artwork and original audio are not reproduced.
