# Rebuilding the street views

These are in-game renders. Open a view in the simulator and use **H** to hide the controls. Drag to compare angles or choose **Walk here** to inspect an entrance. The right column links to the Google Maps panoramas used as visual references. Google may change which panorama appears at a location.

| Simulator | Street View comparison |
| --- | --- |
| [![Main Entrance and colonnade](main-entrance.jpg)](https://imperial-simulator.pages.dev/#main-entrance) | [Exhibition Road, May 2012](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4988979,-0.1741330&heading=311&pitch=12&fov=88) shows the pale diagonals on grey setts, tall tapered lighting masts, green screens, open steel grid and stair at the side. The map caption was misleading here, but the colonnade and building match [the architectural photographs](exhibition.md). The blue entrance boards follow newer views. |
| [![Royal School of Mines](mines.jpg)](https://imperial-simulator.pages.dev/#mines) | [Prince Consort Road, October 2026](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4999738,-0.1757295&heading=173&pitch=13&fov=91) shows a ribbed half-dome, round-headed top windows, two high memorials, small lanterns and the street lamp to the left of the steps. The [Mines model](mines.md) moves the single mapped lamp to that side. Its height, the carving and the vault pattern are estimates. |
| [![Huxley on Queen’s Gate](huxley.jpg)](https://imperial-simulator.pages.dev/#huxley) | [Queen’s Gate, July 2024](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4987137,-0.1796091&heading=71&pitch=12&fov=88) shows raised concrete surrounds, single horizontal rails, dark infill panels, a blue directory case and mottled plane trees. The directory uses the simulator’s own campus footprints. See [façades](facades.md) and [trees](trees.md). |
| [![Queen’s Tower from the south-west](queens-tower.jpg)](https://imperial-simulator.pages.dev/#queens-tower) | [Queen’s Lawn approach, April 2016](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4980310,-0.1776611&heading=56.3&pitch=12&fov=88) gives the relationship between the trees, narrow shaft, red bands and belfry. For the copper roof, the model follows [Imperial’s restoration photographs](tower.md). |
| [![Dyson School on Imperial College Road](dyson.jpg)](https://imperial-simulator.pages.dev/#dyson) | [Imperial College Road, April 2016](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4982376,-0.1745010&heading=195.3&pitch=12&fov=88) shows white bars across tall sash windows, a balustrade, stone base and red brick between the end bays. The [Dyson model](dyson.md) shows the frontage in summer, without temporary barriers. |

## What the images establish

The camera positions start with the campus map and guide. Street View screenshots were compared visually with renders to adjust proportions, colours, occlusion and details. The walking camera sits lower than many car-mounted cameras. Ground levels, footprints and roof heights come from the existing OpenStreetMap and Environment Agency data. The simulator contains no Google imagery, map tiles or panoramic backgrounds. The [expanded survey](survey.md) adds 22 outdoor views and documents the revised walking routes.

The [Beit exterior](beit.md) follows the existing photographs. The nearest Maps result checked for its arch was an unrelated interior. Seasonal foliage and the positions of some kerbs and trunks differ from the photographs. One plane tree meets the kerb very closely at Huxley. Small sculptures, window reflections and room layouts are illustrative. This is a manually modelled exterior, with no photographic scan of the teaching rooms.

## Light and performance

The [sky](../web/src/env.js) uses projected cloud layers, a solar disc and a softer horizon. The upper and lower hemispheres approximate light from the sky and light reflected by the street. The moving sun still follows the London clock. On [Exhibition Road](surfaces.md) the light bands cross the two carriageways continuously.

On supported High settings the [renderer](../web/src/photography.js) estimates ambient occlusion from the depth buffer. It filters neighbouring samples by depth to preserve silhouettes and tone maps the picture once. This darkens recesses between nearby surfaces, including the edges of the carved stonework. Only visible surfaces contribute. The effect fades with distance. Medium and Low use direct rendering, as do displays above 4.5 million drawing-buffer pixels and devices without the required multisampled floating-point target. Those fallbacks retain their usual shadow settings.

The [sash material](../web/src/glazing.js) projects an approximate terrace across the glass at Mines, Beit and Dyson. The colour and angle of the reflection respond to the light and camera. It does not trace the actual view behind the player. The [tree renderer](trees.md) uses a simpler silhouette at distance.

From the repository root, run `node --test tests/*.test.mjs`. For a visual check compare High, Medium and Low, try a wet evening by the Business School and walk up the Mines steps to inspect the ribs from below.
