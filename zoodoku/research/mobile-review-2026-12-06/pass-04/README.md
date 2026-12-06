# Zoodoku Pass 04 — staged first tutorial handoff

Date: 2026-12-06 · branch `codex/zoodoku`

## Decision

**NOT PASSED for the requested 80–90% whole-game fidelity.** This pass corrects the timing and lettering of the first tutorial win handoff using the available gameplay recording. It improves one source-observed transition; it does not establish overall visual similarity.

## Reference

- First-party rules and current product description: [Google Play — Zoodoku: Brain Puzzle Games](https://play.google.com/store/apps/details?id=com.nebula.zoodoku). It confirms one animal per colored region, row and column, no diagonal touching, manual elimination marks, and a large handcrafted puzzle catalog. Store copy does not specify the celebration timing.
- Visual/timing reference: [IOSTouchplayHD gameplay recording](https://www.youtube.com/watch?v=7kaByCyzFGA&t=35s). This is a third-party video, not a developer upload. The relevant 392×854 recording window was previously inspected frame by frame and indexed in [`REFERENCE_NOTES.md`](../../REFERENCE_NOTES.md): the solved board dims and the dog/ribbon celebration appears around 00:35–00:37.2; the success copy and yellow `Level 1` action follow around 00:37.2–00:39.5.
- The local screenshots use 392×854 CSS pixels at DPR 2. The recording is also 392×854, but this pass does not retain a new source PNG or calculate a same-frame pixel metric. The source timing and visible sequence are recorded without claiming pixel equivalence.

## Change

Before Pass 04 the local handoff opened with a large `Unbelievable!` heading, a separate `Level complete!` ribbon, success copy, and the `Level 1` button all visible at once. The source places `Unbelievable!` on the orange ribbon and stages the rest of the handoff later.

The first tutorial win now starts with the dimmed solved board, bouncing dog, confetti, and an orange `Unbelievable!` ribbon. The heading remains available as a screen-reader title but is visually hidden. The success copy appears after 2.2 seconds, then the yellow `Level 1` action appears after 2.9 seconds. Closing the dialog cancels the remaining stage timers. `zoodoku/sw.js` advances to cache `zoodoku-shell-v11` so a returning mobile browser can receive the update.

## Mobile touch replay

`replay.cjs` starts from clean storage and uses Chrome 158 headless DevTools Protocol touch events at 392×854 CSS pixels / DPR 2. It does not inject DOM clicks for board actions. A fresh Chrome profile on dedicated CDP port 19863 verified:

1. The tutorial starts empty with one highlighted target; a double-tap places the first dog.
2. A two-cell swipe draws two X marks and shows the diagonal-spacing reminder without a stale toast. Tutorial completion persists.
3. Three more legal placements complete the tutorial. The first result stage shows the `Unbelievable!` ribbon while copy and button remain hidden.
4. The success copy appears at 2,213 ms after the result opens; the button is still hidden. The `Level 1` action appears at 3,180 ms, 700 ms after the copy.
5. Tapping it opens Level 1 with one given dog, three hearts and no tutorial prompt.

Runtime exceptions and console errors: **0**. This is emulated Chrome touch, not a physical Android handset. Detailed state checks and capture order are in [`touch-replay.json`](touch-replay.json); console/exception capture is [`runtime-errors.json`](runtime-errors.json).

## Evidence

- [Celebration opening](handoff-celebration-open-392x854-dpr2.png)
- [Success copy stage](handoff-success-copy-392x854-dpr2.png)
- [Level 1 action stage](handoff-level-one-action-392x854-dpr2.png)
- [Level 1 after handoff](level-one-given-dog-392x854-dpr2.png)
- [Full replay script](replay.cjs)
- [SHA-256 manifest](SHA256SUMS.txt)

The first three captures show the staged local sequence, not source screenshots. No similarity percentage or whole-game pass is claimed.

## Remaining gaps

The local husky face, background board, confetti shapes, ribbon dimensions and CSS animation remain approximations of the recorded 3D artwork. The source video is third-party and its audio stream was unavailable for isolated music/effect comparison. Loading, the full current puzzle catalog, later-level screens and physical Android Chrome remain unverified. This pass is therefore not sufficient for release.

## Reproduce

From the repository root, start a local HTTP server and a clean Chrome instance with an unused remote-debugging port, then run:

```sh
python3 -m http.server 19129 --bind 127.0.0.1
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --remote-debugging-port=19863 --user-data-dir=/tmp/zoodoku-pass-04-final about:blank
CDP_PORT=19863 APP_ORIGIN=http://127.0.0.1:19129/zoodoku/ node zoodoku/research/mobile-review-2026-12-06/pass-04/replay.cjs
```

The replay is limited to the first-run tutorial and the handoff into Level 1; it does not run a Level 1 win.
