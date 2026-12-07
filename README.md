# Imperial Simulator

**Play it in your browser: [imperial-simulator.pages.dev](https://imperial-simulator.pages.dev)**

[![Imperial Simulator: Queen's Tower and the South Kensington campus](web/og-image.jpg)](https://imperial-simulator.pages.dev)

A walkable, stylised 1:1 model of Imperial College London's South Kensington campus that runs in the browser. It's in the same style as stanfordsimulator.com and the other school versions: the buildings, paths, parks and street furniture come from OpenStreetMap. The ground's real slopes, every building's height and roof shape, chimney stacks and the trees come from Environment Agency LiDAR scans.

What you can do:
- Walk, sprint, jump or ride a bike around South Kensington: the campus, Exhibition Road, the museums, the Royal Albert Hall and the edge of Kensington Gardens.
- Ride up Queen's Tower to the gallery 66 m up, and walk off the edge if you like. The tower is drawn from photos: the Imperial Institute's stone and brick base with its wooden door, the seven steps and the two stone lions on Dangoor Plaza, the banded shaft, the belfry with its red-striped turrets and domed cupolas, the copper dome and lantern.
- Hand-built landmarks: Queen's Tower, the Royal Albert Hall, the Albert Memorial, the Royal School of Mines entrance on Prince Consort Road (with its arch, bronze statues and carved name) and the stone archway into Beit Quadrangle.
- Play **Lecture Dash**: race to a random campus building before your lecture starts, and keep your best times.
- Save a **photo** of the view, ready to share.
- See live London time, weather and season: clouds that follow the real cloud cover, rain when it rains (and wet streets that darken, shine with the sky, gather puddles and catch long streaks of lamplight at night, then slowly dry), leafy trees from spring to autumn whose crowns break up into clumps of leaves with sky between them and cast dappled shade, sway in the wind and glow when the sun shines through them (in autumn each crown mixes reds, oranges and yellows), and bare branching trees in winter that you can see through, with branchy shadows. At night, windows light up, each room in its own light (warm lamps, office white, cool LED, some with blinds down), entrance lobbies glow warm behind their glass, the name signs are lit, and street lamps glow and light the pavement.
- Realistic light: the sun sits where it really is, shadows reach across the whole view, glass reflects the sky and catches the sun, and the ground is shaded next to walls and under trees.
- Campus buildings you can recognise: each main Imperial building has a glazed entrance with a canopy and its name on an Imperial-blue sign. About thirty of them are drawn from photos of the real buildings (Wikimedia Commons, plus a look at Street View where Commons had none): Huxley's precast grid over a dark ground floor set back behind granite piers, Blackett's sage-green panels and blank end walls, Chemistry's dark concrete and ventilation stacks over Queen's Lawn, Sherfield's glass and white bands, the Central Library's ribbed slits and glazed top floor, EEE's red window frames, Faculty's pixelated blue glass, Roderic Hill's stone fins, the Dyson Building's Edwardian brick over an arched stone ground floor, Beit Quadrangle's red brick and stone, the Royal School of Mines' rusticated Portland stone, the Southside halls' cream fins and the Eastside halls' buff brick in Prince's Gardens, Ethos, the Business School's green glass, Flowers' metal louvres, and more.
- London facades: white stucco terraces with sash windows, cornices and rusticated ground floors; red brick with stone lintels and sills; Portland stone with deep window reveals; 1960s concrete with ribbon windows on campus; glass curtain walls. Each building's style comes from its wall material.
- Campus features in 3D: the Central Library's teal fin tower over Queen's Lawn, the raised walkways with blue railings that link the buildings around Sherfield and the Library, Blackett's glazed entrance bay with its doors and sign, Huxley's entrance at No. 180 Queen's Gate (the honeycomb screen, the steps up to blue revolving doors and the "180" pier with its sign, drawn from photos), Ethos' timber canopy over its glazed ground floor, and the tall white columns along the Business School's Exhibition Road front.
- Dalby Court on its raised deck, 4 m up between the EEE building, the Faculty Building and Bessemer (its height from the LiDAR): pale paving with darker bands, black parapets, café tables, palms in coloured planters, a bridge over Unwin Road, and the 32 steps down from its wing along EEE, through a covered passage to Dangoor Plaza and Queen's Tower.
- Dangoor Plaza in charcoal blocks between Queen's Tower and Sherfield, whose glass curtain wall stands over a row of white columns, with planted beds along its front, a table-tennis table, the café's blue parasols and black globe lamps round Queen's Lawn.
- Campus grounds: "You are here" signs with a little campus map at the main entrance, Queen's Lawn, Dalby Court and Beit Quadrangle; the college's name above the Exhibition Road entrance with bollards across its forecourt; stone edging round the lawns and gardens, leafy clipped hedges, planters with shrubs in Dalby Court and along Queen's Lawn, real steps where mapped staircases climb, and lamps along the campus paths that light them at night.
- Real London streets: paving flags lined up with the kerb, granite kerbs, asphalt, York stone on Exhibition Road, cobbled setts in the mews, gravel park paths, mown stripes and grass blades on the lawns, double yellow lines, and zebra crossings with zigzags and flashing Belisha beacons (from the crossings mapped in OpenStreetMap).
- Choose any time of day with a slider or presets (sunrise, midday, sunset, night), or switch back to real London time. The sun sits where it really would be in London at that time today.
- Use the minimap, or open the full map and click anywhere to teleport.
- Customise your character.
- See other students online, walking and cycling around campus ("Student 12" and so on), with an "on campus now" count. There is no chat: only position, movement and outfit are shared.
- Play on phones with touch controls, and add it to your home screen to open it full-screen.
- Pick a quality in Settings → Display: **High** (shadows across the whole view), **Medium** (shadows near you) or **Low** (no live shadows, for phones, which start on Low). If the game runs slowly, it suggests a lighter setting once.

The whole site is about 2.7 MB and needs no installing or building.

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

- **Before every push that changes the site,** run `python3 tools/stamp_versions.py`. It puts a fingerprint of each script, the stylesheet and the map data into their addresses in `web/index.html`, so visitors never get a mix of old and new files while Cloudflare updates its copies (that takes a few minutes and would stop the game starting).
- **Pages settings:** these live in `wrangler.jsonc`. Keep its `compatibility_date` at a 2025 date. Newer dates currently make Cloudflare's final publish step fail with "Unknown internal error occurred".
- **Sharing address:** the sharing tags in `web/index.html` hold the site's address. If the site moves (for example to your own domain), update them and push:
  ```bash
  python3 tools/set_site_url.py https://your-new-address
  ```
- **Credit line:** the title screen says "Student project · © OpenStreetMap contributors · LiDAR © Environment Agency" (in `web/index.html`). Keep both credits; they're required.

## Update the map data

The world is built from OpenStreetMap and Environment Agency LiDAR by Python scripts. The LiDAR part needs a few Python packages, kept in a folder called `.venv.nosync` so iCloud doesn't sync it. In Terminal, inside the `imperial-simulator` folder, set that up once:

```bash
python3 -m venv .venv.nosync
```

```bash
.venv.nosync/bin/pip install -r tools/requirements.txt
```

Then download the data and build the world:

```bash
python3 tools/fetch_osm.py
```

```bash
.venv.nosync/bin/python tools/fetch_lidar.py
```

```bash
.venv.nosync/bin/python tools/build_world.py
```

- `fetch_osm.py` downloads the map into `data/raw/osm.json`. The area is set by `BBOX` in the scripts.
- `fetch_lidar.py` downloads three 1 m LiDAR height maps (bare ground, first and last laser returns) into `data/raw/lidar.nosync/`, about 50 MB. They aren't committed.
- `build_world.py` writes `web/data/world.json` and `web/data/terrain.bin` (the ground heights), which the game loads.

What the LiDAR adds (see `tools/lidar_world.py`):
- **Ground:** a height every 4 m, so Exhibition Road climbs about 13 m from South Kensington to Kensington Gore and the Royal Albert Hall stands above its south steps. Heights are in metres relative to the ground at Queen's Tower.
- **Buildings:** each one stands on the ground under it. Big buildings are traced from the LiDAR as stacked blocks at their real roof levels; houses and terraces get their real height and a slate mansard roof where the roof is pitched.
- **Chimney stacks:** on the party walls between terraced houses.
- **Trees:** each tree top found in the LiDAR becomes a tree of that height and spread.
- **Line-up:** OpenStreetMap outlines sit about 2 m west of the LiDAR here, so the builder measures the offset and corrects for it.

Without the packages or the LiDAR files, `python3 tools/build_world.py` still builds a flat world from OpenStreetMap alone.

The colours and window styles of individual buildings are in tables at the top of `tools/build_world.py` (`WALLS`, `ROOFS`, `NAMED`, and `FACADE_SPECS` for campus buildings described one by one: window spacing and size, mullions, second colour, ground and top floors, set-back ground floors, ventilation stacks). They're best guesses for a stylised look, so edit them to match the real buildings and run the build again. A `height` tag in OpenStreetMap always wins over the LiDAR.

## How it's built

| Part | Files |
|---|---|
| World builder (Python) | `tools/fetch_osm.py`, `tools/build_world.py` |
| LiDAR download and use | `tools/fetch_lidar.py`, `tools/lidar.py`, `tools/lidar_world.py`, `tools/requirements.txt` |
| Local server without caching | `tools/serve.py` (used by `start.command`) |
| File fingerprints for safe deploys | `tools/stamp_versions.py` |
| Cloudflare Pages settings | `wrangler.jsonc` |
| Site icons and sharing address | `tools/make_icons.py`, `tools/set_site_url.py` |
| Page, styling, icons, sharing image | `web/index.html`, `web/style.css`, `web/favicon.*`, `web/icon-*.png`, `web/og-image.jpg`, `web/manifest.webmanifest` |
| Buildings (walls, roofs, domes; facades and windows drawn by a shader) | `web/src/geom.js` |
| Sloping ground, roads, trees, chimneys, furniture, collisions, place names | `web/src/world.js` |
| Ground surfaces drawn in shaders (paving, asphalt, setts, gravel, grass) | `web/src/surfaces.js` |
| Kerbs, steps, lawn edging, yellow lines, zebra crossings, Belisha beacons | `web/src/streets.js` |
| Queen's Tower, Royal Albert Hall, Albert Memorial, Royal School of Mines entrance | `web/src/landmarks.js` |
| Campus entrances and building name signs | `web/src/campus.js` |
| Sky, clouds, sun position, shadows, live weather, rain, stars | `web/src/env.js` |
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

Three.js r180 is included in `web/vendor`, with its cascaded shadow maps add-on in `web/vendor/csm` (used on High). There's no build step: the browser loads the files as they are.

## Not in this version yet

- **Multiplayer games.** Tag and shared Lecture Dash leaderboards.
- **Interiors.** Classrooms and lecture theatres, scanned with RoomPlan or Gaussian splats.

## Credits

- Map data © OpenStreetMap contributors, available under the Open Database Licence (ODbL). The generated `web/data/world.json` is derived from it, so it is shared under the ODbL too.
- LiDAR © Environment Agency copyright and/or database right. All rights reserved. Used under the Open Government Licence v3.0. It shapes `web/data/world.json` and `web/data/terrain.bin`.
- Weather from Open-Meteo.
- Campus facades were modelled by eye from openly licensed photos on Wikimedia Commons and a few looks at Google Street View (no photos or imagery are included in the game).
- Three.js is MIT licensed (see `web/vendor/THREE-LICENSE.txt`).
