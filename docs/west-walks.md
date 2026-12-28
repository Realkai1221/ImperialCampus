# Two walks to Queen’s Gate

| [Start Sherfield Walkway](https://imperial-simulator.pages.dev/#sherfield-walk) | [Start Imperial College Road](https://imperial-simulator.pages.dev/#road-walk) |
| --- | --- |
| 251 m from Dalby Court to 180 Queen’s Gate | 388 m from Exhibition Road to the junction between 169 and 170 Queen’s Gate |
| ![The direction board, stair and red fascia at Dalby Court](sherfield-walk.jpg) | ![The vehicle entrance from the coach bays](road-coach.jpg) |

All the pictures here are simulator renders. The reference links open separately. Google Maps can select a different date, camera or floor. The game uses locally built geometry and materials. No Google pictures or panorama tiles are bundled.

## Sherfield Walkway

At [the Dalby Court entrance](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4989967,-0.1761111&heading=260.5&pitch=0&fov=78) the route bends slightly to the left. The [magenta band above the opening](faculty.md) sits between the red entrance fascia and the stairs down to Skempton. The main aisle stays on the upper deck. The route under the bridge remains open at street level.

| [Union shops](https://imperial-simulator.pages.dev/#sherfield-shops) | Western gallery |
| --- | --- |
| ![Glazed shopfronts, globe lights and coloured columns](sherfield-shops.jpg) | ![Blue railings and the open side of the walkway](western-gallery.jpg) |

The [Junior Common Room walk](https://imperial-simulator.pages.dev/#junior-walk) enters and leaves by the bowed shopfront beyond Rasa Kitchen. The [Senior Common Room walk](https://imperial-simulator.pages.dev/#common-room-walk) leaves by the doors opposite the ACE Extension. Cross the aisle, pass through the automatic doors and take the stairs up.

The indoor Street View results included a teaching room and the road underneath. Use [Imperial’s Visual Corridor photographs](https://www.imperial.ac.uk/data-science/facilities/visual-corridor/) to compare the bank of screens near William Penney, and [the 2023 view facing back towards Dalby Court](https://www.geograph.org.uk/photo/7508971) for the magenta columns, lamp spacing and railings. The simulator travels west. The [walkway notes](sherfield.md) describe the placement of Rasa Kitchen, the common rooms, ACE Extension and the two shops.

| [Bridge to Huxley](https://imperial-simulator.pages.dev/#huxley-bridge) | [Stairs from level 3](https://imperial-simulator.pages.dev/#huxley-stairs) | [Reception](https://imperial-simulator.pages.dev/#huxley-reception) |
| --- | --- | --- |
| ![Open rail over Wells Way with the right turn to Huxley ahead](huxley-bridge.jpg) | ![Two flights of steps to level 2](huxley-stairs.jpg) | ![Curved counter on Level 2](huxley-reception.jpg) |

[Imperial’s directions](https://www.imperial.ac.uk/engineering/study/current/teaching-spaces/huxley-213/) and [the AccessAble survey](https://www.accessable.co.uk/imperial-college-london/south-kensington-campus/access-guides/huxley) locate the entrance and stair. The route uses 18 internal treads and four shallow street steps. The camera turns back towards [the exterior on Queen’s Gate](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4987137,-0.1796091&heading=71&pitch=10). The [Huxley notes](huxleyLink.md) record the level change. Door spacing, individual shop bays and furniture are estimates. Shop displays have limited depth. The side door swings open and either revolving drum can be used. From reception take the [lift](https://imperial-simulator.pages.dev/#huxley-lifts) or the stairs to the [third floor concourse](https://imperial-simulator.pages.dev/#huxley-concourse).

## Imperial College Road

Compare the [approach from Dyson](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4980551,-0.1749006&heading=291.16) with the [view looking east](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4981388,-0.1751995&heading=82.9). The booth stands on a raised island. The barrier stays up for the walk. The older and newer views show different signs. The model includes an illustrative parking notice.

| [South edge of the lawn](https://imperial-simulator.pages.dev/#lawn-road) | [Wolfson Laboratories](https://imperial-simulator.pages.dev/#wolfson) |
| --- | --- |
| ![Looking west along the brick paving](lawn-road.jpg) | ![Library fins reflected in the laboratory glazing](wolfson.jpg) |

At [the south edge of the lawn](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4980032,-0.1767982&heading=263.6) the path towards the tower meets the road. Beyond Chemistry, compare [Wolfson’s north face](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4978797,-0.1782038&heading=151.01) with [the approach to the gate](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4978797,-0.1782038&heading=263.4). The library faces the glass across the road. Its upper windows sit above narrow slots in projecting concrete panels. A simplified reflection of those panels moves across the laboratory glass as the camera passes. At [the shared Chemistry entrance](https://imperial-simulator.pages.dev/#chemistry-west), eleven steps climb to the doors of both departments. The [Sir Ernst Chain Building](wolfson.md) has a continuous stone base and a lower glazed bay where it meets Chemistry. [Look east from the west end](https://imperial-simulator.pages.dev/#wolfson-west) to see the change in height. The [road notes](road.md) cover kerbs, crossings, paving, lamps and the gatehouse.

| [Falmouth Gate](https://imperial-simulator.pages.dev/#falmouth-gate) | [170 Queen’s Gate](https://imperial-simulator.pages.dev/#queens-gate) |
| --- | --- |
| ![Blue gate leaves and capped brick piers](falmouth-gate.jpg) | ![Green shutters and a stone entrance with an arched fanlight](queens-gate.jpg) |

The [eastward view through Falmouth Gate](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4978511,-0.1786385&heading=82.2) shows painted iron leaves between brick piers. The original boundary line ran across the carriageway. The leaves now stand open with space to walk or ride through. The openings, scrollwork and coping heights are visual estimates.

[No. 170 from the road](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4977962,-0.1791372&heading=356.8&pitch=12) and [Imperial’s photographs](https://www.imperial.ac.uk/events-and-hospitality/venues/170qg/) informed the paired green shutters, sash divisions, pale corner stones, door surround and dormers. The opposite [mansion block at No. 169](mansion.md) has cream bands, a projecting corner bay and iron railings.

[Look east from the junction in Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4977961,-0.179586&heading=82.8&pitch=10) or [open the simulator at the same end of the road](https://imperial-simulator.pages.dev/#road-west).

![The two corner buildings seen from Queen’s Gate](road-west.jpg)

## Checks

Run `node --test tests/*.test.mjs`. The tests walk all nineteen guide routes in both directions using player physics, check transfers from the guide to the player at quarter-metre intervals and cast rays along the paths to catch geometry crossing the route. The guide’s 108 Street View positions are distinct and lie within 25 metres of their paired stops. These distances describe the requested coordinates. Maps chooses the panorama it serves.
