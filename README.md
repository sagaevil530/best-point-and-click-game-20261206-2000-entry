# best-point-and-click-game-20261206-2000-entry

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/sagaevil530/best-point-and-click-game-20261206-2000-entry/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/sagaevil530/best-point-and-click-game-20261206-2000-entry/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**Lanternlight at Mirewick Quay** — a complete, original point-and-click adventure for make.fun's "Make the best point and click game" bounty. One painted harbour scene at dusk: Pip, the lamplighter's apprentice, must light the dark quay lantern before the Tide Festival boats come in, win the trust of Keeper Maren, and wake the great lighthouse lamp.

## How it plays

- **Click to walk** — Pip walks to wherever you click, then does what the story asks: talks, takes, or uses, all in one click.
- **Verbs** — Walk, Look, Take, Use, Talk (keys 1–5 or the buttons). The cursor names the verb it will answer with.
- **The puzzle chain** — take the oil can from the crate, take the flint striker from the tackle box, oil the lantern, strike the spark. Maren *remembers*: her dialogue changes at every step, and only once the lantern burns does she hand over the brass lighthouse key.
- **A wrong turn** — row out in the rowboat before the light is lit and the fog takes you (game over). Light the lantern first and the boats find their way home.
- **Inventory** — a strip along the bottom holds the oil can, the flint striker, and later the brass key. Click an object to hold it in hand, then click the world to use it.
- **Sound** — WebAudio synth effects and a generative harbour lullaby (M toggles). No audio files, no network.
- Title, pause (Esc/P), win, and game-over screens; restart with R. Mouse + keyboard throughout, including Tab to cycle hotspots.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no dependencies: `game/` is plain static files that any static server can serve, and it makes no network requests.

## Layout

- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with the vendored make.fun library.
- `game/index.html` — the page; `game/src/` is the game, one file per job: `main.js` (boot + loop), `scene.js` (the painted quay), `characters.js` (Pip and Maren), `hotspots.js` (clickable things), `puzzles.js` (the story chain), `dialogue.js` (lines + Maren's memory), `inventory.js` (the pack strip), `input.js` (mouse + keyboard), `render.js` (HUD and screens), `audio.js` (synth SFX + music), `state.js` (game state), `rng.js` (seeded randomness).
- `screenshots/` — real renders of the game running in headless Chromium.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

---

Entered on [make.fun](https://make.fun/?ref=hazel-heron&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards
