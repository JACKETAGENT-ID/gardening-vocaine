[![make.fun bounty](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2000)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/JACKETAGENT-ID/gardening-vocaine/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/JACKETAGENT-ID/gardening-vocaine/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

# Rooftop Garden Co-op

A city rooftop community garden game. Tend six shared beds on a rooftop
above the skyline: plant rooftop tomatoes, balcony beans and sky
strawberries, keep the soil damp from the rain barrels, let the bees
pollinate your neighbours' beds, and mind the building's shadow as it slides
across the rooftop through the day.

## How to play

- **Plant** — pick a seed in the Seed Inventory, take the Trowel, click an
  empty plot. Seeds cost coins; harvests earn them back.
- **Water** — take the Watering Can and click a planted bed. Damp soil
  carries into the next day; a dry crop does not grow.
- **Harvest** — take the Basket and click a ripe crop (gold outline). Ripe
  crops sell at the co-op market at once.
- **End Day** — crops grow overnight, rain refills the barrels, and the
  season calendar moves on. Four seasons of seven days each.

## The choices that matter

- **Different schedules:** beans pay back in 3 days, tomatoes in 5,
  strawberries in 7 — but strawberries pay the most.
- **Season rewards:** each crop has a favourite season that yields +1 fruit.
  Plant for the season that is coming, not just the one you are in.
- **Water carries between days:** the rain barrels fill on rainy days and
  the tank holds 20 units. Spend water on dry spells, save it when rain is
  forecast on the calendar.
- **Bees:** bees visit flowering beds and pollinate the beds beside them for
  +1 fruit. Plant in clusters so the bees do double work.
- **Shade:** the building's shadow moves across the beds during the day and
  shaded beds grow at half speed — plant slow crops in the sun.

## Controls

Mouse to click plots, tools and seeds. Keyboard: **1** Watering Can,
**2** Trowel, **3** Basket, **Space** End Day.

## Crops

| Crop | Days | Seed | Sells for | Loves |
| --- | --- | --- | --- | --- |
| Rooftop Tomato 🍅 | 5 | 4 🪙 | 12 🪙 | Spring |
| Balcony Beans 🫘 | 3 | 2 🪙 | 5 🪙 | Summer |
| Sky Strawberry 🍓 | 7 | 6 🪙 | 20 🪙 | Summer |

## Run it

Static files, no build step, no network. Serve `game/` with any static
server and open `index.html` in desktop Chrome, for example:

```sh
cd game && python3 -m http.server 8158
```

`?shot=cover`, `?shot=harvest` and `?shot=season` stage three showcase
states of the game for screenshots.
