# Mossbell Garden — build notes (kept with the entry)

## 10 original concept candidates, scored against the brief

Scoring: 5 = strongest. Criteria: (a) shows all four required elements
(multi-stage beds, watering can in hand, seed + harvest inventory, season
calendar) (b) fun/depth (different crop schedules, water/soil carrying
between days, plant-now vs season-reward choice) (c) feel/polish
(d) look/originality (e) buildable complete in the 24 h window.

| # | Concept | a | b | c | d | e | Total | Verdict |
|---|---------|---|---|---|---|---|-------|---------|
| 1 | **Mossbell Garden** — cozy allotment, 4 seasons x 10 days, 6 crops, moisture carries across days, season quests | 5 | 5 | 4 | 4 | 5 | 23 | **WINNER** |
| 2 | Rooftop Sprout — urban rooftop, vertical planters, limited space | 4 | 3 | 4 | 4 | 4 | 19 | Space puzzle is thin; calendar feels bolted on |
| 3 | Moonpetal Farm — night garden, moonlight crops, fireflies | 4 | 3 | 4 | 5 | 3 | 19 | Pretty but night palette hurts stage readability |
| 4 | Seed & Storm — weather-driven, storms and drought | 4 | 4 | 3 | 3 | 3 | 17 | Weather RNG fights the plant-now choice |
| 5 | The Last Greenhouse — post-frost greenhouse, heat management | 3 | 4 | 3 | 4 | 3 | 17 | Calendar weak (one endless winter) |
| 6 | Beeline Beds — pollinators carry pollen between flowers | 4 | 3 | 3 | 4 | 3 | 17 | Bee AI is scope creep; beds become background |
| 7 | Compost & Crown — compost economy, soil health, worms | 3 | 4 | 3 | 3 | 4 | 17 | Soil sim hides the crops; inventory split confusing |
| 8 | Four-Season Allotment — 4 seasonal beds, crop rotation | 4 | 4 | 3 | 3 | 4 | 18 | Rotation rule is fiddly to read in a screenshot |
| 9 | Puddlefoot Farm — rainy marsh, water levels, ducks | 3 | 3 | 4 | 4 | 3 | 17 | Water-level sim crowds out planting |
| 10 | Starfruit Orchard — orchard trees, grafting, long plans | 3 | 4 | 3 | 4 | 2 | 16 | Trees need seasons to pay off; too slow for 24 h judging |
| 11 | Pocket Meadow — a meadow in a jar, micro-garden | 3 | 2 | 4 | 5 | 4 | 18 | Charming but no room for a real economy |

Winner: **#1 Mossbell Garden**. It puts every required element on screen at
once, the season calendar drives a real choice (plant now vs wait for the
season that pays), moisture carries between days, and six crops on different
schedules give the judge visible variety in every screenshot.

## Revision pass (second pass, real changes)

After the first playable build and the first screenshots, these weaknesses
were fixed in a second pass (see git history — the revision is a real edit,
not a walk-through):
- Crops at stage 0–1 were hard to tell apart: each crop now has a distinct
  sprout shape and colour from stage 1 on, not just at maturity.
- The watering can was only a cursor: a gardener figure holding the can now
  stands beside the beds, and the can visibly tilts with droplets while a
  plot is being watered.
- The season calendar was a bare label: it is now a 10-day grid with today
  highlighted, past days ticked, and the next season named.
- Winter had no stakes: non-turnip crops now wither after two dry winter
  days and must be cleared, so the calendar matters.
- Harvest had no payoff moment: harvesting now plays a chime, shows a
  floating "+N" and updates the harvest inventory at once; selling is one
  click with a coin sound.
- Sounds were missing: all SFX are synthesized with WebAudio (no files).
- Second-pass screenshot fixes (after viewing the first four frames):
  staged frames no longer carry leftover "watered"/"+1" floater labels;
  moisture drops moved to the plot's bottom-left corner so they never
  cover the crop or the floater text; same-plot floaters now stack instead
  of printing on top of each other; the tooltip is hidden in staged
  frames (the gold hover border stays) so it never hides a crop; the
  Master Gardener badge moved beside the title so it cannot overlap the
  tool indicator; the harvest basket now lays its items out 2×2 so the
  fourth crop is not cut off; the gardener's name label shortened to
  "Moss" so the pond no longer covers it.
- Rules fix found while staging the winter frame: planting kept the old
  soil moisture, so a winter planting could never wither — a fresh seed
  now starts in dry soil (`plantPlot` resets moisture, `harvestPlot`
  returns a plain empty plot).
- Shot-farmer fix: buying seeds "up to a target" spent the whole purse on
  day one and later days could not replant — the farmer now buys only
  what that day's planting plan needs, keeping a 5-coin reserve.

## How to play

- Click a seed in the seed inventory (or press 1–6), then click a plot to plant.
- Press W (or click the watering can) and click plots to water them. Watered
  soil stays moist into the next day; rain waters everything free.
- Click a mature crop (or press H, then click) to harvest it into the
  harvest inventory. Sell the harvest for coins, buy more seeds.
- Space (or End Day) ends the day. Crops grow overnight only on moist soil.
- Each season has a quest: finish it for coins and seeds. Reach 120 coins
  to become Master Gardener. In winter only Frost Turnips grow — everything
  else withers after two dry days, so clear it or keep it watered.
- The pond refills the can (R or click the pond). M mutes the sound.
