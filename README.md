# NEON FRONTIER

A space exploration game for the make.fun bounty
[best-space-exploration-game-20261204-1200](https://make.fun/bounty/best-space-exploration-game-20261204-1200).

Pilot a ship across a neon star map. Seven worlds and one anomaly are
worth reaching: scan each one to reveal what it hides, collect its
resource, and log the discovery. Fuel is the decision — every thrust
and every scan spends it, and HELIX GATE is the only place to refuel.
The expedition ends when all seven sites are charted, when the fuel
runs out, or when the pilot calls it — with a summary of planets
visited, resources gathered and discoveries logged.

## Play

Serve it locally and open it in a desktop browser:

```sh
node serve.ts
# http://localhost:8080
```

- **WASD / arrows** — thrust (drift is real; brake to settle)
- **SPACE** — scan a nearby world
- **E** — collect a scanned world
- **TAB** — cycle nav target, or click a planet to target it
- **ENTER** — launch / end the expedition
- **R** — fly again after the summary

Deterministic screenshots: `?shot=start&seed=1`, `?shot=play&seed=1`,
`?shot=discovery&seed=1`, `?shot=end&seed=1`.

## Build

Plain canvas 2D, no libraries, no network, no build step. Source is
split into one file per job under `game/src/` (map, ship, physics,
planets, scan, log, resources, render, input, shots).

Hand it in with:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Badges

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/chipuystar/space-exploration-game-20261204/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/chipuystar/space-exploration-game-20261204/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
