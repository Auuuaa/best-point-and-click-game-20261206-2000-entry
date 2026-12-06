# Pip and the Clockwork Lighthouse

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Auuuaa/best-point-and-click-game-20261206-2000-entry/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Auuuaa/best-point-and-click-game-20261206-2000-entry/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A complete, original point-and-click adventure for the make.fun
**best-point-and-click-game-20261206-2000** competition — "Make the best point
and click game".

## The game

Night is falling on the headland, the great lamp of the clockwork lighthouse
has gone dark, and the ships out on the foggy sea need its light. You are
**Pip**, the keeper's apprentice. Talk to old **Marlow**, rummage the toolbox
for the brass key, fetch lamp oil from the barrel, unlock the tower door, and
climb to the lantern room to light the lamp — before the fog rolls in.

- A painted dusk scene: moonlit sea, two ships, a striped lighthouse, and
  the cliff path Pip walks.
- Five glowing hotspots: Marlow, the toolbox, the oil barrel, the tower
  door, and the lantern room.
- An NPC who remembers what you did — Marlow's lines change as you find
  the key, fetch the oil, and open the door.
- An inventory satchel: pick up the **Brass Key** and the **Oil Can**, ready
  either one with a click (or keys `1` / `2`), and use it on a hotspot.
- A real puzzle with a win state: light the lamp and its beam sweeps the sea.
- Mouse and keyboard play (`Tab` cycles hotspots, `Enter` uses one, `Esc`
  closes dialogue, `R` restarts) and sounds made in code with WebAudio —
  clicks, a pickup chime, the door's creak, and a win fanfare. No network
  requests, no files outside `game/`.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to `/output` and writes
`/output/dossier.json` with the vendored make.fun library. The four
screenshots are real renders of the game's own code, taken in headless
Chrome at 1280×720:

- `1-cover.jpg` — both items in the satchel, Marlow mid-sentence
- `2-opening.jpg` — the first scene, Marlow's intro line
- `3-door.jpg` — the tower door swung open
- `4-win.jpg` — the lamp lit, the beam over the sea

Open any of them directly with `?shot=cover|opening|door|win` on
`game/index.html` to see the same state live in the browser.

## Layout

- `main.ts` — the entry program (Node 22, standard library only)
- `game/index.html` — the page: canvas scene, hotspot buttons, dialogue bar, satchel
- `game/src/config.js` — hotspots, dialogue lines, items, objectives
- `game/src/world.js` — story state and puzzle rules
- `game/src/render.js` — the painted scene, drawn in code
- `game/src/input.js` — mouse and keyboard
- `game/src/audio.js` — WebAudio bleeps, made in code
- `game/src/shots.js` — deterministic screenshot states (`?shot=…`)
- `game/src/main.js` — bootstrap and UI wiring
- `vendor/makefun-game.ts` — the kit's library, copied unchanged
- `screenshots/` — four real renders of the game

## License

MIT — see `LICENSE`.
