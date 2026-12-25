# Queen’s Gate from Blackett to 180

Turn south from [Prince Consort Road](blackett.md) and follow the campus pavement. The windows visible across the cycle store belong to three different elevations. Turn back towards the junction to see the brick wall, look east for the green panels and then south for the concrete surrounds on Huxley.

## Street View comparisons

| View from Queen’s Gate | Features modelled |
| --- | --- |
| [Blackett at the corner](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4996088,-0.1798211&heading=173&pitch=7&fov=90) | A windowless stone end, four darker courses at street level and a projecting roof edge. The model follows the existing cross-wing for 18.62 m. |
| [Across the cycle store](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4994348,-0.1797838&heading=89&pitch=19&fov=90) | A low pale wall along the pavement. Behind it the tall laboratory block has paired aluminium windows, green panels and pale piers. The model fits ten bays and nine rows across the visible section. |
| [Looking back towards Blackett](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4991731,-0.1797257&heading=55&pitch=21&fov=90) | Six bays of small square windows in red brick. Glazed metal doors occupy the bottom two rows of the three eastern bays. |
| [Huxley from the north](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.498998,-0.1796895&heading=83&pitch=16&fov=90) | The precast surrounds turn the corner above the cycle store. A continuous strip of concrete separates them from a charcoal base with small barred windows. |
| [Entrance to No. 180](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4987137,-0.1796091&heading=71&pitch=10&fov=90) | The stone base stops either side of the recessed porch. The model has a campus directory, signs on the south pier, joints and round lamps under the soffit. Walk through the blue side door for the [route to Sherfield](huxleyLink.md). |

The [cycle store](https://www.openstreetmap.org/node/245811393) and [gate](https://www.openstreetmap.org/node/10738032121) follow the mapped boundary. [Imperial lists about 240 spaces on uncovered Sheffield stands](https://www.imperial.ac.uk/sport/active-travel/bicycle-storage-and-security/). The model assumes two bikes per stand and arranges 120 stands in four rows. The registration gate stays closed. The parked bikes, lodge, blinds, window spacing and surface finishes are visual estimates.

Street View images served as visual references only. The simulator draws the stone, joints, brickwork and weathering procedurally. The directory uses the existing OpenStreetMap building outlines. Low quality retains the window surrounds and the route through the porch with fewer parked bikes and simpler materials.

## Checks

Run `node --test tests/queensGateNorth.test.mjs tests/blackett.test.mjs tests/huxleyLink.test.mjs` from the repository root. The north section checks both quality settings, casts rays at the stone end and all nine rows of laboratory windows, and walks the pavement and Huxley entrance in both directions.
