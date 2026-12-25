# Queen’s Gate at street level

The campus stands on the east side of the road. Walk south from [the Blackett corner](https://imperial-simulator.pages.dev/#queens-corner). A glazed shelter and hire cycles give way to plane trees outside [Huxley](https://imperial-simulator.pages.dev/#huxley). Past the driveway at Alexandra Court, two zebra crossings meet on the central reservation just before [Imperial College Road](https://imperial-simulator.pages.dev/#road-west).

## Comparing the street

| Location | Details in the simulator |
| --- | --- |
| [South from Prince Consort Road](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4996088,-0.1798211&heading=173&pitch=7) | A black litter bin, glass screen, red fascia, bench and yellow lettering mark the stop. [TfL’s 70 timetable](https://tfl.gov.uk/bus/timetable/70) identifies Imperial College / Queens Gate Terrace as stop RT. The [mapped stop](https://www.openstreetmap.org/node/469768552) records no shelter. The model follows the shelter visible in the street view. |
| [Imperial College cycle hire](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4994348,-0.1797838&heading=173&pitch=7) | The red and black machine is followed by 21 docks, some empty. [Station 392](https://www.openstreetmap.org/node/1258483287) supplies the name, reference and capacity. Short white markings outline the parking bays. |
| [Blackett towards Huxley](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4991731,-0.1797257&heading=173&pitch=7) | Curved iron lamp arms project over the road. The central columns have two lights. The narrow yellow line follows the granite channel beside the kerb. |
| [Queen’s Gate Terrace](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.498998,-0.1796895&heading=173&pitch=7) | Keep-left bollards and controlled-zone signs stand at the break in the central reservation. |
| [180 Queen’s Gate](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4987801,-0.1796461&heading=97&pitch=18) | The red-topped telephone kiosk sits beside the pavement near the Huxley entrance. [The frontal view from across the road](https://commons.wikimedia.org/wiki/File:Huxley_Front-On_behind_the_trees.jpg) shows how the mature trees interrupt the repeated window surrounds. |
| [Alexandra Court](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.498358,-0.1795541&heading=173&pitch=7) | A break in the stone edging, curved returns and a change of paving mark the recessed vehicle entrance. |
| [Elvaston Place to Imperial College Road](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4980236,-0.1794787&heading=173&pitch=7) | The wider island accommodates Sheffield stands. Opposite [the corner](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4978944,-0.1794476&heading=173&pitch=7), tactile paving, flashing amber beacons, zigzags and give-way dashes distinguish the crossing from the junction. |

## Ground and constraints

The [street model](../web/src/queensGateRoad.js) uses both Queen’s Gate centrelines, the pedestrian paths and the crossings from [the campus dataset](../web/data/world.json). It draws paving, channels, paint and individual kerb stones in one common street frame. The stored Environment Agency terrain uses a 4 m sample spacing. Around Alexandra Court the lower ground beside the buildings pulled some pavement samples down by more than a metre. The game extends the adjacent road grade to the footway there, keeping the original file and the slope along the street.

Road widths, bay divisions, sign lettering, the planting pattern and exact furniture positions are visual approximations. The hire cycles are scenery. The model generates its own materials, geometry and labels. The links open external reference views, whose dates may vary.

Run `node --test tests/queensGateRoad.test.mjs tests/guide.test.mjs` to check the east pavement, both halves of the crossing, the Huxley approach and the guided walks. The road tests check body clearance in both directions, line of sight, the terrain correction, night lighting and both Low and High geometry.
