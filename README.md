# The Tide Clock Room — raise the sea, float the key, read the room

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/reksi77/escape-room-dec21/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/reksi77/escape-room-dec21/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

You are locked in the lighthouse keeper's room during a storm, and the room
has one impossible machine: a brass **tide lever** that lets the sea itself
in and out. Pull it and the room floods knee-deep — floating things rise
within reach, carved clues drown, and the keeper's brass key swims up to
meet you on its cork float. Drain it, and the floor gives its secrets back.

The only door has **three locks** — a brass keyhole, a 4-digit keypad, and a
compass dial — and every answer is hidden in plain sight: a clock that died
at 7:42, a painting of five gulls and three bright stars, a logbook in a
locked drawer, a note in a bottle that only high tide delivers. No brute
force: the room answers itself, if you read it in the right order.

## How to play

- **Mouse:** click objects to examine, take, and use them. Click the tide
  lever to move the sea between LOW, RISING, and HIGH tide. Click the dial
  to turn it (right-click or Shift-click to turn back), then ★ CONFIRM ★.
- **Keyboard:** `0-9` on the open keypad, `H` hint (only once you've
  stalled), `J` journal of everything you've learned, `R` restart,
  `Esc` close panels.
- **Inventory:** everything you find rides in the bar at the bottom; click an
  item to hold it, then click where to use it.

## Run it

The game is plain static files — no build step, no network, no assets:

```sh
cd game && python3 -m http.server 8080
# open http://localhost:8080
```

Hand-in program (copies `game/` + `screenshots/` out and writes
`dossier.json` with the vendored make.fun library):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Structure

- `game/index.html` + `game/style.css` — page chrome: title, timer, keypad
  and journal panels, inventory bar.
- `game/src/state.js` — the room's single source of truth.
- `game/src/tide.js` — the sea: levels, the lever, what floats and when.
- `game/src/puzzles.js` — the clue chain, lock logic, and stall-only hints.
- `game/src/render.js` — the whole room painted in one canvas frame.
- `game/src/input.js` — the clickable geography of the room.
- `game/src/inventory.js` — items and the inventory bar.
- `game/src/audio.js` — every sound synthesized with WebAudio oscillators.
- `game/src/shots.js` — deterministic screenshot states (`?shot=cover` etc.).
- `game/src/main.js` — animation loop, panels, keyboard, restart.
- `main.ts` — the make.fun hand-in program; `vendor/makefun-game.ts` is the
  kit's library, unchanged.

MIT licensed. All names, art, and sounds are original.
