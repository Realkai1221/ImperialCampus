# Imperial Simulator

**Play it in your browser: [imperial-simulator.pages.dev](https://imperial-simulator.pages.dev)**

[![Imperial Simulator: Queen's Tower and the South Kensington campus](web/og-image.jpg)](https://imperial-simulator.pages.dev)

A walkable, stylised 1:1 model of Imperial College London's South Kensington campus that runs in the browser. It's in the same style as stanfordsimulator.com and the other school versions: the buildings, paths, parks, trees and street furniture come from OpenStreetMap.

What you can do:
- Walk, sprint, jump or ride a bike around South Kensington: the campus, Exhibition Road, the museums, the Royal Albert Hall and the edge of Kensington Gardens.
- Ride up Queen's Tower to the gallery 66 m up, and walk off the edge if you like.
- Play **Lecture Dash**: race to a random campus building before your lecture starts, and keep your best times.
- Save a **photo** of the view, ready to share.
- See live London time, weather and season: lit windows and street lamps at night, rain when it rains, autumn colours in November.
- Choose any time of day with a slider or presets (sunrise, midday, sunset, night), or switch back to real London time. The sun sits where it really would be in London at that time today.
- Use the minimap, or open the full map and click anywhere to teleport.
- Customise your character.
- See other students online, walking and cycling around campus ("Student 12" and so on), with an "on campus now" count. There is no chat: only position, movement and outfit are shared.
- Play on phones with touch controls, and add it to your home screen to open it full-screen.

The whole site is about 1.8 MB and needs no installing or building.

## Play it on this Mac

1. In Finder, open the `imperial-simulator` folder.
2. Double-click **start.command**. If macOS says it can't be opened, right-click it, choose **Open**, then click **Open** again.
3. A Terminal window opens and your browser opens the game at `http://localhost:8765`.
4. Click **Play**, then click the game once so the mouse can look around.
5. To stop, close the Terminal window.

The local server turns browser caching off, so after changing a file you only need to reload the page.

### Controls

| Action | Key |
|---|---|
| Walk / sprint / jump | W A S D / Shift / Space |
| Bike on or off; ride up or down Queen's Tower (next to it) | E |
| Look / zoom / first person | Mouse / wheel / V |
| Full map and teleport | M (or click the minimap) |
| Lecture Dash (press again to give up) | L |
| Save a photo to Downloads | P |
| Change the time of day (any time, or real London time) | T, or click the clock |
| Minimap north-up | Y |
| Settings: time of day, weather, season, quality | Esc |

## How it's deployed

The live site at [imperial-simulator.pages.dev](https://imperial-simulator.pages.dev) is a Cloudflare Pages project (`imperial-simulator`) connected to this repository. Every push to `main` publishes the `web` folder within about a minute. There is no build step.

- **Pages settings:** these live in `wrangler.jsonc`. Keep its `compatibility_date` at a 2025 date. Newer dates currently make Cloudflare's final publish step fail with "Unknown internal error occurred".
- **Sharing address:** the sharing tags in `web/index.html` hold the site's address. If the site moves (for example to your own domain), update them and push:
  ```bash
  python3 tools/set_site_url.py https://your-new-address
  ```
- **Credit line:** the title screen says "Student project · © OpenStreetMap contributors" (in `web/index.html`). Keep the OpenStreetMap credit; it's required.

## Update the map data

The world is built from OpenStreetMap by two Python scripts. They use only the standard library, so there's nothing to install. In Terminal, inside the `imperial-simulator` folder:

```bash
python3 tools/fetch_osm.py
```

```bash
python3 tools/build_world.py
```

- The first command downloads the area into `data/raw/osm.json`. The area is set by `BBOX` in both scripts.
- The second command writes `web/data/world.json`, which the game loads.

The colours, heights and styles of individual buildings are in tables at the top of `tools/build_world.py` (`WALLS`, `ROOFS`, `NAMED`, `FLOOR_H`). They're best guesses for a stylised look, so edit them to match the real buildings and run the second command again. Improving OpenStreetMap itself (heights, floor counts, roof shapes) also improves the game for everyone.

## How it's built

| Part | Files |
|---|---|
| World builder (Python) | `tools/fetch_osm.py`, `tools/build_world.py` |
| Local server without caching | `tools/serve.py` (used by `start.command`) |
| Cloudflare Pages settings | `wrangler.jsonc` |
| Site icons and sharing address | `tools/make_icons.py`, `tools/set_site_url.py` |
| Page, styling, icons, sharing image | `web/index.html`, `web/style.css`, `web/favicon.*`, `web/icon-*.png`, `web/og-image.jpg`, `web/manifest.webmanifest` |
| Buildings (walls, roofs, domes, windows drawn by a shader) | `web/src/geom.js` |
| Ground, roads, trees, furniture, collisions, place names | `web/src/world.js` |
| Queen's Tower, Royal Albert Hall, Albert Memorial | `web/src/landmarks.js` |
| Sky, sun position, live weather, rain, stars | `web/src/env.js` |
| Character, bike, movement, camera | `web/src/player.js` |
| Minimap, full map, teleport | `web/src/map.js` |
| Lecture Dash | `web/src/dash.js` |
| Keyboard, mouse, touch | `web/src/input.js` |
| Start-up, game states, HUD, settings, photo mode | `web/src/main.js` |
| Multiplayer in the browser: other players, name tags | `web/src/net.js`, `web/src/protocol.js` |
| Multiplayer link from the website to the rooms | `functions/api/mp/[[path]].js` |
| Multiplayer rooms (Cloudflare Worker with Durable Objects) | `server/` |

## Multiplayer

Players connect to `/api/mp/ws` on the website. That small Pages Function hands them to a room in the separate Worker `imperial-mp`, built from the `server` folder:
- **Rooms:** each room holds up to 50 players and sends everyone's position ten times a second. A full room sends newcomers to the next one.
- **What's shared:** only position, direction, speed, bike riding and outfit choices from fixed lists. The server rejects anything else, so there is nothing to moderate. Other players are labelled "Student" plus a number.
- **No public address:** the Worker has no address of its own (`workers_dev` is off); only the website can reach it.
- **Message format:** defined in `web/src/protocol.js` and mirrored in `server/src/index.js`. Keep the two in step.

To set up the Worker, create it in Cloudflare from this repository with the project name `imperial-mp` and the root directory `server`.

Cloudflare's free plan covers a small number of players. If many people play at once, the Workers Paid plan ($5 a month) lifts the limits.

Three.js r180 is included in `web/vendor`. There's no build step: the browser loads the files as they are.

## Not in this version yet

- **Multiplayer games.** Tag and shared Lecture Dash leaderboards.
- **Building heights from LiDAR.** Heights come from floor counts in OpenStreetMap; Environment Agency LiDAR would make them exact.
- **Interiors.** Classrooms and lecture theatres, scanned with RoomPlan or Gaussian splats.

## Credits

- Map data © OpenStreetMap contributors, available under the Open Database Licence (ODbL). The generated `web/data/world.json` is derived from it, so it is shared under the ODbL too.
- Weather from Open-Meteo.
- Three.js is MIT licensed (see `web/vendor/THREE-LICENSE.txt`).
