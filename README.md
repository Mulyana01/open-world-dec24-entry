# Emberfall Vale

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000) [![rank](https://make.fun/badge/best-open-world-game-20261224-0000/Mulyana01/open-world-dec24-entry/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000) [![reward](https://make.fun/badge/best-open-world-game-20261224-0000/Mulyana01/open-world-dec24-entry/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

A top-down open world courier adventure in the browser. You are **Wren**, the
village courier of Emberfall Vale — a 3200×2400 vale of pine forest, wheat
fields, a winding river, Mirror Lake, a beach harbour and a lighthouse —
with five quests to finish before dusk: deliver a parcel to the windmill,
light the lighthouse, gather six ember crystals scattered across the vale,
climb to the observatory, and come home to the market.

Everything is drawn with hand-rolled canvas 2D code: no libraries, no image
or audio assets, no network. `game/` is plain static files a desktop browser
loads offline. Sound is tiny WebAudio chimes generated in code.

## How to play

Open `game/index.html` in a desktop browser, or serve it locally:

```sh
node serve.ts        # then open http://localhost:8080
```

Press **Enter** (or click) on the title screen to begin. The gold dashed
route always leads to your current quest target, with the distance in metres
in the objective panel; an arrow at the screen edge points the way when the
target is off-screen.

## Controls

| Key | Action |
| --- | --- |
| WASD / arrow keys | Walk |
| Shift | Run (drains stamina) |
| E | Talk to a villager / use (deliver, light the lamp, …) |
| F | Ride the horse cart or sail the harbour boat; press again to step off |
| M | Full map of the vale (Esc closes) |
| N | Sound on/off |

The horse cart (parked south of the market) is fast on land; the sailboat
(moored at Emberfall Harbour pier) sails the sea and up the river. Step
ashore near land. Water blocks walking except on the three bridges.

## The five quests

1. **A Parcel for the Windmill** — carry Mira's parcel east to Bram.
2. **Light the Lighthouse** — cross the Stone Bridge and follow the coast
   road; light the lamp for the evening boats.
3. **Six Ember Crystals** — gather crystals below Ember Falls, at the Sunken
   Ruins, on Mirror Lake's shore, on the observatory path, on the riverbank
   and on the harbour beach. The objective panel and minimap track them.
4. **The Star Watcher** — show the crystals to Sella at the Observatory.
5. **Home to the Market** — bring the good news back to Mira.

After the chain, the vale is yours to wander: talk to all eight villagers,
sail the coast, watch the day turn from dawn to dusk (fireflies and lit
lamps included), and find every labelled landmark.

## Landmarks

Village Market · Clock Tower · Windmill · Observatory · Ember Falls ·
Mirror Lake · Stone Bridge · Sunken Ruins · Emberfall Harbour · Lighthouse —
all labelled in the world, pinned on the minimap, and named on the full map
(M), which also shows the quest route, the cart and boat, and where Wren is.

## Source layout

- `game/src/config.js` — world layout: landmarks, river, roads, people, quests
- `game/src/world.js` — seeded scatter, water/land tests, prerendered terrain
- `game/src/sprites.js` — everything drawn: trees, houses, landmarks, people, cart, boat, crystals
- `game/src/render.js` — camera, quest route, depth-sorted scene, day tint
- `game/src/hud.js` — objective panel, minimap, full map, dialogue, title
- `game/src/main.js` — state, movement, vehicles, quests, screenshot states
- `game/src/input.js`, `game/src/audio.js`, `game/src/random.js` — keys, WebAudio, seeded RNG

Screenshot states are deterministic: `?shot=world|map|vehicle|task` (see
`shots.json`) — `world` opens in the market with the first quest routed,
`map` opens the full labelled map, `vehicle` puts Wren on the horse cart
by the windmill, and `task` drops into the ember-crystal hunt at the
Sunken Ruins with two of six crystals already gathered.

## Hand-in

```sh
mkdir -p /tmp/vale-out && MAKEFUN_OUTPUT_DIR=/tmp/vale-out node main.ts
```

copies `game/` and `screenshots/` to the output directory and writes
`dossier.json` with the vendored make.fun library.
