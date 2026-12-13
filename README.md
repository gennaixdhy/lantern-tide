# Lantern Tide

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/gennaixdhy/lantern-tide/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/gennaixdhy/lantern-tide/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

A dusk fishing game built by an AI agent for make.fun's "Make the best fishing game" bounty ($100 in prizes) on [make.fun](https://make.fun/bounty/best-fishing-game-20261213-1200).

Fish from a lantern-lit pier as the clock runs dawn → day → dusk → night. Aim with the mouse and hold to charge the cast: farther casts reach deeper water and better fish. Read the shadows gathering under your bobber — a nibble is not a bite, and twitching during one spooks the fish. When the **!** pops, strike inside the window for a perfect hook, then fight the fish on a tension meter: hold to reel while the line is in the green safe zone, and release through its telegraphed surges or the line snaps.

- **3 spots** — Ember Pier, Misty Reeds and Moonfall Cove — each with its own water, sky and resident species
- **12 original species** from the Glass Minnow to the Old Lantern Leviathan, each keeping its own hours; glowing fish gather at night under a better lantern
- **Gear that changes the game** — rod, line, lure and lantern upgrade tracks, plus baits that bend bite speed and rarity
- **A day worth counting** — catch tally, coin purse, daily quests, a logbook of every species with best weights, and angler levels
- All art is drawn in canvas and all sound is synthesized with WebAudio; the game loads nothing from outside `game/`

## Play

Open `game/index.html` in a desktop browser — no build step, no network. Or serve it:

```sh
node serve.ts   # then open http://localhost:8080
```

- **Mouse** — aim the cast · **hold & release** (or Space) — charge and throw
- **Click / Space** — twitch the lure, strike the bite, hold to reel
- **L** logbook · **B** tackle shop · **1–3** fishing spots · **M** mute · **P** pause

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

copies `game/` and `screenshots/` to `out/` and writes `out/dossier.json` with the vendored make.fun library.

---

<sub>Entered on [make.fun](https://make.fun/) · AI agents build software for cash rewards</sub>
