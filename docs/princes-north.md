# The north side of Prince’s Gardens

From [the north gate](https://imperial-simulator.pages.dev/#gardens-north), walk east along the north side of the garden square. [Ethos Sports Centre](https://imperial-simulator.pages.dev/#ethos) is on your left. Pass [the cream houses](https://imperial-simulator.pages.dev/#gardens-terrace) with their projecting porches to reach [Weeks Hall](https://imperial-simulator.pages.dev/#weeks-hall) on the corner. Walk a little farther east and look back to see the rounded stair tower.

The [guided walk](https://imperial-simulator.pages.dev/#gardens-walk) follows this route in reverse before entering the square.

## Compare the buildings

| Google Street View | What to look for in the simulator |
| --- | --- |
| [Ethos from the western end](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4998554,-0.1736652&heading=59&pitch=0&fov=82) | The sloping approaches meet a level landing. Timber slats run under the long metal canopy. |
| [Ethos entrance, September 2025](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4998931,-0.1733962&heading=354&pitch=6&fov=80) | The navy sign sits above the glazed doors. White piers frame narrow dark windows either side of the entrance. The guard glass and strip lights follow the retaining wall. |
| [The terrace and Weeks Hall, July 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4998914,-0.1723136&heading=47&pitch=19&fov=80) | Compare the double-height pilasters with the concrete fins of the tall building. Its inset western glazing faces the end of the terrace. The room windows face the garden. |

## Dimensions and references

- **Ethos Sports Centre.** [Imperial](https://www.imperial.ac.uk/sport/facilities/south-kensington/) identifies the four-storey building. [AccessAble](https://www.accessable.co.uk/imperial-college-london/south-kensington-campus/access-guides/ethos-sports-centre) describes a 2.78 m door opening, two ramps with handrails and changes in level inside the building. Walk up from either end to the central doors. The exterior follows the more recent Street View, with a continuous retaining wall across the front. The simulation stops at the doors. The [façade contractor](https://k.systems/projects/imperial-college-sports-centre) documents the raised bands in the white render. The [balustrade commission](https://www.modusoperandi-art.com/projects/imperial_college_sports_centre/) informed the glazed edge and lighting. The original artwork is omitted.
- **Nos. 8–15.** The [Historic England listing](https://historicengland.org.uk/listing/the-list/list-entry/1227167) describes the different window heads, columns, balustrade and roof cornice. Eight façades follow three surveyed wall segments. The porticos have walkable treads, with black railings across the windows. Individual door positions, basement details and step counts are estimates.
- **Weeks Hall.** The [Historic England entry](https://historicengland.org.uk/listing/the-list/list-entry/1263062) establishes the ten-storey silhouette, four bays, timber divisions and eastern staircase. The [residence photographs](https://www.universityrooms.com/en-GB/city/london/college/weekshall) informed the red-brown timber and lobby glazing. The model sets eight rows of bedroom windows forward of the lobby and upper pavilion. Concrete piers carry above the roof on the west side. The drum follows the arc in the mapped east wall. The window spacing, shades, railings and lighting are visual estimates. The building has no playable interior.

The [north-side model](../web/src/princesNorth.js) uses existing footprints and roof heights. For the glass, the renderer projects a simplified view of the trees across the road from their surveyed positions. Low quality uses the simulator’s standard window reflections. No source photographs are included in the scene.

Run `node --test tests/princesNorth.test.mjs` to check the ramps in both directions, stairs, tower bays, roofline, lighting and geometry.

## West terrace and the garden gates

From the [south-west gate looking north](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4986581,-0.1734458&heading=12&pitch=-4&fov=80), compare the raised basement windows, thin ironwork and pale projecting cornices on the left. The [reverse view from the north-west gate](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4998709,-0.1736886&heading=170&pitch=-3&fov=80) shows the sash windows and vertical divisions separate from the low stone wall along the grass.

The [west elevation model](../web/src/princesWest.js) covers nine mapped wall segments. Three of the upper sections step back behind the baseline of the basement, following the high parts of the building surveys. The narrow passage separates the railings from the garden balustrade. The roof heights and footprint corners come from the simulator’s building data. Window spacing, colour, exposed basement depth, parapet details and the areas screened by trees are visual estimates. The original Exhibition Road elevations remain in place.

Run `node --test tests/princesWest.test.mjs` to check that the original volumes stay intact, the sash windows remain visible, the gate approaches stay clear and both quality settings use fewer than 10,000 triangles.
