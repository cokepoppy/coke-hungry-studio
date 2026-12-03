# Separate voice effects control — touch replay

Review date: 2026-12-03 · branch `codex/double-tile`

## Reference evidence

The live [Google Play listing](https://play.google.com/store/apps/details?id=com.hungrystudio.mahjong) was updated Dec 1, 2026 and exposes 15 screenshots. A first-party developer reply to a Nov 24 review says voice effects can be turned off in Settings: [review and reply](https://play.google.com/store/apps/details?id=com.hungrystudio.mahjong&reviewId=060ed0d4-9019-4906-81d0-6154e3bdab56). This verifies that a separate voice setting exists, but it does not provide the original control's screenshot or the voice samples. The KHG YouTube capture has mixed music, effects and possible voices, so the exact Combo 3 voice remains unidentified.

## Local change

Settings now has separate Music, Sound Effects, and Voice Effects switches. The Voice Effects preference persists independently. A brief nonverbal, formant-filtered synthetic cue plays with Combo 3 through its own Web Audio bus. It is a placeholder sound design, not a copy of the original voice. With Voice Effects off, no voice filter graph is created; ordinary pair scoring and other sound channels remain independent.

## Touch and Web Audio verification

- Chrome 158 headless, 346×640 CSS px, DPR 1, mobile touch emulation, CDP `Input.dispatchTouchEvent`. This is not a physical Android handset.
- With Music, Sound Effects and Voice Effects all off, three legal Level 2 pairs settled at 240, 360, and 520. Combo 3 created zero voice `BiquadFilter` nodes.
- Toggling Voice Effects on while Sound Effects stayed off changed its switch and local preference to `true`. After restarting Level 2, the same three-pair sequence again settled at 240, 360, and 520; Combo 3 created three formant-filter nodes on the voice bus.
- Reload preserved Voice Effects on. No JavaScript runtime exceptions were reported.
- Settings screenshots: [off](settings-voice-off-346x640.png), [on](settings-voice-on-346x640.png). Combo 3 screenshot: [voice enabled](combo3-voice-on-346x640.png). Their SHA-256 hashes and protocol event trace are in [`voice-settings-trace.json`](voice-settings-trace.json).

To repeat, serve the repository at port 4337 and start Chrome with remote debugging on port 19255, then run:

~~~sh
node double-tile/research/mobile-review-2026-12-03/pass-04/voice-settings-replay.mjs
~~~

The Google Play screenshot URLs could not be fetched by the local shell during this pass, so no current store screenshot pixel comparison is claimed. The replay verifies the control, persistence, voice-event gate, and unchanged sampled score path; it does not establish that the synthetic cue sounds like the source.

**Fidelity remains not passed at 80–90%.** Level 2 board geometry/art, special pink-tile rules, later levels, current store screen pixels, voice timbre and words, and original mixed music/effects still require evidence.
