# Tap Tile! mobile comparison — pass 03

Date: 2026-12-03
Branch: `codex/tap-tile`
Reference: [third-party 75-second gameplay capture](https://www.youtube.com/watch?v=oS9VwToQfDk), SHA-256 `0f6ce7d692302c3348d965f624455c6482efd4e255b041cb374f75c84da808fa`.

## Replay setup

- Chrome headless, CDP port 19246; local static server port 4237.
- Mobile viewport 406×720 CSS pixels, DPR 1, Chrome touch emulation enabled. This is browser emulation, not a physical Android handset.
- Level 3 was selected for a full-level replay. Forty-eight touch taps cleared 48 tiles as 16 triples; the tray emptied, and the win flow showed Level 4.
- A separate burst replay sampled the local animation at 220, 470, and 720 ms after its third tap. This starts with one partial triple in the tray, while the source excerpt starts with two different tray items, so it is an animation-phase comparison rather than a fully state-matched replay.
- No FPS/performance profile was collected.

## Source-to-local observations

| Source clip time | Source observation | Local screenshot |
|---:|---|---|
| 1.750 s | Pale shards concentrated near the tray/upper board. | [220 ms](tap-tile-burst-fixed-220ms.png) — burst is near the tray; local radial spacing is more regular. |
| 2.000 s | Shards cover the upper and central board. | [470 ms](tap-tile-burst-fixed-470ms.png) — three staggered waves reach the central tiles; local bloom and shard density remain lower. |
| 2.250 s | Debris spreads through the lower board and settles. | [720 ms](tap-tile-burst-fixed-720ms.png) — pieces reach the lower board and fade; their angular shapes and paths remain more uniform. |
| 34.000 s | Koala + gold ribbon + 96% result + green Level 4 button + chest meter. | [Level 3 result](tap-tile-level3-result-406x720.png) — composition positions align more closely; emoji koala, harbor, and UI artwork remain different. |

[Before the third touch](tap-tile-burst-before-third.png) shows the two matching tiles in the local tray before the final tap. The source full-frame hashes, portrait-crop result hash, and local PNG hashes are recorded in [REFERENCE_NOTES.md](../../REFERENCE_NOTES.md) and in [evidence.json](evidence.json).

## Changes in this pass

- Match feedback now creates 144 pale blue/white shards in three staggered waves, with a downward spread that reaches the lower board.
- The result screen now uses a full-screen composition with the ribbon, percentile, next-level button, and segmented chest meter positioned against the observed 406×720 reference crop.
- Service worker shell cache bumped to v4.

## Outcome

**Not passed for 80–90% fidelity.** This pass addresses a handful of measurable moments and confirms one complete Level 3 touch progression. It does not establish representative board geometry or tile art, source-matched harbor/background and controls, original result character, boosters, fail/retry, full progression/economy, or music/effects. The reviewed reference audio decodes to all-zero PCM; that is an unavailable comparison signal, not evidence the game is silent. See the research notes for the full comparison and limits.
