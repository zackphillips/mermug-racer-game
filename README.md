# MERMUG Racer

A third person sailboat racing game on a scale model of San Francisco Bay. Wind shadows, tide, sail changes and PHRF. Open `index.html` in any browser with WebGL2. There is nothing to install.

Opened as a local file it runs without the music and surf recordings, because browsers block `fetch` from `file://`. Serve the folder (`python3 -m http.server`) or turn on GitHub Pages for this branch to hear everything.

## What is in it

Six races make a season, scored low point: Friday Night Cityfront, Round the Rocks, South Beach Bridge Run, The Slot, Three Bridge Fiasco, and the Farallones. Each takes roughly 9 to 13 minutes. The Fiasco is a pursuit start with Blackaller, Red Rock and Treasure Island in any order and either direction.

Broadside Bay is the separate cannon mode: waves of raiders, round shot for hulls, chain shot for rigs, and a lobster.

Boats: MERMUG (Beneteau First 42s7), Express 27, J/105, Olson 30, Santa Cruz 50, Islander 36, Nordic Folkboat, F-27, F50, International Moth and a wing foil. One more is hidden.

| Key | |
|---|---|
| A D or arrows | Steer. Let go near a fast angle and the helm holds it |
| T | Tack or gybe |
| 1 2 3 4 | Genoa, working jib, gennaker, spinnaker (rig sizes on foilers) |
| R | Reef |
| W S, Z | Trim by hand, back to auto |
| Space | Crew hustle |
| Q E F | Fire port, fire starboard, change shot |
| C M P | Camera, chart, pause |

Touch controls appear on phones. Gamepads work.

## How the numbers work

**Scale.** The bay is modeled at 1:5 and the coast at 1:12, with a race clock that runs fast by the same factor. Knots, nautical miles and elapsed time stay consistent with each other, so corrected time is plain time on distance: elapsed minus rating times course miles.

**Boats.** MERMUG sails to a polar table. Every other monohull and the F-27 has its own polar shape, scaled so that its seconds per mile against MERMUG match the rating difference in 12 knots over an even mix of beat, reach and run. `test/sim.mjs` checks that to 3 seconds a mile.

**Ratings** are typical Northern California numbers, not certificates. Check them against [yra.org/ratings](https://yra.org/ratings) before settling a bet. Foilers have no PHRF number, so theirs is derived from the polar and they race one-design.

**Tide.** Potential flow solved over the channel shapes, so it speeds up in the Gate and Raccoon Strait, splits around islands and goes slack along the beach.

**Sails.** Each has a range of angle and wind where it works. Outside it a kite collapses, or stays full and broaches you.

## Code

`src/` is plain JavaScript in one shared scope. `node build.mjs` concatenates it into `index.html`.

| | |
|---|---|
| `src/engine/` | Lifted from [Fresh Catch Air](https://github.com/BrandFueled/fresh-catch-air): math, mesh builder, WebGL2 renderer, sky, water, actors, sound. Do not edit, regenerate with `node tools/vendor-engine.mjs <path to fresh-catch-air>`; local changes are the `PATCH` list in that file |
| `geo.js` `wind.js` | Shorelines, depth, tide, wind, gusts |
| `boats.js` `races.js` | Polars, sails, courses |
| `sim.js` `battle.js` | Physics, rules, skippers, scoring, cannons |
| `rigs.js` `world.js` `render.js` | Boat models, landmarks, drawing |
| `eggs.js` `ui.js` | Easter eggs, menus, HUD, input |

`audio/` also comes from Fresh Catch Air. That repository carries no license file, so settle that before redistributing this one.

`node test/sim.mjs` sails every race headless and takes about 20 seconds.
