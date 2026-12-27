# Eastside on Prince’s Gardens

[Start the 172 m walk](https://imperial-simulator.pages.dev/#eastside-walk) beside the bollards on the north street. Follow the lane past Essentials and Wilkinson Hall. At **78 m**, climb between the handrails to reach the recessed Gabor entrance. Come back down the ramp, then follow the tables to the next flight. At **169 m**, look left for the restaurant or straight ahead for Linstead Hall. The [488 m garden circuit](princes.md) takes a different route back across the square.

## Before and after

These are paired renders of the simulator on Medium at the same positions, bearings, lens settings and time of day. The photographs are linked separately.

| Previous | Reconstructed |
| --- | --- |
| ![Former shop window](princes/east-shop-before.jpg) | ![The shop behind the lightwell, reached along the inner pavement](princes/east-shop.jpg) |
| ![Gabor beneath a projecting canopy](princes/east-look-before.jpg) | ![Recessed entrance and glazed screen beneath the upper floors](princes/east-look.jpg) |
| ![The earlier view along the terrace](princes/east-diagonal-before.jpg) | ![Two sets of tables separated by a lightwell beside Gabor](princes/east-diagonal.jpg) |
| ![Former path past the bar](princes/east-dining-before.jpg) | ![Bar windows, timber blinds, tables and a clear through lane](princes/east-dining.jpg) |
| ![Former Linstead approach](princes/east-south-before.jpg) | ![Four steps up to the shared entrance](princes/east-south.jpg) |

## At the two doors on High

| Gabor Hall | Eastside Bar |
| --- | --- |
| [![Gabor’s staircase and recessed lobby](princes/porch.jpg)](https://imperial-simulator.pages.dev/#gabor) | [![The glazed side entrance and the perpendicular hall doors](princes/restaurant.jpg)](https://imperial-simulator.pages.dev/#eastside-door) |

## Comparing the entrances

| Distance | Reference | In the simulator |
| ---: | --- | --- |
| 0 m | [September 2025, looking south](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.5000016,-0.1722322&heading=206.67&pitch=-1.17&fov=75) | Four posts across the pedestrian lane, one banded. |
| 7 m | [The shop](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4998922,-0.1722761&heading=91.78&pitch=4.54&fov=75) | Walk round the north end of the lightwell to reach [Essentials](https://imperial-simulator.pages.dev/#essentials). The shop has a narrow level approach. |
| 29 m | [First flight](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4997063,-0.1722768&heading=126&pitch=0&fov=90) | [Wilkinson Hall](https://imperial-simulator.pages.dev/#wilkinson) follows the bend in the wall. A ramp rises on the left. |
| 63 m | [July 2023, looking into Gabor](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.499268,-0.1722412&heading=85&pitch=0&fov=90) | Five lines of handrails divide the flight. Tactile paving marks the approach and the top. |
| 78 m | [The Gabor steps from the south](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4991789,-0.1722295&heading=49&pitch=1&fov=83) | The [wide landing](https://imperial-simulator.pages.dev/#gabor-steps) continues several metres beyond the top step. |
| 83 m | [Entrance and reception photographs](https://www.accessable.co.uk/imperial-college-london/residences-and-graduation-pads/access-guides/eastside-hall) | Look through the [smoked glass](https://imperial-simulator.pages.dev/#gabor-porch) at the red counter and the second screen. The name reads down the centre panel. |
| 93 m | [Looking north along the garden edge](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.499268,-0.1722412&heading=350&pitch=-5&fov=90) | The [Gabor ramp](https://imperial-simulator.pages.dev/#gabor-ramp) descends beside an open well. The rail returns leave room to turn behind the stair posts. |
| 134 m | [The terrace](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4990759,-0.1722194&heading=87&pitch=4&fov=90) | A continuous run of [tables and seats](https://imperial-simulator.pages.dev/#eastside-bar) on the pavement, with smaller bistro sets at window height. |
| 156 m | [Approach to the last flight](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4989853,-0.1722136&heading=127.16&pitch=8.47&fov=75) and [from the south](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4988939,-0.17221&heading=45&pitch=0&fov=90) | [Linstead Hall](https://imperial-simulator.pages.dev/#linstead) and the bar share one stair, ramp and landing. |
| 169 m | [Outside Access, Eastside Restaurant Entrance](https://www.accessable.co.uk/imperial-college-london/residences-and-graduation-pads/access-guides/eastside-hall) | The [restaurant entrance](https://imperial-simulator.pages.dev/#eastside-door) is in the left return of the porch, perpendicular to the hall door. The push pad sits on the pale wall beside it. |

## Geometry and limits

The [Eastside model](../web/src/princesEast.js) follows the three mapped walls from (323.9, −173.6) to (330.7, −57.4) in metres east and south of Queen’s Tower. Cross-sections through Environment Agency 1 m last returns show three shelves bridging the lower openings. The model centres the flights near Z −142, −102 and −64. A fourth flight formerly interrupted the tables. The new [open wells](../web/src/terrainCuts.js) separate the upper path from the outer pavement. Levelling the strip preserves the north-to-south descent.

[AccessAble](https://www.accessable.co.uk/imperial-college-london/residences-and-graduation-pads/access-guides/eastside-hall) records four steps, a left ramp, a 1.19 m hall opening, a 1.08 m restaurant opening and a 1.10 m shop opening. [Imperial’s accommodation information](https://www.imperial.ac.uk/visit/summer-accommodation/faq/) places Essentials at Wilkinson. See also [Imperial’s restaurant page](https://www.imperial.ac.uk/food-and-drink/catering-outlets/eastside-restaurant-and-bar/).

The 145 mm risers, tread depth, 7.36 m flight width, 2.73 m door setback, blind colours, well depth, furniture, lettering, ramp grades and spaces behind the glass are estimates. The entrances stop at the closed doors. The [High reflection pass](photography.md) shows the modelled garden. Lighter settings project two layers of tree silhouettes generated from local data. No panorama or external photograph is embedded.

Run `node --test tests/princesEast.test.mjs tests/guide.test.mjs tests/photography.test.mjs` to check walking heights against the actual stair meshes, reach the shop, cross the landings, test the ramps in both directions, inspect terrain openings and check the reflection camera.
