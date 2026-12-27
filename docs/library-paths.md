# The path from Sherfield to Imperial College Road

From [Sherfield’s south doors](https://imperial-simulator.pages.dev/#sherfield-doors), turn towards the library café and follow the flags past the north door. There are two ways to reach the south side of the projection. Pass through the [glazed vestibule](library-entrance.md) or follow the outside path between the windows and the bench backs. Beyond the south door the planting is on the left and the library windows are on the right. Continue to the dropped kerb at the striped crossing.

## Comparing the surfaces

- The [southward street view along the library](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.498295,-0.1775582&heading=161.56&pitch=-7&fov=90) shows a grey flagged footway and a dark slot beside the bed. The model follows this line down to the narrowing strip of planting. The retaining edge in the repository’s OpenStreetMap data runs from (−63.1, 10.1) to (−60, 37.7), in metres east and south of the tower.
- The [view near the library café](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4984296,-0.1776087&heading=276&pitch=6&fov=75) predates the [2021 work on Dangoor Plaza](https://www.imperial.ac.uk/news/232014/imperial-unveils-revitalised-green-space-heart/). The diagonal in the simulator follows the newer layout. The three treads outside the glass screen stop at the end wall of the bed. The [March 2025 entrance view](https://commons.wikimedia.org/wiki/File:Entrance_of_Abdus_Salam_Library.jpg) helps locate the row of seats in front of the windows.
- The final apron follows the coordinate system of [Imperial College Road](../web/src/imperialRoad.js). The paving ends at the break in the kerb, aligned with the existing zebra crossing. The red block surface and painted markings remain visible.

The 540 mm flag module, joint spacing, shifts in stone colour, approximate 400 mm setback of the drainage slot, grilles and metal inserts at the two thresholds are visual estimates. The flag mesh follows the existing terrain and shares the terrace material and draw call. The treads have their own horizontal contact surfaces for the player.

The [path checks](../tests/libraryPaths.test.mjs) cast rays onto the rendered paving, trace both door approaches and the open-air route, check the heights of the three treads and confirm the crossing is free of overlapping paving. Run them with `node --test tests/libraryPaths.test.mjs`.
