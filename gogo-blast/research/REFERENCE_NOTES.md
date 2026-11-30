# GOGO! Blast reference notes

Research date: 2026-11-30
Implementation branch: `codex/gogo-blast`

## Publisher and first-party reference

- [Google Play: GOGO! Blast](https://play.google.com/store/apps/details?gl=us&hl=en&id=com.nebula.arrows) lists Nebula Studio as the developer; support is HURELAX. It says players tap arrows in the correct order, each arrow moves only in its direction, blocked paths must be avoided, and all arrows must be cleared. It describes thousands of levels, offline play, and no time pressure. The page was updated 2026-11-26.
- The repository lists GOGO! Blast among its 16 titles, but the source examined here does not attribute it to HungryStudio. This implementation records the listing's publisher accurately.
- No readable GOGO! Blast documentation was found on [Hungry Studio's games page](https://www.hungrystudio.com/en/games) in this pass.

## Video review record

- [GOGO! Blast Gameplay | Line Up & Clear Arrows Effectively](https://www.youtube.com/watch?v=FstZjKyfxXM) by Empty Fellow was published 2026-07-21. This is third-party gameplay footage, not an official Nebula Studio or HungryStudio upload.
- Temporary source copies are in `/tmp/gogo-blast-research/`. Video SHA-256: `04c7bf4294adb7f062194dfeed8e3479598693db728c9fc513946217bee719c7`. The clip is 578×1280, 60 fps, 628 seconds. Audio-only M4A SHA-256: `7f23fd338c833c295bbfd63c5ee1a775b17a8f63375cb0e347a2999d53689324`.
- Frame passes sample 0–90 seconds every second (91 frames) and 120–600 seconds every 60 seconds (9 frames). The key frames at 4 seconds (first `Well done`), 6 seconds (outlined arrows), 15 seconds (the `NORMAL` banner), 38 seconds (Level 4 with bent paths), and 64 seconds (next victory screen) have SHA-256 values `7c7fe1cb6f3453a376ab41b14a1cdcd8e10f8a0c8befc28776277637f41269cc`, `e8a63a36bb5ec20bf4e9640dafc614ff2f24bd510d97fb6796f4b1e737e42cd5`, `58e2521b448170470f24aca80c379943270b56c45025afc1b8e8ea4abdf56e9e`, `2ba63558fe858b34e5ae1ece612aa8d122b902aa8465e948b7017b114c98a0c8`, and `5b27b11df4a1b1632d0a4ee0eef003b484667f2b590ca4f54a5e767106a6d0ac`, respectively. Full requested/actual times, PTS values, and PNG hashes are in temporary manifests outside Git.
- The first 90 seconds include quick tutorial levels, `Well done` interstitials, a level with a green `NORMAL` banner, and larger puzzle layouts. By about 31 seconds, colored polylines are visible; at 38 seconds, several arrow paths bend while each has one directional head. Later samples show changing layouts and growing percentage progress.
- The footage contains mixed music and game/edit sounds. A mixed audio track cannot reliably map a sound to an individual arrow exit or blocked tap.

## Rules and implementation decisions

- Confirmed by the listing: tap arrows in a sequence; arrows move in their indicated direction; blocked routes must be cleared in the correct order; finish by clearing all arrows.
- Inferred from the list description and on-screen path arrows: a bent arrow keeps its polyline shape while translating along the direction of its head, and another arrow blocks it if occupied cells intersect that movement. The listing does not publish the collision model formally.
- Exact level path coordinates, scoring, combo timing, hint behavior, and progression are unverified. The first three layouts are original representative levels; later stages rotate them. Reset, palette cycling, progress, and synthesized effects are practical web adaptations.

## Audio limits

- Third-party audio M4A SHA-256: `7f23fd338c833c295bbfd63c5ee1a775b17a8f63375cb0e347a2999d53689324`; decoded PCM16 WAV SHA-256: `796aa881466c1731267b3a4f5a7af41696e65ed1456b2272620fae92f1511c5b`. A full-pass 100 ms RMS/spectrum audit found sharp peaks but cannot reliably map them to an arrow exit versus soundtrack/edit audio. The app uses an original low-volume synth loop plus tap, blocked, exit, hint, and victory cues. No captured recording is shipped.
