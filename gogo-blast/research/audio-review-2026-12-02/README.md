# GOGO! Blast audio cue review — 2026-12-02

## Source evidence

A player review on the [official Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.arrows) dated 2026-09-02 reports an audible “Excellent” after every arrow exit and says it is the only spoken cue. The third-party [gameplay recording](https://www.youtube.com/watch?v=FstZjKyfxXM) has a mixed soundtrack; its game cue, music, and edit audio cannot be separated reliably. No clean source voice recording was recovered.

## Change

When an arrow successfully exits and Sound Effects are enabled, `audio.js` keeps the existing synthetic chime and requests an `en-US` “Excellent” utterance from the platform Web Speech API. Turning Sound Effects off cancels queued speech and prevents another utterance request. If the browser lacks Web Speech, the original local chime remains as fallback.

This matches the reported phrase and trigger. It does not reproduce the source speaker, timing, recording, or mix. Speech voices vary by device, and the headless Chrome test had no installed voices.

## Mobile interaction check

Chrome 158.0.8127.91 used CDP mobile emulation at 290×640 CSS px, DPR 1. Touching Play and clearable Level 1 arrow `a` moved progress 0→33% and requested exactly one “Excellent” utterance. Returning Home, turning Sound Effects off, starting the level again, and clearing the same arrow again reached 33% without another utterance request. The API was wrapped to record the request; **no audible output or acoustic comparison was verified**.

- [Touch/API trace](touch-trace.json)
- [Local capture with effects on](level1-effects-on.png)
- [Local capture with effects off](level1-effects-off.png)

These are captures of this web build, not source-game frames. The game remains below the 80–90% target because the original voice and clean music/effect stems are unavailable.
