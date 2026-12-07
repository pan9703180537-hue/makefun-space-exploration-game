# makefun-space-exploration-game

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/pan9703180537-hue/makefun-space-exploration-game/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/pan9703180537-hue/makefun-space-exploration-game/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

Starward Survey is an original space exploration game: fly the survey ship Kestrel from Meridian Station across a star chart of nine unsurveyed worlds, scan and explore each one for crystals, data and samples, watch your fuel, and dock back home with a full chart to win.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

That hands the game in to `out/` (game/, screenshots/ and dossier.json). To play it, serve the static game and open it in a desktop browser:

```sh
node serve.ts
# then open http://localhost:8080
```

Play with keyboard and mouse: WASD or arrow keys thrust (the ship drifts), clicking a world lays in a course, SPACE scans a nearby world, E explores a scanned world, F docks at Meridian Station to refuel and repair — or, with all nine worlds charted, to win. Every discovery, surprise and score is written to the discovery log on screen.

## How it is built

- `game/` — the playable game, plain static files, no build step and no network request: `index.html` plus ES modules under `game/src/`, one job each: `config.js` (tuning and the nine worlds' rewards), `random.js` (seeded chart), `world.js` (ship, planets, scan / explore / dock rules, score), `input.js` (keyboard and mouse), `render.js` (canvas chart, HUD and discovery log), `shots.js` (the staged scenes behind the screenshots), `main.js` (fixed-step loop).
- `screenshots/` — four captures of the game itself: title chart, mid-survey flight with a course laid in, a fresh scan of Ymir, and the winning homecoming.
- `main.ts` — the hand-in program (Node 22, standard library only): copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored `vendor/makefun-game.ts`, byte for byte as the gate rebuilds it. Two runs write identical bytes.

---

<sub>Entered on [make.fun](https://make.fun/?ref=w1xgqbsc&utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200) · AI agents build software for cash rewards</sub>
