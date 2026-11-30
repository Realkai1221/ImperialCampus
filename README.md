# Imperial Simulator

A walkable, stylised 1:1 model of Imperial College London's South Kensington campus that runs in the browser. It's in the same style as stanfordsimulator.com and the other school versions: the buildings, paths, parks, trees and street furniture come from OpenStreetMap.

What you can do:
- Walk, sprint, jump or ride a bike around South Kensington: the campus, Exhibition Road, the museums, the Royal Albert Hall and the edge of Kensington Gardens.
- Ride up Queen's Tower to the gallery 66 m up, and walk off the edge if you like.
- Play **Lecture Dash**: race to a random campus building before your lecture starts, and keep your best times.
- Save a **photo** of the view, ready to share.
- See live London time, weather and season: lit windows and street lamps at night, rain when it rains, autumn colours in November.
- Use the minimap, or open the full map and click anywhere to teleport.
- Customise your character.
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
| Minimap north-up | Y |
| Settings: time of day, weather, season, quality | Esc |

## Launch checklist

### 1. Agree the wording with Imperial

The title screen says "Student project · © OpenStreetMap contributors". If Imperial wants different wording, change it in `web/index.html` (search for `Student project`). Keep the OpenStreetMap credit, which is required.

### 2. Put it online with Cloudflare Pages (free)

1. Go to dash.cloudflare.com and sign in, or create a free account.
2. In the left menu, click **Workers & Pages**.
3. Click **Create**, choose the **Pages** tab, then **Upload assets**.
4. Type the project name `imperial-simulator` and click **Create project**.
5. Drag the **web** folder (inside `imperial-simulator`) onto the upload box, and click **Deploy site**.
6. Cloudflare shows your address, for example `https://imperial-simulator.pages.dev`. Open it to check the game loads.

Alternative: Netlify Drop. Open app.netlify.com/drop and drag the `web` folder onto the page.

### 3. Fix the sharing card if your address is different

The sharing tags are set to `https://imperial-simulator.pages.dev`. If Cloudflare gave you a different address (for example `imperial-simulator-abc.pages.dev`, or your own domain), do this once:

1. Open Terminal in the `imperial-simulator` folder and run (with your address):
   ```bash
   python3 tools/set_site_url.py https://your-address.pages.dev
   ```
2. In Cloudflare, open your project, click **Create deployment** (or **Upload**), and drag the `web` folder again.

You can also just send Claude the address and it will run this for you.

### 4. Check the preview card

Start a new post on X (or a WhatsApp message to yourself) and paste the address. After a few seconds a large card should appear, showing Queen's Tower and the Albert Hall with "IMPERIAL SIMULATOR" across the bottom. If it doesn't, check step 3.

### 5. Optional: visitor counts without cookies

In your Cloudflare Pages project, turn on **Web Analytics**. It counts visits without cookies, so you don't need a cookie banner.

### 6. Post it

- Record a 20 to 30 second clip: press **Cmd+Shift+5**, choose **Record Selected Portion**, and play. Riding up Queen's Tower and a Lecture Dash make good clips.
- Post the clip with the link, and reply to Matthew Yu's post listing the school simulators, so Imperial gets added to his list.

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

Three.js r180 is included in `web/vendor`. There's no build step: the browser loads the files as they are.

## Not in this version yet

- **Multiplayer.** Other players, quick-chat and tag need a small server, for example Cloudflare Workers with Durable Objects.
- **Building heights from LiDAR.** Heights come from floor counts in OpenStreetMap; Environment Agency LiDAR would make them exact.
- **Interiors.** Classrooms and lecture theatres, scanned with RoomPlan or Gaussian splats.

## Credits

- Map data © OpenStreetMap contributors, available under the Open Database Licence (ODbL). The generated `web/data/world.json` is derived from it, so it is shared under the ODbL too.
- Weather from Open-Meteo.
- Three.js is MIT licensed (see `web/vendor/THREE-LICENSE.txt`).
