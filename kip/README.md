# KIP dashboards for Mermug

Eleven dashboards for [KIP](https://github.com/mxtommy/Kip) 4.8 or later. Nothing here is used by the game.

| Page | URL ends in | For |
|---|---|---|
| Helm | `#/dashboard/0` | Small tablet at the helm: Freeboard-SK, depth, wind dial, SOG/COG/STW, set |
| Start | `#/dashboard/1` | Dodger tablet: countdown, distance and time to line. Needs signalk-racer with both ends of the line set |
| Race | `#/dashboard/2` | Dodger tablet, read from the helm at 12 ft: STW, % polar, TWA, TWD |
| Race data | `#/dashboard/3` | The full set of nine, for reading up close |
| Wind | `#/dashboard/4` | TWD and TWS trends, 30 min and 3 h |
| Cabin | `#/dashboard/5` | Pixel 4a in landscape above the nav station: tanks, battery, fridge |
| Power | `#/dashboard/6` | Battery, solar, 12 h of current and voltage |
| Anchor | `#/dashboard/7` | Anchor alarm, depth, tide, 12 h of wind |
| Info | `#/dashboard/8` | Time, tide, sun, moon, temperatures, log |
| Diagnostics | `#/dashboard/9` | Alarm zones, N2K and GPS rates, Pi health, sensor batteries |
| Phone | `#/dashboard/10` | Any phone, portrait |

## Install

KIP's Upload **replaces the whole active configuration**, so download yours first.

1. KIP → Options → Configurations → Download. Keep `KipConfig.json`.
2. To keep your existing dashboards, `node kip/build.mjs --merge KipConfig.json` and use `kip/merged-kip.json`.
   Page numbers then shift; the script prints the new ones. Otherwise use `kip/mermug-kip.json`.
3. Upload it on the same screen. Devices signed in to the same Signal K login share it; open each at its own page URL.

Change layouts in `build.mjs` and rebuild. `--merge` replaces these pages in place and leaves others alone, so
edits made to these pages inside KIP are lost on the next merge.

## Behavior to know about

- Sailing numbers show `--` about 10 s after data stops. KIP's wind dial does not: it drops to zeros.
- Tank, battery and temperature tiles hold their last value, because the Bluetooth sensors report slowly.
- `Fuel*`: the main sender reads near zero while the engine is running. Believe it with the key off.
- `Fuel cap (40)` on Diagnostics should read 40 gal. A number in the millions means `@signalk/calibration` is not
  being applied, so tank levels, the bilge and fuel alarms, and RPM are wrong.
