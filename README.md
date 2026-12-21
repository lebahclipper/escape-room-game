[![make.fun bounty](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600) [![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/lebahclipper/escape-room-game/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600) [![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/lebahclipper/escape-room-game/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

# The Clockmaker's Last Hour — Escape Room

![The workshop mid-game: three locks, the stopped clock, the safe keypad and the inventory](screenshots/1-room.jpg)

One room. Three locks. A tower clock stopped at **11:47**.
You are locked in a brass-and-teal clockmaker's workshop, and the gear door
only opens when the clock is wound home to midnight. You have **10 minutes**.

## How to play

Serve the static game and open it in a desktop browser — no build step, no
network requests, everything (art and sound included) is generated in code:

```sh
node serve.ts          # then open http://localhost:8080
```

Or open `game/index.html` through any static file server.

### The three locks (they chain)

1. **Locked drawer** — something in the room will not lie flat, and the
   carpet's pattern points straight at it. What you find there fits the
   workbench drawer, and the drawer holds a winding **crank**.
2. **Safe keypad** — four digits. The clue is hidden in plain sight, three
   times over: the stopped tower clock and its engraved plate, the circled
   calendar day, and the chalkboard's Roman numerals
   (*"the safe remembers the hour she stopped"*). Inside: a **golden gear**.
3. **Gear door** — fit the crank and the golden gear, then wind the dial
   minute by minute from 11:47 to **12:00**. Twelve chimes and you are out.

Run out of time and the candles die at 11:47 forever. Score is locks opened,
time left, and a bonus for escaping without hints (three hints are available,
each pointing at the next step of the chain).

### Controls

- **Mouse** — click hotspots (hover shows a label), keypad buttons, the dial.
- **Keyboard** — `C` carpet, `D` drawer, `S` safe, `G` gear door, `B`
  chalkboard, `H` hint, digits + `Enter` on the keypad, arrow keys wind the
  dial, `Esc` steps back from a zoom panel, `R` restart.
- The **inventory bar** at the bottom is always visible, showing the icon and
  name of everything you have found.

## Structure

- `game/index.html` + `game/style.css` — page shell.
- `game/src/puzzle-state.js` — the whole puzzle logic: three chained locks,
  inventory, timer, score, hints, deterministic screenshot poses.
- `game/src/room-art.js` — draws the one-room workshop in a single frame.
- `game/src/panels.js` — HUD, inventory bar, keypad/dial/chalkboard zoom
  panels, title and win/loss screens.
- `game/src/audio.js` — WebAudio ticks, clicks, unlocks and midnight chimes;
  no audio files.
- `game/src/main.js` — input, render loop, `?shot=` poses and `?test=win|loss`
  scripted playthrough checks.
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to `/output`
  (or `MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` via
  `vendor/makefun-game.ts`.
- `screenshots/` — four real renders of the game (full room mid-game, title,
  keypad zoom, escape at 12:00). `shots.json` lists the pose for each.

## Verify

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes out/dossier.json
node serve.ts                                        # play at localhost:8080
# headless checks: open /?test=win and /?test=loss — the title reports the outcome
```

MIT licensed — see `LICENSE`.
