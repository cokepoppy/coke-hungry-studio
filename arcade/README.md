# Coke Hungry Studio Arcade

Mobile-first Famicom-inspired entry page for the game's release collection. The page reads `release-games.json`; only entries in that catalog become playable cartridges.

The catalog is intentionally empty while the fidelity audit has 0/15 games verified at the requested 80–90% target. Keep it empty until a game has a reviewable source comparison, a tested touch gameplay loop, and a release build. The previous public probes for `/coke-hungry-studio-arcade/` and a random path both returned the same 396-byte Coke Router shell, which cannot identify a free route. On 2026-12-07, the configured VPS host `111.230.16.32` refused direct connections on SSH/HTTP/HTTPS ports 22/80/443 before route inspection. This check does not verify a domain-backed route. No game or launcher is published. Before deployment, regain VPS reachability, inspect its route configuration, and select a unique unused path; do not overwrite an existing application.

## Add a released cartridge

Add a record to `release-games.json` with a unique slug and the exact relative game URL:

```json
[
  {
    "slug": "gogo-blast",
    "title": "GOGO! Blast",
    "href": "./games/gogo-blast/index.html",
    "icon": "💥",
    "tagline": "PRESS START",
    "accent": "#ee8758"
  }
]
```

Package only the game branch commit recorded in its release evidence. The launcher rejects URLs that do not match `./games/<slug>/index.html`.

## Mobile preview

Serve this directory with any static HTTP server and open it in Chrome at a phone viewport. ES module and fetch loading require HTTP(S), so opening the HTML with `file://` is not supported.
