# Abdus Salam Library from Queen’s Lawn

[Look across the lawn](https://imperial-simulator.pages.dev/#library). From the [Sherfield entrance](https://imperial-simulator.pages.dev/#sherfield-entrance), follow the bronze window wall past the projecting entrance towards Imperial College Road. [Imperial’s account of the 2008 refurbishment](https://www.imperial.ac.uk/media/imperial-college/be-inspired/magazine/public/imperialmatters33.pdf#page=16) explains how the glass extension along the former walkway fits the library.

| Camera | Features to look for |
| --- | --- |
| [From the end of Sherfield’s canopy](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.498475,-0.1775672&heading=204&pitch=7&fov=80) | Long dark lintel, fine bronze frames and the sill of the café windows |
| [South along the glass](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4984296,-0.1776087&heading=167.87&pitch=-4&fov=85) | Ceiling strips, seats, the reflected trees and the low link in front of the taller north wing |
| [From the south threshold](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.498295,-0.1775582&heading=297.6&pitch=16.64&fov=88) | The narrow vertical openings and the glass beside the entrance |
| [The two wings in one frame](https://www.imperial.ac.uk/business-school/programmes/imperial-advantage/london/) | The darker strip with short slots on the north wing and two bands of glazing to the south |

Google may show a newer panorama or choose a nearby position. The old Central Library signs predate the [current lettering](https://commons.wikimedia.org/wiki/File:Entrance_of_Abdus_Salam_Library.jpg).

## Model and limits

The north wall steps back behind the low café. Its thirteen upper bays have a short row of windows below a single tall glazed band. The south wall runs for about 34 m to the road. Eighteen bays carry the taller twin curtain walls. Metal caps, projecting precast panels, dark rebates, transoms and narrow pressure plates cast their own shadows. The panel faces project about 27 cm beyond the slit glazing. These divisions, recesses and the locations of the two closed secondary doors are visual estimates. The [survey notes](lawn.md) describe the footprint and roof heights.

At ground level the [glass shader](../web/src/libraryWings.js) projects the lawn onto the panes using the viewing angle. The tower, entrance tree and southern tree group use the model’s plan positions. Their reflected silhouettes, the far buildings, warm ceiling strips and seating are simplified shapes. The relative brightness changes with the simulated sky and room lights. The entrance has its own walkable vestibule. The café and reading rooms are seen through the windows only.

Run `node --test tests/libraryWings.test.mjs tests/lawn.test.mjs` to check the sill and door projections, window recesses, stepped roof, upper glazing and continuity of the Sherfield approach.
