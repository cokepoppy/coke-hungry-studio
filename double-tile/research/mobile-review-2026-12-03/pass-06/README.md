# Double Tile responsive tutorial and offline touch pass

Review date: 2026-12-03 · Branch: `codex/double-tile`

## Reference boundary

- The first-party [Google Play listing](https://play.google.com/store/apps/details?id=com.hungrystudio.mahjong) confirms identical-pair matching, Hint and Shuffle boosters, offline play, and large tiles. It does not expose the source boards or exact screen pixels.
- The listing's first screenshot link resolves to [`https://play-lh.googleusercontent.com/oOIz_ouuHp4LC5DDXneqsmkrjmcU8K2l1zxF2Fp8NgpI9QQrFSav_AgiWAm5eCTfkvWJ6CXCoMZbia-jtuSrbg0=w526-h296`](https://play-lh.googleusercontent.com/oOIz_ouuHp4LC5DDXneqsmkrjmcU8K2l1zxF2Fp8NgpI9QQrFSav_AgiWAm5eCTfkvWJ6CXCoMZbia-jtuSrbg0=w526-h296). The bounded direct request (`curl -L --max-time 12`) timed out after 12.003 seconds with curl exit 28 and returned zero bytes, so its pixels could not be measured.
- The [KHG Levels 1–20 recording](https://www.youtube.com/watch?v=SMKgqPO_QaE) is third-party footage. Search results confirm its title and description, but the direct YouTube page was inaccessible through the available page reader. Its original MP4 and the previous PTS/frame manifest are absent from this worktree and `/tmp/double-tile-research`; only the earlier hash/timeline ledger remains. This pass does not claim a new source-frame decode or pixel diff.
- The KHG video was previously measured at 346×640, the resolution used as the source-layout viewport here. The prior review records the tutorial's wide final-pair placement. The code change below preserves that layout exactly at 346×640; the 320×568 check is a responsive usability check, not a new source comparison.

## Finding and change

The Level 1 tutorial used fixed horizontal coordinates for its two post-clear states. At 346×640 the final butterfly tiles end at screen x=334, matching the 322 px board stage inside 12 px side margins. At a 320×568 viewport, the stage is only 296 px wide: the fixed positions put the right T tile at screen x=238–334, clipping its final 14 px.

The tutorial now scales the four-tile unlocked row horizontally by `min(1, boardWidth / 322)` and computes the final right tile from `boardWidth - 92`. The source-size layout remains unchanged. At 320 px wide the first unlocked row fits the stage, and the final right butterfly ends at x=308, leaving the same 12 px side margin as the 346 px layout.

The before capture [`before-responsive-fix-320x568.png`](before-responsive-fix-320x568.png) shows the cropped right T. The after captures [`level1-unlocked-row-320x568.png`](level1-unlocked-row-320x568.png) and [`level1-final-pair-320x568.png`](level1-final-pair-320x568.png) show both tutorial states inside the narrower viewport.

## Replay method and result

- Chrome 158.0.8127.91, CDP touch emulation, DPR 1. The script taps the live Play button and live tile centers using `Input.dispatchTouchEvent`; no DOM click shortcuts are used.
- First viewport: 346×640 CSS px, matching the previously recorded source-video resolution. Compact viewport: 320×568 CSS px.
- The offline shell cache activated as `double-tile-shell-v23`; CDP network emulation was switched offline before reopening the page. The home, Level 1 board, and local assets loaded under the active Service Worker.
- Three tutorial pairs were tapped offline. Local score checkpoints were 240 after the lotus pair, 398 after the side T pair, and 720 on the `Well Done` result. These are the already-recorded tutorial anchors, not a recovered general scoring formula.
- The first cleared state and the final pair were each resized to 320×568. All tile rectangles and both boosters stayed within the viewport. The final pair remained touchable and completed the level. There were no uncaught runtime exceptions.
- Exact CDP actions, viewport measurements, offline state, results, and screenshot hashes are in [`replay.json`](replay.json); image hashes are repeated in [`SHA256SUMS.txt`](SHA256SUMS.txt). Re-run with a local server, a fresh headless Chrome profile/CDP port, and `DOUBLE_TILE_BASE_URL` / `CHROME_DEBUG_PORT` set as needed: `node replay.mjs`.

**Fidelity remains not passed for 80–90%.** This fixes one demonstrable small-screen clipping defect and verifies the local tutorial offline. It does not recover missing source pixels, exact later boards, general scoring/booster rules, physical Android behavior, or original audio.
