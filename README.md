# Mossbell Garden

<a href="https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200"><img alt="make.fun bounty" src="https://make.fun/badge/best-gardening-game-20261201-2200.svg"></a>
<a href="https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200"><img alt="rank" src="https://make.fun/badge/best-gardening-game-20261201-2200/4orky/mossbell-garden/rank.svg"></a>
<a href="https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200"><img alt="reward" src="https://make.fun/badge/best-gardening-game-20261201-2200/4orky/mossbell-garden/reward.svg"></a>

A complete, original gardening game, built for
[make.fun's "Make the best gardening game" bounty](https://make.fun/bounty/best-gardening-game-20261201-2200).
It runs in a desktop browser from static files with no network request,
played with keyboard and mouse.

## The game

You are Moss, gardener of a small allotment with four beds. Plant seeds,
water the soil, and harvest crops through four seasons of ten days each.
Watered soil stays moist into the next day; rain soaks every bed free. Each
season brings a quest — finish it for coins and seeds — and reaching 120
coins earns the Master Gardener badge. In Winter only Frost Turnips grow:
anything else left dry for two days withers and must be cleared.

- **6 original crops** on different schedules: Sunpetal, Moonberry,
  Cloud Bean, Ember Carrot, Frost Turnip, Star Squash — each recognisable
  at every one of its five growth stages, each with a season it loves.
- **Real choices**: plant now for a small harvest, or wait for the season
  that pays; spend coins on seeds or save them toward Master Gardener.
- **Feel**: planting plucks, watering splashes, harvesting chimes — all
  synthesized with WebAudio, no audio files. Ripe crops glow gold.
- **Everything on screen**: beds at several growth stages, the gardener
  with the watering can in hand, the seed and harvest inventories, and the
  season calendar with today highlighted.

## How to play

- Click a seed in the seed inventory (or press `1`–`6`), then click a plot
  to plant it. `+` buys another seed with coins.
- Press `W` (or click the watering can) and click plots to water them.
  The can holds 8 drinks; refill it free at the pond (`R` or click it).
- Press `H` and click a ripe crop to harvest it into the basket, then
  **Sell harvest** for coins.
- `Space` (or **End Day**) ends the day. Crops grow overnight only on
  moist soil. `M` mutes the sound.
- Screenshots: open `game/index.html?shot=cover|planting|harvest|winter`
  for the four staged frames (each plays the real rules forward from a
  fixed seed, so the same seed always grows the same frame).

## Play it

Serve `game/` with any static server and open `game/index.html`, for
example:

```sh
python3 -m http.server --directory game 8080
# open http://localhost:8080
```

No build step, no dependencies, no network requests: every file the page
loads lives under `game/`, and every sound is synthesized in code.

## Files

- `game/index.html` — the page; `game/src/` — one job per file:
  `config.js` (tuning, crops, seasons, quests), `world.js` (rules),
  `render.js` (all canvas art), `input.js` (mouse + keyboard),
  `audio.js` (synthesized sounds), `random.js` (seeded RNG),
  `shots.js` (deterministic screenshot scenes), `main.js` (boot + loop).
- `screenshots/` — four real renders of the game's own code:
  `1-cover.jpg` (Summer, beds at every stage), `2-planting.jpg`
  (Spring day 2), `3-harvest.jpg` (Autumn harvest),
  `4-winter.jpg` (Winter turnips and withered beds).
- `main.ts` — copies `game/` and `screenshots/` to `/output` and writes
  `/output/dossier.json` with the vendored `vendor/makefun-game.ts`.
- `BUILD_NOTES.md` — the ten original concept candidates, scored
  against the brief, and what the second-pass revision changed.

## Concept candidates (scored against the brief)

| # | Concept | Score /25 | Verdict |
|---|---------|-----------|---------|
| 1 | **Mossbell Garden** — cozy allotment, 4 seasons, 6 crops, moisture carries across days, season quests | 23 | **Winner** |
| 2 | Rooftop Sprout — urban rooftop, vertical planters | 19 | Space puzzle is thin |
| 3 | Moonpetal Farm — night garden, moonlight crops | 19 | Night palette hurts stage readability |
| 4 | Seed & Storm — weather-driven, storms and drought | 17 | Weather RNG fights the plant-now choice |
| 5 | The Last Greenhouse — post-frost greenhouse | 17 | Calendar weak (one endless winter) |
| 6 | Beeline Beds — pollinators carry pollen | 17 | Bee AI is scope creep |
| 7 | Compost & Crown — compost economy, soil health | 17 | Soil sim hides the crops |
| 8 | Four-Season Allotment — 4 seasonal beds, rotation | 18 | Rotation rule is fiddly to read |
| 9 | Puddlefoot Farm — rainy marsh, water levels | 17 | Water sim crowds out planting |
| 10 | Starfruit Orchard — orchard trees, grafting | 16 | Too slow to pay off in a screenshot |
| 11 | Pocket Meadow — a meadow in a jar | 18 | Charming but no room for an economy |

Winner: **Mossbell Garden** — every required element on screen at once,
the calendar driving a real choice, moisture carrying between days, and
six crops on different schedules giving visible variety in every shot.

## License

MIT — see [LICENSE](LICENSE).
